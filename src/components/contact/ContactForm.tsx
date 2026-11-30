"use client";

import { useActionState, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { sendContactMessage } from "@/app/contact/actions";
import { CommandLink } from "@/components/ui/CommandLink";
import { Cursor } from "@/components/ui/Cursor";
import {
  CONTACT_FIELDS,
  CONTACT_LIMITS,
  CONTACT_TOPICS,
  HONEYPOT_FIELD,
  TOPIC_LABELS,
  type ContactField,
  type ContactFormState,
} from "@/lib/contact/fields";
import { cn } from "@/lib/utils";

const INITIAL_STATE: ContactFormState = { status: "idle" };

/** Inputs: 16px on phones (smaller text makes iOS zoom in on focus). */
const INPUT =
  "block w-full rounded border border-line bg-page px-3 py-2.5 text-base text-fg transition-colors placeholder:text-muted/60 hover:border-copper/40 focus:border-copper aria-invalid:border-danger sm:text-sm";

interface ContactFormProps {
  /** Shown when sending fails, so there's always another way to reach out. */
  fallback: { href: string; label: string };
}

/**
 * The contact form, styled as a CLI (`--name`, `--email`, …). It posts to a
 * Server Action, so it works before (and without) JavaScript; with JS it shows
 * pending state, keeps the draft on errors, and manages focus.
 */
export function ContactForm({ fallback }: ContactFormProps) {
  const [state, formAction, pending] = useActionState(sendContactMessage, INITIAL_STATE);
  // "Send another" hides the confirmation without a server round trip.
  const [dismissedAt, setDismissedAt] = useState<number | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const confirmationRef = useRef<HTMLParagraphElement>(null);
  const handledState = useRef(state);
  const lastSentAt = useRef<number | null>(null);

  // Move focus to what changed: the confirmation, or the first invalid field.
  // The ref skips Activity re-shows (Next keeps this page mounted while hidden,
  // re-running effects on return), so coming back never steals focus.
  useEffect(() => {
    if (handledState.current === state) return;
    handledState.current = state;
    if (state.status === "sent") {
      lastSentAt.current = state.sentAt;
      confirmationRef.current?.focus();
    } else if (state.status === "invalid") {
      const first = CONTACT_FIELDS.find((field) => state.errors[field]);
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    }
  }, [state]);

  // Leaving the page after sending: come back to a fresh form, not a stale
  // confirmation. Drafts and errors are kept (Next's guidance on Activity).
  useLayoutEffect(
    () => () => {
      if (lastSentAt.current !== null) setDismissedAt(lastSentAt.current);
    },
    [],
  );

  if (state.status === "sent" && state.sentAt !== dismissedAt) {
    const { sentAt, replyTo } = state;
    return (
      <div className="space-y-2">
        <p ref={confirmationRef} tabIndex={-1} className="text-fg focus:outline-none">
          <span aria-hidden="true" className="text-copper">
            &gt;{" "}
          </span>
          message delivered<span className="text-copper">.</span>
        </p>
        <p className="break-words text-muted">
          <span aria-hidden="true" className="text-copper">
            &gt;{" "}
          </span>
          I&apos;ll reply to <span className="text-fg">{replyTo}</span>
          <Cursor className="ml-1" />
        </p>
        <button
          type="button"
          onClick={() => {
            flushSync(() => setDismissedAt(sentAt));
            formRef.current?.querySelector<HTMLElement>('[name="name"]')?.focus();
          }}
          className="mt-4 inline-block rounded border border-copper/50 px-4 py-2 text-sm text-fg transition hover:border-copper hover:bg-copper/10 hover:text-copper"
        >
          <span aria-hidden="true" className="text-copper">
            ${" "}
          </span>
          send another
        </button>
      </div>
    );
  }

  const values = state.status === "invalid" || state.status === "failed" ? state.values : undefined;
  const errors = state.status === "invalid" ? state.errors : {};
  const describedBy = (field: ContactField, hint?: string) =>
    [hint, errors[field] && `contact-${field}-error`].filter(Boolean).join(" ") || undefined;

  return (
    // noValidate: the server validates and the errors render in the theme;
    // the attributes below still give mobile keyboards and autofill their hints.
    <form
      ref={formRef}
      action={formAction}
      // One submission at a time (the button is aria-disabled, not disabled:
      // a disabled button drops keyboard focus to <body> while it sends).
      onSubmit={(event) => {
        if (pending) event.preventDefault();
      }}
      noValidate
      className="space-y-6"
    >
      <Field field="name" error={errors.name}>
        <input
          id="contact-name"
          name="name"
          type="text"
          autoComplete="name"
          required
          maxLength={CONTACT_LIMITS.name}
          defaultValue={values?.name}
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={describedBy("name")}
          className={INPUT}
        />
      </Field>

      <Field field="email" error={errors.email}>
        <input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          spellCheck={false}
          required
          maxLength={CONTACT_LIMITS.email}
          defaultValue={values?.email}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={describedBy("email")}
          className={INPUT}
        />
      </Field>

      <fieldset aria-describedby={describedBy("topic")} className="space-y-2">
        <legend className="mb-2 text-sm text-muted">
          <span aria-hidden="true" className="text-copper">
            --
          </span>
          topic
        </legend>
        <div className="flex flex-wrap gap-2">
          {CONTACT_TOPICS.map((topic) => (
            <label
              key={topic}
              className={cn(
                "flex cursor-pointer items-center gap-2 rounded border px-3 py-2 text-sm text-muted transition-colors hover:border-copper/60 hover:text-fg has-checked:border-copper has-checked:bg-copper/10 has-checked:text-fg has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-copper",
                errors.topic ? "border-danger/70" : "border-line",
              )}
            >
              {/* The error is announced via the fieldset's aria-describedby
                  (aria-invalid isn't valid on radio buttons). */}
              <input
                type="radio"
                name="topic"
                value={topic}
                required
                defaultChecked={values?.topic === topic}
                className="peer sr-only"
              />
              {/* The selection reads as text too, not by color alone. */}
              <span aria-hidden="true" className="peer-checked:hidden">
                ( )
              </span>
              <span aria-hidden="true" className="hidden text-copper peer-checked:inline">
                (•)
              </span>
              {TOPIC_LABELS[topic]}
            </label>
          ))}
        </div>
        <FieldError field="topic" error={errors.topic} />
      </fieldset>

      <Field field="message" error={errors.message} hint={`up to ${CONTACT_LIMITS.message.toLocaleString("en-US")} characters`}>
        <textarea
          id="contact-message"
          name="message"
          rows={6}
          required
          minLength={CONTACT_LIMITS.messageMin}
          maxLength={CONTACT_LIMITS.message}
          defaultValue={values?.message}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={describedBy("message", "contact-message-hint")}
          className={cn(INPUT, "min-h-36 resize-y font-sans leading-relaxed")}
        />
      </Field>

      {/* Honeypot (see fields.ts): off-screen, skipped by keyboards and screen readers. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input type="text" name={HONEYPOT_FIELD} tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {state.status === "failed" && (
        <div role="alert" className="space-y-2 text-sm">
          <p className="text-danger">
            <span aria-hidden="true">error: </span>
            {state.message}
          </p>
          <p>
            <span className="text-muted">Or reach me on </span>
            <CommandLink href={fallback.href} label={fallback.label} />
          </p>
        </div>
      )}

      <button
        type="submit"
        aria-disabled={pending || undefined}
        // inline-block, not flex: flex items strip the space after "$".
        className="inline-block rounded border border-copper/50 bg-terminal px-5 py-3 text-sm whitespace-nowrap text-fg transition hover:border-copper hover:bg-copper/10 hover:text-copper hover:shadow-glow aria-disabled:cursor-wait aria-disabled:border-line aria-disabled:bg-transparent aria-disabled:text-muted aria-disabled:shadow-none"
      >
        <span aria-hidden="true" className="text-copper">
          ${" "}
        </span>
        <span aria-hidden="true">./</span>
        {pending ? (
          <>
            sending
            <Cursor className="ml-1" />
          </>
        ) : (
          "send"
        )}
      </button>
    </form>
  );
}

/** A labelled field with a CLI-flag label (`--name`), optional hint, and error. */
function Field({
  field,
  error,
  hint,
  children,
}: {
  field: ContactField;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <label htmlFor={`contact-${field}`} className="flex flex-wrap items-baseline gap-x-3 text-sm text-muted">
        <span>
          <span aria-hidden="true" className="text-copper">
            --
          </span>
          {field}
        </span>
        {hint && (
          <span id={`contact-${field}-hint`} className="text-xs text-muted/80">
            {hint}
          </span>
        )}
      </label>
      {children}
      <FieldError field={field} error={error} />
    </div>
  );
}

function FieldError({ field, error }: { field: ContactField; error?: string }) {
  if (!error) return null;
  return (
    <p id={`contact-${field}-error`} className="text-xs text-danger">
      <span aria-hidden="true">✗ </span>
      {error}
    </p>
  );
}
