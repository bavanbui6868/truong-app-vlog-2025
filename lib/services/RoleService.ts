import { NextRequest } from 'next/server';
import { AuthService } from '@/lib/services/AuthService';
import { cookies } from 'next/headers';

export interface UserRole {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'EDITOR' | 'AUTHOR';
}

export interface RoleCheckResult {
  success: boolean;
  user?: UserRole;
  message?: string;
}

export class RoleService {
  private authService: AuthService;

  constructor() {
    this.authService = new AuthService();
  }

  /**
   * Check if user has required role by verifying JWT token
   */
  async checkUserRole(
    request: NextRequest,
    requiredRoles: ('ADMIN' | 'EDITOR' | 'AUTHOR')[] = ['ADMIN']
  ): Promise<RoleCheckResult> {
    try {
      // Get token from cookies
      const cookieStore = await cookies();
      const token = cookieStore.get('auth-token')?.value;

      if (!token) {
        return {
          success: false,
          message: 'No authentication token found'
        };
      }

      // Verify token and get user data
      const user = await this.authService.verifyToken(token);
      console.log('user', user?.role);
      debugger
      
      if (!user) {
        return {
          success: false,
          message: 'Invalid or expired token'
        };
      }

      // Check if user has required role
      if (!requiredRoles.includes(user.role)) {
        return {
          success: false,
          message: `Access denied. Required roles: ${requiredRoles.join(', ')}`
        };
      }

      return {
        success: true,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      };
    } catch (error) {
      console.error('Role check error:', error);
      return {
        success: false,
        message: 'Role verification failed'
      };
    }
  }

  /**
   * Middleware function to protect API routes
   */
  async protectRoute(
    request: NextRequest,
    requiredRoles: ('ADMIN' | 'EDITOR' | 'AUTHOR')[] = ['ADMIN']
  ): Promise<{ success: boolean; user?: UserRole; error?: string }> {
    const result = await this.checkUserRole(request, requiredRoles);
    
    if (!result.success) {
      return {
        success: false,
        error: result.message || 'Access denied'
      };
    }

    return {
      success: true,
      user: result.user
    };
  }
}

// Export singleton instance
export const roleService = new RoleService();

