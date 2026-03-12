"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

export async function signUp(formData: FormData) {
  const supabase = await createClient()
  const email = formData.get("email") as string
  const password = formData.get("password") as string

  const { error } = await supabase.auth.signUp({ email, password })

  if (error) {
    return { error: error.message }
  }

  revalidatePath("/", "layout")
  redirect("/nickname")
}

export async function signIn(formData: FormData) {
  const supabase = await createClient()
  const email = formData.get("email") as string
  const password = formData.get("password") as string
  const redirectTo = formData.get("redirect") as string | null

  const { error } = await supabase.auth.signInWithPassword({ email, password })

  if (error) {
    return { error: "이메일 또는 비밀번호가 올바르지 않습니다." }
  }

  // Check if nickname exists
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (user) {
    const { data: profiles } = await supabase
      .from("profiles")
      .select("nickname")
      .eq("id", user.id)
      .single()

    if (!profiles?.nickname) {
      redirect("/nickname")
    }
  }

  revalidatePath("/", "layout")
  redirect(redirectTo || "/board")
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  revalidatePath("/", "layout")
  redirect("/board")
}

export async function signInWithGoogle() {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/auth/callback`,
    },
  })

  if (error) {
    return { error: error.message }
  }

  if (data.url) {
    redirect(data.url)
  }
}

export async function checkNickname(nickname: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: "로그인이 필요합니다." }
  }

  const { data, error } = await supabase.rpc("check_nickname", {
    p_nickname: nickname,
    p_user_id: user.id,
  })

  if (error) {
    return { error: "닉네임 확인 중 오류가 발생했습니다." }
  }

  if (!data.valid) {
    const message =
      data.reason === "banned_word"
        ? "사용할 수 없는 닉네임입니다."
        : data.reason === "duplicate"
          ? "이미 사용 중인 닉네임입니다."
          : "사용할 수 없는 닉네임입니다."
    return { error: message }
  }

  return { error: null }
}

export async function setNickname(nickname: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: "로그인이 필요합니다." }
  }

  // Validate
  const check = await checkNickname(nickname)
  if (check.error) {
    return { error: check.error }
  }

  // Upsert profile
  const { error } = await supabase
    .from("profiles")
    .upsert({ id: user.id, nickname }, { onConflict: "id" })

  if (error) {
    return { error: "닉네임 설정에 실패했습니다." }
  }

  revalidatePath("/", "layout")
  redirect("/board")
}
