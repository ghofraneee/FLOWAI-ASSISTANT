"use client";

import {
  FileText,
  FileType2,
  Loader2,
  Trash2,
  Upload,
} from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/utils/cn";
import type { DocumentSummary } from "@/types/documents";

const ACCEPT = ".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain";

type DocumentUploadProps = {
  uploading: boolean;
  onUpload: (file: File) => void;
};

export function DocumentUpload({ uploading, onUpload }: DocumentUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  function handleFiles(files: FileList | null) {
    const file = files?.[0];
    if (file) onUpload(file);
  }

  return (
    <div
      className={cn(
        "relative rounded-xl border-2 border-dashed p-8 text-center transition-colors",
        dragOver
          ? "border-primary bg-primary/5"
          : "border-border bg-card hover:border-primary/40"
      )}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        handleFiles(e.dataTransfer.files);
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        className="hidden"
        disabled={uploading}
        onChange={(e) => handleFiles(e.target.files)}
      />
      <div className="mx-auto flex max-w-md flex-col items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          {uploading ? (
            <Loader2 className="h-6 w-6 animate-spin" />
          ) : (
            <Upload className="h-6 w-6" />
          )}
        </div>
        <div>
          <p className="text-body font-medium text-foreground">
            {uploading ? "Analyzing document…" : "Upload a document"}
          </p>
          <p className="mt-1 text-body-sm text-muted-foreground">
            PDF, DOCX, or TXT · Max 10 MB
          </p>
        </div>
        <Button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
        >
          Choose file
        </Button>
      </div>
    </div>
  );
}

type DocumentHistoryProps = {
  documents: DocumentSummary[];
  loading: boolean;
  onDelete: (id: string) => void;
  deletingId: string | null;
};

function fileIcon(type: string) {
  if (type === "pdf") return FileText;
  return FileType2;
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function statusBadge(status: string) {
  const styles: Record<string, string> = {
    ready: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    processing: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    failed: "bg-destructive/10 text-destructive",
  };
  return styles[status] ?? "bg-muted text-muted-foreground";
}

export function DocumentHistory({
  documents,
  loading,
  onDelete,
  deletingId,
}: DocumentHistoryProps) {
  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-20 animate-pulse rounded-lg border border-border bg-muted/40"
          />
        ))}
      </div>
    );
  }

  if (documents.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2">
      {documents.map((doc) => {
        const Icon = fileIcon(doc.file_type);
        const isDeleting = deletingId === doc.id;
        return (
          <div
            key={doc.id}
            className="group flex items-start gap-3 rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary/30"
          >
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-muted">
              <Icon className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/dashboard/documents/${doc.id}`}
                  className="truncate font-medium text-foreground hover:text-primary"
                >
                  {doc.original_filename}
                </Link>
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-caption uppercase tracking-wide",
                    statusBadge(doc.status)
                  )}
                >
                  {doc.status}
                </span>
              </div>
              <p className="mt-1 text-body-sm text-muted-foreground">
                {doc.file_type.toUpperCase()} · {formatSize(doc.size_bytes)} ·{" "}
                {new Date(doc.created_at).toLocaleDateString()}
              </p>
              {doc.preview ? (
                <p className="mt-2 line-clamp-2 text-body-sm text-muted-foreground">
                  {doc.preview}
                </p>
              ) : null}
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
              disabled={isDeleting}
              aria-label="Delete document"
              onClick={() => onDelete(doc.id)}
            >
              {isDeleting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="h-4 w-4" />
              )}
            </Button>
          </div>
        );
      })}
    </div>
  );
}
