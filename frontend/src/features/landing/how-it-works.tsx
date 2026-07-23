"use client";

import { motion } from "framer-motion";

const steps = [
  {
    title: "Upload",
    description:
      "Drop documents, CSVs, or connect your existing workspace. FlowAI indexes everything securely.",
  },
  {
    title: "Analyze",
    description:
      "Models extract structure, detect anomalies, and map relationships across your business data.",
  },
  {
    title: "Automate",
    description:
      "Publish workflows and reports that keep running—so insight becomes action without extra effort.",
  },
];

export function HowItWorks() {
  return (
    <section className="scroll-mt-20 border-t border-border py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-caption font-medium uppercase tracking-[0.16em] text-muted-foreground">
            How it works
          </p>
          <h2 className="mt-3 text-h2 text-foreground sm:text-h1">
            From raw files to running workflows
          </h2>
        </div>

        <ol className="mt-12 grid gap-8 sm:grid-cols-3 sm:gap-6">
          {steps.map((step, index) => (
            <motion.li
              key={step.title}
              className="relative"
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{
                duration: 0.4,
                delay: index * 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              <div className="font-mono text-caption text-primary">
                Step {index + 1}
              </div>
              <h3 className="mt-3 text-h3 text-foreground">{step.title}</h3>
              <p className="mt-2 text-body-sm text-muted-foreground">
                {step.description}
              </p>
              {index < steps.length - 1 ? (
                <div
                  aria-hidden
                  className="absolute right-0 top-3 hidden h-px w-8 translate-x-full bg-border sm:block lg:w-12"
                />
              ) : null}
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
