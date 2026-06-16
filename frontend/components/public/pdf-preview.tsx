"use client"

import { Document, Page, pdfjs } from "react-pdf"
import { FileText } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"

import "react-pdf/dist/Page/AnnotationLayer.css"
import "react-pdf/dist/Page/TextLayer.css"

// Next.js (App Router/Turbopack) worker configuration for react-pdf
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`

interface PdfPreviewProps {
  fileUrl: string
  onPagesLoaded: (numPages: number) => void
}

export default function PdfPreview({ fileUrl, onPagesLoaded }: PdfPreviewProps) {
  return (
    <Document
      file={fileUrl}
      onLoadSuccess={({ numPages }) => onPagesLoaded(numPages)}
      loading={<Skeleton className="h-full w-full rounded-none" />}
      error={
        <div className="flex h-full w-full items-center justify-center bg-muted/50">
          <FileText className="size-10 text-muted-foreground/50" />
        </div>
      }
    >
      <Page
        pageNumber={1}
        width={300}
        renderTextLayer={false}
        renderAnnotationLayer={false}
        className="transition-transform duration-500 group-hover:scale-105"
      />
    </Document>
  )
}
