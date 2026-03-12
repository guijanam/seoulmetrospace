import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get("code")

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error) {
      // Check if nickname exists
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("nickname")
          .eq("id", user.id)
          .single()

        if (!profile?.nickname) {
          return NextResponse.redirect(`${origin}/nickname`)
        }
      }

      return NextResponse.redirect(`${origin}/board`)
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth_failed`)
}
