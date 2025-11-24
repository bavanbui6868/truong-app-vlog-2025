// types/api.ts
export interface CreatePostRequest {
  title: string
  content: string
  excerpt?: string
  featuredImage?: string
  images?: string[]
  status: 'draft' | 'published' | 'archived'
  publishedAt?: string
  tags: string[]
  categories?: string[]
}

export interface UpdatePostRequest extends Partial<CreatePostRequest> {
  id: string
}

export interface PostResponse {
  id: string
  title: string
  slug: string
  content: string
  excerpt?: string
  featuredImage?: string
  images?: string[]
  status: 'draft' | 'published' | 'archived'
  publishedAt?: string
  createdAt: string
  updatedAt: string
  author: {
    id: string
    name: string
    avatar?: string
  }
  tags: Array<{
    id: string
    name: string
    slug: string
    color?: string
  }>
  categories?: Array<{
    id: string
    name: string
    slug: string
  }>
  readingTime?: number
  viewCount: number
}

export interface CreateTagRequest {
  name: string
  description?: string
  color?: string
}

export interface TagResponse {
  id: string
  name: string
  slug: string
  description?: string
  color?: string
  createdAt: string
  postCount: number
}

export interface CreateCommentRequest {
  postId: string
  authorName: string
  authorEmail: string
  content: string
  parentId?: string
}

export interface CommentResponse {
  id: string
  authorName: string
  authorEmail: string
  content: string
  status: 'pending' | 'approved' | 'spam' | 'rejected'
  createdAt: string
  updatedAt: string
  replies?: CommentResponse[]
}

export interface UserResponse {
  id: string
  email: string
  name: string
  avatar?: string
  role: 'ADMIN' | 'EDITOR' | 'AUTHOR'
  bio?: string
  socialLinks?: Record<string, string>
  createdAt: string
  updatedAt: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  user: UserResponse
  token: string
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
    hasNext: boolean
    hasPrev: boolean
  }
}

export interface MediaResponse {
  id: string
  filename: string
  originalName: string
  url: string
  mimeType: string
  size: number
  altText?: string
  createdAt: string
}

export interface CreateUserRequest {
  email: string
  password: string
  name: string
  role: 'ADMIN' | 'EDITOR' | 'AUTHOR'
  bio?: string
  socialLinks?: Record<string, string>
}

export interface UpdateUserRequest extends Partial<CreateUserRequest> {
  id: string
}

export interface SettingsResponse {
  siteName: string
  siteDescription: string
  siteUrl: string
  contactEmail: string
  socialLinks: Record<string, string>
  seoSettings: {
    metaTitle: string
    metaDescription: string
    metaKeywords: string[]
  }
  analytics: {
    googleAnalyticsId?: string
    umamiWebsiteId?: string
  }
  comments: {
    enabled: boolean
    moderation: boolean
    provider: 'giscus' | 'utterances' | 'disqus'
  }
  newsletter: {
    enabled: boolean
    provider: 'mailchimp' | 'buttondown' | 'convertkit'
  }
}
