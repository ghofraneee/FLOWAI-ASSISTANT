"use client";

import { motion } from "framer-motion";

const testimonials = [
  {
    quote:
      "FlowAI cut our weekly reporting from a full day to under an hour. Clients get clearer insights, and our team gets evenings back.",
    name: "Maya Chen",
    role: "Operations Director, Northline Agency",
  },
  {
    quote:
      "We used to chase lease details across inboxes. Now the platform flags risk terms before we schedule the next showing.",
    name: "Daniel Okonkwo",
    role: "Principal Broker, Harbor Estates",
  },
  {
    quote:
      "Catalog issues used to surprise us on Mondays. Automated analysis catches them while we still have time to fix stock.",
    name: "Sofia Almeida",
    role: "Head of Ecommerce, Meridian Goods",
  },
];

export function Testimonials() {
  return (
    <section className="scroll-mt-20 border-t border-border bg-[hsl(var(--surface-sunken))] py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-caption font-medium uppercase tracking-[0.16em] text-muted-foreground">
            Testimonials
          </p>
          <h2 className="mt-3 text-h2 text-foreground sm:text-h1">
            Trusted by teams shipping under pressure
          </h2>
        </div>

        <ul className="mt-12 grid gap-10 lg:grid-cols-3 lg:gap-8">
          {testimonials.map((item, index) => (
            <motion.li
              key={item.name}
              className="flex flex-col border-t border-border pt-6"
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{
                duration: 0.4,
                delay: index * 0.07,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              <blockquote className="flex-1 text-body text-foreground">
                “{item.quote}”
              </blockquote>
              <footer className="mt-6">
                <div className="text-body-sm font-medium text-foreground">
                  {item.name}
                </div>
                <div className="text-caption text-muted-foreground">
                  {item.role}
                </div>
              </footer>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
