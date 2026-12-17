import type { AccountRole } from "./micro-gigs";

export type SignupValues = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  university: string;
  fieldOfStudy: string;
  level: string;
  accountType: AccountRole;
  companyName: string;
};

export type SignupErrors = Partial<Record<keyof SignupValues, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** University is optional for students; a company account needs a display name. */
export function validateSignup(v: SignupValues): SignupErrors {
  const errors: SignupErrors = {};
  if (!v.fullName.trim()) errors.fullName = v.accountType === "company" ? "Enter your contact name." : "Enter your full name.";
  if (!EMAIL.test(v.email.trim())) errors.email = "Enter a valid email address.";
  if (v.password.length < 8) errors.password = "Use at least 8 characters.";
  if (v.confirmPassword !== v.password) errors.confirmPassword = "Passwords do not match.";
  if (!v.fieldOfStudy) errors.fieldOfStudy = "Choose your field of study.";
  if (!v.level) errors.level = "Choose your current level.";
  if (v.accountType === "company" && !v.companyName.trim()) errors.companyName = "Enter your company name.";
  return errors;
}
