import { BaseService } from './BaseService'
import { Role } from '@prisma/client'
import bcrypt from 'bcryptjs'
import crypto from 'crypto'
import jwt from 'jsonwebtoken'
import { EmailService } from './EmailService'

export interface LoginCredentials {
  email: string
  password: string
}

export interface SignupData {
  email: string
  password: string
  name: string
}

export interface AuthResult {
  success: boolean
  message: string
  user?: {
    id: string
    name: string
    email: string
    role: Role
  }
  token?: string
}

export interface EmailVerification {
  id: string
  userId: string
  token: string
  expiresAt: Date
  createdAt: Date
}

export class AuthService extends BaseService {
  private readonly SALT_ROUNDS = 12
  private readonly TOKEN_EXPIRY_HOURS = 24
  private emailService: EmailService

  constructor() {
    super()
    this.emailService = new EmailService()
  }

  /**
   * Generate JWT token for user
   */
  private generateToken(userId: string): string {
    const secret = process.env.JWT_SECRET || 'your-secret-key'
    const payload = {
      userId,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + (this.TOKEN_EXPIRY_HOURS * 60 * 60)
    }
    
    return jwt.sign(payload, secret)
  }

  /**
   * Register a new user with email verification
   */
  async signup(signupData: SignupData): Promise<AuthResult> {
    try {
      // Check if user already exists
      const existingUser = await this.prisma.user.findUnique({
        where: { email: signupData.email }
      })

      if (existingUser) {
        return {
          success: false,
          message: 'User with this email already exists'
        }
      }

      // Hash password
      const passwordHash = await bcrypt.hash(signupData.password, this.SALT_ROUNDS)

      // Create user
      const user = await this.prisma.user.create({
        data: {
          email: signupData.email,
          passwordHash,
          name: signupData.name,
          role: Role.AUTHOR // Default role
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true
        }
      })

      // Generate email verification token
      const verificationToken = await this.generateVerificationToken(user.id)

      // Send verification email
      const verificationUrl = `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/auth/verify-email?token=${verificationToken}&email=${encodeURIComponent(user.email)}`
      
      const emailSent = await this.emailService.sendVerificationEmail({
        name: user.name,
        email: user.email,
        verificationUrl
      })

      if (!emailSent) {
        console.warn(`Failed to send verification email to ${user.email}`)
      }

      return {
        success: true,
        message: 'Account created successfully. Please check your email to verify your account.',
        user
      }
    } catch (error) {
      console.error('Signup error:', error)
      return {
        success: false,
        message: 'Failed to create account. Please try again.'
      }
    }
  }

  /**
   * Login user with email and password
   */
  async login(credentials: LoginCredentials): Promise<AuthResult> {
    try {
      // Find user by email
      const user = await this.prisma.user.findUnique({
        where: { email: credentials.email }
      })

      if (!user) {
        return {
          success: false,
          message: 'Invalid email or password'
        }
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(credentials.password, user.passwordHash)

      if (!isValidPassword) {
        return {
          success: false,
          message: 'Invalid email or password'
        }
      }

      // Generate JWT token
      const token = this.generateToken(user.id)

      return {
        success: true,
        message: 'Login successful',
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        },
        token
      }
    } catch (error) {
      console.error('Login error:', error)
      return {
        success: false,
        message: 'Login failed. Please try again.'
      }
    }
  }

  /**
   * Generate email verification token
   */
  private async generateVerificationToken(userId: string): Promise<string> {
    const token = crypto.randomBytes(32).toString('hex')
    const expiresAt = new Date()
    expiresAt.setHours(expiresAt.getHours() + this.TOKEN_EXPIRY_HOURS)

    // Store verification token in database
    await this.prisma.emailVerification.create({
      data: {
        userId,
        token,
        expiresAt
      }
    })

    return token
  }

  /**
   * Verify email with token
   */
  async verifyEmail(token: string): Promise<AuthResult> {
    try {
      const verification = await this.prisma.emailVerification.findUnique({
        where: { token },
        include: { user: true }
      })

      if (!verification) {
        return {
          success: false,
          message: 'Invalid verification token'
        }
      }

      if (verification.expiresAt < new Date()) {
        return {
          success: false,
          message: 'Verification token has expired'
        }
      }

      // Update user as verified
      await this.prisma.user.update({
        where: { id: verification.userId },
        data: {
          isVerified: true
        }
      })

      // Delete the verification token
      await this.prisma.emailVerification.delete({
        where: { id: verification.id }
      })

      // Send welcome email
      await this.emailService.sendWelcomeEmail(verification.user.name, verification.user.email)

      // Generate JWT token for automatic login after verification
      const token = this.generateToken(verification.user.id)

      return {
        success: true,
        message: 'Email verified successfully',
        user: {
          id: verification.user.id,
          name: verification.user.name,
          email: verification.user.email,
          role: verification.user.role
        },
        token
      }
    } catch (error) {
      console.error('Email verification error:', error)
      return {
        success: false,
        message: 'Email verification failed'
      }
    }
  }

  /**
   * Resend verification email
   */
  async resendVerificationEmail(email: string): Promise<AuthResult> {
    try {
      const user = await this.prisma.user.findUnique({
        where: { email }
      })

      if (!user) {
        return {
          success: false,
          message: 'User not found'
        }
      }

      // Generate new verification token
      const verificationToken = await this.generateVerificationToken(user.id)

      // Send verification email
      const verificationUrl = `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/auth/verify-email?token=${verificationToken}&email=${encodeURIComponent(user.email)}`
      
      const emailSent = await this.emailService.sendVerificationEmail({
        name: user.name,
        email: user.email,
        verificationUrl
      })

      if (!emailSent) {
        return {
          success: false,
          message: 'Failed to send verification email. Please try again.'
        }
      }

      return {
        success: true,
        message: 'Verification email sent successfully'
      }
    } catch (error) {
      console.error('Resend verification error:', error)
      return {
        success: false,
        message: 'Failed to resend verification email'
      }
    }
  }

  /**
   * Change user password
   */
  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<AuthResult> {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId }
      })

      if (!user) {
        return {
          success: false,
          message: 'User not found'
        }
      }

      // Verify current password
      const isValidPassword = await bcrypt.compare(currentPassword, user.passwordHash)

      if (!isValidPassword) {
        return {
          success: false,
          message: 'Current password is incorrect'
        }
      }

      // Hash new password
      const newPasswordHash = await bcrypt.hash(newPassword, this.SALT_ROUNDS)

      // Update password
      await this.prisma.user.update({
        where: { id: userId },
        data: { passwordHash: newPasswordHash }
      })

      return {
        success: true,
        message: 'Password changed successfully'
      }
    } catch (error) {
      console.error('Change password error:', error)
      return {
        success: false,
        message: 'Failed to change password'
      }
    }
  }

  /**
   * Reset password (forgot password flow)
   */
  async resetPassword(email: string): Promise<AuthResult> {
    try {
      const user = await this.prisma.user.findUnique({
        where: { email }
      })

      if (!user) {
        return {
          success: false,
          message: 'User not found'
        }
      }

      // Generate password reset token
      const resetToken = crypto.randomBytes(32).toString('hex')
      const expiresAt = new Date()
      expiresAt.setHours(expiresAt.getHours() + 1) // 1 hour expiry for password reset

      // Store reset token
      await this.prisma.passwordReset.create({
        data: {
          userId: user.id,
          token: resetToken,
          expiresAt
        }
      })

      // Send password reset email
      const resetUrl = `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/auth/reset-password?token=${resetToken}`
      
      const emailSent = await this.emailService.sendPasswordResetEmail({
        name: user.name,
        email: user.email,
        resetUrl
      })

      if (!emailSent) {
        return {
          success: false,
          message: 'Failed to send password reset email. Please try again.'
        }
      }

      return {
        success: true,
        message: 'Password reset email sent successfully'
      }
    } catch (error) {
      console.error('Reset password error:', error)
      return {
        success: false,
        message: 'Failed to send password reset email'
      }
    }
  }

  /**
   * Confirm password reset with token
   */
  async confirmPasswordReset(token: string, newPassword: string): Promise<AuthResult> {
    try {
      const resetRecord = await this.prisma.passwordReset.findUnique({
        where: { token },
        include: { user: true }
      })

      if (!resetRecord) {
        return {
          success: false,
          message: 'Invalid reset token'
        }
      }

      if (resetRecord.expiresAt < new Date()) {
        return {
          success: false,
          message: 'Reset token has expired'
        }
      }

      // Hash new password
      const newPasswordHash = await bcrypt.hash(newPassword, this.SALT_ROUNDS)

      // Update password
      await this.prisma.user.update({
        where: { id: resetRecord.userId },
        data: { passwordHash: newPasswordHash }
      })

      // Delete the reset token
      await this.prisma.passwordReset.delete({
        where: { id: resetRecord.id }
      })

      return {
        success: true,
        message: 'Password reset successfully'
      }
    } catch (error) {
      console.error('Confirm password reset error:', error)
      return {
        success: false,
        message: 'Failed to reset password'
      }
    }
  }

  /**
   * Verify JWT token and return user data
   */
  async verifyToken(token: string): Promise<{ id: string; name: string; email: string; role: Role } | null> {
    try {
      const secret = process.env.JWT_SECRET || 'your-secret-key'
      const decoded = jwt.verify(token, secret) as any
      
      // Get user from database to ensure they still exist and get latest data
      const user = await this.prisma.user.findUnique({
        where: { id: decoded.userId },
        select: {
          id: true,
          name: true,
          email: true,
          role: true
        }
      })

      if (!user) {
        return null
      }

      return user
    } catch (error) {
      console.error('Token verification error:', error)
      return null
    }
  }
}
