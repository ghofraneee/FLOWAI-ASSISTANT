"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Logo } from "@/features/landing/logo";
import { dashboardNav } from "@/features/dashboard/data";
import { cn } from "@/utils/cn";

type SidebarProps = {
  onNavigate?: () => void;
  className?: string;
};

export function Sidebar({ onNavigate, className }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "flex h-full w-64 flex-col border-r border-border bg-background",
        className
      )}
    >
      <div className="flex h-14 items-center border-b border-border px-4">
        <Link href="/dashboard" onClick={onNavigate} aria-label="FlowAI dashboard">
          <Logo />
        </Link>
      </div>

      <nav className="flex-1 space-y-1 p-3" aria-label="Dashboard">
        {dashboardNav.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-2.5 rounded-md px-3 py-2 text-body-sm transition-colors duration-150",
                active
                  ? "bg-primary/10 font-medium text-primary"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
              aria-current={active ? "page" : undefined}
            >
              <Icon className="size-4 shrink-0" aria-hidden />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border p-4">
        <p className="text-caption text-muted-foreground">FlowAI Assistant</p>
        <p className="mt-0.5 font-mono text-caption text-muted-foreground/80">
          v0.1.0
        </p>
      </div>
    </aside>
  );
}
