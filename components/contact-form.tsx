"use client";

import { useState } from "react";
import type { Copy } from "@/content/types";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { StartButton } from "@/components/start-link";

type Field = "name" | "email" | "need" | "timing";

const fieldClass = "h-12 bg-transparent px-3 text-base md:text-base";

export function ContactForm({ copy }: { copy: Copy["contact"] }) {
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">(
    "idle",
  );
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});

  if (status === "done") {
    return (
      <div role="status" className="max-w-xl">
        <h2 className="text-3xl tracking-tight">{copy.successTitle}</h2>
        <p className="mt-4 text-lg leading-relaxed text-foreground/80">
          {copy.successLine}
        </p>
      </div>
    );
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "");
    const email = String(data.get("email") ?? "");
    const need = String(data.get("need") ?? "");
    const timing = String(data.get("timing") ?? "");

    const next: Partial<Record<Field, string>> = {};
    if (name.trim().length === 0) next.name = copy.invalidName;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = copy.invalidEmail;
    }
    if (need.trim().length === 0) next.need = copy.invalidNeed;
    if (timing.trim().length === 0) next.timing = copy.invalidTiming;
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setStatus("sending");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name, email, need, timing }),
      });
      const payload = (await response.json()) as {
        ok?: boolean;
        field?: Field | "form";
      };
      if (!response.ok || !payload.ok) {
        if (payload.field && payload.field !== "form") {
          const message = {
            name: copy.invalidName,
            email: copy.invalidEmail,
            need: copy.invalidNeed,
            timing: copy.invalidTiming,
          }[payload.field];
          setErrors({ [payload.field]: message });
          setStatus("idle");
          return;
        }
        setStatus("error");
        return;
      }
      setStatus("done");
    } catch {
      setStatus("error");
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="max-w-xl space-y-6">
      <Field
        id="name"
        label={copy.name}
        hint={copy.nameHint}
        error={errors.name}
      >
        <Input
          id="name"
          name="name"
          autoComplete="name"
          placeholder={copy.nameHint}
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? "name-error" : undefined}
          className={fieldClass}
        />
      </Field>
      <Field
        id="email"
        label={copy.email}
        hint={copy.emailHint}
        error={errors.email}
      >
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder={copy.emailHint}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? "email-error" : undefined}
          className={fieldClass}
        />
      </Field>
      <Field id="need" label={copy.need} hint={copy.needHint} error={errors.need}>
        <Textarea
          id="need"
          name="need"
          rows={5}
          placeholder={copy.needHint}
          aria-invalid={errors.need ? true : undefined}
          aria-describedby={errors.need ? "need-error" : undefined}
          className="min-h-32 bg-transparent px-3 py-3 text-base md:text-base"
        />
      </Field>
      <Field
        id="timing"
        label={copy.timing}
        hint={copy.timingHint}
        error={errors.timing}
      >
        <Input
          id="timing"
          name="timing"
          placeholder={copy.timingHint}
          aria-invalid={errors.timing ? true : undefined}
          aria-describedby={errors.timing ? "timing-error" : undefined}
          className={fieldClass}
        />
      </Field>

      {status === "error" ? (
        <p role="alert" className="text-sm text-destructive">
          {copy.error}
        </p>
      ) : null}

      <StartButton disabled={status === "sending"}>
        {status === "sending" ? copy.sending : copy.send}
      </StartButton>
    </form>
  );
}

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  hint: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
