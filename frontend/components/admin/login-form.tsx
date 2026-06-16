"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Loader2, Lock, ShieldCheck } from "lucide-react"
import { login, setToken, ApiError } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface LoginFormProps {
  onSuccess: () => void
}

export function LoginForm({ onSuccess }: LoginFormProps) {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!username || !password) {
      toast.error("Please enter your username and password.")
      return
    }
    setIsLoading(true)
    try {
      const res = await login(username, password)
      setToken(res.access_token)
      toast.success("Welcome back, admin.")
      onSuccess()
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : "Could not reach the server. Is the API running?"
      toast.error(msg)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="relative flex min-h-[calc(100dvh-4rem)] items-center justify-center px-4">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_50%_50%_at_50%_30%,rgba(99,102,241,0.15),transparent)]"
      />
      <div className="w-full max-w-sm animate-in fade-in slide-in-from-bottom-4">
        <div className="rounded-2xl border border-white/10 bg-card p-8 shadow-[0_0_40px_rgba(0,0,0,0.4)]">
          <div className="flex flex-col items-center text-center">
            <span className="flex size-12 items-center justify-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/30">
              <ShieldCheck className="size-6" />
            </span>
            <h1 className="mt-4 text-xl font-semibold tracking-tight">
              Admin access
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Sign in to manage your study materials.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                autoComplete="username"
                disabled={isLoading}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                disabled={isLoading}
              />
            </div>
            <Button
              type="submit"
              disabled={isLoading}
              className="mt-2 gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <Lock className="size-4" />
                  Sign in
                </>
              )}
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
