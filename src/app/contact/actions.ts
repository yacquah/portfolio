"use server";

import { headers } from "next/headers";
import { Resend } from "resend";
import type { ContactFormState } from "@/lib/contact/fields";
import { createRateLimiter } from "@/lib/contact/rate-limit";
import { submitContact, type OutgoingEmail } from "@/lib/contact/submit";

/** 3 messages per visitor per 10 minutes (best effort; see rate-limit.ts). */
const limiter = createRateLimiter({ limit: 3, windowMs: 10 * 60 * 1000 });

/**
 * The contact form's Server Action. It's a public POST endpoint like any
 * Server Action, so everything is checked again here (see submit.ts). Next
 * adds an Origin check (CSRF) and a 1 MB body limit.
 */
export async function sendContactMessage(
  _previous: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  const requestHeaders = await headers();
  // Vercel sets x-forwarded-for to the real client IP (clients can't spoof it there).
  const clientKey =
    requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    requestHeaders.get("x-real-ip") ||
    "unknown";
  return submitContact(formData, { clientKey, limiter, send: sendWithResend });
}

/**
 * Sends through Resend. Config comes from env vars (never in code): the
 * owner's inbox must not appear in the repo or on the site.
 */
async function sendWithResend(email: OutgoingEmail): Promise<boolean> {
  const { RESEND_API_KEY: apiKey, CONTACT_TO_EMAIL: to, CONTACT_FROM_EMAIL: from } = process.env;

  if (!apiKey || !to || !from) {
    if (process.env.NODE_ENV === "development") {
      // Local dry run, so the form can be built and tested without Resend.
      console.info(`[contact] dry run (Resend env vars not set)\n${email.subject}\n\n${email.text}`);
      return true;
    }
    // Fail loudly in production rather than pretend a message was delivered.
    console.error("[contact] RESEND_API_KEY, CONTACT_TO_EMAIL and CONTACT_FROM_EMAIL must be set.");
    return false;
  }

  try {
    const { error } = await new Resend(apiKey).emails.send(
      { from, to, replyTo: email.replyTo, subject: email.subject, text: email.text },
      { idempotencyKey: email.idempotencyKey },
    );
    if (error) {
      console.error(`[contact] Resend rejected the email: ${error.name}: ${error.message}`);
      return false;
    }
    return true;
  } catch (error) {
    console.error("[contact] Resend request failed:", error);
    return false;
  }
}
