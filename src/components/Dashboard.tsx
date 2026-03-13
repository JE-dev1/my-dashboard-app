'use client';

import { useState, useCallback, useRef } from 'react';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
} from '@dnd-kit/sortable';
import { WebPage, CreateWebPageInput } from '@/types';
import SortableBookmarkCard from './SortableBookmarkCard';
import WebPageForm from './WebPageForm';
import ConfirmDialog from './ConfirmDialog';
import AdBanner from './AdBanner';
import CategoryFilter from './CategoryFilter';
import Toast, { ToastMessage } from './Toast';

interface DashboardProps {
  initialWebpages: WebPage[];
}

export default function Dashboard({ initialWebpages }: DashboardProps) {
  const [webpages, setWebpages] = useState<WebPage[]>(initialWebpages);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingWebpage, setEditingWebpage] = useState<WebPage | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('전체');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const reorderTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 5 } })
  );

  const addToast = useCallback((message: string, type: 'success' | 'error') => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { id, message, type }]);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    setWebpages((prev) => {
      const oldIndex = prev.findIndex((w) => w.id === active.id);
      const newIndex = prev.findIndex((w) => w.id === over.id);
      const reordered = arrayMove(prev, oldIndex, newIndex).map((w, i) => ({
        ...w,
        order: i,
      }));

      // debounce: 300ms 후 API 호출
      if (reorderTimer.current) clearTimeout(reorderTimer.current);
      reorderTimer.current = setTimeout(() => {
        fetch('/api/webpages/reorder', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items: reordered.map((w) => ({ id: w.id, order: w.order })),
          }),
        }).catch(() => addToast('순서 저장에 실패했습니다.', 'error'));
      }, 300);

      return reordered;
    });
  }

  async function handleSave(data: CreateWebPageInput) {
    if (editingWebpage) {
      const res = await fetch(`/api/webpages/${editingWebpage.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json();
        addToast(err.error ?? '수정에 실패했습니다.', 'error');
        throw new Error(err.error);
      }
      const updated: WebPage = await res.json();
      setWebpages((prev) => prev.map((w) => (w.id === updated.id ? updated : w)));
      addToast('수정되었습니다.', 'success');
    } else {
      const res = await fetch('/api/webpages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json();
        addToast(err.error ?? '추가에 실패했습니다.', 'error');
        throw new Error(err.error);
      }
      const created: WebPage = await res.json();
      setWebpages((prev) => [...prev, created]);
      addToast('웹페이지가 추가되었습니다.', 'success');
    }
    setEditingWebpage(null);
  }

  async function handleDeleteConfirm() {
    if (!deletingId) return;
    const res = await fetch(`/api/webpages/${deletingId}`, { method: 'DELETE' });
    if (res.ok) {
      setWebpages((prev) => prev.filter((w) => w.id !== deletingId));
      addToast('삭제되었습니다.', 'success');
    } else {
      addToast('삭제에 실패했습니다.', 'error');
    }
    setDeletingId(null);
  }

  function openAdd() {
    setEditingWebpage(null);
    setIsFormOpen(true);
  }

  function openEdit(webpage: WebPage) {
    setEditingWebpage(webpage);
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
    setEditingWebpage(null);
  }

  const filtered =
    selectedCategory === '전체'
      ? webpages
      : webpages.filter((w) => w.category === selectedCategory);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 헤더 */}
      <header className="bg-white border-b border-gray-100 px-6 py-4 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">🔖 My Dashboard</h1>
          <button
            onClick={openAdd}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-500 text-white rounded-xl text-sm font-medium hover:bg-blue-600 transition-colors"
          >
            <span>+</span> 추가
          </button>
        </div>
      </header>

      {/* 메인 콘텐츠 */}
      <main className="max-w-6xl mx-auto px-6 py-8 flex flex-col gap-6">
        <AdBanner />
        <CategoryFilter selected={selectedCategory} onChange={setSelectedCategory} />

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-gray-400">
            <span className="text-5xl mb-4">🔖</span>
            {webpages.length === 0 ? (
              <>
                <p className="text-lg font-medium">웹페이지를 추가해보세요</p>
                <p className="text-sm mt-1">자주 사용하는 웹페이지를 한눈에 관리하세요</p>
                <button
                  onClick={openAdd}
                  className="mt-6 px-5 py-2 bg-blue-500 text-white rounded-xl text-sm hover:bg-blue-600 transition-colors"
                >
                  첫 웹페이지 추가하기
                </button>
              </>
            ) : (
              <p className="text-base font-medium">
                &apos;{selectedCategory}&apos; 카테고리에 웹페이지가 없습니다.
              </p>
            )}
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext items={filtered.map((w) => w.id)} strategy={rectSortingStrategy}>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {filtered.map((webpage) => (
                  <SortableBookmarkCard
                    key={webpage.id}
                    webpage={webpage}
                    onEdit={openEdit}
                    onDelete={(id) => setDeletingId(id)}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </main>

      {isFormOpen && (
        <WebPageForm
          webpage={editingWebpage}
          onSave={handleSave}
          onClose={closeForm}
        />
      )}

      {deletingId && (
        <ConfirmDialog
          message="이 웹페이지를 삭제하시겠습니까?"
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeletingId(null)}
        />
      )}

      <Toast toasts={toasts} onRemove={removeToast} />
    </div>
  );
}
