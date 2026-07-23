import * as React from "react";

import { Input, type InputProps } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea, type TextareaProps } from "@/components/ui/textarea";
import { cn } from "@/utils/cn";

type FieldBaseProps = {
  id: string;
  label: string;
  description?: string;
  errorMessage?: string;
  className?: string;
  required?: boolean;
};

type FieldInputProps = FieldBaseProps &
  Omit<InputProps, "id" | "error"> & {
    multiline?: false;
  };

type FieldTextareaProps = FieldBaseProps &
  Omit<TextareaProps, "id" | "error"> & {
    multiline: true;
  };

export type FieldProps = FieldInputProps | FieldTextareaProps;

function Field(props: FieldProps) {
  const {
    id,
    label,
    description,
    errorMessage,
    className,
    required,
    multiline,
    ...rest
  } = props;

  const describedBy = [
    description ? `${id}-description` : null,
    errorMessage ? `${id}-error` : null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={cn("flex w-full flex-col gap-1.5", className)}>
      <Label htmlFor={id}>
        {label}
        {required ? (
          <span className="text-destructive" aria-hidden>
            {" "}
            *
          </span>
        ) : null}
      </Label>
      {multiline ? (
        <Textarea
          id={id}
          error={Boolean(errorMessage)}
          aria-describedby={describedBy || undefined}
          required={required}
          {...(rest as TextareaProps)}
        />
      ) : (
        <Input
          id={id}
          error={Boolean(errorMessage)}
          aria-describedby={describedBy || undefined}
          required={required}
          {...(rest as InputProps)}
        />
      )}
      {description && !errorMessage ? (
        <p
          id={`${id}-description`}
          className="text-caption text-muted-foreground"
        >
          {description}
        </p>
      ) : null}
      {errorMessage ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-caption text-destructive"
        >
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}

export { Field };
