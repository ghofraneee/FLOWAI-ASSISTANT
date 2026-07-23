"use client";

import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { FileQuestion, Inbox, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Heading, Text } from "@/components/ui/typography";
import { fadeUp } from "@/design-system/motion";
import { cn } from "@/utils/cn";

const iconMap = {
  inbox: Inbox,
  search: Search,
  default: FileQuestion,
} as const;

export type EmptyStateProps = {
  title: string;
  description?: string;
  icon?: LucideIcon | keyof typeof iconMap;
  action?: {
    label: string;
    onClick: () => void;
  };
  secondaryAction?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
  size?: "sm" | "md" | "lg";
};

function EmptyState({
  title,
  description,
  icon = "default",
  action,
  secondaryAction,
  className,
  size = "md",
}: EmptyStateProps) {
  const Icon =
    typeof icon === "string" ? iconMap[icon] ?? FileQuestion : icon;

  return (
    <motion.div
      role="status"
      className={cn(
        "flex w-full flex-col items-center justify-center text-center",
        size === "sm" && "gap-3 px-4 py-8",
        size === "md" && "gap-4 px-6 py-12",
        size === "lg" && "gap-5 px-8 py-16",
        className
      )}
      {...fadeUp}
    >
      <div
        className={cn(
          "flex items-center justify-center rounded-lg border border-border bg-muted/50 text-muted-foreground",
          size === "sm" && "size-10",
          size === "md" && "size-12",
          size === "lg" && "size-14"
        )}
        aria-hidden
      >
        <Icon
          className={cn(
            size === "sm" && "size-4",
            size === "md" && "size-5",
            size === "lg" && "size-6"
          )}
        />
      </div>
      <div className="flex max-w-sm flex-col gap-1.5">
        <Heading level={size === "lg" ? "h3" : "h4"} as="h3">
          {title}
        </Heading>
        {description ? (
          <Text size="body-sm" muted>
            {description}
          </Text>
        ) : null}
      </div>
      {(action || secondaryAction) && (
        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          {action ? (
            <Button type="button" onClick={action.onClick}>
              {action.label}
            </Button>
          ) : null}
          {secondaryAction ? (
            <Button
              type="button"
              variant="ghost"
              onClick={secondaryAction.onClick}
            >
              {secondaryAction.label}
            </Button>
          ) : null}
        </div>
      )}
    </motion.div>
  );
}

export { EmptyState };
