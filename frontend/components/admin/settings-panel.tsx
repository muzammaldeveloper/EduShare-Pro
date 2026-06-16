"use client"

import { Server, KeyRound, LogOut } from "lucide-react"
import { API_BASE_URL } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface SettingsPanelProps {
  onLogout: () => void
}

export function SettingsPanel({ onLogout }: SettingsPanelProps) {
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <Card className="border-white/10 bg-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Server className="size-4 text-primary" />
            API connection
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="flex items-center justify-between rounded-lg border border-white/10 bg-secondary/40 px-3 py-2.5 text-sm">
            <span className="text-muted-foreground">Base URL</span>
            <code className="font-mono text-xs">{API_BASE_URL}</code>
          </div>
          <p className="text-xs text-muted-foreground">
            Set <code className="font-mono">NEXT_PUBLIC_API_BASE_URL</code> in
            your environment to point the app at your deployed backend.
          </p>
        </CardContent>
      </Card>

      <Card className="border-white/10 bg-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <KeyRound className="size-4 text-primary" />
            Session
          </CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            You are signed in as an administrator. Sign out to clear your access
            token from this device.
          </p>
          <Button
            variant="outline"
            onClick={onLogout}
            className="shrink-0 gap-2 border-white/15"
          >
            <LogOut className="size-4" />
            Sign out
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
