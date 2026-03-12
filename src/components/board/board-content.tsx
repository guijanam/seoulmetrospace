"use client"

import { useEffect, useState } from "react"
import { Plus } from "lucide-react"
import Link from "next/link"
import { CategoryFilter } from "./category-filter"
import { SearchBar } from "./search-bar"
import { PostList } from "./post-list"
import { AnnouncementCard } from "./announcement-card"
import { BanBanner } from "./ban-banner"
import { LoginBanner } from "./login-banner"
import { CommunityGuidelines } from "./community-guidelines"
import { Button } from "@/components/ui/button"
import { useBoardStore } from "@/stores/use-board-store"
import { useAuthStore } from "@/stores/use-auth-store"
import type {
  Post,
  BoardCategory,
  Announcement,
  BanStatus,
} from "@/types/board"

interface BoardContentProps {
  initialPosts: Post[]
  categories: BoardCategory[]
  announcements: Announcement[]
  banStatus: BanStatus | null
  blockedUserIds: string[]
  isLoggedIn: boolean
}

export function BoardContent({
  initialPosts,
  categories,
  announcements,
  banStatus,
  blockedUserIds,
  isLoggedIn,
}: BoardContentProps) {
  const {
    selectedCategory,
    selectCategory,
    isSearchMode,
    setIsSearchMode,
    setSearchQuery,
    setCategories,
    setAnnouncements,
    setBanStatus,
    setBlockedUserIds,
    resetList,
  } = useBoardStore()

  const { guidelinesAgreed, setGuidelinesAgreed } = useAuthStore()

  const shouldShowGuidelines =
    isLoggedIn &&
    !guidelinesAgreed &&
    typeof window !== "undefined" &&
    !localStorage.getItem("guidelines_agreed")
  const [showGuidelines, setShowGuidelines] = useState(shouldShowGuidelines)

  // Initialize store with server data
  useEffect(() => {
    setCategories(categories)
    setAnnouncements(announcements)
    setBanStatus(banStatus)
    setBlockedUserIds(new Set(blockedUserIds))
  }, [
    categories,
    announcements,
    banStatus,
    blockedUserIds,
    setCategories,
    setAnnouncements,
    setBanStatus,
    setBlockedUserIds,
  ])

  // Sync guidelines from localStorage on mount
  useEffect(() => {
    if (isLoggedIn && !guidelinesAgreed) {
      const agreed = localStorage.getItem("guidelines_agreed")
      if (agreed) {
        setGuidelinesAgreed(true)
      }
    }
  }, [isLoggedIn, guidelinesAgreed, setGuidelinesAgreed])

  function handleCategoryChange(category: BoardCategory | null) {
    selectCategory(category)
  }

  function handleSearch(query: string) {
    setSearchQuery(query)
    resetList()
  }

  function handleToggleSearch() {
    if (isSearchMode) {
      setIsSearchMode(false)
      setSearchQuery("")
      resetList()
    } else {
      setIsSearchMode(true)
    }
  }

  function handleGuidelinesAgree() {
    localStorage.setItem("guidelines_agreed", "true")
    setGuidelinesAgreed(true)
    setShowGuidelines(false)
  }

  return (
    <div className="flex flex-col">
      {/* Header actions */}
      <div className="flex items-center gap-2 border-b px-4 py-2">
        {!isSearchMode && (
          <div className="flex-1 overflow-hidden">
            <CategoryFilter
              categories={categories}
              selectedCategory={selectedCategory}
              onSelect={handleCategoryChange}
            />
          </div>
        )}
        <SearchBar
          isSearchMode={isSearchMode}
          onToggleSearch={handleToggleSearch}
          onSearch={handleSearch}
        />
      </div>

      {/* Banners */}
      {!isLoggedIn && (
        <div className="px-4 pt-3">
          <LoginBanner />
        </div>
      )}
      {banStatus?.isBanned && (
        <div className="px-4 pt-3">
          <BanBanner banStatus={banStatus} />
        </div>
      )}

      {/* Announcements */}
      {announcements.length > 0 && !isSearchMode && (
        <div>
          {announcements.map((a) => (
            <AnnouncementCard key={a.id} announcement={a} />
          ))}
        </div>
      )}

      {/* Post list */}
      <PostList initialPosts={initialPosts} categories={categories} />

      {/* Write FAB */}
      {isLoggedIn && !banStatus?.isBanned && (
        <Button
          asChild
          size="icon"
          className="fixed right-6 bottom-6 h-14 w-14 rounded-full shadow-lg"
        >
          <Link href="/board/write">
            <Plus className="h-6 w-6" />
          </Link>
        </Button>
      )}

      {/* Community guidelines */}
      <CommunityGuidelines
        open={showGuidelines}
        onAgree={handleGuidelinesAgree}
        onDismiss={() => setShowGuidelines(false)}
      />
    </div>
  )
}
