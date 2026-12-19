"use client";

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { contactForm as copy } from "@/content/copy";
import { site } from "@/content/site";
import {
  contactSchema,
  serviceToOption,
  type ContactData,
  type ContactInput,
} from "@/lib/contactSchema";
import { useContactIntent } from "@/lib/servicesState";
import { gsap } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/device";

type Status = { kind: "idle" | "sending" | "sent" } | { kind: "error"; message: string };

const inputCls =
  "peer w-full rounded-none border-0 border-b border-ivory-100/20 bg-transparent px-0 pt-2 pb-3 text-[1.05rem] text-ivory-100 placeholder:text-slate-400/60 transition-colors duration-300 focus:border-gold-500 focus:outline-none focus-visible:outline-none aria-[invalid=true]:border-red-400/80";

function FieldError({ id, message }: { id: string; message?: string }) {
  return (
    <p
      id={id}
      role={message ? "alert" : undefined}
      className="mt-2 min-h-[1.25rem] text-[0.8rem] text-red-300"
    >
      {message}
    </p>
  );
}

function SuccessCheck() {
  const svg = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const el = svg.current;
    if (!el || prefersReducedMotion()) return;
    const tl = gsap.timeline();
    tl.fromTo(
      el.querySelector("circle"),
      { strokeDashoffset: 1 },
      { strokeDashoffset: 0, duration: 1.1, ease: "power2.inOut" },
    ).fromTo(
      el.querySelector("path"),
      { strokeDashoffset: 1 },
      { strokeDashoffset: 0, duration: 0.6, ease: "power3.out" },
      "-=0.25",
    );
    return () => {
      tl.kill();
    };
  }, []);
  return (
    <svg ref={svg} viewBox="0 0 64 64" className="h-20 w-20 text-gold-500" aria-hidden>
      <circle
        cx="32"
        cy="32"
        r="29"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        pathLength={1}
        strokeDasharray="1"
        transform="rotate(-90 32 32)"
      />
      <path
        d="M20 33.5 28.5 42 45 23"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray="1"
      />
    </svg>
  );
}

/**
 * Enquiry form: react-hook-form + the shared Zod schema, posted as JSON to
 * /api/contact. Service and budget chips are real checkboxes / radios.
 * "Discuss this" in a service drawer pre-selects that service here.
 */
export function ContactForm() {
  // A fixed prefix, not useId(): the form is code-split (next/dynamic), and
  // generated ids came out different on the server and in the browser.
  // There is only ever one contact form on a page.
  const uid = "contact-form";
  const ids = (k: string) => `${uid}-${k}`;
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const intent = useContactIntent();

  const {
    register,
    handleSubmit,
    reset,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<ContactInput, unknown, ContactData>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      email: "",
      company: "",
      services: [],
      budget: "",
      message: "",
      website: "",
    },
    mode: "onTouched",
  });

  useEffect(() => {
    const option = intent ? serviceToOption[intent] : undefined;
    if (!option) return;
    const current = getValues("services") ?? [];
    if (!current.includes(option)) {
      setValue("services", [...current, option], {
        shouldValidate: current.length === 0 ? false : true,
      });
    }
  }, [intent, getValues, setValue]);

  const onSubmit = async (data: ContactData) => {
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        setStatus({ kind: "sent" });
        reset();
        return;
      }
      setStatus({ kind: "error", message: res.status === 429 ? copy.rateLimited : copy.failed });
    } catch {
      setStatus({ kind: "error", message: copy.failed });
    }
  };

  if (status.kind === "sent") {
    return (
      <div
        role="status"
        className="flex min-h-[520px] flex-col items-start justify-center gap-8 py-6"
      >
        <SuccessCheck />
        <div>
          <p className="font-display text-[clamp(2rem,4vw,3rem)] leading-none text-ivory-100">
            {copy.successTitle}
          </p>
          <p className="mt-4 max-w-md text-slate-400">{copy.success}</p>
        </div>
        <button
          type="button"
          onClick={() => setStatus({ kind: "idle" })}
          className="label text-gold-300 underline-offset-8 transition-colors hover:text-gold-500 hover:underline"
        >
          {copy.successAgain}
        </button>
      </div>
    );
  }

  const l = copy.labels;
  const p = copy.placeholders;
  const sending = status.kind === "sending";

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-7">
      <div className="grid gap-7 sm:grid-cols-2">
        <div>
          <label htmlFor={ids("name")} className="label text-[0.62rem] text-gold-500">
            {l.name}
          </label>
          <input
            id={ids("name")}
            autoComplete="name"
            placeholder={p.name}
            aria-invalid={!!errors.name}
            aria-describedby={ids("name-err")}
            className={inputCls}
            {...register("name")}
          />
          <FieldError id={ids("name-err")} message={errors.name?.message} />
        </div>
        <div>
          <label htmlFor={ids("email")} className="label text-[0.62rem] text-gold-500">
            {l.email}
          </label>
          <input
            id={ids("email")}
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder={p.email}
            aria-invalid={!!errors.email}
            aria-describedby={ids("email-err")}
            className={inputCls}
            {...register("email")}
          />
          <FieldError id={ids("email-err")} message={errors.email?.message} />
        </div>
      </div>

      <div>
        <label htmlFor={ids("company")} className="label text-[0.62rem] text-gold-500">
          {l.company} <span className="text-slate-400 normal-case">({l.optional})</span>
        </label>
        <input
          id={ids("company")}
          autoComplete="organization"
          placeholder={p.company}
          className={inputCls}
          {...register("company")}
        />
      </div>

      <fieldset aria-describedby={ids("services-err")}>
        <legend className="label text-[0.62rem] text-gold-500">{l.services}</legend>
        <div className="mt-4 flex flex-wrap gap-2.5">
          {copy.services.map((s) => (
            <label key={s} className="cursor-pointer">
              <input type="checkbox" value={s} className="peer sr-only" {...register("services")} />
              <span className="inline-flex h-10 items-center rounded-full border border-ivory-100/15 px-4 text-[0.82rem] text-ivory-100/75 transition-[border-color,color,background-color,box-shadow] duration-300 peer-checked:border-gold-500 peer-checked:bg-gold-500/10 peer-checked:text-gold-300 peer-checked:shadow-[0_0_20px_-6px_var(--gold-500)] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold-500 hover:border-gold-500/50 hover:text-ivory-100">
                {s}
              </span>
            </label>
          ))}
        </div>
        <FieldError id={ids("services-err")} message={errors.services?.message} />
      </fieldset>

      <fieldset>
        <legend className="label text-[0.62rem] text-gold-500">
          {l.budget} <span className="text-slate-400 normal-case">({l.optional})</span>
        </legend>
        <div className="mt-4 flex flex-wrap gap-2.5">
          {copy.budgets.map((b) => (
            <label key={b} className="cursor-pointer">
              <input type="radio" value={b} className="peer sr-only" {...register("budget")} />
              <span className="inline-flex h-10 items-center rounded-full border border-ivory-100/15 px-4 text-[0.82rem] text-ivory-100/75 transition-[border-color,color,background-color,box-shadow] duration-300 peer-checked:border-gold-500 peer-checked:bg-gold-500/10 peer-checked:text-gold-300 peer-checked:shadow-[0_0_20px_-6px_var(--gold-500)] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold-500 hover:border-gold-500/50 hover:text-ivory-100">
                {b}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-2">
        <label htmlFor={ids("message")} className="label text-[0.62rem] text-gold-500">
          {l.message}
        </label>
        <textarea
          id={ids("message")}
          rows={4}
          placeholder={p.message}
          aria-invalid={!!errors.message}
          aria-describedby={ids("message-err")}
          className={`${inputCls} resize-y`}
          {...register("message")}
        />
        <FieldError id={ids("message-err")} message={errors.message?.message} />
      </div>

      {/* Honeypot: invisible to people and screen readers. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={ids("website")}>Website</label>
        <input id={ids("website")} tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>

      {status.kind === "error" && (
        <p
          role="alert"
          className="rounded-xl border border-red-400/30 bg-red-400/5 px-4 py-3 text-sm text-red-200"
        >
          {status.message}{" "}
          <a href={`mailto:${site.contact.email}`} className="underline underline-offset-4">
            {site.contact.email}
          </a>
        </p>
      )}

      <div>
        <button
          type="submit"
          disabled={sending}
          className="group inline-flex h-14 items-center gap-3 rounded-full bg-gold-500 px-9 font-label text-[0.72rem] tracking-[0.22em] text-navy-950 uppercase transition-[background-color,box-shadow,opacity] duration-500 ease-veda hover:bg-gold-300 hover:shadow-[0_0_40px_-8px_var(--gold-500)] disabled:opacity-60"
        >
          {sending ? copy.sending : copy.submit}
          {!sending && (
            <span
              aria-hidden
              className="transition-transform duration-500 ease-veda group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            >
              ↗
            </span>
          )}
        </button>
      </div>
    </form>
  );
}
