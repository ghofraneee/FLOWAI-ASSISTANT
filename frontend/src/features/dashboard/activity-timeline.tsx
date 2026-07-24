"use client";

import { motion } from "framer-motion";
import { Bot, FileText, FolderOpen, Workflow } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/feedback/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Text } from "@/components/ui/typography";
import type { TimelineItem } from "@/features/dashboard/data";
import { staggerContainer, staggerItem } from "@/design-system/motion";

const typeIcon = {
  document: FolderOpen,
  report: FileText,
  workflow: Workflow,
  assistant: Bot,
} as const;

type ActivityTimelineProps = {
  items: TimelineItem[];
  loading?: boolean;
};

export function ActivityTimeline({
  items,
  loading = false,
}: ActivityTimelineProps) {
  if (loading) {
    return (
      <Card className="h-full">
        <CardHeader>
          <Skeleton className="h-4 w-32" />
        </CardHeader>
        <CardContent className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex gap-3">
              <Skeleton className="size-9 rounded-md" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3 w-2/3" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-full">
      <CardHeader className="pb-2">
        <CardTitle>Activity timeline</CardTitle>
        <Text size="body-sm" muted>
          Latest workspace events
        </Text>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <EmptyState
            icon="inbox"
            title="No activity yet"
            description="Analyze a document or run an assistant task to see events here."
            size="sm"
          />
        ) : (
          <motion.ul
            className="space-y-1"
            variants={staggerContainer}
            initial="initial"
            animate="animate"
          >
            {items.map((item) => {
              const Icon = typeIcon[item.type];
              return (
                <motion.li
                  key={item.id}
                  variants={staggerItem}
                  className="flex gap-3 rounded-md px-1 py-2.5 transition-colors hover:bg-muted/50"
                >
                  <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-md border border-border bg-[hsl(var(--surface-sunken))] text-primary">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <p className="truncate text-body-sm font-medium text-foreground">
                        {item.title}
                      </p>
                      <time className="shrink-0 text-caption text-muted-foreground">
                        {item.time}
                      </time>
                    </div>
                    <p className="mt-0.5 truncate text-caption text-muted-foreground">
                      {item.detail}
                    </p>
                  </div>
                </motion.li>
              );
            })}
          </motion.ul>
        )}
      </CardContent>
    </Card>
  );
}
