import { BaseService } from './BaseService'
import { Role } from '@prisma/client'

export interface UserWithPosts {
  id: string
  email: string
  name: string
  avatar: string | null
  role: Role
  bio: string | null
  socialLinks: any
  createdAt: Date
  updatedAt: Date
  posts: Array<{
    id: string
    title: string
    slug: string
    status: string
    publishedAt: Date | null
    createdAt: Date
  }>
}

export interface UserProfile {
  id: string
  name: string
  email: string
  avatar: string | null
  bio: string | null
  socialLinks: any
  role: Role
}

export class UserService extends BaseService {
  /**
   * Get user by ID
   */
  async getUserById(id: string): Promise<UserProfile | null> {
    return this.safeExecute(
      () => this.prisma.user.findUnique({
        where: { id },
        select: {
          id: true,
          name: true,
          email: true,
          avatar: true,
          bio: true,
          socialLinks: true,
          role: true,
          createdAt: true,
          updatedAt: true
        }
      }),
      'getUserById'
    )
  }

  /**
   * Get user by email
   */
  async getUserByEmail(email: string): Promise<UserProfile | null> {
    return this.safeExecute(
      () => this.prisma.user.findUnique({
        where: { email },
        select: {
          id: true,
          name: true,
          email: true,
          avatar: true,
          bio: true,
          socialLinks: true,
          role: true,
          createdAt: true,
          updatedAt: true
        }
      }),
      'getUserByEmail'
    )
  }

  /**
   * Get user with posts
   */
  async getUserWithPosts(id: string): Promise<UserWithPosts | null> {
    return this.safeExecute(
      () => this.prisma.user.findUnique({
        where: { id },
        include: {
          posts: {
            select: {
              id: true,
              title: true,
              slug: true,
              status: true,
              publishedAt: true,
              createdAt: true
            },
            orderBy: {
              createdAt: 'desc'
            }
          }
        }
      }),
      'getUserWithPosts'
    )
  }

  /**
   * Get all users
   */
  async getAllUsers(): Promise<UserProfile[]> {
    return this.safeExecute(
      () => this.prisma.user.findMany({
        select: {
          id: true,
          name: true,
          email: true,
          avatar: true,
          bio: true,
          socialLinks: true,
          role: true,
          createdAt: true,
          updatedAt: true
        },
        orderBy: {
          createdAt: 'desc'
        }
      }),
      'getAllUsers'
    )
  }

  /**
   * Get users by role
   */
  async getUsersByRole(role: Role): Promise<UserProfile[]> {
    return this.safeExecute(
      () => this.prisma.user.findMany({
        where: { role },
        select: {
          id: true,
          name: true,
          email: true,
          avatar: true,
          bio: true,
          socialLinks: true,
          role: true,
          createdAt: true,
          updatedAt: true
        },
        orderBy: {
          createdAt: 'desc'
        }
      }),
      'getUsersByRole'
    )
  }

  /**
   * Create new user
   */
  async createUser(userData: {
    email: string
    passwordHash: string
    name: string
    avatar?: string
    role?: Role
    bio?: string
    socialLinks?: any
  }) {
    return this.safeExecute(
      () => this.prisma.user.create({
        data: userData,
        select: {
          id: true,
          name: true,
          email: true,
          avatar: true,
          bio: true,
          socialLinks: true,
          role: true,
          createdAt: true,
          updatedAt: true
        }
      }),
      'createUser'
    )
  }

  /**
   * Update user
   */
  async updateUser(id: string, userData: {
    name?: string
    avatar?: string
    bio?: string
    socialLinks?: any
    role?: Role
  }) {
    return this.safeExecute(
      () => this.prisma.user.update({
        where: { id },
        data: userData,
        select: {
          id: true,
          name: true,
          email: true,
          avatar: true,
          bio: true,
          socialLinks: true,
          role: true,
          createdAt: true,
          updatedAt: true
        }
      }),
      'updateUser'
    )
  }

  /**
   * Delete user
   */
  async deleteUser(id: string) {
    return this.safeExecute(
      () => this.prisma.user.delete({
        where: { id }
      }),
      'deleteUser'
    )
  }

  /**
   * Check if user exists by email
   */
  async userExists(email: string): Promise<boolean> {
    const user = await this.getUserByEmail(email)
    return user !== null
  }

  /**
   * Get user count
   */
  async getUserCount(): Promise<number> {
    return this.safeExecute(
      () => this.prisma.user.count(),
      'getUserCount'
    )
  }

  /**
   * Transform user for frontend display
   */
  transformUserForFrontend(user: UserProfile) {
    return {
      name: user.name,
      avatar: user.avatar || '',
      occupation: '',
      company: '',
      email: '',
      twitter: '',
      linkedin: '',
      github: '',
      bio: user.bio || ''
    }
  }
}
