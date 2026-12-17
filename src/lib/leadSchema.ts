import { z } from "zod";
import { workloadSchema } from "./schema";

export const SPEND_BANDS = ["Under $100", "$100 to $1,000", "$1,000 to $10,000", "$10,000 to $50,000", "Over $50,000", "Not sure"] as const;

export const leadInputSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  company: z.string().trim().max(100).optional(),
  role: z.string().trim().max(100).optional(),
  spendBand: z.enum(SPEND_BANDS).optional(),
  interest: z.enum(["report", "price_alert"]).default("report"),
  wantsCall: z.boolean().default(false),
  /** Honeypot: real users never see or fill this. */
  website: z.string().max(200).optional(),
  lines: workloadSchema,
});
export type LeadInput = z.infer<typeof leadInputSchema>;
