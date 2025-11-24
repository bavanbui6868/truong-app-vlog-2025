import { NextRequest, NextResponse } from 'next/server';
import { TagService } from '@/lib/services/TagService';
import { roleService } from '@/lib/services/RoleService';

const tagService = new TagService();

export async function GET(request: NextRequest) {
  try {
    // Check admin role
    const roleCheck = await roleService.checkUserRole(request, ['ADMIN', 'EDITOR']);
    if (!roleCheck.success) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const tags = await tagService.getAllTags();
    return NextResponse.json(tags);
  } catch (error) {
    console.error('Error fetching tags:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    // Check admin role
    const roleCheck = await roleService.checkUserRole(request, ['ADMIN', 'EDITOR']);
    if (!roleCheck.success) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { name, slug, description, color } = body;

    const tag = await tagService.createTag({
      name,
      slug,
      description,
      color,
    });

    return NextResponse.json(tag, { status: 201 });
  } catch (error) {
    console.error('Error creating tag:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
