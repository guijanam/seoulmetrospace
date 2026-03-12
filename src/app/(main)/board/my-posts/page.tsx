import { getMyPosts, getCategories, getCurrentUser } from "@/actions/board"
import { MyPostsContent } from "@/components/board/my-posts-content"
import { redirect } from "next/navigation"
import type { PostDto, BoardCategory } from "@/types/board"

function mapPosts(dtos: PostDto[], categories: BoardCategory[]) {
  return dtos.map((dto) => {
    const cat = categories.find((c) => c.code === dto.category)
    return {
      id: dto.id,
      authorId: dto.author_id,
      authorNickname: dto.profiles?.nickname || "알 수 없음",
      category: dto.category,
      categoryDisplayName: cat?.displayName || dto.category,
      isAnonymous: cat?.isAnonymous || false,
      title: dto.title,
      content: dto.content,
      createdAt: dto.created_at,
      commentCount: dto.comments?.[0]?.count || 0,
      viewCount: dto.view_count,
      likeCount: dto.like_count,
      isLiked: false,
    }
  })
}

export default async function MyPostsPage() {
  const user = await getCurrentUser()
  if (!user) redirect("/login")

  const [postsData, categories] = await Promise.all([
    getMyPosts(),
    getCategories(),
  ])

  const posts = mapPosts(postsData, categories)

  return <MyPostsContent initialPosts={posts} />
}
