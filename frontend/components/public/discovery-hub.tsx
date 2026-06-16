"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { toast } from "sonner"
import type { Material } from "@/lib/types"
import { getMaterials, incrementDownload, ApiError } from "@/lib/api"
import { Hero } from "@/components/public/hero"
import { FilterBar } from "@/components/public/filter-bar"
import { MaterialGrid } from "@/components/public/material-grid"

export function DiscoveryHub() {
  const [materials, setMaterials] = useState<Material[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [subject, setSubject] = useState("")
  const [category, setCategory] = useState("")
  const [knownSubjects, setKnownSubjects] = useState<string[]>([])

  const gridRef = useRef<HTMLDivElement>(null)

  // Debounce the search input by 350ms.
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 350)
    return () => clearTimeout(t)
  }, [search])

  // Fetch whenever filters change.
  useEffect(() => {
    let active = true
    setIsLoading(true)
    getMaterials({ subject, category, search: debouncedSearch })
      .then((data) => {
        if (!active) return
        setMaterials(data)
        // Build a stable union of subjects so the dropdown stays populated.
        setKnownSubjects((prev) => {
          const set = new Set(prev)
          data.forEach((m) => set.add(m.subject))
          return Array.from(set).sort()
        })
      })
      .catch((err) => {
        if (!active) return
        const msg =
          err instanceof ApiError
            ? err.message
            : "Could not reach the server. Is the API running?"
        toast.error(msg)
        setMaterials([])
      })
      .finally(() => active && setIsLoading(false))
    return () => {
      active = false
    }
  }, [subject, category, debouncedSearch])

  const handleDownload = useCallback((material: Material) => {
    // Optimistic UI: bump the counter immediately.
    setMaterials((prev) =>
      prev.map((m) =>
        m.id === material.id
          ? { ...m, download_count: m.download_count + 1 }
          : m,
      ),
    )

    incrementDownload(material.id)
      .then((res) => {
        // Reconcile with the server's authoritative count.
        setMaterials((prev) =>
          prev.map((m) =>
            m.id === res.id ? { ...m, download_count: res.download_count } : m,
          ),
        )
      })
      .catch(() => {
        // Roll back the optimistic increment on failure.
        setMaterials((prev) =>
          prev.map((m) =>
            m.id === material.id
              ? { ...m, download_count: Math.max(0, m.download_count - 1) }
              : m,
          ),
        )
        toast.error("Failed to register the download.")
      })
  }, [])

  const handleClear = useCallback(() => {
    setSearch("")
    setSubject("")
    setCategory("")
  }, [])

  const scrollToGrid = useCallback(() => {
    gridRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
  }, [])

  const subjectOptions = useMemo(() => knownSubjects, [knownSubjects])

  return (
    <main>
      <Hero total={materials.length} onBrowse={scrollToGrid} />

      <div
        ref={gridRef}
        className="mx-auto max-w-7xl scroll-mt-20 px-4 pb-24 md:px-8 lg:px-12"
      >
        <FilterBar
          search={search}
          subject={subject}
          category={category}
          subjects={subjectOptions}
          onSearchChange={setSearch}
          onSubjectChange={setSubject}
          onCategoryChange={setCategory}
          onClear={handleClear}
        />

        <div className="mt-8">
          <MaterialGrid
            materials={materials}
            isLoading={isLoading}
            onDownload={handleDownload}
          />
        </div>
      </div>
    </main>
  )
}
