"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";

import { ErrorBanner } from "@/components/feedback/error-state";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Heading, Text } from "@/components/ui/typography";
import { Logo } from "@/features/landing/logo";
import { ApiClientError, authService } from "@/services/api";
import { useAuthStore } from "@/store/auth-store";
import { validateLogin } from "@/utils/validation";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setSession = useAuthStore((s) => s.setSession);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const errors = validateLogin({ email, password });
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setLoading(true);
    try {
      const data = await authService.login({
        email: email.trim(),
        password,
      });
      setSession(data.user, data.access_token);
      const next = searchParams.get("next") || "/dashboard";
      router.replace(next.startsWith("/") ? next : "/dashboard");
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : "Unable to sign in. Please try again.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md">
      <Link href="/" className="inline-flex">
        <Logo />
      </Link>
      <Heading level="h2" as="h1" className="mt-8">
        Welcome back
      </Heading>
      <Text muted className="mt-2" size="body-sm">
        Sign in to your FlowAI Assistant workspace.
      </Text>

      <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-4" noValidate>
        {error ? <ErrorBanner message={error} onDismiss={() => setError(null)} /> : null}
        <Field
          id="email"
          label="Work email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          errorMessage={fieldErrors.email}
          required
        />
        <Field
          id="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          errorMessage={fieldErrors.password}
          required
        />
        <Button type="submit" className="mt-2 w-full" loading={loading}>
          Sign in
        </Button>
      </form>

      <p className="mt-6 text-center text-body-sm text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="font-medium text-primary hover:underline">
          Create one
        </Link>
      </p>
    </div>
  );
}
