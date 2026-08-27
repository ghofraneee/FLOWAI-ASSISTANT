"use client";

import { ArrowLeft, Copy, FileSearch, Lightbulb, MessageSquare } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { ErrorBanner } from "@/components/feedback/error-state";
import { LoadingState } from "@/components/feedback/loading-state";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MarkdownContent } from "@/features/assistant/markdown-content";
import { ApiClientError, documentsService } from "@/services";
import type { DocumentDetail, DocumentQuestion } from "@/types/documents";

type DocumentAnalysisViewProps = {
  document: DocumentDetail;
  onAsk: (question: string) => Promise<void>;
  asking: boolean;
};

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Button type="button" variant="ghost" size="sm" onClick={() => void copy()}>
      <Copy className="mr-1.5 h-3.5 w-3.5" />
      {copied ? "Copied" : "Copy"}
    </Button>
  );
}

export function DocumentAnalysisView({
  document,
  onAsk,
  asking,
}: DocumentAnalysisViewProps) {
  const [question, setQuestion] = useState("");
  const analysis = document.analysis;

  async function handleAsk(e: React.FormEvent) {
    e.preventDefault();
    const q = question.trim();
    if (!q || asking) return;
    await onAsk(q);
    setQuestion("");
  }

  return (
    <div className="space-y-6">
      {document.status === "failed" ? (
        <ErrorBanner
          message={
            document.error_message ?? "Could not process this document."
          }
        />
      ) : null}

      {analysis ? (
        <>
          <section className="rounded-xl border border-border bg-card p-6">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FileSearch className="h-5 w-5 text-primary" />
                <h2 className="text-heading-sm font-semibold">AI Summary</h2>
              </div>
              <CopyButton text={analysis.summary} />
            </div>
            <MarkdownContent content={analysis.summary} />
            <p className="mt-4 text-caption text-muted-foreground">
              Model: {analysis.model} · {analysis.total_tokens} tokens
            </p>
          </section>

          <section className="rounded-xl border border-border bg-card p-6">
            <div className="mb-4 flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-primary" />
              <h2 className="text-heading-sm font-semibold">
                Important information
              </h2>
            </div>
            <ul className="space-y-2">
              {analysis.key_points.map((point, i) => (
                <li
                  key={i}
                  className="flex gap-2 text-body-sm leading-relaxed text-foreground"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </section>
        </>
      ) : document.status === "processing" ? (
        <LoadingState label="Extracting text and running AI analysis…" />
      ) : null}

      {document.extracted_text ? (
        <section className="rounded-xl border border-border bg-card p-6">
          <h2 className="mb-3 text-heading-sm font-semibold">Extracted text</h2>
          <div className="max-h-64 overflow-y-auto rounded-lg bg-muted/40 p-4">
            <pre className="whitespace-pre-wrap font-sans text-body-sm text-muted-foreground">
              {document.extracted_text.slice(0, 4000)}
              {document.extracted_text.length > 4000 ? "\n\n…" : ""}
            </pre>
          </div>
        </section>
      ) : null}

      {document.status === "ready" ? (
        <section className="rounded-xl border border-border bg-card p-6">
          <div className="mb-4 flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-primary" />
            <h2 className="text-heading-sm font-semibold">Ask a question</h2>
          </div>
          <form onSubmit={(e) => void handleAsk(e)} className="space-y-3">
            <Textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="What are the payment terms? Who are the parties?"
              rows={3}
              disabled={asking}
            />
            <Button type="submit" disabled={asking || !question.trim()}>
              {asking ? "Thinking…" : "Ask"}
            </Button>
          </form>

          {document.questions.length > 0 ? (
            <div className="mt-6 space-y-4 border-t border-border pt-6">
              {document.questions.map((q) => (
                <QuestionThread key={q.id} item={q} />
              ))}
            </div>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}

function QuestionThread({ item }: { item: DocumentQuestion }) {
  return (
    <div className="space-y-2">
      <p className="text-body-sm font-medium text-foreground">{item.question}</p>
      <div className="rounded-lg bg-muted/30 p-4">
        <MarkdownContent content={item.answer} />
      </div>
    </div>
  );
}

type DocumentAnalysisPageProps = {
  documentId: string;
};

export function DocumentAnalysisPage({ documentId }: DocumentAnalysisPageProps) {
  const [document, setDocument] = useState<DocumentDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const detail = await documentsService.get(documentId);
      setDocument(detail);
    } catch (err) {
      setError(toErrorMessage(err, "Failed to load document"));
    } finally {
      setLoading(false);
    }
  }, [documentId]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleAsk(question: string) {
    setAsking(true);
    setError(null);
    try {
      const result = await documentsService.askQuestion(documentId, question);
      setDocument((prev) =>
        prev
          ? {
              ...prev,
              questions: [...prev.questions, result.question],
              updated_at: result.document.updated_at,
            }
          : prev
      );
    } catch (err) {
      setError(toErrorMessage(err, "Failed to get an answer"));
    } finally {
      setAsking(false);
    }
  }

  if (loading) {
    return <LoadingState label="Loading analysis…" className="py-16" />;
  }

  if (!document) {
    return (
      <div className="py-16 text-center">
        <p className="text-muted-foreground">{error ?? "Document not found"}</p>
        <Button asChild variant="link" className="mt-4">
          <Link href="/dashboard/documents">
            <ArrowLeft className="mr-1.5 h-4 w-4 inline" />
            Back to documents
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <Button asChild variant="ghost" size="sm">
          <Link href="/dashboard/documents">
            <ArrowLeft className="mr-1.5 h-4 w-4" />
            Documents
          </Link>
        </Button>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-heading font-semibold text-foreground">
            {document.original_filename}
          </h1>
          <p className="text-body-sm text-muted-foreground">
            {document.file_type.toUpperCase()} ·{" "}
            {new Date(document.created_at).toLocaleString()}
          </p>
        </div>
      </div>

      {error ? <ErrorBanner message={error} onDismiss={() => setError(null)} /> : null}

      <DocumentAnalysisView
        document={document}
        onAsk={handleAsk}
        asking={asking}
      />
    </div>
  );
}

function toErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof ApiClientError) return err.message;
  if (err instanceof Error) return err.message;
  return fallback;
}
