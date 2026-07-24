"use client";

import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { Sidebar } from "@/features/dashboard/sidebar";
import { Topbar } from "@/features/dashboard/topbar";
import { dashboardNav } from "@/features/dashboard/data";

const titles: Record<string, { title: string; description: string }> = {
  "/dashboard": {
    title: "Dashboard",
    description: "Overview of AI usage, activity, and business insights",
  },
  "/dashboard/assistant": {
    title: "AI Assistant",
    description: "Ask questions and run guided automations",
  },
  "/dashboard/documents": {
    title: "Documents",
    description: "Upload, analyze, and manage business documents",
  },
  "/dashboard/analytics": {
    title: "Data Analysis",
    description: "Explore trends and operational metrics",
  },
  "/dashboard/reports": {
    title: "Reports",
    description: "Generate and share intelligent reports",
  },
  "/dashboard/workflows": {
    title: "Workflows",
    description: "Automate handoffs after analysis completes",
  },
  "/dashboard/settings": {
    title: "Settings",
    description: "Workspace preferences and account security",
  },
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const meta = useMemo(() => {
    const exact = titles[pathname];
    if (exact) return exact;
    const match = dashboardNav.find(
      (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
    );
    return {
      title: match?.label ?? "Dashboard",
      description: "",
    };
  }, [pathname]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <div className="flex min-h-screen bg-[hsl(var(--surface-sunken))]">
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        <Sidebar />
      </div>

      <AnimatePresence>
        {mobileOpen ? (
          <>
            <motion.button
              type="button"
              aria-label="Close navigation overlay"
              className="fixed inset-0 z-40 bg-[hsl(var(--overlay))] lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              className="fixed inset-y-0 left-0 z-50 w-64 lg:hidden"
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              <Sidebar onNavigate={() => setMobileOpen(false)} />
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>

      <div className="flex min-h-screen w-full flex-1 flex-col lg:pl-64">
        <Topbar
          title={meta.title}
          description={meta.description}
          onOpenMobileNav={() => setMobileOpen(true)}
        />
        <main className="flex-1 px-4 py-6 sm:px-6 sm:py-8">{children}</main>
      </div>
    </div>
  );
}
