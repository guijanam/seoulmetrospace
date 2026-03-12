import { getBlockedUsers, getCurrentUser } from "@/actions/board"
import { BlockedUsersContent } from "@/components/board/blocked-users-content"
import { redirect } from "next/navigation"

export default async function BlockedUsersPage() {
  const user = await getCurrentUser()
  if (!user) redirect("/login")

  const blockedUsers = await getBlockedUsers()

  return <BlockedUsersContent initialBlockedUsers={blockedUsers} />
}
