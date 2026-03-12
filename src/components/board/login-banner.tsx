import Link from "next/link"
import { LogIn } from "lucide-react"
import { Button } from "@/components/ui/button"

export function LoginBanner() {
  return (
    <div className="bg-muted/50 flex items-center justify-between rounded-md border p-3">
      <p className="text-muted-foreground text-sm">
        로그인하면 글 작성과 댓글을 이용할 수 있습니다.
      </p>
      <Button asChild size="sm" variant="outline">
        <Link href="/login">
          <LogIn className="mr-1.5 h-4 w-4" />
          로그인
        </Link>
      </Button>
    </div>
  )
}
