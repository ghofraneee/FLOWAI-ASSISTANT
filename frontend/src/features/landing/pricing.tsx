"use client";

import { motion } from "framer-motion";
import Link from "next/link";

import { Button } from "@/components/ui/button";

const plans = [
  {
    name: "Starter",
    price: "$0",
    period: "to start",
    description: "Explore document analysis and sample automations.",
    cta: "Start Free",
    highlighted: false,
    features: ["500 pages / month", "2 workflows", "Email support"],
  },
  {
    name: "Growth",
    price: "$79",
    period: "/ seat / month",
    description: "For teams running reports and automations weekly.",
    cta: "Start Free trial",
    highlighted: true,
    features: [
      "Unlimited documents",
      "Advanced analytics",
      "Shared workspaces",
      "Priority support",
    ],
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "",
    description: "Security, SSO, and dedicated success for larger orgs.",
    cta: "Talk to sales",
    highlighted: false,
    features: ["SSO & SCIM", "Custom models", "SLA & onboarding"],
  },
];

export function Pricing() {
  return (
    <section id="pricing" className="scroll-mt-20 border-t border-border py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-caption font-medium uppercase tracking-[0.16em] text-muted-foreground">
            Pricing
          </p>
          <h2 className="mt-3 text-h2 text-foreground sm:text-h1">
            Simple plans that scale with your workflow
          </h2>
          <p className="mt-3 text-body text-muted-foreground">
            Placeholder pricing—final packages will unlock with billing. Start
            free today.
          </p>
        </div>

        <ul className="mt-12 grid gap-4 lg:grid-cols-3">
          {plans.map((plan, index) => (
            <motion.li
              key={plan.name}
              className={`flex flex-col rounded-lg border p-6 sm:p-7 ${
                plan.highlighted
                  ? "border-primary/40 bg-primary/[0.04]"
                  : "border-border bg-background"
              }`}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{
                duration: 0.4,
                delay: index * 0.06,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              <h3 className="text-h4 text-foreground">{plan.name}</h3>
              <p className="mt-2 text-body-sm text-muted-foreground">
                {plan.description}
              </p>
              <div className="mt-6 flex items-baseline gap-1.5">
                <span className="text-h2 tracking-tight text-foreground">
                  {plan.price}
                </span>
                {plan.period ? (
                  <span className="text-caption text-muted-foreground">
                    {plan.period}
                  </span>
                ) : null}
              </div>
              <ul className="mt-6 flex flex-1 flex-col gap-2.5">
                {plan.features.map((feature) => (
                  <li
                    key={feature}
                    className="text-body-sm text-muted-foreground before:mr-2 before:text-primary before:content-['–']"
                  >
                    {feature}
                  </li>
                ))}
              </ul>
              <Button
                className="mt-8 w-full"
                variant={plan.highlighted ? "default" : "outline"}
                asChild
              >
                <Link
                  href={
                    plan.name === "Enterprise" ? "#contact" : "/register"
                  }
                >
                  {plan.cta}
                </Link>
              </Button>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
