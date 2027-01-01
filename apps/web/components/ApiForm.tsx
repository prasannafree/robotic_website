"use client";

import Link from "next/link";
import { Icon } from "./Icon";
import { type FormEvent, useEffect, useRef, useState } from "react";

export type Field = {
  name: string;
  label: string;
  type?: "text" | "email" | "textarea" | "select";
  required?: boolean;
  maxLength?: number;
  autoComplete?: string;
  hint?: string;
  options?: { value: string; label: string }[];
};

type Props = { area?: string; endpoint: string; fields: Field[]; submitLabel: string; success: { title: string; text: string } };
type ApiError = { error?: { message?: string; fields?: Record<string, string> } };

const unavailable = "We couldn't send your message. Your text is still here, so please try again in a moment.";

/** Posts its fields as JSON to the Go API and shows the API's validation messages beside each field. */
export function ApiForm({ area, endpoint, fields, submitLabel, success }: Props) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (status === "sent") done.current?.focus();
  }, [status]);

  useEffect(() => {
    const first = fields.find((field) => errors[field.name]);
    if (first) form.current?.querySelector<HTMLElement>(`[name="${first.name}"]`)?.focus();
  }, [errors, fields]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = JSON.stringify(Object.fromEntries(new FormData(event.currentTarget)));
    setStatus("sending");
    setMessage("");
    setErrors({});
    try {
      const response = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body });
      if (response.ok) return setStatus("sent");
      const problem = (await response.json().catch(() => ({}))) as ApiError;
      setErrors(problem.error?.fields ?? {});
      setMessage(problem.error?.message ?? unavailable);
    } catch {
      setMessage(unavailable);
    }
    setStatus("idle");
  }

  if (status === "sent") {
    return (
      <div ref={done} tabIndex={-1} role="status" className="rounded-xl border border-brand bg-panel p-8 outline-none">
        <span className="mb-5 block text-brand"><Icon name="check" size={32} /></span>
        <h2 className="text-2xl">{success.title}</h2>
        <p className="mt-3 text-muted">{success.text}</p>
      </div>
    );
  }

  return (
    <form ref={form} onSubmit={submit} className="request-form">
      {fields.map((field) => {
        const error = errors[field.name];
        const describedBy = error ? `${field.name}-error` : field.hint ? `${field.name}-hint` : undefined;
        const shared = {
          id: field.name,
          name: field.name,
          required: field.required,
          className: "input",
          "aria-invalid": Boolean(error),
          "aria-describedby": describedBy,
        };
        return (
          <div key={field.name} className={["name", "email"].includes(field.name) ? "" : "sm:col-span-2"}>
            <label htmlFor={field.name} className="mb-1.5 block font-display text-sm font-semibold">
              {field.label}
              {!field.required && <span className="font-normal text-muted"> (optional)</span>}
            </label>
            {field.type === "textarea" ? (
              <textarea {...shared} rows={5} maxLength={field.maxLength} />
            ) : field.type === "select" ? (
              <select key={area ?? field.name} {...shared} defaultValue={area ?? ""}>
                <option key="prompt" value="" disabled>Choose one</option>
                {field.options?.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
            ) : (
              <input {...shared} type={field.type ?? "text"} maxLength={field.maxLength} autoComplete={field.autoComplete} />
            )}
            {error ? (
              <p id={`${field.name}-error`} className="mt-1.5 text-sm text-danger">{error}</p>
            ) : (
              field.hint && <p id={`${field.name}-hint`} className="mt-1.5 text-sm text-muted">{field.hint}</p>
            )}
          </div>
        );
      })}

      {/* Spam trap: people never see this field, but bots fill it in. */}
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label htmlFor="website">Leave this empty</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      {message && <p role="alert" className="text-danger sm:col-span-2">{message}</p>}
      <div className="grid gap-4 sm:col-span-2">
        <button type="submit" className="btn btn-fill" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : submitLabel}<Icon name="arrow" />
        </button>
        <p className="text-center text-xs text-muted">
          How we use your details · <Link href="/privacy" className="underline underline-offset-4 hover:text-brand">Privacy</Link>
        </p>
      </div>
    </form>
  );
}
