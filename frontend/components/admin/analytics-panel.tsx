"use client"

import { useMemo } from "react"
import { Download, FileStack, Layers, TrendingUp } from "lucide-react"
import type { Material } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface AnalyticsPanelProps {
  materials: Material[]
}

export function AnalyticsPanel({ materials }: AnalyticsPanelProps) {
  const stats = useMemo(() => {
    const totalDownloads = materials.reduce(
      (sum, m) => sum + m.download_count,
      0,
    )
    const subjects = new Set(materials.map((m) => m.subject))
    const top = [...materials]
      .sort((a, b) => b.download_count - a.download_count)
      .slice(0, 5)

    const byCategory = materials.reduce<Record<string, number>>((acc, m) => {
      acc[m.category] = (acc[m.category] ?? 0) + 1
      return acc
    }, {})

    return {
      totalMaterials: materials.length,
      totalDownloads,
      totalSubjects: subjects.size,
      top,
      byCategory: Object.entries(byCategory).sort((a, b) => b[1] - a[1]),
    }
  }, [materials])

  const cards = [
    {
      label: "Total materials",
      value: stats.totalMaterials,
      icon: FileStack,
    },
    {
      label: "Total downloads",
      value: stats.totalDownloads,
      icon: Download,
    },
    { label: "Subjects covered", value: stats.totalSubjects, icon: Layers },
  ]

  const maxDownloads = stats.top[0]?.download_count || 1

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {cards.map(({ label, value, icon: Icon }) => (
          <Card key={label} className="border-white/10 bg-card">
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <p className="text-sm text-muted-foreground">{label}</p>
                <p className="mt-1 text-2xl font-semibold tracking-tight">
                  {value.toLocaleString()}
                </p>
              </div>
              <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-inset ring-primary/20">
                <Icon className="size-5" />
              </span>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="border-white/10 bg-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="size-4 text-primary" />
              Most downloaded
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {stats.top.length === 0 && (
              <p className="text-sm text-muted-foreground">No data yet.</p>
            )}
            {stats.top.map((m) => (
              <div key={m.id} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="truncate">{m.title}</span>
                  <span className="shrink-0 text-muted-foreground">
                    {m.download_count.toLocaleString()}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{
                      width: `${(m.download_count / maxDownloads) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border-white/10 bg-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Layers className="size-4 text-primary" />
              By category
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {stats.byCategory.length === 0 && (
              <p className="text-sm text-muted-foreground">No data yet.</p>
            )}
            {stats.byCategory.map(([cat, count]) => (
              <div
                key={cat}
                className="flex items-center justify-between rounded-lg border border-white/10 bg-secondary/40 px-3 py-2 text-sm"
              >
                <span>{cat}</span>
                <span className="text-muted-foreground">{count}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
