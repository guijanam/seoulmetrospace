"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ReportReason, REPORT_REASON_LABELS } from "@/types/board"
import { reportContent } from "@/actions/board"
import { toast } from "sonner"

interface ReportDialogProps {
  open: boolean
  onClose: () => void
  contentType: "post" | "comment"
  contentId: number
  targetAuthorId: string
}

export function ReportDialog({
  open,
  onClose,
  contentType,
  contentId,
  targetAuthorId,
}: ReportDialogProps) {
  const [reason, setReason] = useState<ReportReason>(ReportReason.SPAM)
  const [detail, setDetail] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit() {
    setIsSubmitting(true)
    const result = await reportContent(
      contentType,
      contentId,
      targetAuthorId,
      reason,
      reason === ReportReason.OTHER ? detail : undefined
    )
    setIsSubmitting(false)

    if (result.error) {
      toast.error(result.error)
    } else {
      toast.success("신고가 접수되었습니다.")
      onClose()
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {contentType === "post" ? "게시글" : "댓글"} 신고
          </DialogTitle>
        </DialogHeader>
        <RadioGroup
          value={reason}
          onValueChange={(v) => setReason(v as ReportReason)}
          className="space-y-2"
        >
          {Object.values(ReportReason).map((r) => (
            <div key={r} className="flex items-center gap-2">
              <RadioGroupItem value={r} id={r} />
              <Label htmlFor={r}>{REPORT_REASON_LABELS[r]}</Label>
            </div>
          ))}
        </RadioGroup>
        {reason === ReportReason.OTHER && (
          <Textarea
            value={detail}
            onChange={(e) => setDetail(e.target.value)}
            placeholder="상세 내용을 입력해주세요"
            rows={3}
          />
        )}
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            취소
          </Button>
          <Button
            variant="destructive"
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? "신고 중..." : "신고하기"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
