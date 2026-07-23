"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { ErrorBanner } from "@/components/feedback/error-state";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Heading, Text } from "@/components/ui/typography";
import { Logo } from "@/features/landing/logo";
import { ApiClientError, authService } from "@/services/api";
import { useAuthStore } from "@/store/auth-store";
import { validateRegister } from "@/utils/validation";

export function RegisterForm() {
  const router = useRouter();
  const setSession = useAuthStore((s) => s.setSession);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const errors = validateRegister({
      full_name: fullName,
      email,
      password,
      confirm_password: confirmPassword,
    });
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setLoading(true);
    try {
      const data = await authService.register({
        full_name: fullName.trim(),
        email: email.trim(),
        password,
      });
      setSession(data.user, data.access_token);
      router.replace("/dashboard");
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : "Unable to create account. Please try again.";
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
        Create your account
      </Heading>
      <Text muted className="mt-2" size="body-sm">
        Start automating documents, data, and reports with FlowAI.
      </Text>

      <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-4" noValidate>
        {error ? <ErrorBanner message={error} onDismiss={() => setError(null)} /> : null}
        <Field
          id="full_name"
          label="Full name"
          autoComplete="name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          errorMessage={fieldErrors.full_name}
          required
        />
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
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          errorMessage={fieldErrors.password}
          description="At least 8 characters, mixed case, and a number."
          required
        />
        <Field
          id="confirm_password"
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          errorMessage={fieldErrors.confirm_password}
          required
        />
        <Button type="submit" className="mt-2 w-full" loading={loading}>
          Create account
        </Button>
      </form>

      <p className="mt-6 text-center text-body-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
