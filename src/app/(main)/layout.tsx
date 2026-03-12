import { BoardHeader } from "@/components/board/board-header"
import { getCurrentUser } from "@/actions/board"

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await getCurrentUser()

  return (
    <div className="bg-background min-h-screen">
      <BoardHeader user={user} />
      <main className="mx-auto max-w-2xl">{children}</main>
    </div>
  )
}
