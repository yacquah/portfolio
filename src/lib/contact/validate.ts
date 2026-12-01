import { z } from "zod";
import {
  CONTACT_FIELDS,
  CONTACT_LIMITS,
  CONTACT_TOPICS,
  type ContactField,
  type ContactValues,
} from "./fields";

const schema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Enter your name.")
    .max(CONTACT_LIMITS.name, `Keep your name to ${CONTACT_LIMITS.name} characters or fewer.`),
  email: z
    .string()
    .trim()
    .min(1, "Enter your email address.")
    .max(CONTACT_LIMITS.email, "That email address is too long.")
    .pipe(z.email("Enter a valid email address.")),
  topic: z.enum(CONTACT_TOPICS, "Pick a topic."),
  message: z
    .string()
    .trim()
    .min(CONTACT_LIMITS.messageMin, `Write at least ${CONTACT_LIMITS.messageMin} characters.`)
    .max(
      CONTACT_LIMITS.message,
      `Keep it to ${CONTACT_LIMITS.message.toLocaleString("en-US")} characters or fewer.`,
    ),
});

/** A validated, trimmed message, safe to send. */
export type ContactMessage = z.infer<typeof schema>;

/** Reads the form's fields as strings; anything missing or non-text becomes "". */
export function readContactValues(formData: FormData): ContactValues {
  const read = (field: ContactField) => {
    const value = formData.get(field);
    return typeof value === "string" ? value : "";
  };
  return {
    name: read("name"),
    email: read("email"),
    topic: read("topic"),
    message: read("message"),
  };
}

export type ContactValidation =
  | { ok: true; message: ContactMessage }
  | { ok: false; errors: Partial<Record<ContactField, string>> };

/** Validates on the server (the client's checks are only a convenience). One error per field. */
export function validateContact(values: ContactValues): ContactValidation {
  const result = schema.safeParse(values);
  if (result.success) return { ok: true, message: result.data };

  const fieldErrors = z.flattenError(result.error).fieldErrors;
  const errors: Partial<Record<ContactField, string>> = {};
  for (const field of CONTACT_FIELDS) {
    const first = fieldErrors[field]?.[0];
    if (first) errors[field] = first;
  }
  return { ok: false, errors };
}
