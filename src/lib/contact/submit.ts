import { createHash } from "node:crypto";
import { SITE } from "@/lib/site";
import { buildContactEmail } from "./email";
import { HONEYPOT_FIELD, type ContactFormState } from "./fields";
import type { RateLimiter } from "./rate-limit";
import { readContactValues, validateContact } from "./validate";

export interface OutgoingEmail {
  subject: string;
  text: string;
  /** The visitor's address, so replying answers them directly. */
  replyTo: string;
  /** Same message from the same address → same key, so a double submit sends once. */
  idempotencyKey: string;
}

export interface SubmitDependencies {
  /** Who is submitting (the client IP), for rate limiting. */
  clientKey: string;
  limiter: RateLimiter;
  /** Delivers the email; resolves false on any failure. */
  send: (email: OutgoingEmail) => Promise<boolean>;
  now?: () => number;
}

export const RATE_LIMITED_MESSAGE =
  "You've sent a few messages in a short time. Please try again in a few minutes.";
export const SEND_FAILED_MESSAGE = "Your message couldn't be sent right now. Please try again shortly.";

/**
 * The contact form's server-side flow: honeypot → validation → rate limit →
 * send. Never throws; every outcome is a state the form can render. Kept
 * separate from the Server Action so it can be tested without Next or Resend.
 */
export async function submitContact(
  formData: FormData,
  { clientKey, limiter, send, now = Date.now }: SubmitDependencies,
): Promise<ContactFormState> {
  const values = readContactValues(formData);

  // A bot filled the hidden field: look successful so it doesn't adapt, send nothing.
  if (formData.get(HONEYPOT_FIELD)) {
    return { status: "sent", sentAt: now(), replyTo: values.email };
  }

  const validation = validateContact(values);
  if (!validation.ok) return { status: "invalid", values, errors: validation.errors };

  // Only valid submissions count, so fixing a typo never locks anyone out.
  if (!limiter.allow(clientKey, now())) {
    return { status: "failed", values, message: RATE_LIMITED_MESSAGE };
  }

  const { message } = validation;
  const digest = createHash("sha256")
    .update(`${message.email}\n${message.topic}\n${message.message}`)
    .digest("hex");
  const sent = await send({
    ...buildContactEmail(message, SITE.name),
    replyTo: message.email,
    idempotencyKey: `contact-${digest.slice(0, 40)}`,
  });
  if (!sent) return { status: "failed", values, message: SEND_FAILED_MESSAGE };

  return { status: "sent", sentAt: now(), replyTo: message.email };
}
