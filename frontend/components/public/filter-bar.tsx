"use client"

import { Search, X } from "lucide-react"
import { CATEGORIES } from "@/lib/types"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const ALL = "__all__"

interface FilterBarProps {
  search: string
  subject: string
  category: string
  subjects: string[]
  onSearchChange: (value: string) => void
  onSubjectChange: (value: string) => void
  onCategoryChange: (value: string) => void
  onClear: () => void
}

export function FilterBar({
  search,
  subject,
  category,
  subjects,
  onSearchChange,
  onSubjectChange,
  onCategoryChange,
  onClear,
}: FilterBarProps) {
  const hasFilters = Boolean(search || subject || category)

  return (
    <div className="sticky top-16 z-40 -mx-4 border-b border-white/10 bg-background/80 px-4 py-3 backdrop-blur-md sm:mx-0 sm:rounded-2xl sm:border sm:px-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by title..."
            className="pl-9"
            aria-label="Search materials"
          />
        </div>

        <div className="flex gap-3">
          <Select
            value={subject || ALL}
            onValueChange={(v) => onSubjectChange(!v || v === ALL ? "" : v)}
          >
            <SelectTrigger className="w-full min-w-[140px] sm:w-[160px]">
              <SelectValue placeholder="Subject">
                {(value: string) =>
                  !value || value === ALL ? "Subject" : value
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All subjects</SelectItem>
              {subjects.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={category || ALL}
            onValueChange={(v) => onCategoryChange(!v || v === ALL ? "" : v)}
          >
            <SelectTrigger className="w-full min-w-[140px] sm:w-[160px]">
              <SelectValue placeholder="Category">
                {(value: string) =>
                  !value || value === ALL ? "Category" : value
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All categories</SelectItem>
              {CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {hasFilters && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onClear}
              aria-label="Clear filters"
              className="shrink-0 text-muted-foreground"
            >
              <X className="size-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
