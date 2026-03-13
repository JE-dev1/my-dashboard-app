'use client';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { WebPage } from '@/types';
import BookmarkCard from './BookmarkCard';

interface SortableBookmarkCardProps {
  webpage: WebPage;
  onEdit: (webpage: WebPage) => void;
  onDelete: (id: string) => void;
}

export default function SortableBookmarkCard({
  webpage,
  onEdit,
  onDelete,
}: SortableBookmarkCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: webpage.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    zIndex: isDragging ? 10 : undefined,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <BookmarkCard webpage={webpage} onEdit={onEdit} onDelete={onDelete} />
    </div>
  );
}
