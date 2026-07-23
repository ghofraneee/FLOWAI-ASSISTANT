"use client";

import { motion } from "framer-motion";
import * as React from "react";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Text } from "@/components/ui/typography";
import { fadeIn, staggerContainer, staggerItem } from "@/design-system/motion";
import { cn } from "@/utils/cn";

export type LoadingStateProps = {
  label?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
};

function LoadingState({
  label = "Loading…",
  className,
  size = "md",
}: LoadingStateProps) {
  return (
    <motion.div
      role="status"
      aria-live="polite"
      className={cn(
        "flex w-full flex-col items-center justify-center gap-3",
        size === "sm" && "py-6",
        size === "md" && "py-12",
        size === "lg" && "py-20",
        className
      )}
      {...fadeIn}
    >
      <Spinner size={size === "sm" ? "sm" : size === "lg" ? "lg" : "md"} />
      <Text size="body-sm" muted>
        {label}
      </Text>
    </motion.div>
  );
}

function PageSkeleton({ className }: { className?: string }) {
  return (
    <motion.div
      className={cn("flex w-full flex-col gap-6", className)}
      variants={staggerContainer}
      initial="initial"
      animate="animate"
      aria-busy
      aria-label="Loading content"
    >
      <motion.div variants={staggerItem} className="flex flex-col gap-2">
        <Skeleton variant="title" className="max-w-xs" />
        <Skeleton variant="text" className="max-w-md" />
      </motion.div>
      <motion.div
        variants={staggerItem}
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {Array.from({ length: 3 }).map((_, i) => (
          <CardSkeleton key={i} />
        ))}
      </motion.div>
    </motion.div>
  );
}

function CardSkeleton({ className }: { className?: string }) {
  return (
    <Card className={cn(className)} aria-hidden>
      <CardHeader className="gap-2">
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-3 w-3/4" />
      </CardHeader>
      <CardContent className="flex flex-col gap-2 pt-3">
        <Skeleton variant="text" />
        <Skeleton variant="text" className="w-5/6" />
        <Skeleton variant="button" className="mt-2" />
      </CardContent>
    </Card>
  );
}

function TableSkeleton({
  rows = 5,
  className,
}: {
  rows?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "w-full overflow-hidden rounded-lg border border-border",
        className
      )}
      aria-busy
      aria-label="Loading table"
    >
      <div className="flex gap-4 border-b border-border bg-muted/40 px-4 py-3">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-3 w-32" />
        <Skeleton className="ml-auto h-3 w-16" />
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="flex gap-4 border-b border-border px-4 py-3 last:border-0"
        >
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-3 w-40" />
          <Skeleton className="ml-auto h-3 w-12" />
        </div>
      ))}
    </div>
  );
}

export { LoadingState, PageSkeleton, CardSkeleton, TableSkeleton };
