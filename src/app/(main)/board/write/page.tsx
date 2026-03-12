import { getCategories } from "@/actions/board"
import { PostForm } from "@/components/board/post-form"

export default async function WritePostPage() {
  const categories = await getCategories()

  return <PostForm categories={categories} mode="create" />
}
