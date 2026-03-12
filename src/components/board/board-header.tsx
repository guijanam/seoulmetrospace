"use client"

import Link from "next/link"
import { useEffect } from "react"
import { LogIn, LogOut, User, FileText, ShieldBan } from "lucide-react"
import { ThemeToggle } from "@/components/layout/theme-toggle"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useScrollTop } from "@/hooks/use-scroll-top"
import { useAuthStore } from "@/stores/use-auth-store"
import { signOut } from "@/actions/auth"
import { cn } from "@/lib/utils"

interface BoardHeaderProps {
  user: {
    id: string
    email: string | undefined
    nickname: string | null
  } | null
}

export function BoardHeader({ user }: BoardHeaderProps) {
  const scrolled = useScrollTop()
  const { setUser, setNickname } = useAuthStore()

  // Hydrate auth store from server
  useEffect(() => {
    if (user) {
      setUser({ id: user.id } as never)
      setNickname(user.nickname)
    }
  }, [user, setUser, setNickname])

  return (
    <header
      className={cn(
        "bg-background/80 sticky top-0 z-50 w-full backdrop-blur-md transition-shadow",
        scrolled && "border-border border-b shadow-sm"
      )}
    >
      <div className="mx-auto flex h-14 max-w-2xl items-center justify-between px-4">
        <Link href="/board" className="text-lg font-bold">
          서울메트로스페이스
        </Link>

        <div className="flex items-center gap-1">
          <ThemeToggle />
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm">
                  <User className="mr-1.5 h-4 w-4" />
                  {user.nickname || "사용자"}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link href="/board/my-posts">
                    <FileText className="mr-2 h-4 w-4" />내 글
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/board/blocked">
                    <ShieldBan className="mr-2 h-4 w-4" />
                    차단 관리
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={async () => {
                    await signOut()
                  }}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  로그아웃
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button asChild variant="ghost" size="sm">
              <Link href="/login">
                <LogIn className="mr-1.5 h-4 w-4" />
                로그인
              </Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  )
}
