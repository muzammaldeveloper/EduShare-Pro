"use client"

import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import { Loader2, UploadCloud, FileText, X } from "lucide-react"
import { CATEGORIES, type Category, type Material } from "@/lib/types"
import { uploadMaterial, updateMaterial, ApiError } from "@/lib/api"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface MaterialFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** When provided, the dialog edits this material instead of creating one. */
  material?: Material | null
  onSaved: (material: Material) => void
}

export function MaterialFormDialog({
  open,
  onOpenChange,
  material,
  onSaved,
}: MaterialFormDialogProps) {
  const isEdit = Boolean(material)
  const [title, setTitle] = useState("")
  const [subject, setSubject] = useState("")
  const [category, setCategory] = useState<Category | "">("")
  const [file, setFile] = useState<File | null>(null)
  const [dragActive, setDragActive] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  // Sync form state whenever the dialog opens.
  useEffect(() => {
    if (open) {
      setTitle(material?.title ?? "")
      setSubject(material?.subject ?? "")
      setCategory(material?.category ?? "")
      setFile(null)
      setDragActive(false)
    }
  }, [open, material])

  function handleFiles(files: FileList | null) {
    if (files && files.length > 0) setFile(files[0])
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title || !subject || !category) {
      toast.error("Title, subject, and category are required.")
      return
    }
    if (!isEdit && !file) {
      toast.error("Please attach a file to upload.")
      return
    }

    setIsSaving(true)
    try {
      let saved: Material
      if (isEdit && material) {
        saved = await updateMaterial(material.id, {
          title,
          subject,
          category: category as Category,
        })
        toast.success("Material updated successfully.")
      } else {
        saved = await uploadMaterial({
          title,
          subject,
          category,
          file: file as File,
        })
        toast.success("File uploaded successfully.")
      }
      onSaved(saved)
      onOpenChange(false)
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : "Something went wrong. Please try again."
      toast.error(msg)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Edit material" : "Upload new material"}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update the metadata for this material."
              : "Add a file and its details to your library."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Physics Midterm 2024"
              disabled={isSaving}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="subject">Subject</Label>
              <Input
                id="subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Physics"
                disabled={isSaving}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="category">Category</Label>
              <Select
                value={category}
                onValueChange={(v) => setCategory(v as Category)}
                disabled={isSaving}
              >
                <SelectTrigger id="category">
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {!isEdit && (
            <div className="flex flex-col gap-2">
              <Label>File</Label>
              {file ? (
                <div className="flex items-center justify-between rounded-lg border border-white/10 bg-secondary/50 px-3 py-2.5">
                  <span className="flex min-w-0 items-center gap-2 text-sm">
                    <FileText className="size-4 shrink-0 text-primary" />
                    <span className="truncate">{file.name}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setFile(null)}
                    className="text-muted-foreground transition-colors hover:text-foreground"
                    aria-label="Remove file"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault()
                    setDragActive(true)
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={(e) => {
                    e.preventDefault()
                    setDragActive(false)
                    handleFiles(e.dataTransfer.files)
                  }}
                  className={cn(
                    "flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-white/15 px-4 py-8 text-center transition-colors",
                    dragActive
                      ? "border-primary/60 bg-primary/5"
                      : "hover:border-white/30 hover:bg-secondary/40",
                  )}
                >
                  <UploadCloud className="size-6 text-muted-foreground" />
                  <span className="text-sm font-medium">
                    Drag & drop, or click to browse
                  </span>
                  <span className="text-xs text-muted-foreground">
                    PDF, DOCX, slides, and more
                  </span>
                </button>
              )}
              <input
                ref={inputRef}
                type="file"
                className="sr-only"
                onChange={(e) => handleFiles(e.target.files)}
              />
            </div>
          )}

          <DialogFooter className="mt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving} className="gap-2">
              {isSaving && <Loader2 className="size-4 animate-spin" />}
              {isEdit ? "Save changes" : "Upload"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
