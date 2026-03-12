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
import { ScrollArea } from "@/components/ui/scroll-area"

interface CommunityGuidelinesProps {
  open: boolean
  onAgree: () => void
  onDismiss: () => void
}

export function CommunityGuidelines({
  open,
  onAgree,
  onDismiss,
}: CommunityGuidelinesProps) {
  return (
    <AlertDialog open={open} onOpenChange={(v) => !v && onDismiss()}>
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle>커뮤니티 이용 약관</AlertDialogTitle>
          <AlertDialogDescription>
            커뮤니티를 이용하기 전에 아래 약관을 읽고 동의해주세요.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <ScrollArea className="max-h-[50vh]">
          <div className="space-y-4 pr-4 text-sm">
            <section>
              <h4 className="font-semibold">1. 금지 행위</h4>
              <ul className="text-muted-foreground mt-1 list-inside list-disc space-y-1">
                <li>타인을 비방하거나 욕설, 비하하는 행위</li>
                <li>음란물 또는 선정적인 콘텐츠 게시</li>
                <li>스팸, 광고, 도배 행위</li>
                <li>타인의 개인정보를 무단으로 공개하는 행위</li>
                <li>허위 정보 유포</li>
              </ul>
            </section>
            <section>
              <h4 className="font-semibold">2. 권한 및 책임</h4>
              <ul className="text-muted-foreground mt-1 list-inside list-disc space-y-1">
                <li>게시물의 내용에 대한 법적 책임은 작성자에게 있습니다</li>
                <li>저작권이 있는 콘텐츠를 무단으로 게시하지 마세요</li>
              </ul>
            </section>
            <section>
              <h4 className="font-semibold">3. 개인정보</h4>
              <ul className="text-muted-foreground mt-1 list-inside list-disc space-y-1">
                <li>이메일은 계정 관리 용도로만 사용됩니다</li>
                <li>닉네임은 커뮤니티에서 공개적으로 표시됩니다</li>
              </ul>
            </section>
            <section>
              <h4 className="font-semibold">4. 제재 조치</h4>
              <ul className="text-muted-foreground mt-1 list-inside list-disc space-y-1">
                <li>약관 위반 시 게시물이 삭제될 수 있습니다</li>
                <li>반복 위반 시 계정이 제한될 수 있습니다</li>
                <li>신고된 게시물은 관리자가 검토합니다</li>
              </ul>
            </section>
            <section>
              <h4 className="font-semibold">5. 신고 및 차단</h4>
              <ul className="text-muted-foreground mt-1 list-inside list-disc space-y-1">
                <li>부적절한 게시물이나 댓글을 신고할 수 있습니다</li>
                <li>
                  특정 사용자를 차단하여 해당 사용자의 콘텐츠를 숨길 수 있습니다
                </li>
              </ul>
            </section>
          </div>
        </ScrollArea>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onDismiss}>취소</AlertDialogCancel>
          <AlertDialogAction onClick={onAgree}>동의합니다</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
