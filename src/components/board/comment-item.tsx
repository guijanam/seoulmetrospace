"use client"

import { MoreHorizontal, Reply, Trash2, Flag, ShieldBan } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { formatRelativeTime } from "@/lib/format"
import type { Comment } from "@/types/board"
import { cn } from "@/lib/utils"

interface CommentItemProps {
  comment: Comment
  currentUserId: string | null
  isAnonymous: boolean
  isReply?: boolean
  onReply: (comment: Comment) => void
  onDelete: (commentId: number) => void
  onReport: (comment: Comment) => void
  onBlock: (comment: Comment) => void
}

export function CommentItem({
  comment,
  currentUserId,
  isAnonymous,
  isReply = false,
  onReply,
  onDelete,
  onReport,
  onBlock,
}: CommentItemProps) {
  const isOwn = currentUserId === comment.authorId
  const displayName = isAnonymous ? "익명" : comment.authorNickname

  if (comment.isDeleted) {
    return (
      <div className={cn("px-4 py-2.5", isReply && "ml-8")}>
        <p className="text-muted-foreground text-sm italic">
          삭제된 댓글입니다.
        </p>
      </div>
    )
  }

  return (
    <div className={cn("border-b px-4 py-2.5", isReply && "bg-muted/30 ml-8")}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {isReply && (
            <Reply className="text-muted-foreground h-3 w-3 rotate-180" />
          )}
          <span className="text-sm font-medium">{displayName}</span>
          <span className="text-muted-foreground text-xs">
            {formatRelativeTime(comment.createdAt)}
          </span>
        </div>
        {currentUserId && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-7 w-7">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {!isReply && (
                <DropdownMenuItem onClick={() => onReply(comment)}>
                  <Reply className="mr-2 h-4 w-4" />
                  답글
                </DropdownMenuItem>
              )}
              {isOwn && (
                <DropdownMenuItem
                  onClick={() => onDelete(comment.id)}
                  className="text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  삭제
                </DropdownMenuItem>
              )}
              {!isOwn && (
                <>
                  <DropdownMenuItem onClick={() => onReport(comment)}>
                    <Flag className="mr-2 h-4 w-4" />
                    신고
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onBlock(comment)}>
                    <ShieldBan className="mr-2 h-4 w-4" />
                    차단
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
      <p className="mt-1 text-sm whitespace-pre-wrap">{comment.content}</p>
    </div>
  )
}
