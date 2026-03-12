import {
  getCategories,
  getPosts,
  getAnnouncements,
  getBanStatus,
  getBlockedUserIds,
  getCurrentUser,
} from "@/actions/board"
import { BoardContent } from "@/components/board/board-content"
import type { PostDto, BoardCategory } from "@/types/board"

function mapPosts(dtos: PostDto[], categories: BoardCategory[]) {
  return dtos.map((dto) => {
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
  })
}

export default async function BoardPage() {
  const [
    categories,
    postsData,
    announcements,
    banStatus,
    blockedUserIds,
    user,
  ] = await Promise.all([
    getCategories(),
    getPosts({}),
    getAnnouncements(),
    getBanStatus(),
    getBlockedUserIds(),
    getCurrentUser(),
  ])

  const posts = mapPosts(postsData, categories)

  return (
    <BoardContent
      initialPosts={posts}
      categories={categories}
      announcements={announcements}
      banStatus={banStatus}
      blockedUserIds={blockedUserIds}
      isLoggedIn={!!user}
    />
  )
}
