"use client"

import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"
import { Plus, Loader2 } from "lucide-react"
import type { Material } from "@/lib/types"
import {
  getAdminMaterials,
  deleteMaterial,
  isAuthenticated,
  clearToken,
  ApiError,
} from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { LoginForm } from "@/components/admin/login-form"
import { MaterialsTable } from "@/components/admin/materials-table"
import { MaterialFormDialog } from "@/components/admin/material-form-dialog"
import { AnalyticsPanel } from "@/components/admin/analytics-panel"
import { SettingsPanel } from "@/components/admin/settings-panel"

export function AdminWorkspace() {
  const [authed, setAuthed] = useState<boolean | null>(null)
  const [materials, setMaterials] = useState<Material[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Material | null>(null)

  // Resolve auth state on mount (localStorage is client-only).
  useEffect(() => {
    setAuthed(isAuthenticated())
  }, [])

  const loadMaterials = useCallback(() => {
    setIsLoading(true)
    getAdminMaterials()
      .then(setMaterials)
      .catch((err) => {
        if (err instanceof ApiError && err.status === 401) {
          clearToken()
          setAuthed(false)
          toast.error("Session expired. Please sign in again.")
          return
        }
        const msg =
          err instanceof ApiError
            ? err.message
            : "Could not reach the server. Is the API running?"
        toast.error(msg)
        setMaterials([])
      })
      .finally(() => setIsLoading(false))
  }, [])

  useEffect(() => {
    if (authed) loadMaterials()
  }, [authed, loadMaterials])

  const handleSaved = useCallback((saved: Material) => {
    setMaterials((prev) => {
      const exists = prev.some((m) => m.id === saved.id)
      if (exists) {
        return prev.map((m) => (m.id === saved.id ? saved : m))
      }
      return [saved, ...prev]
    })
  }, [])

  const handleDelete = useCallback(async (material: Material) => {
    // Optimistic removal with rollback on error.
    const snapshot = materials
    setMaterials((prev) => prev.filter((m) => m.id !== material.id))
    try {
      await deleteMaterial(material.id)
      toast.success("Material deleted.")
    } catch (err) {
      setMaterials(snapshot)
      const msg =
        err instanceof ApiError ? err.message : "Failed to delete material."
      toast.error(msg)
      throw err
    }
  }, [materials])

  const handleLogout = useCallback(() => {
    clearToken()
    setAuthed(false)
    setMaterials([])
    toast.success("Signed out.")
  }, [])

  // Initial auth check still resolving.
  if (authed === null) {
    return (
      <div className="flex min-h-[calc(100dvh-4rem)] items-center justify-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!authed) {
    return <LoginForm onSuccess={() => setAuthed(true)} />
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 md:px-8 lg:px-12">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Admin workspace
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your study materials, track downloads, and configure your
            backend.
          </p>
        </div>
        <Button
          onClick={() => {
            setEditing(null)
            setDialogOpen(true)
          }}
          className="gap-2 self-start shadow-[0_0_20px_rgba(99,102,241,0.2)] sm:self-auto"
        >
          <Plus className="size-4" />
          Upload material
        </Button>
      </div>

      <Tabs defaultValue="materials" className="mt-8">
        <TabsList>
          <TabsTrigger value="materials">Materials</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="materials" className="mt-6">
          <MaterialsTable
            materials={materials}
            isLoading={isLoading}
            onEdit={(m) => {
              setEditing(m)
              setDialogOpen(true)
            }}
            onDelete={handleDelete}
          />
        </TabsContent>

        <TabsContent value="analytics" className="mt-6">
          <AnalyticsPanel materials={materials} />
        </TabsContent>

        <TabsContent value="settings" className="mt-6">
          <SettingsPanel onLogout={handleLogout} />
        </TabsContent>
      </Tabs>

      <MaterialFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        material={editing}
        onSaved={handleSaved}
      />
    </main>
  )
}
