"use client";

import { motion } from "framer-motion";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { DashboardPreview } from "@/features/landing/dashboard-preview";
import { Logo } from "@/features/landing/logo";

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-14">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_120%_80%_at_50%_-10%,_hsl(var(--primary)/0.14)_0%,_transparent_55%),linear-gradient(to_bottom,_hsl(var(--background))_0%,_hsl(var(--surface-sunken))_100%)]"
      />

      <div className="relative mx-auto flex max-w-6xl flex-col items-center px-4 pb-10 pt-16 text-center sm:px-6 sm:pb-14 sm:pt-24">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center"
        >
          <Logo className="mb-8 scale-110 sm:mb-10 sm:scale-125" />
          <h1 className="max-w-3xl text-balance text-display text-foreground sm:text-[3.25rem] sm:leading-[1.1]">
            Automate your business workflows with AI
          </h1>
          <p className="mt-5 max-w-xl text-balance text-body text-muted-foreground sm:text-[1.0625rem] sm:leading-relaxed">
            Analyze documents, understand data, and generate intelligent reports
            automatically.
          </p>
          <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
            <Button size="lg" asChild>
              <Link href="/register">Start Free</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="#contact">Request Demo</Link>
            </Button>
          </div>
        </motion.div>
      </div>

      <DashboardPreview />
    </section>
  );
}
