"use client"

import { useState } from "react"
import { Send, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import type { Comment } from "@/types/board"

interface CommentInputProps {
  replyingTo: Comment | null
  onCancelReply: () => void
  onSubmit: (content: string, parentId?: number) => Promise<void>
  disabled?: boolean
}

export function CommentInput({
  replyingTo,
  onCancelReply,
  onSubmit,
  disabled = false,
}: CommentInputProps) {
  const [content, setContent] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit() {
    if (!content.trim() || isSubmitting) return
    setIsSubmitting(true)
    await onSubmit(content.trim(), replyingTo?.id)
    setContent("")
    onCancelReply()
    setIsSubmitting(false)
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div className="bg-background sticky bottom-0 border-t px-4 py-3">
      {replyingTo && (
        <div className="bg-muted mb-2 flex items-center justify-between rounded-md px-3 py-1.5">
          <span className="text-muted-foreground text-xs">
            {replyingTo.authorNickname}님에게 답글
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="h-5 w-5"
            onClick={onCancelReply}
          >
            <X className="h-3 w-3" />
          </Button>
        </div>
      )}
      <div className="flex gap-2">
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            disabled ? "로그인이 필요합니다" : "댓글을 입력하세요..."
          }
          rows={1}
          className="min-h-[40px] resize-none"
          disabled={disabled || isSubmitting}
        />
        <Button
          size="icon"
          onClick={handleSubmit}
          disabled={!content.trim() || disabled || isSubmitting}
        >
          <Send className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}
