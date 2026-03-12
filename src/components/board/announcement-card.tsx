"use client"

import { useState } from "react"
import { Megaphone } from "lucide-react"
import { formatRelativeTime } from "@/lib/format"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { Announcement } from "@/types/board"

interface AnnouncementCardProps {
  announcement: Announcement
}

export function AnnouncementCard({ announcement }: AnnouncementCardProps) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <div
        className="bg-primary/5 hover:bg-primary/10 flex cursor-pointer items-center gap-2 border-b px-4 py-2.5 transition-colors"
        onClick={() => setOpen(true)}
      >
        <Megaphone className="text-primary h-4 w-4 shrink-0" />
        <span className="line-clamp-1 flex-1 text-sm font-medium">
          {announcement.title}
        </span>
        <span className="text-muted-foreground shrink-0 text-xs">
          {formatRelativeTime(announcement.createdAt)}
        </span>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{announcement.title}</DialogTitle>
          </DialogHeader>
          <p className="text-muted-foreground text-sm whitespace-pre-wrap">
            {announcement.content}
          </p>
          <p className="text-muted-foreground text-xs">
            {formatRelativeTime(announcement.createdAt)}
          </p>
        </DialogContent>
      </Dialog>
    </>
  )
}
