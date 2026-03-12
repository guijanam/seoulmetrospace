"use client"

import Link from "next/link"
import { Eye, Heart, MessageCircle } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { formatRelativeTime } from "@/lib/format"
import type { Post } from "@/types/board"

interface PostCardProps {
  post: Post
}

export function PostCard({ post }: PostCardProps) {
  return (
    <Link href={`/board/${post.id}`} className="block">
      <div className="hover:bg-muted/50 border-b px-4 py-3 transition-colors">
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="text-xs">
            {post.categoryDisplayName}
          </Badge>
          <span className="text-muted-foreground text-xs">
            {post.isAnonymous ? "익명" : post.authorNickname}
          </span>
          <span className="text-muted-foreground text-xs">
            {formatRelativeTime(post.createdAt)}
          </span>
        </div>

        <h3 className="mt-1 line-clamp-1 text-sm font-medium">{post.title}</h3>
        <p className="text-muted-foreground mt-0.5 line-clamp-2 text-xs">
          {post.content}
        </p>

        <div className="text-muted-foreground mt-2 flex items-center gap-3 text-xs">
          <span className="flex items-center gap-1">
            <Eye className="h-3.5 w-3.5" />
            {post.viewCount}
          </span>
          <span className="flex items-center gap-1">
            <Heart className="h-3.5 w-3.5" />
            {post.likeCount}
          </span>
          <span className="flex items-center gap-1">
            <MessageCircle className="h-3.5 w-3.5" />
            {post.commentCount}
          </span>
        </div>
      </div>
    </Link>
  )
}
