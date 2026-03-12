"use client"

import { useState } from "react"
import { Search, X } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

interface SearchBarProps {
  isSearchMode: boolean
  onToggleSearch: () => void
  onSearch: (query: string) => void
}

export function SearchBar({
  isSearchMode,
  onToggleSearch,
  onSearch,
}: SearchBarProps) {
  const [query, setQuery] = useState("")

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (query.trim()) {
      onSearch(query.trim())
    }
  }

  function handleCancel() {
    setQuery("")
    onToggleSearch()
  }

  if (!isSearchMode) {
    return (
      <Button variant="ghost" size="icon" onClick={onToggleSearch}>
        <Search className="h-5 w-5" />
      </Button>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-1 gap-2">
      <div className="relative flex-1">
        <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="검색어를 입력하세요"
          className="pl-9"
          autoFocus
        />
      </div>
      <Button type="button" variant="ghost" size="sm" onClick={handleCancel}>
        <X className="h-4 w-4" />
      </Button>
    </form>
  )
}
