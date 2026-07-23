import Link from "next/link";

import { Logo } from "@/features/landing/logo";

const footerLinks = {
  Product: [
    { href: "#features", label: "Features" },
    { href: "#solutions", label: "Solutions" },
    { href: "#pricing", label: "Pricing" },
  ],
  Company: [
    { href: "#contact", label: "Contact" },
    { href: "#contact", label: "Request Demo" },
  ],
  Legal: [
    { href: "#", label: "Privacy" },
    { href: "#", label: "Terms" },
  ],
} as const;

export function Footer() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-body-sm text-muted-foreground">
            AI business automation for documents, data, workflows, and
            intelligent reports.
          </p>
        </div>

        {Object.entries(footerLinks).map(([group, links]) => (
          <div key={group}>
            <p className="text-caption font-medium uppercase tracking-[0.14em] text-muted-foreground">
              {group}
            </p>
            <ul className="mt-3 space-y-2">
              {links.map((link) => (
                <li key={`${group}-${link.label}`}>
                  <Link
                    href={link.href}
                    className="text-body-sm text-foreground/80 transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-caption text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© {new Date().getFullYear()} FlowAI Assistant. All rights reserved.</p>
          <p className="font-mono">Automate with clarity.</p>
        </div>
      </div>
    </footer>
  );
}
