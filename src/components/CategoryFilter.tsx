'use client';

const CATEGORIES = ['전체', '업무', '개인', '자료조사', '기타'];

interface CategoryFilterProps {
  selected: string;
  onChange: (category: string) => void;
}

export default function CategoryFilter({ selected, onChange }: CategoryFilterProps) {
  return (
    <div className="flex gap-2 flex-wrap">
      {CATEGORIES.map((cat) => (
        <button
          key={cat}
          onClick={() => onChange(cat)}
          className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
            selected === cat
              ? 'bg-blue-500 text-white'
              : 'bg-white text-gray-600 border border-gray-200 hover:border-blue-300 hover:text-blue-500'
          }`}
        >
          {cat}
        </button>
      ))}
    </div>
  );
}
