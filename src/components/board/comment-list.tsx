"use client"

import { CommentItem } from "./comment-item"
import type { Comment } from "@/types/board"

interface CommentListProps {
  comments: Comment[]
  currentUserId: string | null
  isAnonymous: boolean
  blockedUserIds: Set<string>
  onReply: (comment: Comment) => void
  onDelete: (commentId: number) => void
  onReport: (comment: Comment) => void
  onBlock: (comment: Comment) => void
}

export function CommentList({
  comments,
  currentUserId,
  isAnonymous,
  blockedUserIds,
  onReply,
  onDelete,
  onReport,
  onBlock,
}: CommentListProps) {
  // Build nested structure: top-level + replies
  const topLevel = comments.filter((c) => !c.parentId)
  const replyMap = new Map<number, Comment[]>()
  comments
    .filter((c) => c.parentId)
    .forEach((reply) => {
      const existing = replyMap.get(reply.parentId!) || []
      existing.push(reply)
      replyMap.set(reply.parentId!, existing)
    })

  // Filter blocked users
  const filtered = topLevel.filter(
    (c) => !blockedUserIds.has(c.authorId) || c.isDeleted
  )

  if (filtered.length === 0) {
    return (
      <div className="text-muted-foreground py-8 text-center text-sm">
        댓글이 없습니다.
      </div>
    )
  }

  return (
    <div>
      {filtered.map((comment) => {
        const replies = (replyMap.get(comment.id) || []).filter(
          (r) => !blockedUserIds.has(r.authorId) || r.isDeleted
        )
        return (
          <div key={comment.id}>
            <CommentItem
              comment={comment}
              currentUserId={currentUserId}
              isAnonymous={isAnonymous}
              onReply={onReply}
              onDelete={onDelete}
              onReport={onReport}
              onBlock={onBlock}
            />
            {replies.map((reply) => (
              <CommentItem
                key={reply.id}
                comment={reply}
                currentUserId={currentUserId}
                isAnonymous={isAnonymous}
                isReply
                onReply={onReply}
                onDelete={onDelete}
                onReport={onReport}
                onBlock={onBlock}
              />
            ))}
          </div>
        )
      })}
    </div>
  )
}
