"use client";

import type { LucideIcon } from "lucide-react";
import { motion } from "framer-motion";

import { EmptyState } from "@/components/feedback/empty-state";
import { Card } from "@/components/ui/card";
import { fadeUp } from "@/design-system/motion";

type SectionPlaceholderProps = {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function SectionPlaceholder({
  icon,
  title,
  description,
  actionLabel = "Notify me when ready",
  onAction,
}: SectionPlaceholderProps) {
  return (
    <motion.div {...fadeUp}>
      <Card className="overflow-hidden">
        <EmptyState
          icon={icon}
          title={title}
          description={description}
          action={
            onAction
              ? {
                  label: actionLabel,
                  onClick: onAction,
                }
              : undefined
          }
          size="lg"
        />
      </Card>
    </motion.div>
  );
}
