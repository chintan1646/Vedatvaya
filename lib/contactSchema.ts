import { z } from "zod";
import { contactForm } from "@/content/copy";

/**
 * One schema for the contact form, used by the browser (react-hook-form)
 * and re-checked by the API route. Option lists come from content/copy.ts.
 */
const e = contactForm.errors;

export const contactSchema = z.object({
  name: z.string().trim().min(2, e.name).max(120, e.tooLong),
  email: z.string().trim().email(e.email).max(200, e.tooLong),
  company: z.string().trim().max(160, e.tooLong).optional().default(""),
  services: z
    .array(z.enum(contactForm.services as unknown as [string, ...string[]]))
    .min(1, e.services)
    .max(contactForm.services.length),
  budget: z
    .enum(contactForm.budgets as unknown as [string, ...string[]])
    .optional()
    .or(z.literal("")),
  message: z.string().trim().min(20, e.message).max(5000, e.tooLong),
  /** Honeypot: hidden from people, filled in by naive bots. Must stay empty. */
  website: z.string().max(0).optional().default(""),
});

export type ContactInput = z.input<typeof contactSchema>;
export type ContactData = z.output<typeof contactSchema>;

/** Service slug (content/services.ts) → contact form option, for "Discuss this". */
export const serviceToOption: Record<string, string> = {
  "ai-agents": "AI Agents",
  web: "Web",
  app: "Mobile App",
  backend: "Backend",
  cloud: "Cloud",
  "digital-marketing": "Digital Marketing",
};
