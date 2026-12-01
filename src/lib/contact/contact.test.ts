import { describe, expect, it, vi } from "vitest";
import { buildContactEmail, singleLine } from "./email";
import { HONEYPOT_FIELD } from "./fields";
import { createRateLimiter } from "./rate-limit";
import {
  RATE_LIMITED_MESSAGE,
  SEND_FAILED_MESSAGE,
  submitContact,
  type OutgoingEmail,
  type SubmitDependencies,
} from "./submit";
import { readContactValues, validateContact } from "./validate";

const VALID = {
  name: "  Ada Lovelace ",
  email: " ada@example.com ",
  topic: "internship",
  message: "  I'd like to talk about a summer internship.  ",
};

function form(fields: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}

function deps(overrides: Partial<SubmitDependencies> = {}) {
  const sent: OutgoingEmail[] = [];
  const send = vi.fn(async (email: OutgoingEmail) => {
    sent.push(email);
    return true;
  });
  return {
    sent,
    send,
    deps: {
      clientKey: "203.0.113.7",
      limiter: createRateLimiter({ limit: 3, windowMs: 60_000 }),
      send,
      now: () => 1_000,
      ...overrides,
    } satisfies SubmitDependencies,
  };
}

describe("contact validation", () => {
  it("accepts a valid message and trims it", () => {
    const result = validateContact(VALID);
    expect(result).toEqual({
      ok: true,
      message: {
        name: "Ada Lovelace",
        email: "ada@example.com",
        topic: "internship",
        message: "I'd like to talk about a summer internship.",
      },
    });
  });

  it("reports one readable error per invalid field", () => {
    const result = validateContact({ name: " ", email: "not-an-email", topic: "spam", message: "hi" });
    expect(result).toEqual({
      ok: false,
      errors: {
        name: "Enter your name.",
        email: "Enter a valid email address.",
        topic: "Pick a topic.",
        message: "Write at least 10 characters.",
      },
    });
  });

  it("rejects messages over the length limit", () => {
    const result = validateContact({ ...VALID, message: "x".repeat(5001) });
    expect(result.ok || result.errors.message).toBe("Keep it to 5,000 characters or fewer.");
  });

  it("reads missing or non-text fields as empty strings", () => {
    const data = form({ name: "Ada" });
    data.set("message", new Blob(["file"]));
    expect(readContactValues(data)).toEqual({ name: "Ada", email: "", topic: "", message: "" });
  });
});

describe("contact email", () => {
  it("keeps subjects on one line (no header injection)", () => {
    expect(singleLine("Ada\r\nBcc: victim@example.com", 100)).toBe("Ada Bcc: victim@example.com");
    expect(singleLine("x".repeat(80), 10)).toBe(`${"x".repeat(9)}…`);
  });

  it("builds a plain-text email with the topic, sender, and message", () => {
    const result = validateContact(VALID);
    if (!result.ok) throw new Error("expected valid");
    const email = buildContactEmail(result.message, "yacquah.dev");
    expect(email.subject).toBe("[yacquah.dev] Internship · Ada Lovelace");
    expect(email.text).toContain("Topic: Internship");
    expect(email.text).toContain("Email: ada@example.com");
    expect(email.text).toContain("I'd like to talk about a summer internship.");
  });
});

describe("rate limiter", () => {
  it("allows up to the limit per key, then recovers after the window", () => {
    const limiter = createRateLimiter({ limit: 2, windowMs: 1_000 });
    expect(limiter.allow("a", 0)).toBe(true);
    expect(limiter.allow("a", 100)).toBe(true);
    expect(limiter.allow("a", 200)).toBe(false);
    expect(limiter.allow("b", 200)).toBe(true);
    expect(limiter.allow("a", 1_050)).toBe(true);
  });
});

describe("submitContact", () => {
  it("sends a valid message with the visitor as Reply-To", async () => {
    const { deps: d, sent } = deps();
    const state = await submitContact(form(VALID), d);
    expect(state).toEqual({ status: "sent", sentAt: 1_000, replyTo: "ada@example.com" });
    expect(sent).toHaveLength(1);
    expect(sent[0]?.replyTo).toBe("ada@example.com");
    expect(sent[0]?.idempotencyKey).toMatch(/^contact-[0-9a-f]{40}$/);
  });

  it("gives an identical resubmission the same idempotency key", async () => {
    const { deps: d, sent } = deps();
    await submitContact(form(VALID), d);
    await submitContact(form(VALID), d);
    expect(sent[0]?.idempotencyKey).toBe(sent[1]?.idempotencyKey);
  });

  it("pretends to succeed for bots that fill the honeypot, but sends nothing", async () => {
    const { deps: d, send } = deps();
    const state = await submitContact(form({ ...VALID, [HONEYPOT_FIELD]: "https://spam.example" }), d);
    expect(state.status).toBe("sent");
    expect(send).not.toHaveBeenCalled();
  });

  it("returns field errors and the draft without sending", async () => {
    const { deps: d, send } = deps();
    const state = await submitContact(form({ ...VALID, email: "nope" }), d);
    expect(state).toMatchObject({
      status: "invalid",
      values: { email: "nope", message: VALID.message },
      errors: { email: "Enter a valid email address." },
    });
    expect(send).not.toHaveBeenCalled();
  });

  it("rate-limits valid sends per client, keeping the draft", async () => {
    const { deps: d } = deps({ limiter: createRateLimiter({ limit: 1, windowMs: 60_000 }) });
    expect((await submitContact(form(VALID), d)).status).toBe("sent");
    expect(await submitContact(form(VALID), d)).toMatchObject({
      status: "failed",
      message: RATE_LIMITED_MESSAGE,
      values: { name: VALID.name },
    });
  });

  it("doesn't count invalid attempts toward the limit", async () => {
    const { deps: d } = deps({ limiter: createRateLimiter({ limit: 1, windowMs: 60_000 }) });
    await submitContact(form({ ...VALID, email: "nope" }), d);
    expect((await submitContact(form(VALID), d)).status).toBe("sent");
  });

  it("reports a failed send and keeps the draft", async () => {
    const { deps: d } = deps({ send: async () => false });
    expect(await submitContact(form(VALID), d)).toMatchObject({
      status: "failed",
      message: SEND_FAILED_MESSAGE,
      values: { message: VALID.message },
    });
  });
});
