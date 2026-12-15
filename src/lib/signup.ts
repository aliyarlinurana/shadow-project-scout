export type SignupValues = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  university: string;
  fieldOfStudy: string;
  level: string;
};

export type SignupErrors = Partial<Record<keyof SignupValues, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** University is optional; everything else is required and the two passwords must match. */
export function validateSignup(v: SignupValues): SignupErrors {
  const errors: SignupErrors = {};
  if (!v.fullName.trim()) errors.fullName = "Enter your full name.";
  if (!EMAIL.test(v.email.trim())) errors.email = "Enter a valid email address.";
  if (v.password.length < 8) errors.password = "Use at least 8 characters.";
  if (v.confirmPassword !== v.password) errors.confirmPassword = "Passwords do not match.";
  if (!v.fieldOfStudy) errors.fieldOfStudy = "Choose your field of study.";
  if (!v.level) errors.level = "Choose your current level.";
  return errors;
}
