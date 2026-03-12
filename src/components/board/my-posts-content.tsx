"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft, Pencil, Trash2 } from "lucide-react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DeleteConfirmDialog } from "./delete-confirm-dialog"
import { formatRelativeTime } from "@/lib/format"
import { deletePost } from "@/actions/board"
import { toast } from "sonner"
import type { Post } from "@/types/board"

interface MyPostsContentProps {
  initialPosts: Post[]
}

export function MyPostsContent({ initialPosts }: MyPostsContentProps) {
  const router = useRouter()
  const [posts, setPosts] = useState(initialPosts)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  async function handleDelete() {
    if (deletingId === null) return
    setIsDeleting(true)
    const result = await deletePost(deletingId)
    if (result.error) {
      toast.error(result.error)
    } else {
      setPosts(posts.filter((p) => p.id !== deletingId))
      toast.success("게시글이 삭제되었습니다.")
    }
    setDeletingId(null)
    setIsDeleting(false)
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
        <h2 className="font-medium">내 글</h2>
      </div>

      {posts.length === 0 ? (
        <div className="text-muted-foreground py-12 text-center text-sm">
          작성한 게시글이 없습니다.
        </div>
      ) : (
        posts.map((post) => (
          <div key={post.id} className="border-b px-4 py-3">
            <Link href={`/board/${post.id}`} className="block">
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="text-xs">
                  {post.categoryDisplayName}
                </Badge>
                <span className="text-muted-foreground text-xs">
                  {formatRelativeTime(post.createdAt)}
                </span>
              </div>
              <h3 className="mt-1 line-clamp-1 text-sm font-medium">
                {post.title}
              </h3>
              <p className="text-muted-foreground mt-0.5 line-clamp-1 text-xs">
                {post.content}
              </p>
            </Link>
            <div className="mt-2 flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs"
                onClick={() => router.push(`/board/${post.id}/edit`)}
              >
                <Pencil className="mr-1 h-3 w-3" />
                수정
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-destructive hover:text-destructive h-7 text-xs"
                onClick={() => setDeletingId(post.id)}
              >
                <Trash2 className="mr-1 h-3 w-3" />
                삭제
              </Button>
            </div>
          </div>
        ))
      )}

      <DeleteConfirmDialog
        open={deletingId !== null}
        onClose={() => setDeletingId(null)}
        onConfirm={handleDelete}
        title="게시글 삭제"
        description="게시글을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다."
        isLoading={isDeleting}
      />
    </div>
  )
}
