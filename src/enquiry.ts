import { z } from "zod";

export const enquirySchema = z.object({
  name: z.string().trim().min(2, "Enter your full name.").max(100),
  phone: z
    .string()
    .trim()
    .refine(
      (value) => /^(?:\+91)?[6-9]\d{9}$/.test(value.replace(/[\s-]/g, "")),
      "Enter a valid Indian mobile number.",
    ),
  email: z.email("Enter a valid email address."),
  type: z.string().min(1, "Choose an event type."),
  date: z.iso
    .date("Choose your event date.")
    .refine((value) => value >= localDate(), "Choose today or a future date."),
  location: z.string().trim().min(2, "Enter the event location.").max(150),
  message: z.string().trim().max(2000),
});

export type Enquiry = z.infer<typeof enquirySchema>;

export function localDate() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function enquiryMessage(data: Enquiry) {
  return [
    "Hello Kaviarasu, I’d like to enquire about a booking.",
    `Name: ${data.name}`,
    `Phone: ${data.phone}`,
    `Email: ${data.email}`,
    `Event: ${data.type}`,
    `Date: ${data.date}`,
    `Location: ${data.location}`,
    data.message && `Message: ${data.message}`,
  ]
    .filter(Boolean)
    .join("\n");
}
