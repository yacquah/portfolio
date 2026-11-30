/*
 * Contact form shape, shared by the form (client) and the Server Action.
 * Deliberately free of zod so the schema library stays out of the browser
 * bundle; validation lives in validate.ts.
 */

export const CONTACT_TOPICS = ["internship", "volunteer", "other"] as const;
export type ContactTopic = (typeof CONTACT_TOPICS)[number];

export const TOPIC_LABELS: Record<ContactTopic, string> = {
  internship: "Internship",
  volunteer: "Volunteer project",
  other: "Something else",
};

export const CONTACT_LIMITS = {
  name: 100,
  /** The longest valid email address (RFC 5321 path limit). */
  email: 254,
  messageMin: 10,
  message: 5000,
} as const;

/**
 * Honeypot: a field people never see or reach. Bots that fill in every input
 * reveal themselves; those submissions look successful but send nothing.
 */
export const HONEYPOT_FIELD = "website";

/** Raw submitted strings, echoed back so a failed submission keeps the draft. */
export interface ContactValues {
  name: string;
  email: string;
  topic: string;
  message: string;
}

export type ContactField = keyof ContactValues;

/** Form order: errors focus the first invalid field in this order. */
export const CONTACT_FIELDS: readonly ContactField[] = ["name", "email", "topic", "message"];

export type ContactFormState =
  | { status: "idle" }
  | { status: "invalid"; values: ContactValues; errors: Partial<Record<ContactField, string>> }
  | { status: "failed"; values: ContactValues; message: string }
  | { status: "sent"; sentAt: number; replyTo: string };
