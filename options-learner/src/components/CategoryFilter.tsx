"use client";

import { cn } from "@/lib/utils";

interface CategoryFilterProps {
  categories: string[];
  selected: string;
  onSelect: (category: string) => void;
}

export default function CategoryFilter({
  categories,
  selected,
  onSelect,
}: CategoryFilterProps) {
  return (
    <div className="flex flex-wrap gap-1.5">
      <button
        onClick={() => onSelect("all")}
        className={cn(
          "px-3 py-1.5 rounded-md text-sm transition-colors",
          selected === "all"
            ? "bg-[#37352f] text-white"
            : "bg-[#f7f6f3] text-[#6b6b6b] hover:bg-[#e9e9e7]"
        )}
      >
        📋 All
      </button>
      {categories.map((category) => (
        <button
          key={category}
          onClick={() => onSelect(category)}
          className={cn(
            "px-3 py-1.5 rounded-md text-sm transition-colors",
            selected === category
              ? "bg-[#37352f] text-white"
              : "bg-[#f7f6f3] text-[#6b6b6b] hover:bg-[#e9e9e7]"
          )}
        >
          {category}
        </button>
      ))}
    </div>
  );
}
