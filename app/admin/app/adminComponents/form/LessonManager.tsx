'use client';

import React, { useState } from 'react';
import Button from '../ui/button/Button';
import RichTextEditor from './RichTextEditor';
import InputField from './input/InputField';

export interface Lesson {
  id?: string;
  title: string;
  videoUrl: string;
  content: string;
  order: number;
}

interface LessonManagerProps {
  lessons: Lesson[];
  onChange: (lessons: Lesson[]) => void;
}

export default function LessonManager({ lessons, onChange }: LessonManagerProps) {
  const [localLessons, setLocalLessons] = useState<Lesson[]>(lessons || []);

  const addLesson = () => {
    const newLesson: Lesson = {
      title: '',
      videoUrl: '',
      content: '',
      order: localLessons.length,
    };
    const updated = [...localLessons, newLesson];
    setLocalLessons(updated);
    onChange(updated);
  };

  const updateLesson = (index: number, field: keyof Lesson, value: any) => {
    const updated = [...localLessons];
    updated[index] = { ...updated[index], [field]: value };
    // Reorder lessons
    updated.forEach((lesson, i) => {
      lesson.order = i;
    });
    setLocalLessons(updated);
    onChange(updated);
  };

  const removeLesson = (index: number) => {
    const updated = localLessons.filter((_, i) => i !== index);
    updated.forEach((lesson, i) => {
      lesson.order = i;
    });
    setLocalLessons(updated);
    onChange(updated);
  };

  const moveLesson = (index: number, direction: 'up' | 'down') => {
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === localLessons.length - 1)
    ) {
      return;
    }

    const updated = [...localLessons];
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    [updated[index], updated[newIndex]] = [updated[newIndex], updated[index]];
    updated.forEach((lesson, i) => {
      lesson.order = i;
    });
    setLocalLessons(updated);
    onChange(updated);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <label className="block text-sm font-medium text-gray-900 dark:text-gray-100">
          Lessons
        </label>
        <Button
          onClick={addLesson}
          variant="primary"
          className="text-sm"
        >
          + Thêm Lesson
        </Button>
      </div>

      {localLessons.length === 0 ? (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400 border border-dashed border-gray-300 dark:border-gray-600 rounded-lg">
          Chưa có lesson nào. Nhấn "Thêm Lesson" để bắt đầu.
        </div>
      ) : (
        <div className="space-y-6">
          {localLessons.map((lesson, index) => (
            <div
              key={index}
              className="border border-gray-300 dark:border-gray-600 rounded-lg p-4 bg-gray-50 dark:bg-gray-800"
            >
              <div className="flex justify-between items-start mb-4">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                  Lesson {index + 1}
                </h4>
                <div className="flex gap-2">
                  <Button
                    onClick={() => moveLesson(index, 'up')}
                    disabled={index === 0}
                    variant="outline"
                    className="text-xs px-2 py-1"
                  >
                    ↑
                  </Button>
                  <Button
                    onClick={() => moveLesson(index, 'down')}
                    disabled={index === localLessons.length - 1}
                    variant="outline"
                    className="text-xs px-2 py-1"
                  >
                    ↓
                  </Button>
                  <Button
                    onClick={() => removeLesson(index)}
                    variant="outline"
                    className="text-xs px-2 py-1 text-red-600 hover:text-red-700"
                  >
                    Xóa
                  </Button>
                </div>
              </div>

              <div className="space-y-4">
                <InputField
                  name={`Lesson ${index + 1} - Title`}
                  placeholder="Nhập tiêu đề lesson"
                  defaultValue={lesson.title}
                  onChange={(e) => updateLesson(index, 'title', e.target.value)}
                />

                <InputField
                  name={`Lesson ${index + 1} - Video URL`}
                  placeholder="Nhập URL video (YouTube, Vimeo, etc.)"
                  defaultValue={lesson.videoUrl}
                  onChange={(e) => updateLesson(index, 'videoUrl', e.target.value)}
                />

                <div>
                  <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
                    Nội dung lesson
                  </label>
                  <RichTextEditor
                    value={lesson.content || ''}
                    onChange={(value) => updateLesson(index, 'content', value)}
                    placeholder="Nhập nội dung lesson..."
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

