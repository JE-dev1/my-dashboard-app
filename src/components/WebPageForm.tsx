'use client';

import { useState, useEffect } from 'react';
import { WebPage, CreateWebPageInput } from '@/types';
import { isValidUrl } from '@/lib/validation';

const CATEGORIES = ['업무', '개인', '자료조사', '기타'];

interface WebPageFormProps {
  webpage?: WebPage | null;
  onSave: (data: CreateWebPageInput) => Promise<void>;
  onClose: () => void;
}

export default function WebPageForm({ webpage, onSave, onClose }: WebPageFormProps) {
  const [name, setName] = useState(webpage?.name ?? '');
  const [url, setUrl] = useState(webpage?.url ?? '');
  const [iconUrl, setIconUrl] = useState(webpage?.iconUrl ?? '');
  const [category, setCategory] = useState(webpage?.category ?? '');
  const [memo, setMemo] = useState(webpage?.memo ?? '');
  const [urlError, setUrlError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setName(webpage?.name ?? '');
    setUrl(webpage?.url ?? '');
    setIconUrl(webpage?.iconUrl ?? '');
    setCategory(webpage?.category ?? '');
    setMemo(webpage?.memo ?? '');
    setUrlError('');
  }, [webpage]);

  function validateUrl(value: string) {
    if (!value) {
      setUrlError('URL을 입력해주세요.');
    } else if (!isValidUrl(value)) {
      setUrlError('http:// 또는 https://로 시작하는 유효한 URL을 입력해주세요.');
    } else {
      setUrlError('');
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !isValidUrl(url)) {
      validateUrl(url);
      return;
    }
    setSaving(true);
    try {
      await onSave({
        name: name.trim(),
        url,
        iconUrl: iconUrl || undefined,
        category: category || undefined,
        memo: memo || undefined,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  }

  const inputClass = 'w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
        <h2 className="text-lg font-semibold text-gray-900 mb-5">
          {webpage ? '웹페이지 수정' : '웹페이지 추가'}
        </h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              이름 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="예: Google 검색"
              maxLength={100}
              required
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              URL <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={url}
              onChange={(e) => { setUrl(e.target.value); validateUrl(e.target.value); }}
              onBlur={() => validateUrl(url)}
              placeholder="https://example.com"
              required
              className={`w-full px-3 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                urlError ? 'border-red-400' : 'border-gray-200'
              }`}
            />
            {urlError && <p className="mt-1 text-xs text-red-500">{urlError}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              카테고리 <span className="text-gray-400 font-normal">(선택)</span>
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={inputClass}
            >
              <option value="">카테고리 없음</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              메모 <span className="text-gray-400 font-normal">(선택)</span>
            </label>
            <textarea
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              placeholder="간단한 메모를 입력하세요"
              maxLength={200}
              rows={2}
              className={`${inputClass} resize-none`}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              아이콘 URL <span className="text-gray-400 font-normal">(선택)</span>
            </label>
            <input
              type="text"
              value={iconUrl}
              onChange={(e) => setIconUrl(e.target.value)}
              placeholder="https://example.com/icon.png"
              className={inputClass}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={saving || !!urlError}
              className="flex-1 py-2 rounded-xl bg-blue-500 text-white hover:bg-blue-600 disabled:opacity-50 transition-colors"
            >
              {saving ? '저장 중...' : '저장'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
