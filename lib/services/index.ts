// Main service exports
export { BaseService } from './BaseService'
export { PostService } from './PostService'
export { TagService } from './TagService'
export { UserService } from './UserService'
export { AuthService } from './AuthService'
export { EmailService } from './EmailService'

// Type exports
export type { PostNavigation } from './PostService'
export type { TagWithPostCount, TagWithPosts } from './TagService'
export type { UserWithPosts, UserProfile } from './UserService'
export type { LoginCredentials, SignupData, AuthResult, EmailVerification } from './AuthService'
export type { EmailOptions, VerificationEmailData, PasswordResetEmailData } from './EmailService'

// Service instances for easy importing
import { PostService } from './PostService'
import { TagService } from './TagService'
import { UserService } from './UserService'
import { AuthService } from './AuthService'
import { EmailService } from './EmailService'

export const postService = new PostService()
export const tagService = new TagService()
export const userService = new UserService()
export const authService = new AuthService()
export const emailService = new EmailService()
