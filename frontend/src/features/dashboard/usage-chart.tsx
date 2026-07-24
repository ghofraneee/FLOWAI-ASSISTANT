"use client";

import { motion } from "framer-motion";
import { useMemo } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Text } from "@/components/ui/typography";
import type { UsagePoint } from "@/features/dashboard/data";

type UsageChartProps = {
  data: UsagePoint[];
  loading?: boolean;
};

const seriesMeta = [
  { key: "documents" as const, label: "Documents", color: "hsl(var(--primary))" },
  { key: "assistant" as const, label: "Assistant", color: "hsl(211 80% 62%)" },
  { key: "reports" as const, label: "Reports", color: "hsl(152 45% 42%)" },
];

export function UsageChart({ data, loading = false }: UsageChartProps) {
  const max = useMemo(() => {
    const values = data.flatMap((d) => [d.documents, d.assistant, d.reports]);
    return Math.max(...values, 1);
  }, [data]);

  if (loading) {
    return (
      <Card className="h-full">
        <CardHeader>
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-3 w-48" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-56 w-full" />
        </CardContent>
      </Card>
    );
  }

  const width = 560;
  const height = 220;
  const padX = 28;
  const padY = 20;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;
  const step = data.length > 1 ? innerW / (data.length - 1) : innerW;

  function pathFor(key: keyof Omit<UsagePoint, "label">) {
    return data
      .map((point, index) => {
        const x = padX + index * step;
        const y = padY + innerH - (point[key] / max) * innerH;
        return `${index === 0 ? "M" : "L"} ${x} ${y}`;
      })
      .join(" ");
  }

  return (
    <Card className="h-full">
      <CardHeader className="pb-2">
        <CardTitle>AI usage</CardTitle>
        <Text size="body-sm" muted>
          Documents, assistant queries, and reports over the last 7 days
        </Text>
      </CardHeader>
      <CardContent>
        <div className="mb-4 flex flex-wrap gap-4">
          {seriesMeta.map((s) => (
            <div key={s.key} className="flex items-center gap-2 text-caption">
              <span
                className="size-2.5 rounded-[2px]"
                style={{ backgroundColor: s.color }}
                aria-hidden
              />
              <span className="text-muted-foreground">{s.label}</span>
            </div>
          ))}
        </div>

        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="h-56 w-full min-w-[320px]"
            role="img"
            aria-label="AI usage line chart"
          >
            {[0.25, 0.5, 0.75, 1].map((ratio) => {
              const y = padY + innerH - ratio * innerH;
              return (
                <line
                  key={ratio}
                  x1={padX}
                  x2={width - padX}
                  y1={y}
                  y2={y}
                  stroke="hsl(var(--border))"
                  strokeWidth="1"
                />
              );
            })}

            {seriesMeta.map((series, seriesIndex) => (
              <motion.path
                key={series.key}
                d={pathFor(series.key)}
                fill="none"
                stroke={series.color}
                strokeWidth="2.25"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{
                  duration: 0.8,
                  delay: seriesIndex * 0.1,
                  ease: [0.16, 1, 0.3, 1],
                }}
              />
            ))}

            {data.map((point, index) => (
              <text
                key={point.label}
                x={padX + index * step}
                y={height - 2}
                textAnchor="middle"
                className="fill-muted-foreground"
                style={{ fontSize: 11 }}
              >
                {point.label}
              </text>
            ))}
          </svg>
        </div>
      </CardContent>
    </Card>
  );
}
