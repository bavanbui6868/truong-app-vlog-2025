import { NextRequest, NextResponse } from 'next/server';
import { CategoryService } from '@/lib/services/CategoryService';
import { roleService } from '@/lib/services/RoleService';

const categoryService = new CategoryService();

export async function GET(request: NextRequest) {
  try {
    // Check admin role
    const roleCheck = await roleService.checkUserRole(request, ['ADMIN', 'EDITOR']);
    if (!roleCheck.success) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const categories = await categoryService.getAllCategories();
    return NextResponse.json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}