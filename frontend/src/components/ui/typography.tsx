import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { cn } from "@/utils/cn";

const headingVariants = cva("text-balance text-foreground", {
  variants: {
    level: {
      display: "text-display",
      h1: "text-h1",
      h2: "text-h2",
      h3: "text-h3",
      h4: "text-h4",
    },
  },
  defaultVariants: {
    level: "h2",
  },
});

type HeadingProps = React.HTMLAttributes<HTMLHeadingElement> &
  VariantProps<typeof headingVariants> & {
    as?: "h1" | "h2" | "h3" | "h4" | "p";
  };

function Heading({
  className,
  level = "h2",
  as,
  ...props
}: HeadingProps) {
  const tagMap = {
    display: "h1",
    h1: "h1",
    h2: "h2",
    h3: "h3",
    h4: "h4",
  } as const;

  const Comp = as ?? (level === "display" ? "h1" : tagMap[level ?? "h2"]);

  return (
    <Comp
      className={cn(headingVariants({ level }), className)}
      {...props}
    />
  );
}

function Text({
  className,
  size = "body",
  muted = false,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement> & {
  size?: "body" | "body-sm" | "caption";
  muted?: boolean;
}) {
  return (
    <p
      className={cn(
        size === "body" && "text-body",
        size === "body-sm" && "text-body-sm",
        size === "caption" && "text-caption",
        muted ? "text-muted-foreground" : "text-foreground",
        className
      )}
      {...props}
    />
  );
}

function Code({
  className,
  ...props
}: React.HTMLAttributes<HTMLElement>) {
  return (
    <code
      className={cn(
        "rounded-sm bg-muted px-1.5 py-0.5 font-mono text-body-sm text-foreground",
        className
      )}
      {...props}
    />
  );
}

export { Heading, Text, Code, headingVariants };
