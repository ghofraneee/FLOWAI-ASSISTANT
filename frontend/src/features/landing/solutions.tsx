"use client";

import { motion } from "framer-motion";

const solutions = [
  {
    title: "Marketing Agencies",
    description:
      "Summarize client briefs, audit creatives, and ship performance reports without manual copy-paste.",
  },
  {
    title: "Real Estate",
    description:
      "Parse listings, leases, and comps—then surface pricing signals for agents and investors.",
  },
  {
    title: "E-commerce",
    description:
      "Monitor catalogs, reviews, and fulfillment data to catch issues before customers do.",
  },
  {
    title: "Small Businesses",
    description:
      "Automate admin work so founders stay focused on customers, not document chaos.",
  },
];

export function Solutions() {
  return (
    <section
      id="solutions"
      className="scroll-mt-20 border-t border-border bg-[hsl(var(--surface-sunken))] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-caption font-medium uppercase tracking-[0.16em] text-muted-foreground">
            Solutions
          </p>
          <h2 className="mt-3 text-h2 text-foreground sm:text-h1">
            Built for teams who live in documents and data
          </h2>
        </div>

        <ol className="mt-12 divide-y divide-border border-y border-border">
          {solutions.map((item, index) => (
            <motion.li
              key={item.title}
              className="grid gap-3 py-8 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)] sm:gap-10"
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{
                duration: 0.4,
                delay: index * 0.05,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-caption text-muted-foreground">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="text-h4 text-foreground">{item.title}</h3>
              </div>
              <p className="text-body text-muted-foreground sm:pt-0.5">
                {item.description}
              </p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
