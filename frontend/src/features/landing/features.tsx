"use client";

import { motion } from "framer-motion";
import {
  BarChart3,
  FileSearch,
  FileText,
  Workflow,
  type LucideIcon,
} from "lucide-react";

const features: {
  title: string;
  description: string;
  icon: LucideIcon;
}[] = [
  {
    title: "AI Document Analysis",
    description:
      "Extract clauses, entities, and risks from contracts, invoices, and PDFs in seconds.",
    icon: FileSearch,
  },
  {
    title: "Business Data Analytics",
    description:
      "Turn spreadsheets and warehouse exports into clear trends your team can act on.",
    icon: BarChart3,
  },
  {
    title: "AI Report Generation",
    description:
      "Produce executive-ready summaries and board packs without the late-night scramble.",
    icon: FileText,
  },
  {
    title: "Workflow Automation",
    description:
      "Trigger follow-ups, approvals, and handoffs the moment insight is ready.",
    icon: Workflow,
  },
];

export function Features() {
  return (
    <section id="features" className="scroll-mt-20 border-t border-border py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-caption font-medium uppercase tracking-[0.16em] text-muted-foreground">
            Features
          </p>
          <h2 className="mt-3 text-h2 text-foreground sm:text-h1">
            Everything your ops team needs to move faster
          </h2>
          <p className="mt-3 text-body text-muted-foreground">
            One platform for documents, data, reports, and automation—built for
            businesses that outgrow spreadsheets.
          </p>
        </div>

        <ul className="mt-12 grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.li
                key={feature.title}
                className="flex gap-4 bg-background p-6 sm:p-8"
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.35 }}
                transition={{
                  duration: 0.4,
                  delay: index * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-md border border-border bg-[hsl(var(--surface-sunken))] text-primary">
                  <Icon className="size-4" aria-hidden />
                </span>
                <div>
                  <h3 className="text-h4 text-foreground">{feature.title}</h3>
                  <p className="mt-2 text-body-sm text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              </motion.li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
