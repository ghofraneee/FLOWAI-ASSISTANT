"use client";

import { motion } from "framer-motion";

const bars = [42, 68, 55, 82, 48, 74, 61, 88, 53, 70, 64, 79];

export function DashboardPreview() {
  return (
    <div
      className="relative w-full overflow-hidden border-y border-border bg-[hsl(var(--surface-sunken))]"
      aria-hidden
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_hsl(var(--primary)/0.12)_0%,_transparent_55%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,_hsl(var(--border)/0.5)_1px,_transparent_1px),linear-gradient(to_bottom,_hsl(var(--border)/0.5)_1px,_transparent_1px)] bg-[size:48px_48px] opacity-40" />

      <div className="relative mx-auto grid max-w-6xl gap-px border-x border-border bg-border md:grid-cols-[200px_1fr_220px]">
        {/* Sidebar */}
        <motion.aside
          className="hidden flex-col gap-4 bg-card p-4 md:flex"
          initial={{ opacity: 0, x: -12 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="h-3 w-20 rounded-sm bg-muted" />
          <div className="flex flex-col gap-2">
            {["Documents", "Analytics", "Reports", "Automations"].map(
              (item, i) => (
                <div
                  key={item}
                  className={`rounded-md px-2.5 py-2 text-caption ${
                    i === 0
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground"
                  }`}
                >
                  {item}
                </div>
              )
            )}
          </div>
        </motion.aside>

        {/* Main canvas */}
        <motion.div
          className="flex min-h-[280px] flex-col gap-4 bg-card p-4 sm:min-h-[340px] sm:p-5"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-caption text-muted-foreground">Pipeline</div>
              <div className="text-body-sm font-medium text-foreground">
                Weekly intelligence overview
              </div>
            </div>
            <div className="rounded-md border border-border px-2.5 py-1 text-caption text-muted-foreground">
              Live
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {[
              { label: "Docs processed", value: "1,284" },
              { label: "Automations", value: "36" },
              { label: "Reports", value: "18" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-md border border-border bg-background px-3 py-2.5"
              >
                <div className="text-caption text-muted-foreground">
                  {stat.label}
                </div>
                <div className="mt-1 font-mono text-body font-medium tracking-tight text-foreground">
                  {stat.value}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-1 items-end gap-1.5 rounded-md border border-border bg-background px-3 pb-3 pt-6 sm:gap-2">
            {bars.map((height, index) => (
              <motion.div
                key={index}
                className="flex-1 rounded-sm bg-primary/80"
                initial={{ height: 8 }}
                whileInView={{ height: `${height}%` }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.7,
                  delay: 0.15 + index * 0.04,
                  ease: [0.16, 1, 0.3, 1],
                }}
                style={{ maxHeight: "100%" }}
              />
            ))}
          </div>
        </motion.div>

        {/* Insight rail */}
        <motion.aside
          className="flex flex-col gap-3 bg-card p-4"
          initial={{ opacity: 0, x: 12 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.45, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="text-caption text-muted-foreground">AI insights</div>
          {[
            "Invoice anomalies down 22%",
            "3 workflows ready to publish",
            "Report draft generated",
          ].map((insight, i) => (
            <motion.div
              key={insight}
              className="rounded-md border border-border bg-background px-3 py-2.5 text-body-sm text-foreground"
              initial={{ opacity: 0, y: 6 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.35 + i * 0.1, duration: 0.35 }}
            >
              {insight}
            </motion.div>
          ))}
        </motion.aside>
      </div>
    </div>
  );
}
