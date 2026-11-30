import { TOPIC_LABELS } from "./fields";
import type { ContactMessage } from "./validate";

/**
 * One line of plain text: control characters (CR/LF included, which would
 * allow header injection in a subject) become spaces, whitespace collapses,
 * and long text is cut with an ellipsis.
 */
export function singleLine(text: string, max: number): string {
  const clean = text.replace(/\p{Cc}+/gu, " ").replace(/\s+/g, " ").trim();
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean;
}

/**
 * The email the site owner receives. Plain text only, so nothing a visitor
 * types can inject markup. Reply-To is the visitor (set by the sender).
 */
export function buildContactEmail(
  message: ContactMessage,
  siteName: string,
): { subject: string; text: string } {
  const topic = TOPIC_LABELS[message.topic];
  const name = singleLine(message.name, 100);
  return {
    subject: `[${siteName}] ${topic} · ${singleLine(message.name, 60)}`,
    text: [
      `New message from the contact form on ${siteName}.`,
      "",
      `Topic: ${topic}`,
      `Name:  ${name}`,
      `Email: ${message.email}`,
      "",
      message.message,
      "",
      "—",
      `Reply to this email to answer ${name} directly.`,
    ].join("\n"),
  };
}
