import { cn } from "@/utils/cn";

type LogoProps = {
  className?: string;
  markOnly?: boolean;
};

export function Logo({ className, markOnly = false }: LogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        aria-hidden
        className="relative flex size-7 items-center justify-center overflow-hidden rounded-md bg-foreground"
      >
        <span className="absolute inset-[3px] rounded-[3px] border border-background/25" />
        <span className="relative h-2 w-2 rounded-[2px] bg-primary" />
      </span>
      {!markOnly ? (
        <span className="text-body font-semibold tracking-[-0.02em] text-foreground">
          FlowAI
          <span className="font-medium text-muted-foreground"> Assistant</span>
        </span>
      ) : null}
    </span>
  );
}
