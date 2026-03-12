"use client"

import { useState } from "react"
import { setNickname, checkNickname } from "@/actions/auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

const NICKNAME_REGEX = /^[가-힣]{1,5}$/

export default function NicknamePage() {
  const [nickname, setNicknameValue] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isChecking, setIsChecking] = useState(false)
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null)

  const isValid = NICKNAME_REGEX.test(nickname)

  async function handleCheck() {
    if (!isValid) return
    setIsChecking(true)
    setError(null)
    setIsAvailable(null)

    const result = await checkNickname(nickname)
    if (result.error) {
      setError(result.error)
      setIsAvailable(false)
    } else {
      setIsAvailable(true)
    }
    setIsChecking(false)
  }

  async function handleSubmit() {
    if (!isValid) return
    setIsLoading(true)
    setError(null)

    const result = await setNickname(nickname)
    if (result?.error) {
      setError(result.error)
      setIsLoading(false)
    }
  }

  function getHelperText() {
    if (error) return error
    if (nickname.length > 0 && !isValid) return "한글 1~5자만 가능합니다."
    if (isAvailable) return "사용 가능한 닉네임입니다."
    return null
  }

  const helperText = getHelperText()

  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">닉네임 설정</CardTitle>
        <CardDescription>
          커뮤니티에서 사용할 닉네임을 설정해주세요
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="nickname">닉네임</Label>
          <div className="flex gap-2">
            <Input
              id="nickname"
              value={nickname}
              onChange={(e) => {
                setNicknameValue(e.target.value)
                setIsAvailable(null)
                setError(null)
              }}
              placeholder="한글 1~5자"
              disabled={isLoading}
              maxLength={5}
            />
            <Button
              type="button"
              variant="outline"
              onClick={handleCheck}
              disabled={!isValid || isChecking || isLoading}
            >
              {isChecking ? "확인 중..." : "중복확인"}
            </Button>
          </div>
          {helperText && (
            <p
              className={`text-sm ${
                isAvailable
                  ? "text-green-600 dark:text-green-400"
                  : error || (nickname.length > 0 && !isValid)
                    ? "text-destructive"
                    : "text-muted-foreground"
              }`}
            >
              {helperText}
            </p>
          )}
        </div>
        <Button
          className="w-full"
          onClick={handleSubmit}
          disabled={!isValid || !isAvailable || isLoading}
        >
          {isLoading ? "설정 중..." : "닉네임 설정"}
        </Button>
      </CardContent>
    </Card>
  )
}
