export type FieldErrors = Record<string, string>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateLogin(values: {
  email: string;
  password: string;
}): FieldErrors {
  const errors: FieldErrors = {};
  if (!values.email.trim()) {
    errors.email = "Email is required";
  } else if (!EMAIL_RE.test(values.email.trim())) {
    errors.email = "Enter a valid email address";
  }
  if (!values.password) {
    errors.password = "Password is required";
  }
  return errors;
}

export function validateRegister(values: {
  full_name: string;
  email: string;
  password: string;
  confirm_password: string;
}): FieldErrors {
  const errors: FieldErrors = {};
  if (values.full_name.trim().length < 2) {
    errors.full_name = "Name must be at least 2 characters";
  }
  if (!values.email.trim()) {
    errors.email = "Email is required";
  } else if (!EMAIL_RE.test(values.email.trim())) {
    errors.email = "Enter a valid email address";
  }
  if (values.password.length < 8) {
    errors.password = "Password must be at least 8 characters";
  } else if (
    values.password === values.password.toLowerCase() ||
    values.password === values.password.toUpperCase()
  ) {
    errors.password = "Use mixed upper and lower case letters";
  } else if (!/\d/.test(values.password)) {
    errors.password = "Include at least one number";
  }
  if (values.confirm_password !== values.password) {
    errors.confirm_password = "Passwords do not match";
  }
  return errors;
}
