'use client';

import React, { useState, useEffect } from 'react';
import PageBreadcrumb from '../../adminComponents/common/PageBreadCrumb';
import ComponentCard from '../../adminComponents/common/ComponentCard';
import Button from '../../adminComponents/ui/button/Button';
import InputField from '../../adminComponents/form/input/InputField';
import { Modal } from '../../adminComponents/ui/modal/index';
import Checkbox from '../../adminComponents/form/input/Checkbox';
import MultiSelect from '../../adminComponents/form/MultiSelect';
import RichTextEditor from '../../adminComponents/form/RichTextEditor';
import LessonManager, { Lesson } from '../../adminComponents/form/LessonManager';

interface Tag {
  id: string;
  name: string;
}

interface Post {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  thumbnail?: string;
  type: 'CONTENT' | 'SERIES';
  level?: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  published: boolean;
  createdAt: string;
  updatedAt: string;
  author: {
    name: string;
    email: string;
  };
  tags: Tag[];
  category?: Category;
  lessons?: Lesson[];
  relatedPosts?: string[];
  previousPost?: string;
  nextPost?: string;
}

interface Category {
  id: string;
  name: string;
}

const initialFormData = {
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  thumbnail: '',
  type: 'CONTENT' as 'CONTENT' | 'SERIES',
  level: '' as '' | 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED',
  published: false,
  tags: [] as string[],
  category: '',
  lessons: [] as Lesson[],
  relatedPosts: [] as string[],
  previousPost: '',
  nextPost: '',
};

export default function PostsManagement() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [formData, setFormData] = useState(initialFormData);

  useEffect(() => {
    fetchPosts();
    fetchCategories();
    fetchTags();
  }, []);

  const fetchPosts = async () => {
    try {
      const response = await fetch('/api/admin/posts');
      if (response.ok) {
        const data = await response.json();
        setPosts(data);
      }
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/admin/categories');
      if (response.ok) {
        const data = await response.json();
        setCategories(data);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchTags = async () => {
    try {
      const response = await fetch('/api/admin/tags');
      if (response.ok) {
        const data = await response.json();
        setTags(data);
      }
    } catch (error) {
      console.error('Error fetching tags:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingPost ? `/api/admin/posts/${editingPost.id}` : '/api/admin/posts';
      const method = editingPost ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          level: formData.level || null,
        }),
      });

      if (response.ok) {
        fetchPosts();
        setShowCreateModal(false);
        setEditingPost(null);
        setFormData(initialFormData);
      } else {
        const error = await response.json();
        alert(`Error: ${error.error || 'Failed to save post'}`);
      }
    } catch (error) {
      console.error('Error saving post:', error);
      alert('Failed to save post. Please try again.');
    }
  };

  const handleEdit = async (post: Post) => {
    // Fetch full post data including lessons and relations
    try {
      const response = await fetch(`/api/admin/posts/${post.id}`);
      if (response.ok) {
        const fullPost = await response.json();
        setEditingPost(fullPost);
        setFormData({
          title: fullPost.title || '',
          slug: fullPost.slug || '',
          excerpt: fullPost.excerpt || '',
          content: fullPost.content || '',
          thumbnail: fullPost.thumbnail || '',
          type: fullPost.type || 'CONTENT',
          level: fullPost.level || '',
          published: fullPost.published || false,
          tags: (fullPost.tags || []).map((t: any) => t.id || t),
          category: fullPost.category?.id || '',
          lessons: fullPost.lessons || [],
          relatedPosts: fullPost.relatedPosts || [],
          previousPost: fullPost.previousPost || '',
          nextPost: fullPost.nextPost || '',
        });
        setShowCreateModal(true);
      } else {
        // Fallback to basic edit
        setEditingPost(post);
        setFormData({
          ...initialFormData,
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt || '',
          content: post.content,
          thumbnail: post.thumbnail || '',
          type: post.type || 'CONTENT',
          level: post.level || '',
          published: post.published,
          tags: (post.tags || []).map((t: any) => t.id || t),
          category: post.category?.id || '',
        });
        setShowCreateModal(true);
      }
    } catch (error) {
      console.error('Error fetching post details:', error);
      // Fallback to basic edit
      setEditingPost(post);
      setFormData({
        ...initialFormData,
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt || '',
        content: post.content,
        thumbnail: post.thumbnail || '',
        type: post.type || 'CONTENT',
        level: post.level || '',
        published: post.published,
        tags: (post.tags || []).map((t: any) => t.id || t),
        category: post.category?.id || '',
      });
      setShowCreateModal(true);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Bạn có chắc chắn muốn xóa bài viết này?')) {
      try {
        const response = await fetch(`/api/admin/posts/${id}`, {
          method: 'DELETE',
        });
        if (response.ok) {
          fetchPosts();
        }
      } catch (error) {
        console.error('Error deleting post:', error);
      }
    }
  };

  const resetForm = () => {
    setFormData(initialFormData);
    setEditingPost(null);
  };

  return (
    <div className="mx-auto max-w-screen-2xl p-4 md:p-6 2xl:p-10">
      <PageBreadcrumb pageTitle="Quản lý bài viết" />

      <ComponentCard title="">
        <div className="mb-6 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Tất cả bài viết</h2>
          <Button
            onClick={() => {
              resetForm();
              setShowCreateModal(true);
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            Thêm mới bài viết
          </Button>
        </div>

        {loading ? (
          <div className="text-center py-8">Đang tải...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Title
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Loại
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Author
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {posts.map((post) => (
                  <tr key={post.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900 dark:text-gray-100">{post.title}</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">{post.slug}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        post.type === 'SERIES'
                          ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
                          : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                      }`}>
                        {post.type === 'SERIES' ? 'Series' : 'Content'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                      {post.author?.name || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        post.published
                          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                          : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                      }`}>
                        {post.published ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <Button
                        onClick={() => handleEdit(post)}
                        variant="outline"
                        className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300 mr-3 bg-transparent border-none p-0"
                      >
                        Sửa
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => handleDelete(post.id)}
                        className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 bg-transparent border-none p-0"
                      >
                        Xóa
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </ComponentCard>

      {/* Create/Edit Modal */}
      <Modal
        isFullscreen={true}
        isOpen={showCreateModal}
        onClose={() => {
          setShowCreateModal(false);
          resetForm();
        }}
      >
        <form
          className="space-y-4 fixed top-0 left-0 flex flex-col justify-between w-full h-screen p-6 overflow-x-hidden overflow-y-auto bg-white dark:bg-gray-900 lg:p-10"
          onSubmit={handleSubmit}
        >
          <div className="space-y-6">
            {/* Post Type */}
            <div>
              <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
                Loại bài viết *
              </label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value as 'CONTENT' | 'SERIES' })}
                className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                required
              >
                <option value="CONTENT">Content</option>
                <option value="SERIES">Series</option>
              </select>
            </div>

            {/* Basic Fields */}
            <InputField
              name="Title *"
              placeholder="Nhập tiêu đề bài viết"
              defaultValue={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />
            <InputField
              name="Slug *"
              placeholder="Nhập slug bài viết"
              defaultValue={formData.slug}
              onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
              required
            />
            <InputField
              name="Thumbnail URL"
              placeholder="Nhập URL thumbnail"
              defaultValue={formData.thumbnail}
              onChange={(e) => setFormData({ ...formData, thumbnail: e.target.value })}
            />

            {/* Level */}
            <div>
              <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
                Level
              </label>
              <select
                value={formData.level}
                onChange={(e) => setFormData({ ...formData, level: e.target.value as any })}
                className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="">Chọn level</option>
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
              </select>
            </div>

            {/* Content Editor - Only for CONTENT type */}
            {formData.type === 'CONTENT' && (
              <div>
                <label htmlFor="post-content" className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
                  Nội dung bài viết *
                </label>
                <RichTextEditor
                  value={formData.content}
                  onChange={(value) => setFormData({ ...formData, content: value })}
                  placeholder="Nhập nội dung bài viết..."
                />
              </div>
            )}

            {/* Lessons Manager - Only for SERIES type */}
            {formData.type === 'SERIES' && (
              <LessonManager
                lessons={formData.lessons}
                onChange={(lessons) => setFormData({ ...formData, lessons })}
              />
            )}

            {/* Related Posts - Only for CONTENT type */}
            {formData.type === 'CONTENT' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
                    Bài viết liên quan (nhiều)
                  </label>
                  <MultiSelect
                    label=""
                    options={posts
                      .filter((p) => p.id !== editingPost?.id && p.type === 'CONTENT')
                      .map((post) => ({
                        value: post.id,
                        text: post.title,
                        selected: formData.relatedPosts.includes(post.id),
                      }))}
                    defaultSelected={formData.relatedPosts}
                    onChange={(selected: string[]) => {
                      setFormData({ ...formData, relatedPosts: selected });
                    }}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
                    Bài viết trước (trong chuỗi)
                  </label>
                  <select
                    value={formData.previousPost}
                    onChange={(e) => setFormData({ ...formData, previousPost: e.target.value })}
                    className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="">Không có</option>
                    {posts
                      .filter((p) => p.id !== editingPost?.id && p.type === 'CONTENT')
                      .map((post) => (
                        <option key={post.id} value={post.id}>
                          {post.title}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
                    Bài viết tiếp theo (trong chuỗi)
                  </label>
                  <select
                    value={formData.nextPost}
                    onChange={(e) => setFormData({ ...formData, nextPost: e.target.value })}
                    className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="">Không có</option>
                    {posts
                      .filter((p) => p.id !== editingPost?.id && p.type === 'CONTENT')
                      .map((post) => (
                        <option key={post.id} value={post.id}>
                          {post.title}
                        </option>
                      ))}
                  </select>
                </div>
              </>
            )}

            {/* Tags */}
            <div>
              <label htmlFor="post-tags" className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
                Tags
              </label>
              <MultiSelect
                label=""
                options={tags.map((tag) => ({
                  value: tag.id,
                  text: tag.name,
                  selected: formData.tags.includes(tag.id),
                }))}
                defaultSelected={formData.tags}
                onChange={(selected: string[]) => {
                  setFormData({ ...formData, tags: selected });
                }}
              />
            </div>

            {/* Category */}
            <div>
              <label htmlFor="post-category" className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
                Category
              </label>
              <select
                id="post-category"
                name="category"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="">Chọn danh mục</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Published */}
            <div className="flex items-center">
              <Checkbox
                checked={formData.published}
                onChange={(checked) => setFormData({ ...formData, published: checked })}
              />
              <label className="ml-2 block text-sm text-gray-900 dark:text-gray-100">Published</label>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200 dark:border-gray-700">
            <Button
              variant="outline"
              onClick={() => {
                setShowCreateModal(false);
                resetForm();
              }}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              Hủy
            </Button>
            <Button
              type="submit"
              variant="primary"
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              {editingPost ? 'Cập nhật' : 'Thêm mới'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
