"use client";

import { Check, Copy, User } from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { MarkdownContent } from "@/features/assistant/markdown-content";
import type { ChatMessage } from "@/types/assistant";
import { cn } from "@/utils/cn";

type MessageBubbleProps = {
  message: ChatMessage;
};

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === "user";
  const [copied, setCopied] = useState(false);

  async function copyContent() {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // clipboard may be unavailable
    }
  }

  return (
    <motion.div
      className={cn("flex w-full gap-3", isUser ? "justify-end" : "justify-start")}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
    >
      {!isUser ? (
        <div
          className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md bg-primary text-caption font-semibold text-primary-foreground"
          aria-hidden
        >
          AI
        </div>
      ) : null}

      <div className={cn("max-w-[min(100%,42rem)]", isUser && "order-first")}>
        <div
          className={cn(
            "rounded-lg border px-3.5 py-3",
            isUser
              ? "border-primary/20 bg-primary text-primary-foreground"
              : "border-border bg-card text-card-foreground"
          )}
        >
          {isUser ? (
            <p className="whitespace-pre-wrap text-body-sm leading-relaxed">
              {message.content}
            </p>
          ) : (
            <MarkdownContent content={message.content} />
          )}
        </div>

        {!isUser ? (
          <div className="mt-1.5 flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-caption text-muted-foreground"
              onClick={() => void copyContent()}
              aria-label={copied ? "Copied" : "Copy response"}
            >
              {copied ? (
                <>
                  <Check className="size-3.5" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="size-3.5" />
                  Copy
                </>
              )}
            </Button>
          </div>
        ) : null}
      </div>

      {isUser ? (
        <div
          className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-muted text-muted-foreground"
          aria-hidden
        >
          <User className="size-4" />
        </div>
      ) : null}
    </motion.div>
  );
}

export function AssistantTypingIndicator() {
  return (
    <div className="flex items-start gap-3" role="status" aria-live="polite">
      <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md bg-primary text-caption font-semibold text-primary-foreground">
        AI
      </div>
      <div className="rounded-lg border border-border bg-card px-4 py-3">
        <div className="flex items-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="size-1.5 rounded-full bg-muted-foreground/70"
              animate={{ opacity: [0.3, 1, 0.3], y: [0, -2, 0] }}
              transition={{
                duration: 0.9,
                repeat: Infinity,
                delay: i * 0.15,
                ease: "easeInOut",
              }}
            />
          ))}
          <span className="sr-only">Assistant is thinking</span>
        </div>
      </div>
    </div>
  );
}
