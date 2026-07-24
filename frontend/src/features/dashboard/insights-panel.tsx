"use client";

import { motion } from "framer-motion";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/feedback/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Text } from "@/components/ui/typography";
import type { InsightItem } from "@/features/dashboard/data";
import { staggerContainer, staggerItem } from "@/design-system/motion";
import { cn } from "@/utils/cn";

type InsightsPanelProps = {
  items: InsightItem[];
  loading?: boolean;
};

const impactStyles = {
  high: "border-primary/30 bg-primary/5 text-primary",
  medium: "border-warning/30 bg-warning/5 text-warning",
  low: "border-border bg-muted text-muted-foreground",
} as const;

export function InsightsPanel({ items, loading = false }: InsightsPanelProps) {
  if (loading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-4 w-36" />
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full rounded-md" />
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle>Business insights</CardTitle>
        <Text size="body-sm" muted>
          Recommended actions based on recent AI activity
        </Text>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <EmptyState
            icon="search"
            title="No insights yet"
            description="Insights appear after FlowAI processes enough workspace activity."
            size="sm"
          />
        ) : (
          <motion.ul
            className="grid gap-3 md:grid-cols-3"
            variants={staggerContainer}
            initial="initial"
            animate="animate"
          >
            {items.map((item) => (
              <motion.li
                key={item.id}
                variants={staggerItem}
                className="rounded-md border border-border bg-[hsl(var(--surface-sunken))] p-4"
              >
                <span
                  className={cn(
                    "inline-flex rounded-md border px-2 py-0.5 text-caption font-medium capitalize",
                    impactStyles[item.impact]
                  )}
                >
                  {item.impact} impact
                </span>
                <h3 className="mt-3 text-body-sm font-semibold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-body-sm text-muted-foreground">
                  {item.body}
                </p>
              </motion.li>
            ))}
          </motion.ul>
        )}
      </CardContent>
    </Card>
  );
}
