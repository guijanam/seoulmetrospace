import {
  getPostById,
  getComments,
  getPostLikeStatus,
  incrementViewCount,
  getCurrentUser,
  getBlockedUserIds,
  getCategories,
} from "@/actions/board"
import { PostDetailContent } from "@/components/board/post-detail-content"
import { notFound } from "next/navigation"
import type { Comment, CommentDto } from "@/types/board"

function mapComments(dtos: CommentDto[]): Comment[] {
  return dtos.map((dto) => ({
    id: dto.id,
    postId: dto.post_id,
    parentId: dto.parent_id,
    authorId: dto.author_id,
    authorNickname:
      (dto.profiles as { nickname: string } | null)?.nickname || "알 수 없음",
    content: dto.content,
    isDeleted: dto.is_deleted,
    createdAt: dto.created_at,
    replies: [],
  }))
}

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const postId = parseInt(id, 10)
  if (isNaN(postId)) notFound()

  const [post, commentsData, user, blockedUserIds, categories] =
    await Promise.all([
      getPostById(postId),
      getComments(postId),
      getCurrentUser(),
      getBlockedUserIds(),
      getCategories(),
    ])

  if (!post) notFound()

  // Increment view count (fire and forget)
  incrementViewCount(postId)

  const isLiked = user ? await getPostLikeStatus(postId) : false
  const category = categories.find((c) => c.code === post.category)

  return (
    <PostDetailContent
      post={{
        id: post.id,
        authorId: post.author_id,
        authorNickname: post.profiles?.nickname || "알 수 없음",
        category: post.category,
        categoryDisplayName: category?.displayName || post.category,
        isAnonymous: category?.isAnonymous || false,
        title: post.title,
        content: post.content,
        createdAt: post.created_at,
        commentCount: 0,
        viewCount: post.view_count,
        likeCount: post.like_count,
        isLiked,
      }}
      comments={mapComments(commentsData)}
      currentUserId={user?.id || null}
      blockedUserIds={blockedUserIds}
      isAnonymous={category?.isAnonymous || false}
    />
  )
}
