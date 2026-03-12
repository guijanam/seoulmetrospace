import { create } from "zustand"
import type {
  Post,
  BoardCategory,
  Announcement,
  BanStatus,
} from "@/types/board"

interface BoardState {
  posts: Post[]
  categories: BoardCategory[]
  selectedCategory: BoardCategory | null
  searchQuery: string
  isSearchMode: boolean
  isLoading: boolean
  isLoadingMore: boolean
  hasMore: boolean
  offset: number
  announcements: Announcement[]
  banStatus: BanStatus | null
  blockedUserIds: Set<string>

  setPosts: (posts: Post[]) => void
  appendPosts: (posts: Post[]) => void
  setCategories: (categories: BoardCategory[]) => void
  selectCategory: (category: BoardCategory | null) => void
  setSearchQuery: (query: string) => void
  setIsSearchMode: (isSearch: boolean) => void
  setIsLoading: (loading: boolean) => void
  setIsLoadingMore: (loading: boolean) => void
  setHasMore: (hasMore: boolean) => void
  setOffset: (offset: number) => void
  setAnnouncements: (announcements: Announcement[]) => void
  setBanStatus: (status: BanStatus | null) => void
  setBlockedUserIds: (ids: Set<string>) => void
  resetList: () => void
}

export const useBoardStore = create<BoardState>((set) => ({
  posts: [],
  categories: [],
  selectedCategory: null,
  searchQuery: "",
  isSearchMode: false,
  isLoading: false,
  isLoadingMore: false,
  hasMore: true,
  offset: 0,
  announcements: [],
  banStatus: null,
  blockedUserIds: new Set(),

  setPosts: (posts) => set({ posts }),
  appendPosts: (posts) =>
    set((state) => ({ posts: [...state.posts, ...posts] })),
  setCategories: (categories) => set({ categories }),
  selectCategory: (category) =>
    set({ selectedCategory: category, posts: [], offset: 0, hasMore: true }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setIsSearchMode: (isSearch) => {
    if (!isSearch) {
      set({
        isSearchMode: false,
        searchQuery: "",
        posts: [],
        offset: 0,
        hasMore: true,
      })
    } else {
      set({ isSearchMode: true })
    }
  },
  setIsLoading: (loading) => set({ isLoading: loading }),
  setIsLoadingMore: (loading) => set({ isLoadingMore: loading }),
  setHasMore: (hasMore) => set({ hasMore }),
  setOffset: (offset) => set({ offset }),
  setAnnouncements: (announcements) => set({ announcements }),
  setBanStatus: (status) => set({ banStatus: status }),
  setBlockedUserIds: (ids) => set({ blockedUserIds: ids }),
  resetList: () => set({ posts: [], offset: 0, hasMore: true }),
}))
