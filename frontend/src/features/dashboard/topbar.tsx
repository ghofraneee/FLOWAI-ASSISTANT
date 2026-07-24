"use client";

import { Menu } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { ThemeToggle } from "@/components/providers/theme-toggle";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/typography";
import { authService } from "@/services/api";
import { useAuthStore } from "@/store/auth-store";

type TopbarProps = {
  title: string;
  description?: string;
  onOpenMobileNav: () => void;
};

export function Topbar({ title, description, onOpenMobileNav }: TopbarProps) {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const clearSession = useAuthStore((s) => s.clearSession);
  const [loggingOut, setLoggingOut] = useState(false);

  async function onLogout() {
    setLoggingOut(true);
    try {
      await authService.logout();
    } catch {
      // clear local session anyway
    } finally {
      clearSession();
      router.replace("/login");
      setLoggingOut(false);
    }
  }

  const initials =
    user?.full_name
      ?.split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "FA";

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="flex h-14 items-center gap-3 px-4 sm:px-6">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="lg:hidden"
          aria-label="Open navigation"
          onClick={onOpenMobileNav}
        >
          <Menu className="size-4" />
        </Button>

        <div className="min-w-0 flex-1">
          <h1 className="truncate text-body font-semibold tracking-tight text-foreground">
            {title}
          </h1>
          {description ? (
            <Text size="caption" muted className="hidden truncate sm:block">
              {description}
            </Text>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <div
            className="hidden items-center gap-2 rounded-md border border-border px-2 py-1 sm:flex"
            title={user?.email}
          >
            <span className="flex size-7 items-center justify-center rounded-md bg-primary/10 text-caption font-medium text-primary">
              {initials}
            </span>
            <span className="max-w-[140px] truncate text-body-sm text-foreground">
              {user?.full_name ?? "Account"}
            </span>
          </div>
          <Button
            variant="outline"
            size="sm"
            loading={loggingOut}
            onClick={() => void onLogout()}
          >
            Log out
          </Button>
        </div>
      </div>
    </header>
  );
}
