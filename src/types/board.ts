export interface BoardCategory {
  id: number
  code: string
  displayName: string
  sortOrder: number
  isAnonymous: boolean
}

export interface Post {
  id: number
  authorId: string
  authorNickname: string
  category: string
  categoryDisplayName: string
  isAnonymous: boolean
  title: string
  content: string
  createdAt: string
  commentCount: number
  viewCount: number
  likeCount: number
  isLiked: boolean
}

export interface Comment {
  id: number
  postId: number
  parentId: number | null
  authorId: string
  authorNickname: string
  content: string
  isDeleted: boolean
  createdAt: string
  replies: Comment[]
}

export enum ReportReason {
  SPAM = "SPAM",
  ABUSE = "ABUSE",
  INAPPROPRIATE = "INAPPROPRIATE",
  OTHER = "OTHER",
}

export const REPORT_REASON_LABELS: Record<ReportReason, string> = {
  [ReportReason.SPAM]: "스팸/광고",
  [ReportReason.ABUSE]: "욕설/비방",
  [ReportReason.INAPPROPRIATE]: "부적절한 콘텐츠",
  [ReportReason.OTHER]: "기타",
}

export interface BlockedUser {
  id: number
  blockedId: string
  blockedNickname: string
  createdAt: string
}

export interface Announcement {
  id: number
  title: string
  content: string
  isPinned: boolean
  createdAt: string
}

export interface BanStatus {
  isBanned: boolean
  reason: string
  bannedUntil: string | null
}

// Supabase DTO types (raw response shapes)
export interface PostDto {
  id: number
  author_id: string
  title: string
  content: string
  category: string
  created_at: string
  view_count: number
  like_count: number
  profiles: { nickname: string } | null
  comments: { count: number }[]
}

export interface CommentDto {
  id: number
  post_id: number
  parent_id: number | null
  author_id: string
  content: string
  is_deleted: boolean
  created_at: string
  profiles: { nickname: string } | null
}

export interface BoardCategoryDto {
  id: number
  code: string
  display_name: string
  sort_order: number
  is_active: boolean
  is_anonymous: boolean
}

export interface AnnouncementDto {
  id: number
  title: string
  content: string
  is_pinned: boolean
  created_at: string
}

export interface BlockDto {
  id: number
  blocker_id: string
  blocked_id: string
  created_at: string
  profiles: { nickname: string } | null
}

export interface BannedUserDto {
  id: number
  user_id: string
  reason: string
  banned_until: string | null
}
