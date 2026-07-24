"use client";

import { Settings } from "lucide-react";

import { SectionPlaceholder } from "@/features/dashboard/section-placeholder";
import { useAuthStore } from "@/store/auth-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Text } from "@/components/ui/typography";

export default function SettingsPage() {
  const user = useAuthStore((s) => s.user);

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-body-sm">
          <div>
            <Text size="caption" muted>
              Full name
            </Text>
            <p className="text-foreground">{user?.full_name ?? "—"}</p>
          </div>
          <div>
            <Text size="caption" muted>
              Email
            </Text>
            <p className="text-foreground">{user?.email ?? "—"}</p>
          </div>
          <div>
            <Text size="caption" muted>
              Status
            </Text>
            <p className="text-foreground">
              {user?.is_active ? "Active" : "Disabled"}
            </p>
          </div>
        </CardContent>
      </Card>

      <SectionPlaceholder
        icon={Settings}
        title="Workspace settings"
        description="Billing, members, and integrations will appear here in a later release."
      />
    </div>
  );
}
