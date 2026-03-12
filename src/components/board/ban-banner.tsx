import { AlertCircle } from "lucide-react"
import type { BanStatus } from "@/types/board"

interface BanBannerProps {
  banStatus: BanStatus
}

export function BanBanner({ banStatus }: BanBannerProps) {
  return (
    <div className="border-destructive/50 bg-destructive/10 flex items-start gap-2 rounded-md border p-3">
      <AlertCircle className="text-destructive mt-0.5 h-4 w-4 shrink-0" />
      <div className="text-sm">
        <p className="text-destructive font-medium">활동이 제한되었습니다</p>
        <p className="text-muted-foreground mt-1">사유: {banStatus.reason}</p>
        {banStatus.bannedUntil && (
          <p className="text-muted-foreground">
            제한 해제:{" "}
            {new Date(banStatus.bannedUntil).toLocaleDateString("ko-KR")}
          </p>
        )}
      </div>
    </div>
  )
}
