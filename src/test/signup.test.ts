import { describe, expect, it } from "vitest";

import { validateSignup, type SignupValues } from "@/lib/signup";

const valid: SignupValues = {
  fullName: "Aysel Karimova",
  email: "aysel@example.com",
  password: "password123",
  confirmPassword: "password123",
  university: "",
  fieldOfStudy: "Computer Science",
  level: "Final-year student",
};

describe("validateSignup", () => {
  it("accepts a sign-up without a university", () => {
    expect(validateSignup(valid)).toEqual({});
  });

  it("rejects passwords that do not match", () => {
    expect(validateSignup({ ...valid, confirmPassword: "different1" }).confirmPassword).toBeDefined();
  });

  it("requires field of study and current level", () => {
    const errors = validateSignup({ ...valid, fieldOfStudy: "", level: "" });
    expect(errors.fieldOfStudy).toBeDefined();
    expect(errors.level).toBeDefined();
  });
});
