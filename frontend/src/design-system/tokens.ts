/**
 * FlowAI Assistant — Design System Tokens
 *
 * Visual references: Linear precision, Stripe clarity,
 * Notion calm hierarchy, Vercel contrast.
 */

export const colors = {
  brand: {
    description: "Primary action / focus — cool azure, not purple",
    light: "hsl(211 100% 45%)",
    dark: "hsl(211 100% 55%)",
  },
  success: "hsl(152 60% 40%)",
  warning: "hsl(38 92% 50%)",
  danger: "hsl(0 72% 51%)",
} as const;

/** 4px base grid — Linear/Stripe density */
export const spacing = {
  0: "0px",
  px: "1px",
  0.5: "2px",
  1: "4px",
  1.5: "6px",
  2: "8px",
  2.5: "10px",
  3: "12px",
  4: "16px",
  5: "20px",
  6: "24px",
  8: "32px",
  10: "40px",
  12: "48px",
  16: "64px",
  20: "80px",
  24: "96px",
} as const;

export const typography = {
  fontFamily: {
    sans: "var(--font-sans)",
    mono: "var(--font-mono)",
  },
  /** Display → caption scale (Notion hierarchy + Vercel sharpness) */
  scale: {
    display: {
      size: "2.5rem",
      lineHeight: "1.15",
      letterSpacing: "-0.035em",
      weight: "600",
    },
    h1: {
      size: "1.875rem",
      lineHeight: "1.2",
      letterSpacing: "-0.03em",
      weight: "600",
    },
    h2: {
      size: "1.5rem",
      lineHeight: "1.25",
      letterSpacing: "-0.025em",
      weight: "600",
    },
    h3: {
      size: "1.25rem",
      lineHeight: "1.3",
      letterSpacing: "-0.02em",
      weight: "600",
    },
    h4: {
      size: "1.125rem",
      lineHeight: "1.35",
      letterSpacing: "-0.015em",
      weight: "560",
    },
    body: {
      size: "0.9375rem",
      lineHeight: "1.55",
      letterSpacing: "-0.011em",
      weight: "400",
    },
    bodySm: {
      size: "0.8125rem",
      lineHeight: "1.5",
      letterSpacing: "-0.006em",
      weight: "400",
    },
    caption: {
      size: "0.75rem",
      lineHeight: "1.4",
      letterSpacing: "0",
      weight: "500",
    },
    mono: {
      size: "0.8125rem",
      lineHeight: "1.5",
      letterSpacing: "0",
      weight: "400",
    },
  },
} as const;

export const radii = {
  sm: "6px",
  md: "8px",
  lg: "12px",
  xl: "16px",
} as const;

export const shadows = {
  /** Single soft elevation — avoid stacked glows */
  xs: "0 1px 2px hsl(0 0% 0% / 0.04)",
  sm: "0 1px 3px hsl(0 0% 0% / 0.06), 0 1px 2px hsl(0 0% 0% / 0.04)",
  md: "0 4px 12px hsl(0 0% 0% / 0.08)",
  focus: "0 0 0 3px hsl(var(--ring) / 0.35)",
} as const;

export const zIndex = {
  dropdown: 50,
  sticky: 100,
  modal: 200,
  toast: 300,
} as const;
