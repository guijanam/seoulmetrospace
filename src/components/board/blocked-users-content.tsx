"use client"

import { useState } from "react"
import { ArrowLeft, ShieldBan } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { unblockUser } from "@/actions/board"
import { formatRelativeTime } from "@/lib/format"
import { toast } from "sonner"
import type { BlockedUser } from "@/types/board"

interface BlockedUsersContentProps {
  initialBlockedUsers: BlockedUser[]
}

export function BlockedUsersContent({
  initialBlockedUsers,
}: BlockedUsersContentProps) {
  const [blockedUsers, setBlockedUsers] = useState(initialBlockedUsers)
  const [unblockingId, setUnblockingId] = useState<string | null>(null)

  async function handleUnblock(blockedId: string) {
    setUnblockingId(blockedId)
    const result = await unblockUser(blockedId)
    if (result.error) {
      toast.error(result.error)
    } else {
      setBlockedUsers(blockedUsers.filter((u) => u.blockedId !== blockedId))
      toast.success("차단이 해제되었습니다.")
    }
    setUnblockingId(null)
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-3 border-b px-4 py-3">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/board">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <h2 className="font-medium">차단 관리</h2>
      </div>

      {blockedUsers.length === 0 ? (
        <div className="text-muted-foreground flex flex-col items-center justify-center py-12">
          <ShieldBan className="mb-2 h-8 w-8" />
          <p className="text-sm">차단한 사용자가 없습니다.</p>
        </div>
      ) : (
        blockedUsers.map((user) => (
          <div
            key={user.id}
            className="flex items-center justify-between border-b px-4 py-3"
          >
            <div>
              <p className="text-sm font-medium">{user.blockedNickname}</p>
              <p className="text-muted-foreground text-xs">
                {formatRelativeTime(user.createdAt)} 차단
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleUnblock(user.blockedId)}
              disabled={unblockingId === user.blockedId}
            >
              {unblockingId === user.blockedId ? "해제 중..." : "차단 해제"}
            </Button>
          </div>
        ))
      )}
    </div>
  )
}
