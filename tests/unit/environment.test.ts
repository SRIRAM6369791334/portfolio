import { expect, test } from "vitest";
import { enquiryMessage, enquirySchema } from "../../src/enquiry";

const enquiry = {
  name: "Ananya K",
  phone: "+91 98765 43210",
  email: "ananya@example.com",
  type: "Wedding Photography",
  date: "2090-04-22",
  location: "Madurai",
  message: "An evening wedding",
};

test("validates an Indian booking enquiry and creates a reviewable draft", () => {
  const parsed = enquirySchema.parse(enquiry);
  expect(enquiryMessage(parsed)).toContain("Location: Madurai");
  expect(enquiryMessage(parsed)).toContain("+91 98765 43210");
});

test("rejects invalid contact details and past dates", () => {
  const parsed = enquirySchema.safeParse({
    ...enquiry,
    email: "not-an-email",
    phone: "1234567890",
    date: "2000-01-01",
  });
  expect(parsed.success).toBe(false);
  if (!parsed.success)
    expect(Object.keys(parsed.error.flatten().fieldErrors)).toEqual([
      "phone",
      "email",
      "date",
    ]);
});
