"use client"

import { Badge } from "@/components/ui/badge"
import type { BoardCategory } from "@/types/board"

interface CategoryFilterProps {
  categories: BoardCategory[]
  selectedCategory: BoardCategory | null
  onSelect: (category: BoardCategory | null) => void
}

export function CategoryFilter({
  categories,
  selectedCategory,
  onSelect,
}: CategoryFilterProps) {
  return (
    <div className="scrollbar-none flex gap-2 overflow-x-auto pb-2">
      <Badge
        variant={selectedCategory === null ? "default" : "outline"}
        className="cursor-pointer whitespace-nowrap"
        onClick={() => onSelect(null)}
      >
        전체
      </Badge>
      {categories.map((category) => (
        <Badge
          key={category.code}
          variant={
            selectedCategory?.code === category.code ? "default" : "outline"
          }
          className="cursor-pointer whitespace-nowrap"
          onClick={() => onSelect(category)}
        >
          {category.displayName}
        </Badge>
      ))}
    </div>
  )
}
