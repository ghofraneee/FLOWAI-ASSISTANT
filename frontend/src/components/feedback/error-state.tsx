"use client";

import { motion } from "framer-motion";
import { AlertCircle, AlertTriangle, WifiOff } from "lucide-react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Heading, Text } from "@/components/ui/typography";
import { fadeUp } from "@/design-system/motion";
import { cn } from "@/utils/cn";

export type ErrorStateProps = {
  title?: string;
  description?: string;
  error?: Error | string | null;
  variant?: "error" | "warning" | "offline";
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
  compact?: boolean;
};

const variantConfig = {
  error: {
    icon: AlertCircle,
    iconClass: "text-destructive",
    surfaceClass: "border-destructive/20 bg-destructive/5",
    defaultTitle: "Something went wrong",
    defaultDescription: "An unexpected error occurred. Please try again.",
  },
  warning: {
    icon: AlertTriangle,
    iconClass: "text-warning",
    surfaceClass: "border-warning/20 bg-warning/5",
    defaultTitle: "Attention needed",
    defaultDescription: "Please review the issue and try again.",
  },
  offline: {
    icon: WifiOff,
    iconClass: "text-muted-foreground",
    surfaceClass: "border-border bg-muted/40",
    defaultTitle: "You’re offline",
    defaultDescription: "Check your connection and retry when you’re back online.",
  },
} as const;

function ErrorState({
  title,
  description,
  error,
  variant = "error",
  onRetry,
  retryLabel = "Try again",
  className,
  compact = false,
}: ErrorStateProps) {
  const config = variantConfig[variant];
  const Icon = config.icon;
  const detail =
    typeof error === "string"
      ? error
      : error instanceof Error
        ? error.message
        : null;

  return (
    <motion.div
      role="alert"
      className={cn(
        "flex w-full flex-col items-center text-center",
        compact ? "gap-3 px-4 py-6" : "gap-4 px-6 py-10",
        className
      )}
      {...fadeUp}
    >
      <div
        className={cn(
          "flex size-12 items-center justify-center rounded-lg border",
          config.surfaceClass,
          config.iconClass
        )}
        aria-hidden
      >
        <Icon className="size-5" />
      </div>
      <div className="flex max-w-md flex-col gap-1.5">
        <Heading level="h4" as="h3">
          {title ?? config.defaultTitle}
        </Heading>
        <Text size="body-sm" muted>
          {description ?? detail ?? config.defaultDescription}
        </Text>
      </div>
      {onRetry ? (
        <Button type="button" variant="outline" onClick={onRetry}>
          {retryLabel}
        </Button>
      ) : null}
    </motion.div>
  );
}

/**
 * Inline field / banner error — denser than full ErrorState.
 */
function ErrorBanner({
  message,
  className,
  onDismiss,
}: {
  message: string;
  className?: string;
  onDismiss?: () => void;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "flex items-start gap-2.5 rounded-md border border-destructive/25 bg-destructive/5 px-3 py-2.5",
        className
      )}
    >
      <AlertCircle
        className="mt-0.5 size-4 shrink-0 text-destructive"
        aria-hidden
      />
      <p className="flex-1 text-body-sm text-foreground">{message}</p>
      {onDismiss ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-auto px-1.5 py-0.5 text-caption"
          onClick={onDismiss}
        >
          Dismiss
        </Button>
      ) : null}
    </div>
  );
}

export { ErrorState, ErrorBanner };
