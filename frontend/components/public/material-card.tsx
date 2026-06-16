"use client"

import { useState } from "react"
import { Download, FileText } from "lucide-react"
import dynamic from "next/dynamic"

import type { Material } from "@/lib/types"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

// Dynamically import the PDF component with SSR disabled
const PdfPreview = dynamic(() => import("./pdf-preview"), {
  ssr: false,
  loading: () => <Skeleton className="h-full w-full rounded-none" />,
})

interface MaterialCardProps {
  material: Material
  onDownload: (material: Material) => void
}

export function MaterialCard({ material, onDownload }: MaterialCardProps) {
  const [numPages, setNumPages] = useState<number>()
  const [isPdfLoaded, setIsPdfLoaded] = useState(false)

  let ext = "pdf"
  try {
    const urlObj = new URL(material.file_url || "")
    const match = urlObj.pathname.match(/\.([a-z0-9]+)$/i)
    if (match) ext = match[1].toLowerCase()
  } catch (e) {}

  const safeTitle = material.title.replace(/[^a-z0-9]/gi, "_").toLowerCase()
  const downloadFilename = `${safeTitle}.${ext}`

  let viewUrl = material.file_url || ""
  if (viewUrl.endsWith("?")) {
    viewUrl = viewUrl.slice(0, -1)
  }
  
  // Append download parameter to force browser download via Supabase Storage
  const downloadUrl = viewUrl.includes("supabase.co")  
    ? (viewUrl.includes("?") ? `${viewUrl}&download=` : `${viewUrl}?download=`)
    : viewUrl.replace("/upload/", "/upload/fl_attachment/")

  const isPdf = ext === "pdf"
  const isImage = ["jpg", "jpeg", "png", "webp", "gif"].includes(ext)
  return (
    <article className="silver-panel metal-edge group relative flex h-[340px] flex-col overflow-hidden rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:border-foreground/25 hover:shadow-[0_8px_30px_oklch(0_0_0/0.5)]">
      
      {/* TOP SECTION: PDF Preview (60%) */}
      <div className="relative h-[60%] w-full overflow-hidden bg-muted/30">
        {isPdf && viewUrl ? (
          <div className="pointer-events-none absolute inset-0 flex items-start justify-center">
            <PdfPreview 
              fileUrl={viewUrl} 
              onPagesLoaded={(num) => {
                setNumPages(num)
                setIsPdfLoaded(true)
              }} 
            />
          </div>
        ) : isImage && viewUrl ? (
          <img 
            src={viewUrl} 
            alt={material.title} 
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" 
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-muted/50">
             <FileText className="size-16 text-muted-foreground/20" />
          </div>
        )}
        
        {/* Subtle gradient overlay to blend into bottom section */}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
        
        {/* Badges Floating on Preview */}
        <div className="absolute left-4 top-4 flex flex-wrap items-center gap-2">
          <Badge variant="secondary" className="bg-background/80 text-foreground backdrop-blur-md">
            {material.subject}
          </Badge>
          <Badge variant="outline" className="border-border/50 bg-background/50 text-muted-foreground backdrop-blur-md">
            {material.category}
          </Badge>
        </div>
      </div>

      {/* BOTTOM SECTION: Details (40%) */}
      <div className="relative z-10 flex h-[40%] flex-col justify-between bg-background p-4">
        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-foreground">
            <FileText className="size-5" />
          </div>
          <div className="flex flex-col overflow-hidden">
            <h3 className="line-clamp-1 break-words font-semibold leading-tight tracking-tight text-foreground">
              {material.title}
            </h3>
            <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
              {isPdfLoaded && numPages && <span>{numPages} pages &bull; </span>}
              <span>{material.download_count.toLocaleString()} downloads</span>
            </div>
          </div>
        </div>

        <div className="mt-auto flex items-center">
          {material.file_url && (
            <Button
              size="sm"
              nativeButton={false}
              onClick={() => onDownload(material)}
              render={<a href={downloadUrl} download={downloadFilename} target="_blank" rel="noopener noreferrer" />}
              className="silver-surface metal-edge w-full gap-1.5 transition-all hover:brightness-105"
            >
              <Download className="size-4" />
              Download
            </Button>
          )}
        </div>
      </div>
    </article>
  )
}
