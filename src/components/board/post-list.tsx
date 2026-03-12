"use client"

import { useCallback, useEffect, useRef } from "react"
import { Loader2 } from "lucide-react"
import { PostCard } from "./post-card"
import { createClient } from "@/lib/supabase/client"
import type { Post, BoardCategory, PostDto } from "@/types/board"
import { useBoardStore } from "@/stores/use-board-store"

interface PostListProps {
  initialPosts: Post[]
  categories: BoardCategory[]
}

function mapPostDto(dto: PostDto, categories: BoardCategory[]): Post {
  const cat = categories.find((c) => c.code === dto.category)
  return {
    id: dto.id,
    authorId: dto.author_id,
    authorNickname: dto.profiles?.nickname || "알 수 없음",
    category: dto.category,
    categoryDisplayName: cat?.displayName || dto.category,
    isAnonymous: cat?.isAnonymous || false,
    title: dto.title,
    content: dto.content,
    createdAt: dto.created_at,
    commentCount: dto.comments?.[0]?.count || 0,
    viewCount: dto.view_count,
    likeCount: dto.like_count,
    isLiked: false,
  }
}

export function PostList({ initialPosts, categories }: PostListProps) {
  const {
    posts,
    setPosts,
    appendPosts,
    selectedCategory,
    searchQuery,
    isSearchMode,
    isLoading,
    setIsLoading,
    isLoadingMore,
    setIsLoadingMore,
    hasMore,
    setHasMore,
    offset,
    setOffset,
    blockedUserIds,
  } = useBoardStore()

  const observerRef = useRef<HTMLDivElement>(null)
  const initializedRef = useRef(false)

  // Initialize with server-fetched posts
  useEffect(() => {
    if (!initializedRef.current) {
      setPosts(initialPosts)
      setOffset(initialPosts.length)
      setHasMore(initialPosts.length >= 20)
      initializedRef.current = true
    }
  }, [initialPosts, setPosts, setOffset, setHasMore])

  // Refetch when category or search changes
  useEffect(() => {
    if (!initializedRef.current) return

    async function fetchPosts() {
      setIsLoading(true)
      const supabase = createClient()
      let query = supabase
        .from("posts")
        .select(
          "id,author_id,title,content,category,created_at,view_count,like_count,profiles(nickname),comments(count)"
        )
        .order("created_at", { ascending: false })
        .range(0, 19)

      if (selectedCategory) {
        query = query.eq("category", selectedCategory.code)
      }
      if (searchQuery) {
        query = query.or(
          `title.ilike.%${searchQuery}%,content.ilike.%${searchQuery}%`
        )
      }

      const { data } = await query
      const mapped =
        (data as PostDto[] | null)?.map((d) => mapPostDto(d, categories)) || []
      setPosts(mapped)
      setOffset(mapped.length)
      setHasMore(mapped.length >= 20)
      setIsLoading(false)
    }

    fetchPosts()
  }, [
    selectedCategory,
    searchQuery,
    categories,
    setPosts,
    setOffset,
    setHasMore,
    setIsLoading,
  ])

  // Load more posts
  const loadMore = useCallback(async () => {
    if (isLoadingMore || !hasMore) return
    setIsLoadingMore(true)

    const supabase = createClient()
    let query = supabase
      .from("posts")
      .select(
        "id,author_id,title,content,category,created_at,view_count,like_count,profiles(nickname),comments(count)"
      )
      .order("created_at", { ascending: false })
      .range(offset, offset + 19)

    if (selectedCategory) {
      query = query.eq("category", selectedCategory.code)
    }
    if (searchQuery) {
      query = query.or(
        `title.ilike.%${searchQuery}%,content.ilike.%${searchQuery}%`
      )
    }

    const { data } = await query
    const mapped =
      (data as PostDto[] | null)?.map((d) => mapPostDto(d, categories)) || []
    appendPosts(mapped)
    setOffset(offset + mapped.length)
    setHasMore(mapped.length >= 20)
    setIsLoadingMore(false)
  }, [
    offset,
    hasMore,
    isLoadingMore,
    selectedCategory,
    searchQuery,
    categories,
    appendPosts,
    setOffset,
    setHasMore,
    setIsLoadingMore,
  ])

  // Intersection Observer for infinite scroll
  useEffect(() => {
    const el = observerRef.current
    if (!el) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          loadMore()
        }
      },
      { threshold: 0.1 }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [loadMore])

  // Filter blocked users
  const filteredPosts = posts.filter(
    (post) => !blockedUserIds.has(post.authorId)
  )

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="text-muted-foreground h-6 w-6 animate-spin" />
      </div>
    )
  }

  if (filteredPosts.length === 0) {
    return (
      <div className="text-muted-foreground py-12 text-center text-sm">
        {isSearchMode ? "검색 결과가 없습니다." : "게시글이 없습니다."}
      </div>
    )
  }

  return (
    <div>
      {filteredPosts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
      {hasMore && (
        <div ref={observerRef} className="flex justify-center py-4">
          {isLoadingMore && (
            <Loader2 className="text-muted-foreground h-5 w-5 animate-spin" />
          )}
        </div>
      )}
    </div>
  )
}
