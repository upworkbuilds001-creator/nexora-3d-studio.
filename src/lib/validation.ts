import { z } from "zod";
import { projectCategories } from "@/lib/site-data";

export const budgetOptions = [
  "Under $1,000",
  "$1,000 to $5,000",
  "$5,000 to $15,000",
  "$15,000 and above",
  "Not sure yet",
] as const;


// Strip control characters and HTML-like brackets from free text.
export function sanitizeText(value: string): string {
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/[<>]/g, "")
    .trim();
}

export const enquirySchema = z.object({
  name: z
    .string()
    .transform(sanitizeText)
    .pipe(z.string().min(2, "Please enter your name.").max(80, "Name is too long.")),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email("Please enter a valid email address.").max(120, "Email is too long.")),
  // Checked against the live services list in the API route, so this stays generic.
  service: z.string().trim().min(1, "Please choose a service.").max(120),
  budget: z.enum(budgetOptions, { message: "Please choose a budget range." }),
  deadline: z
    .string()
    .trim()
    .max(40)
    .optional()
    .transform((v) => (v ? sanitizeText(v) : "")),
  description: z
    .string()
    .transform(sanitizeText)
    .pipe(z.string().min(20, "Please describe your project in at least 20 characters.").max(3000, "Please keep the description under 3000 characters.")),
  // Honeypot: real users leave this empty. Bots tend to fill it.
  website: z.string().max(0, "Spam detected.").optional().or(z.literal("")),
});

export type EnquiryInput = z.input<typeof enquirySchema>;
export type EnquiryData = z.output<typeof enquirySchema>;

export const categoryFilterSchema = z.enum(["All", ...projectCategories] as [string, ...string[]]);
