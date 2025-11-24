import { NextRequest, NextResponse } from 'next/server';
import { PostService } from '@/lib/services/PostService';
import { roleService } from '@/lib/services/RoleService';

const postService = new PostService();

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    // Check admin role
    const roleCheck = await roleService.checkUserRole(request, ['ADMIN', 'EDITOR']);
    if (!roleCheck.success) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const post = await postService.getPostById(params.id);

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    return NextResponse.json(post);
  } catch (error) {
    console.error('Error fetching post:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    // Check admin role
    const roleCheck = await roleService.checkUserRole(request, ['ADMIN', 'EDITOR']);
    if (!roleCheck.success) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const {
      title,
      slug,
      excerpt,
      content,
      thumbnail,
      type,
      level,
      published,
      tags,
      category,
      lessons,
      relatedPosts,
      previousPost,
      nextPost,
    } = body;

    const post = await postService.updatePost(params.id, {
      title,
      slug,
      excerpt,
      content,
      thumbnail,
      type,
      level,
      published,
      tags,
      category,
      lessons,
      relatedPosts,
      previousPost,
      nextPost,
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    return NextResponse.json(post);
  } catch (error) {
    console.error('Error updating post:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    // Check admin role
    const roleCheck = await roleService.checkUserRole(request, ['ADMIN', 'EDITOR']);
    if (!roleCheck.success) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const success = await postService.deletePost(params.id);
    if (!success) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting post:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
