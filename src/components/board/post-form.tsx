"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { createPost, updatePost } from "@/actions/board"
import { toast } from "sonner"
import type { BoardCategory } from "@/types/board"

interface PostFormProps {
  categories: BoardCategory[]
  mode: "create" | "edit"
  initialData?: {
    id: number
    title: string
    content: string
    category: string
  }
}

export function PostForm({ categories, mode, initialData }: PostFormProps) {
  const router = useRouter()
  const [title, setTitle] = useState(initialData?.title || "")
  const [content, setContent] = useState(initialData?.content || "")
  const [category, setCategory] = useState(initialData?.category || "")
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit() {
    if (!title.trim()) {
      toast.error("제목을 입력해주세요.")
      return
    }
    if (!content.trim()) {
      toast.error("내용을 입력해주세요.")
      return
    }
    if (!category) {
      toast.error("카테고리를 선택해주세요.")
      return
    }

    setIsSubmitting(true)

    if (mode === "create") {
      const result = await createPost(title.trim(), content.trim(), category)
      if (result.error) {
        toast.error(result.error)
        setIsSubmitting(false)
      } else {
        toast.success("게시글이 작성되었습니다.")
        router.push(`/board/${result.id}`)
      }
    } else if (initialData) {
      const result = await updatePost(
        initialData.id,
        title.trim(),
        content.trim(),
        category
      )
      if (result.error) {
        toast.error(result.error)
        setIsSubmitting(false)
      } else {
        toast.success("게시글이 수정되었습니다.")
        router.push(`/board/${initialData.id}`)
      }
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b px-4 py-2">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/board">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <h2 className="text-sm font-medium">
          {mode === "create" ? "글쓰기" : "수정"}
        </h2>
        <Button size="sm" onClick={handleSubmit} disabled={isSubmitting}>
          {isSubmitting ? "저장 중..." : mode === "create" ? "등록" : "수정"}
        </Button>
      </div>

      {/* Form */}
      <div className="flex-1 space-y-4 p-4">
        {/* Category selection */}
        <div className="space-y-2">
          <Label>카테고리</Label>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <Badge
                key={cat.code}
                variant={category === cat.code ? "default" : "outline"}
                className="cursor-pointer"
                onClick={() => setCategory(cat.code)}
              >
                {cat.displayName}
              </Badge>
            ))}
          </div>
        </div>

        {/* Title */}
        <div className="space-y-2">
          <Label htmlFor="title">제목</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="제목을 입력하세요"
            disabled={isSubmitting}
          />
        </div>

        {/* Content */}
        <div className="space-y-2">
          <Label htmlFor="content">내용</Label>
          <Textarea
            id="content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="내용을 입력하세요"
            rows={12}
            className="resize-none"
            disabled={isSubmitting}
          />
        </div>
      </div>
    </div>
  )
}
