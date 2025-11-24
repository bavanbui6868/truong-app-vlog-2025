import { NextRequest } from 'next/server';
import jwt from 'jsonwebtoken';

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

export class MiddlewareRoleService {
  /**
   * Check if user has required role by verifying JWT token
   * Lightweight version for middleware use (no database calls)
   */
  async checkUserRole(
    request: NextRequest,
    requiredRoles: ('ADMIN' | 'EDITOR' | 'AUTHOR')[] = ['ADMIN']
  ): Promise<RoleCheckResult> {
    try {
      // Get token from cookies
      const token = request.cookies.get('auth-token')?.value;

      if (!token) {
        return {
          success: false,
          message: 'No authentication token found'
        };
      }

      // Verify token using JWT_SECRET
      const jwtSecret = process.env.JWT_SECRET;
      if (!jwtSecret) {
        return {
          success: false,
          message: 'JWT secret not configured'
        };
      }

      const decoded = jwt.verify(token, jwtSecret) as any;
      
      if (!decoded || !decoded.userId || !decoded.role) {
        return {
          success: false,
          message: 'Invalid token payload'
        };
      }

      // Check if user has required role
      if (!requiredRoles.includes(decoded.role)) {
        return {
          success: false,
          message: `Access denied. Required roles: ${requiredRoles.join(', ')}`
        };
      }

      return {
        success: true,
        user: {
          id: decoded.userId,
          name: decoded.name || '',
          email: decoded.email || '',
          role: decoded.role
        }
      };
    } catch (error) {
      console.error('Role check error:', error);
      return {
        success: false,
        message: 'Invalid or expired token'
      };
    }
  }
}

// Export singleton instance
export const middlewareRoleService = new MiddlewareRoleService();
