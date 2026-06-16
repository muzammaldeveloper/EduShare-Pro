"use client"

import { FileSearch } from "lucide-react"
import type { Material } from "@/lib/types"
import { Skeleton } from "@/components/ui/skeleton"
import { MaterialCard } from "@/components/public/material-card"

interface MaterialGridProps {
  materials: Material[]
  isLoading: boolean
  onDownload: (material: Material) => void
}

export function MaterialGrid({
  materials,
  isLoading,
  onDownload,
}: MaterialGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="rounded-2xl border border-white/10 bg-card p-5"
          >
            <div className="flex items-center justify-between">
              <div className="flex gap-2">
                <Skeleton className="h-5 w-16 rounded-full" />
                <Skeleton className="h-5 w-14 rounded-full" />
              </div>
              <Skeleton className="size-9 rounded-lg" />
            </div>
            <Skeleton className="mt-4 h-5 w-full" />
            <Skeleton className="mt-2 h-5 w-2/3" />
            <div className="flex items-center justify-between pt-8">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-28 rounded-md" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (materials.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-card/40 px-6 py-20 text-center">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-secondary text-muted-foreground">
          <FileSearch className="size-7" />
        </span>
        <h3 className="mt-5 text-lg font-semibold tracking-tight">
          No materials found
        </h3>
        <p className="mt-1 max-w-sm text-pretty text-sm text-muted-foreground">
          Try adjusting your search or clearing the active filters to see more
          study materials.
        </p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {materials.map((material, i) => (
        <div
          key={material.id}
          className="animate-in fade-in slide-in-from-bottom-4"
          style={{ animationDelay: `${Math.min(i, 8) * 40}ms`, animationFillMode: "both" }}
        >
          <MaterialCard material={material} onDownload={onDownload} />
        </div>
      ))}
    </div>
  )
}
