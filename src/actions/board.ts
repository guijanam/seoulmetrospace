"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import type {
  PostDto,
  CommentDto,
  BoardCategoryDto,
  AnnouncementDto,
  BlockDto,
  BannedUserDto,
} from "@/types/board"

const PAGE_SIZE = 20

export async function getCategories() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("board_categories")
    .select("id,code,display_name,sort_order,is_active,is_anonymous")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })

  if (error) return []
  return (data as BoardCategoryDto[]).map((c) => ({
    id: c.id,
    code: c.code,
    displayName: c.display_name,
    sortOrder: c.sort_order,
    isAnonymous: c.is_anonymous,
  }))
}

export async function getPosts({
  category,
  search,
  offset = 0,
  limit = PAGE_SIZE,
}: {
  category?: string
  search?: string
  offset?: number
  limit?: number
}) {
  const supabase = await createClient()
  let query = supabase
    .from("posts")
    .select(
      "id,author_id,title,content,category,created_at,view_count,like_count,profiles(nickname),comments(count)"
    )
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1)

  if (category) {
    query = query.eq("category", category)
  }
  if (search) {
    query = query.or(`title.ilike.%${search}%,content.ilike.%${search}%`)
  }

  const { data, error } = await query
  if (error) return []
  return data as unknown as PostDto[]
}

export async function getPostById(id: number) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("posts")
    .select(
      "id,author_id,title,content,category,created_at,view_count,like_count,profiles(nickname)"
    )
    .eq("id", id)
    .single()

  if (error) return null
  return data as unknown as PostDto
}

export async function incrementViewCount(postId: number) {
  const supabase = await createClient()
  await supabase.rpc("increment_view_count", { p_post_id: postId })
}

export async function togglePostLike(postId: number) {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc("toggle_post_like", {
    p_post_id: postId,
  })

  if (error) return { error: error.message, isLiked: false }
  return { error: null, isLiked: data as boolean }
}

export async function getPostLikeStatus(postId: number) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return false

  const { data } = await supabase
    .from("post_likes")
    .select("id")
    .eq("post_id", postId)
    .eq("user_id", user.id)

  return (data && data.length > 0) || false
}

export async function getComments(postId: number) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("comments")
    .select("*,profiles(nickname)")
    .eq("post_id", postId)
    .order("created_at", { ascending: true })

  if (error) return []
  return data as unknown as CommentDto[]
}

export async function createComment(
  postId: number,
  content: string,
  parentId?: number
) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: "로그인이 필요합니다." }

  const insertData: Record<string, unknown> = {
    post_id: postId,
    author_id: user.id,
    content,
  }
  if (parentId) {
    insertData.parent_id = parentId
  }

  const { error } = await supabase.from("comments").insert(insertData)

  if (error) return { error: "댓글 작성에 실패했습니다." }

  revalidatePath(`/board/${postId}`)
  return { error: null }
}

export async function deleteComment(commentId: number, postId: number) {
  const supabase = await createClient()
  const { error } = await supabase
    .from("comments")
    .update({ is_deleted: true })
    .eq("id", commentId)

  if (error) return { error: "댓글 삭제에 실패했습니다." }

  revalidatePath(`/board/${postId}`)
  return { error: null }
}

export async function createPost(
  title: string,
  content: string,
  category: string
) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: "로그인이 필요합니다.", id: null }

  // Check ban status
  const { data: banData } = await supabase
    .from("banned_users")
    .select("id,reason,banned_until")
    .eq("user_id", user.id)

  if (banData && banData.length > 0) {
    return { error: "활동이 제한된 계정입니다.", id: null }
  }

  const { data, error } = await supabase
    .from("posts")
    .insert({ author_id: user.id, title, content, category })
    .select("id")
    .single()

  if (error) return { error: "게시글 작성에 실패했습니다.", id: null }

  revalidatePath("/board")
  return { error: null, id: data.id as number }
}

export async function updatePost(
  postId: number,
  title: string,
  content: string,
  category: string
) {
  const supabase = await createClient()
  const { error } = await supabase
    .from("posts")
    .update({ title, content, category })
    .eq("id", postId)

  if (error) return { error: "게시글 수정에 실패했습니다." }

  revalidatePath(`/board/${postId}`)
  revalidatePath("/board")
  return { error: null }
}

export async function deletePost(postId: number) {
  const supabase = await createClient()
  const { error } = await supabase.from("posts").delete().eq("id", postId)

  if (error) return { error: "게시글 삭제에 실패했습니다." }

  revalidatePath("/board")
  return { error: null }
}

export async function getAnnouncements() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("announcements")
    .select("id,title,content,is_pinned,created_at")
    .order("is_pinned", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(10)

  if (error) return []
  return (data as unknown as AnnouncementDto[]).map((a) => ({
    id: a.id,
    title: a.title,
    content: a.content,
    isPinned: a.is_pinned,
    createdAt: a.created_at,
  }))
}

export async function getBanStatus() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const { data } = await supabase
    .from("banned_users")
    .select("id,user_id,reason,banned_until")
    .eq("user_id", user.id)

  if (!data || data.length === 0) return null
  const ban = data[0] as unknown as BannedUserDto
  return {
    isBanned: true,
    reason: ban.reason,
    bannedUntil: ban.banned_until,
  }
}

export async function getBlockedUsers() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return []

  const { data, error } = await supabase
    .from("blocks")
    .select("id,blocker_id,blocked_id,created_at,profiles:blocked_id(nickname)")
    .eq("blocker_id", user.id)

  if (error) return []
  return (data as unknown as BlockDto[]).map((b) => ({
    id: b.id,
    blockedId: b.blocked_id,
    blockedNickname: b.profiles?.nickname || "알 수 없음",
    createdAt: b.created_at,
  }))
}

export async function getBlockedUserIds() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return []

  const { data } = await supabase
    .from("blocks")
    .select("blocked_id")
    .eq("blocker_id", user.id)

  return data?.map((b: { blocked_id: string }) => b.blocked_id) || []
}

export async function blockUser(blockedId: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: "로그인이 필요합니다." }

  const { error } = await supabase
    .from("blocks")
    .insert({ blocker_id: user.id, blocked_id: blockedId })

  if (error) return { error: "차단에 실패했습니다." }
  return { error: null }
}

export async function unblockUser(blockedId: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: "로그인이 필요합니다." }

  const { error } = await supabase
    .from("blocks")
    .delete()
    .eq("blocker_id", user.id)
    .eq("blocked_id", blockedId)

  if (error) return { error: "차단 해제에 실패했습니다." }

  revalidatePath("/board/blocked")
  return { error: null }
}

export async function reportContent(
  contentType: "post" | "comment",
  contentId: number,
  targetAuthorId: string,
  reason: string,
  detail?: string
) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: "로그인이 필요합니다." }

  const { error } = await supabase.from("reports").insert({
    reporter_id: user.id,
    content_type: contentType,
    content_id: contentId,
    target_author_id: targetAuthorId,
    reason,
    detail: detail || null,
  })

  if (error) return { error: "신고에 실패했습니다." }
  return { error: null }
}

export async function getMyPosts(offset = 0, limit = PAGE_SIZE) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return []

  const { data, error } = await supabase
    .from("posts")
    .select(
      "id,author_id,title,content,category,created_at,view_count,like_count,profiles(nickname),comments(count)"
    )
    .eq("author_id", user.id)
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1)

  if (error) return []
  return data as unknown as PostDto[]
}

export async function getCurrentUser() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const { data: profile } = await supabase
    .from("profiles")
    .select("nickname")
    .eq("id", user.id)
    .single()

  return {
    id: user.id,
    email: user.email,
    nickname: profile?.nickname || null,
  }
}
