'use client';

import React, { useState, useEffect } from 'react';
import Link from '@/components/Link';

interface Lesson {
  id: string;
  title: string;
  videoUrl?: string;
  content?: string;
  order: number;
}

interface SeriesPostProps {
  lessons: Lesson[];
  postSlug: string;
}

export default function SeriesPost({ lessons, postSlug }: SeriesPostProps) {
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(lessons.length > 0 ? lessons[0] : null);

  // Debug: Log lessons data
  React.useEffect(() => {
    console.log('SeriesPost received lessons:', lessons);
    if (selectedLesson) {
      console.log('Selected lesson:', selectedLesson);
      console.log('Selected lesson videoUrl:', selectedLesson.videoUrl);
    }
  }, [lessons, selectedLesson]);

  const getVideoId = (url?: string): string | null => {
    if (!url || typeof url !== 'string') {
      console.log('Invalid URL:', url);
      return null;
    }
    
    // Trim whitespace
    const cleanUrl = url.trim();
    console.log('Extracting video ID from:', cleanUrl);
    
    // YouTube - various formats
    const youtubePatterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^"&?\/\s]{11})/, // Standard and short links
      /youtube\.com\/embed\/([^"&?\/\s]{11})/, // Embed links
      /youtube\.com\/v\/([^"&?\/\s]{11})/, // /v/ format
    ];
    
    for (const pattern of youtubePatterns) {
      const match = cleanUrl.match(pattern);
      if (match && match[1]) {
        console.log('YouTube ID found:', match[1]);
        return match[1];
      }
    }
    
    // Vimeo
    const vimeoPatterns = [
      /vimeo\.com\/(\d+)/, // Standard: vimeo.com/123456789
      /vimeo\.com\/.*\/(\d+)/, // Album format: vimeo.com/album/123456/video/789
      /player\.vimeo\.com\/video\/(\d+)/, // Player embed
    ];
    
    for (const pattern of vimeoPatterns) {
      const match = cleanUrl.match(pattern);
      if (match && match[1]) {
        console.log('Vimeo ID found:', match[1]);
        return match[1];
      }
    }
    
    console.log('No video ID extracted from URL:', cleanUrl);
    return null;
  };

  const renderVideo = (lesson: Lesson) => {
    if (!lesson.videoUrl) {
      console.log('No videoUrl for lesson:', lesson);
      return null;
    }

    console.log('Rendering video for lesson:', lesson.title, 'URL:', lesson.videoUrl);

    const videoId = getVideoId(lesson.videoUrl);
    
    if (!videoId) {
      console.log('Could not extract video ID from URL:', lesson.videoUrl);
    }
    
    if (videoId) {
      // Check if YouTube or Vimeo
      if (lesson.videoUrl.includes('youtube') || lesson.videoUrl.includes('youtu.be')) {
        // Use youtube-nocookie.com for privacy and better embedding support
        const embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1`;
        
        return (
          <div className="aspect-video w-full mb-6 relative bg-gray-900 rounded-lg overflow-hidden">
            <iframe
              src={embedUrl}
              title={lesson.title}
              className="w-full h-full rounded-lg"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
            />
            {/* Fallback link if embed is blocked */}
            {/* <div className="absolute inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50 opacity-0 hover:opacity-100 transition-opacity">
              <a
                href={lesson.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium"
              >
                Xem trên YouTube ↗
              </a>
            </div> */}
          </div>
        );
      } else if (lesson.videoUrl.includes('vimeo')) {
        return (
          <div className="aspect-video w-full mb-6 relative bg-gray-900 rounded-lg overflow-hidden">
            <iframe
              src={`https://player.vimeo.com/video/${videoId}?title=0&byline=0&portrait=0`}
              title={lesson.title}
              className="w-full h-full rounded-lg"
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
            />
            {/* Fallback link if embed is blocked */}
            <div className="absolute inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50 opacity-0 hover:opacity-100 transition-opacity">
              <a
                href={lesson.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
              >
                Xem trên Vimeo ↗
              </a>
            </div>
          </div>
        );
      }
    }

    // Fallback: show URL as a card
    return (
      <div className="mb-6 p-6 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
          Video URL không thể embed tự động. Vui lòng click vào link bên dưới để xem video.
        </p>
        <a
          href={lesson.videoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Xem video trên trang gốc
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </a>
        <p className="mt-2 text-xs text-gray-500 dark:text-gray-500 break-all">{lesson.videoUrl}</p>
      </div>
    );
  };

  if (lessons.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500 dark:text-gray-400">
        <p>Series này chưa có lesson nào.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Lessons Sidebar */}
      <div className="lg:col-span-1">
        <div className="sticky top-4">
          <h3 className="text-xl font-bold mb-4 text-gray-900 dark:text-gray-100">
            Danh sách Lessons
          </h3>
          <div className="space-y-2 max-h-[600px] overflow-y-auto">
            {lessons.map((lesson, index) => (
              <button
                key={lesson.id || index}
                onClick={() => setSelectedLesson(lesson)}
                className={`w-full text-left p-4 rounded-lg border transition-all ${
                  selectedLesson?.id === lesson.id || 
                  (selectedLesson && !selectedLesson.id && selectedLesson.order === lesson.order)
                    ? 'bg-blue-50 dark:bg-blue-900 border-blue-500 text-blue-700 dark:text-blue-300'
                    : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 hover:border-blue-300 dark:hover:border-blue-600'
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-sm font-semibold">
                    {lesson.order + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">{lesson.title}</p>
                    {lesson.videoUrl && (
                      <span className="text-xs text-gray-500 dark:text-gray-400 mt-1 block">
                        📹 Có video
                      </span>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Lesson Content */}
      <div className="lg:col-span-2">
        {selectedLesson ? (
          <article className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-gray-100">
              {selectedLesson.title}
            </h2>

            {/* Video */}
            {renderVideo(selectedLesson)}

            {/* Content */}
            {selectedLesson.content && (
              <div className="prose max-w-none dark:prose-invert">
                <div dangerouslySetInnerHTML={{ __html: selectedLesson.content }} />
              </div>
            )}

            {!selectedLesson.videoUrl && !selectedLesson.content && (
              <p className="text-gray-500 dark:text-gray-400 italic">
                Lesson này chưa có nội dung.
              </p>
            )}

            {/* Navigation */}
            <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 flex justify-between">
              <button
                onClick={() => {
                  const currentIndex = lessons.findIndex(
                    (l) => l.id === selectedLesson.id || 
                    (!selectedLesson.id && l.order === selectedLesson.order)
                  );
                  if (currentIndex > 0) {
                    setSelectedLesson(lessons[currentIndex - 1]);
                  }
                }}
                disabled={lessons.findIndex(
                  (l) => l.id === selectedLesson.id || 
                  (!selectedLesson.id && l.order === selectedLesson.order)
                ) === 0}
                className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300 dark:hover:bg-gray-600"
              >
                ← Lesson trước
              </button>
              <button
                onClick={() => {
                  const currentIndex = lessons.findIndex(
                    (l) => l.id === selectedLesson.id || 
                    (!selectedLesson.id && l.order === selectedLesson.order)
                  );
                  if (currentIndex < lessons.length - 1) {
                    setSelectedLesson(lessons[currentIndex + 1]);
                  }
                }}
                disabled={lessons.findIndex(
                  (l) => l.id === selectedLesson.id || 
                  (!selectedLesson.id && l.order === selectedLesson.order)
                ) === lessons.length - 1}
                className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300 dark:hover:bg-gray-600"
              >
                Lesson tiếp →
              </button>
            </div>
          </article>
        ) : (
          <div className="text-center py-12 text-gray-500 dark:text-gray-400">
            <p>Chọn một lesson để xem.</p>
          </div>
        )}
      </div>
    </div>
  );
}

