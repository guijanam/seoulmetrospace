import { getPostById, getCategories, getCurrentUser } from "@/actions/board"
import { PostForm } from "@/components/board/post-form"
import { notFound, redirect } from "next/navigation"

export default async function EditPostPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const postId = parseInt(id, 10)
  if (isNaN(postId)) notFound()

  const [post, categories, user] = await Promise.all([
    getPostById(postId),
    getCategories(),
    getCurrentUser(),
  ])

  if (!post) notFound()
  if (!user || user.id !== post.author_id) redirect("/board")

  return (
    <PostForm
      categories={categories}
      mode="edit"
      initialData={{
        id: post.id,
        title: post.title,
        content: post.content,
        category: post.category,
      }}
    />
  )
}
