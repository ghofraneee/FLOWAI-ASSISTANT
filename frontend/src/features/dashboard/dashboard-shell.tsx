"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Heading, Text } from "@/components/ui/typography";
import { Logo } from "@/features/landing/logo";
import { ThemeToggle } from "@/components/providers/theme-toggle";
import { authService } from "@/services/api";
import { useAuthStore } from "@/store/auth-store";

export function DashboardShell() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const clearSession = useAuthStore((s) => s.clearSession);
  const [loggingOut, setLoggingOut] = useState(false);

  async function onLogout() {
    setLoggingOut(true);
    try {
      await authService.logout();
    } catch {
      // Still clear local session if API fails
    } finally {
      clearSession();
      router.replace("/login");
      setLoggingOut(false);
    }
  }

  return (
    <div className="min-h-screen bg-[hsl(var(--surface-sunken))]">
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/dashboard" aria-label="Dashboard home">
            <Logo />
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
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

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <Heading level="h2" as="h1">
          Welcome{user?.full_name ? `, ${user.full_name.split(" ")[0]}` : ""}
        </Heading>
        <Text muted className="mt-2">
          Your workspace is ready. Document analysis, analytics, and automations
          will live here.
        </Text>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Account</CardTitle>
              <CardDescription>Signed-in profile</CardDescription>
            </CardHeader>
            <CardContent className="space-y-1 text-body-sm">
              <p>
                <span className="text-muted-foreground">Email · </span>
                {user?.email}
              </p>
              <p>
                <span className="text-muted-foreground">Status · </span>
                {user?.is_active ? "Active" : "Disabled"}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Documents</CardTitle>
              <CardDescription>Coming soon</CardDescription>
            </CardHeader>
            <CardContent>
              <Text size="body-sm" muted>
                Upload and analyze contracts, invoices, and PDFs.
              </Text>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Automations</CardTitle>
              <CardDescription>Coming soon</CardDescription>
            </CardHeader>
            <CardContent>
              <Text size="body-sm" muted>
                Trigger workflows when new insights are ready.
              </Text>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
