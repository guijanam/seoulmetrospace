"use client"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

interface BlockConfirmDialogProps {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  nickname: string
  isLoading?: boolean
}

export function BlockConfirmDialog({
  open,
  onClose,
  onConfirm,
  nickname,
  isLoading = false,
}: BlockConfirmDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={(v) => !v && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>사용자 차단</AlertDialogTitle>
          <AlertDialogDescription>
            {nickname} 님을 차단하시겠습니까? 차단하면 해당 사용자의 게시글과
            댓글이 숨겨집니다.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isLoading}>취소</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm} disabled={isLoading}>
            {isLoading ? "차단 중..." : "차단하기"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
