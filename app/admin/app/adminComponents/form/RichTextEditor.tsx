'use client';

import React, { useMemo, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import 'react-quill/dist/quill.snow.css';

// Dynamically import ReactQuill with polyfill loaded first
const ReactQuill = dynamic(
  async () => {
    // Load polyfill before react-quill - ensures findDOMNode is available
    if (typeof window !== 'undefined') {
      await import('../../../../../lib/utils/react-polyfill');
    }
    return (await import('react-quill')).default;
  },
  { 
    ssr: false,
    loading: () => <div className="min-h-[300px] border border-gray-300 rounded-lg p-4">Loading editor...</div>
  }
);

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export default function RichTextEditor({
  value,
  onChange,
  placeholder = 'Nhập nội dung bài viết...',
  className = '',
}: RichTextEditorProps) {
  const [isMounted, setIsMounted] = useState(false);

  const modules = useMemo(
    () => ({
      toolbar: [
        [{ header: [1, 2, 3, 4, 5, 6, false] }],
        ['bold', 'italic', 'underline', 'strike'],
        [{ list: 'ordered' }, { list: 'bullet' }],
        [{ indent: '-1' }, { indent: '+1' }],
        [{ align: [] }],
        ['link', 'image', 'video'],
        ['blockquote', 'code-block'],
        [{ color: [] }, { background: [] }],
        ['clean'],
      ],
    }),
    []
  );

  const formats = [
    'header',
    'bold',
    'italic',
    'underline',
    'strike',
    'list',
    'bullet',
    'indent',
    'align',
    'link',
    'image',
    'video',
    'blockquote',
    'code-block',
    'color',
    'background',
  ];

  // Ensure component is mounted client-side only
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Add custom styles
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      .rich-text-editor-wrapper .ql-container {
        min-height: 300px;
        font-size: 16px;
        color: #1f2937;
      }
      .rich-text-editor-wrapper .ql-editor {
        min-height: 300px;
      }
      .rich-text-editor-wrapper .ql-toolbar {
        border-top: 1px solid #e5e7eb;
        border-left: 1px solid #e5e7eb;
        border-right: 1px solid #e5e7eb;
        border-bottom: none;
        border-radius: 8px 8px 0 0;
        background: #f9fafb;
      }
      .rich-text-editor-wrapper .ql-container {
        border-bottom: 1px solid #e5e7eb;
        border-left: 1px solid #e5e7eb;
        border-right: 1px solid #e5e7eb;
        border-top: none;
        border-radius: 0 0 8px 8px;
      }
      .rich-text-editor-wrapper .ql-editor.ql-blank::before {
        color: #9ca3af;
        font-style: normal;
      }
      .dark .rich-text-editor-wrapper .ql-container {
        color: #f3f4f6;
        background: #1f2937;
      }
      .dark .rich-text-editor-wrapper .ql-toolbar {
        background: #111827;
        border-color: #374151;
      }
      .dark .rich-text-editor-wrapper .ql-container {
        border-color: #374151;
        background: #1f2937;
      }
      .dark .rich-text-editor-wrapper .ql-stroke {
        stroke: #9ca3af;
      }
      .dark .rich-text-editor-wrapper .ql-fill {
        fill: #9ca3af;
      }
      .dark .rich-text-editor-wrapper .ql-picker-label {
        color: #9ca3af;
      }
      .dark .rich-text-editor-wrapper .ql-editor {
        color: #f3f4f6;
      }
    `;
    document.head.appendChild(style);
    return () => {
      if (document.head.contains(style)) {
        document.head.removeChild(style);
      }
    };
  }, []);

  if (!isMounted) {
    return (
      <div className={`rich-text-editor-wrapper ${className}`}>
        <div className="min-h-[300px] border border-gray-300 rounded-lg p-4 bg-white dark:bg-gray-800">
          Loading editor...
        </div>
      </div>
    );
  }

  return (
    <div className={`rich-text-editor-wrapper ${className}`}>
      <ReactQuill
        theme="snow"
        value={value}
        onChange={onChange}
        modules={modules}
        formats={formats}
        placeholder={placeholder}
        className="bg-white dark:bg-gray-800"
      />
    </div>
  );
}
