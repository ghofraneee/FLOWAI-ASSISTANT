"use client";

import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Text } from "@/components/ui/typography";

export function Contact() {
  const [submitted, setSubmitted] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <section
      id="contact"
      className="scroll-mt-20 border-t border-border bg-[hsl(var(--surface-sunken))] py-20 sm:py-28"
    >
      <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        <div>
          <p className="text-caption font-medium uppercase tracking-[0.16em] text-muted-foreground">
            Contact
          </p>
          <h2 className="mt-3 text-h2 text-foreground sm:text-h1">
            Request a demo or talk to our team
          </h2>
          <p className="mt-3 max-w-md text-body text-muted-foreground">
            Tell us about your workflows. We’ll show how FlowAI Assistant fits
            your stack—and how fast you can go live.
          </p>
          <dl className="mt-8 space-y-3 text-body-sm">
            <div>
              <dt className="text-muted-foreground">Email</dt>
              <dd className="text-foreground">hello@flowai.assistant</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Login</dt>
              <dd className="text-foreground">
                Existing customers can{" "}
                <a href="/login" className="text-primary hover:underline">
                  sign in here
                </a>
                .
              </dd>
            </div>
          </dl>
        </div>

        <motion.form
          onSubmit={onSubmit}
          className="flex flex-col gap-4 rounded-lg border border-border bg-background p-5 sm:p-6"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          noValidate
        >
          {submitted ? (
            <div role="status" className="py-8 text-center">
              <p className="text-h4 text-foreground">Thanks—we’ll be in touch</p>
              <Text muted className="mt-2" size="body-sm">
                This is a placeholder form. Backend wiring comes next.
              </Text>
            </div>
          ) : (
            <>
              <Field
                id="name"
                label="Full name"
                name="name"
                autoComplete="name"
                required
                placeholder="Alex Morgan"
              />
              <Field
                id="email"
                label="Work email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="alex@company.com"
              />
              <Field
                id="company"
                label="Company"
                name="company"
                autoComplete="organization"
                placeholder="Acme Inc."
              />
              <Field
                id="message"
                label="How can we help?"
                name="message"
                multiline
                required
                placeholder="We want to automate weekly board reports…"
              />
              <Button type="submit" className="mt-2 w-full sm:w-auto">
                Request Demo
              </Button>
            </>
          )}
        </motion.form>
      </div>
    </section>
  );
}
