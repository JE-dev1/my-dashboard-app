'use client';

import { useState } from 'react';
import { WebPage } from '@/types';

interface BookmarkCardProps {
  webpage: WebPage;
  onEdit: (webpage: WebPage) => void;
  onDelete: (id: string) => void;
}

export default function BookmarkCard({ webpage, onEdit, onDelete }: BookmarkCardProps) {
  const [imgError, setImgError] = useState(false);

  let hostname = '';
  try {
    hostname = new URL(webpage.url).hostname;
  } catch {
    hostname = '';
  }

  const faviconUrl =
    webpage.iconUrl && !imgError
      ? webpage.iconUrl
      : `https://www.google.com/s2/favicons?domain=${hostname}&sz=64`;

  return (
    <div className="group relative flex flex-col items-center justify-center gap-2 p-4 bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-md hover:border-blue-200 transition-all cursor-pointer aspect-square">
      {/* 수정/삭제 버튼 */}
      <div className="absolute top-2 right-2 hidden group-hover:flex gap-1 z-10">
        <button
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); onEdit(webpage); }}
          className="p-1 rounded-full bg-white shadow text-gray-400 hover:text-blue-500 transition-colors text-xs"
          title="수정"
        >
          ✏️
        </button>
        <button
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); onDelete(webpage.id); }}
          className="p-1 rounded-full bg-white shadow text-gray-400 hover:text-red-500 transition-colors text-xs"
          title="삭제"
        >
          🗑️
        </button>
      </div>

      <a
        href={webpage.url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex flex-col items-center gap-2 w-full h-full justify-center"
        onClick={(e) => e.stopPropagation()}
        draggable={false}
      >
        <img
          src={faviconUrl}
          alt={webpage.name}
          width={40}
          height={40}
          className="rounded-lg object-contain"
          onError={() => setImgError(true)}
        />
        <span className="text-sm font-medium text-gray-700 text-center line-clamp-2 w-full px-1">
          {webpage.name}
        </span>
        {webpage.memo && (
          <span className="text-xs text-gray-400 text-center line-clamp-1 w-full px-1">
            {webpage.memo}
          </span>
        )}
      </a>
    </div>
  );
}
