"use client";

import { motion } from "framer-motion";
import { ArrowDownRight, ArrowRight, ArrowUpRight } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { KpiMetric } from "@/features/dashboard/data";
import { staggerContainer, staggerItem } from "@/design-system/motion";
import { cn } from "@/utils/cn";

type KpiCardsProps = {
  metrics: KpiMetric[];
  loading?: boolean;
};

export function KpiCards({ metrics, loading = false }: KpiCardsProps) {
  if (loading) {
    return (
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="p-5">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="mt-4 h-7 w-20" />
            <Skeleton className="mt-3 h-3 w-24" />
          </Card>
        ))}
      </div>
    );
  }

  return (
    <motion.div
      className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
      variants={staggerContainer}
      initial="initial"
      animate="animate"
    >
      {metrics.map((metric) => {
        const TrendIcon =
          metric.trend === "up"
            ? ArrowUpRight
            : metric.trend === "down"
              ? ArrowDownRight
              : ArrowRight;

        return (
          <motion.div key={metric.id} variants={staggerItem}>
            <Card className="h-full p-5">
              <CardContent className="p-0">
                <p className="text-caption text-muted-foreground">
                  {metric.label}
                </p>
                <p className="mt-3 font-mono text-h3 tracking-tight text-foreground">
                  {metric.value}
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <span
                    className={cn(
                      "inline-flex items-center gap-0.5 text-caption font-medium",
                      metric.trend === "up" && "text-success",
                      metric.trend === "down" && "text-destructive",
                      metric.trend === "flat" && "text-muted-foreground"
                    )}
                  >
                    <TrendIcon className="size-3.5" aria-hidden />
                    {metric.delta}
                  </span>
                  <span className="text-caption text-muted-foreground">
                    {metric.hint}
                  </span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
