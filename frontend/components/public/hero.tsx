"use client"

import { Sparkles, ArrowDown } from "lucide-react"
import { Button } from "@/components/ui/button"

interface HeroProps {
  total: number
  onBrowse: () => void
}

export function Hero({ total, onBrowse }: HeroProps) {
  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute left-0 top-0 -z-10 h-full w-full overflow-hidden">
        {/* Main top silver glow */}
        <div className="absolute -top-[40%] left-1/2 h-[700px] w-[1000px] -translate-x-1/2 rounded-[100%] bg-zinc-300/15 blur-[120px]" />
        {/* Subtle side metallic spread */}
        <div className="absolute -top-[20%] left-[-10%] h-[500px] w-[500px] rounded-full bg-slate-400/10 blur-[120px]" />
        <div className="absolute -top-[20%] right-[-10%] h-[500px] w-[500px] rounded-full bg-gray-300/10 blur-[120px]" />
      </div>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-px bg-gradient-to-r from-transparent via-foreground/30 to-transparent"
      />
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:py-28">
        <div className="glass metal-edge inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs text-muted-foreground">
          <Sparkles className="size-3.5 text-foreground" />
          {total > 0
            ? `${total.toLocaleString()} resources ready to download`
            : "Your premium study library"}
        </div>

        <h1 className="mt-6 text-balance text-4xl font-semibold tracking-tight sm:text-6xl">
          <span className="text-silver">Frictionless Study Materials</span>
        </h1>

        <p className="mx-auto mt-5 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
          Past papers, e-books, notes, and slides — curated, searchable, and one
          click away. No sign-up required.
        </p>

        <div className="mt-8 flex items-center justify-center">
          <Button
            size="lg"
            onClick={onBrowse}
            className="silver-surface metal-edge gap-2 font-medium transition-all duration-300 hover:-translate-y-0.5 hover:brightness-105"
          >
            Browse the library
            <ArrowDown className="size-4" />
          </Button>
        </div>
      </div>
    </section>
  )
}
