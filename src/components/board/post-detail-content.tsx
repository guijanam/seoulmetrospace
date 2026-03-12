"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  Heart,
  Eye,
  MoreHorizontal,
  Trash2,
  Flag,
  ShieldBan,
  Pencil,
} from "lucide-react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Separator } from "@/components/ui/separator"
import { CommentList } from "./comment-list"
import { CommentInput } from "./comment-input"
import { ReportDialog } from "./report-dialog"
import { DeleteConfirmDialog } from "./delete-confirm-dialog"
import { BlockConfirmDialog } from "./block-confirm-dialog"
import { formatRelativeTime } from "@/lib/format"
import {
  togglePostLike,
  createComment,
  deleteComment,
  deletePost,
  blockUser,
} from "@/actions/board"
import { toast } from "sonner"
import type { Post, Comment } from "@/types/board"
import { cn } from "@/lib/utils"

interface PostDetailContentProps {
  post: Post
  comments: Comment[]
  currentUserId: string | null
  blockedUserIds: string[]
  isAnonymous: boolean
}

export function PostDetailContent({
  post,
  comments: initialComments,
  currentUserId,
  blockedUserIds: initialBlockedIds,
  isAnonymous,
}: PostDetailContentProps) {
  const router = useRouter()
  const [isLiked, setIsLiked] = useState(post.isLiked)
  const [likeCount, setLikeCount] = useState(post.likeCount)
  const [comments, setComments] = useState(initialComments)
  const [replyingTo, setReplyingTo] = useState<Comment | null>(null)
  const [blockedIds] = useState(new Set(initialBlockedIds))

  // Dialog states
  const [showDeletePost, setShowDeletePost] = useState(false)
  const [showDeleteComment, setShowDeleteComment] = useState<number | null>(
    null
  )
  const [showReport, setShowReport] = useState<{
    type: "post" | "comment"
    id: number
    authorId: string
  } | null>(null)
  const [showBlock, setShowBlock] = useState<{
    authorId: string
    nickname: string
  } | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const isOwn = currentUserId === post.authorId
  const displayName = isAnonymous ? "익명" : post.authorNickname

  async function handleLike() {
    if (!currentUserId) {
      toast.error("로그인이 필요합니다.")
      return
    }
    // Optimistic update
    setIsLiked(!isLiked)
    setLikeCount(isLiked ? likeCount - 1 : likeCount + 1)

    const result = await togglePostLike(post.id)
    if (result.error) {
      // Rollback
      setIsLiked(isLiked)
      setLikeCount(likeCount)
      toast.error("좋아요 처리에 실패했습니다.")
    }
  }

  async function handleCreateComment(content: string, parentId?: number) {
    const result = await createComment(post.id, content, parentId)
    if (result.error) {
      toast.error(result.error)
    } else {
      router.refresh()
    }
  }

  async function handleDeleteComment(commentId: number) {
    const result = await deleteComment(commentId, post.id)
    if (result.error) {
      toast.error(result.error)
    } else {
      setComments(
        comments.map((c) =>
          c.id === commentId ? { ...c, isDeleted: true } : c
        )
      )
      setShowDeleteComment(null)
      toast.success("댓글이 삭제되었습니다.")
    }
  }

  async function handleDeletePost() {
    setIsDeleting(true)
    const result = await deletePost(post.id)
    if (result.error) {
      toast.error(result.error)
      setIsDeleting(false)
    } else {
      router.push("/board")
      toast.success("게시글이 삭제되었습니다.")
    }
  }

  async function handleBlock() {
    if (!showBlock) return
    const result = await blockUser(showBlock.authorId)
    if (result.error) {
      toast.error(result.error)
    } else {
      toast.success("사용자를 차단했습니다.")
      router.refresh()
    }
    setShowBlock(null)
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* Top bar */}
      <div className="flex items-center justify-between border-b px-4 py-2">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/board">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <MoreHorizontal className="h-5 w-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {isOwn ? (
              <>
                <DropdownMenuItem asChild>
                  <Link href={`/board/${post.id}/edit`}>
                    <Pencil className="mr-2 h-4 w-4" />
                    수정
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => setShowDeletePost(true)}
                  className="text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  삭제
                </DropdownMenuItem>
              </>
            ) : (
              currentUserId && (
                <>
                  <DropdownMenuItem
                    onClick={() =>
                      setShowReport({
                        type: "post",
                        id: post.id,
                        authorId: post.authorId,
                      })
                    }
                  >
                    <Flag className="mr-2 h-4 w-4" />
                    신고
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() =>
                      setShowBlock({
                        authorId: post.authorId,
                        nickname: post.authorNickname,
                      })
                    }
                  >
                    <ShieldBan className="mr-2 h-4 w-4" />
                    차단
                  </DropdownMenuItem>
                </>
              )
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Post content */}
      <div className="flex-1 px-4 py-4">
        <Badge variant="secondary" className="text-xs">
          {post.categoryDisplayName}
        </Badge>
        <h1 className="mt-2 text-xl font-bold">{post.title}</h1>
        <div className="text-muted-foreground mt-1 flex items-center gap-2 text-xs">
          <span>{displayName}</span>
          <span>·</span>
          <span>{formatRelativeTime(post.createdAt)}</span>
        </div>

        <div className="mt-4 text-sm leading-relaxed whitespace-pre-wrap">
          {post.content}
        </div>

        {/* Actions */}
        <div className="mt-6 flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLike}
            className="gap-1.5"
          >
            <Heart
              className={cn("h-4 w-4", isLiked && "fill-red-500 text-red-500")}
            />
            <span>{likeCount}</span>
          </Button>
          <div className="text-muted-foreground flex items-center gap-1.5 text-sm">
            <Eye className="h-4 w-4" />
            <span>{post.viewCount}</span>
          </div>
        </div>

        <Separator className="my-4" />

        {/* Comments */}
        <h3 className="mb-2 text-sm font-medium">
          댓글 {comments.filter((c) => !c.isDeleted).length}
        </h3>
      </div>

      <CommentList
        comments={comments}
        currentUserId={currentUserId}
        isAnonymous={isAnonymous}
        blockedUserIds={blockedIds}
        onReply={setReplyingTo}
        onDelete={(id) => setShowDeleteComment(id)}
        onReport={(comment) =>
          setShowReport({
            type: "comment",
            id: comment.id,
            authorId: comment.authorId,
          })
        }
        onBlock={(comment) =>
          setShowBlock({
            authorId: comment.authorId,
            nickname: comment.authorNickname,
          })
        }
      />

      {/* Comment input */}
      <CommentInput
        replyingTo={replyingTo}
        onCancelReply={() => setReplyingTo(null)}
        onSubmit={handleCreateComment}
        disabled={!currentUserId}
      />

      {/* Dialogs */}
      <DeleteConfirmDialog
        open={showDeletePost}
        onClose={() => setShowDeletePost(false)}
        onConfirm={handleDeletePost}
        title="게시글 삭제"
        description="게시글을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다."
        isLoading={isDeleting}
      />

      <DeleteConfirmDialog
        open={showDeleteComment !== null}
        onClose={() => setShowDeleteComment(null)}
        onConfirm={() =>
          showDeleteComment !== null && handleDeleteComment(showDeleteComment)
        }
        title="댓글 삭제"
        description="댓글을 삭제하시겠습니까?"
      />

      {showReport && (
        <ReportDialog
          open
          onClose={() => setShowReport(null)}
          contentType={showReport.type}
          contentId={showReport.id}
          targetAuthorId={showReport.authorId}
        />
      )}

      {showBlock && (
        <BlockConfirmDialog
          open
          onClose={() => setShowBlock(null)}
          onConfirm={handleBlock}
          nickname={showBlock.nickname}
        />
      )}
    </div>
  )
}
