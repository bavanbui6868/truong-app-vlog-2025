import { NextRequest, NextResponse } from 'next/server';
import { roleService } from '@/lib/services/RoleService';

export async function POST(request: NextRequest) {
  try {
    const { requiredRoles = ['ADMIN'] } = await request.json();
    
    const result = await roleService.checkUserRole(request, requiredRoles);
    
    if (!result.success) {
      return NextResponse.json(
        { 
          success: false, 
          message: result.message 
        },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      user: result.user
    });
  } catch (error) {
    console.error('Role check API error:', error);
    return NextResponse.json(
      { 
        success: false, 
        message: 'Internal server error' 
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const roles = url.searchParams.get('roles')?.split(',') as ('ADMIN' | 'EDITOR' | 'AUTHOR')[] || ['ADMIN'];
    
    const result = await roleService.checkUserRole(request, roles);
    
    if (!result.success) {
      return NextResponse.json(
        { 
          success: false, 
          message: result.message 
        },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      user: result.user
    });
  } catch (error) {
    console.error('Role check API error:', error);
    return NextResponse.json(
      { 
        success: false, 
        message: 'Internal server error' 
      },
      { status: 500 }
    );
  }
}

