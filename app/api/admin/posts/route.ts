import { NextRequest, NextResponse } from 'next/server';
import { PostService } from '@/lib/services/PostService';
import { roleService } from '@/lib/services/RoleService';

const postService = new PostService();

export async function GET(request: NextRequest) {
  try {
    // Check admin role
    const roleCheck = await roleService.checkUserRole(request, ['ADMIN', 'EDITOR']);
    if (!roleCheck.success) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const posts = await postService.getAllPosts();
    return NextResponse.json(posts);
  } catch (error) {
    console.error('Error fetching posts:', error);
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

    const post = await postService.createPost({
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
      authorId: roleCheck.user!.id,
    });

    return NextResponse.json(post, { status: 201 });
  } catch (error) {
    console.error('Error creating post:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
