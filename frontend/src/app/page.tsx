import type { Metadata } from "next";

import {
  Contact,
  Features,
  Footer,
  Hero,
  HowItWorks,
  Navbar,
  Pricing,
  Solutions,
  Testimonials,
} from "@/features/landing";

const siteUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "FlowAI Assistant — Automate business workflows with AI",
    template: "%s · FlowAI Assistant",
  },
  description:
    "Analyze documents, understand data, and generate intelligent reports automatically. FlowAI Assistant helps marketing agencies, real estate, ecommerce, and small businesses automate workflows with AI.",
  keywords: [
    "AI business automation",
    "document analysis",
    "business analytics",
    "AI reports",
    "workflow automation",
    "FlowAI Assistant",
  ],
  authors: [{ name: "FlowAI Assistant" }],
  creator: "FlowAI Assistant",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "FlowAI Assistant",
    title: "Automate your business workflows with AI",
    description:
      "Analyze documents, understand data, and generate intelligent reports automatically.",
  },
  twitter: {
    card: "summary_large_image",
    title: "FlowAI Assistant",
    description:
      "AI business automation for documents, data, workflows, and intelligent reports.",
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: siteUrl,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "FlowAI Assistant",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  description:
    "AI Business Automation Platform that analyzes documents, understands data, automates tasks, and generates intelligent reports.",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
};

export default function LandingPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar />
      <main id="main">
        <Hero />
        <Features />
        <Solutions />
        <HowItWorks />
        <Testimonials />
        <Pricing />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
