"use client";

import { useRef } from "react";
import { MOTION_OK } from "@/lib/device";
import { siWhatsapp } from "simple-icons";
import { contactForm, sections } from "@/content/copy";
import { site } from "@/content/site";
import { gsap, useGSAP } from "@/lib/gsap";
import { sceneState, useSceneFlags } from "@/lib/sceneState";
import { MandalaSVG } from "@/components/ui/MandalaSVG";
import dynamic from "next/dynamic";

/* The form (Zod + react-hook-form) loads as its own chunk: it sits at the end of the page. */
const ContactForm = dynamic(() => import("./ContactForm").then((m) => m.ContactForm), {
  loading: () => <div className="min-h-[640px]" aria-hidden />,
});

const channels = [
  {
    key: "whatsapp",
    label: contactForm.channels.whatsapp,
    detail: "+" + site.contact.whatsapp,
    href: `https://wa.me/${site.contact.whatsapp}`,
    icon: <path d={siWhatsapp.path} fill="currentColor" />,
    box: "0 0 24 24",
  },
  {
    key: "email",
    label: contactForm.channels.email,
    detail: site.contact.email,
    href: `mailto:${site.contact.email}`,
    icon: (
      <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m4 7 8 6 8-6" />
      </g>
    ),
    box: "0 0 24 24",
  },
  {
    key: "call",
    label: contactForm.channels.call,
    detail: site.contact.calendly.replace(/^https?:\/\//, ""),
    href: site.contact.calendly,
    icon: (
      <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M3 10h18M8 3v4M16 3v4M8 14h3" />
      </g>
    ),
    box: "0 0 24 24",
  },
] as const;

/**
 * Closing CTA and enquiry form. With 3D on, the section is see-through:
 * the neural network behind it reassembles into the mandala as it scrolls
 * in (sceneState.contactProgress), closing the hero's story. Otherwise a
 * static mandala sits behind the content.
 */
export function Contact() {
  const root = useRef<HTMLElement>(null);
  const { mode } = useSceneFlags();
  const live3d = mode === "3d";
  const copy = sections.contact;

  useGSAP(
    () => {
      gsap.to(sceneState, {
        contactProgress: 1,
        ease: "none",
        scrollTrigger: {
          trigger: root.current,
          start: "top bottom",
          end: "top 15%",
          scrub: true,
        },
      });
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from("[data-contact-line]", {
          yPercent: 110,
          duration: 1.3,
          ease: "expo.out",
          stagger: 0.12,
          scrollTrigger: { trigger: root.current, start: "top 60%", once: true },
        });
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="contact"
      data-scene-region="contact"
      aria-labelledby="contact-title"
      className={`divider-draw relative z-10 overflow-hidden py-32 md:py-44 ${
        live3d ? "bg-transparent" : "bg-navy-950"
      }`}
    >
      {!live3d && (
        <MandalaSVG
          className="pointer-events-none absolute top-1/2 left-1/2 h-[min(130vh,1200px)] w-[min(130vh,1200px)] -translate-x-1/2 -translate-y-1/2"
          opacity={0.16}
          strokeWidth={0.003}
        />
      )}
      {/* Keeps text and form legible over the particles. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_60%_at_50%_50%,rgba(6,12,24,0.35),rgba(6,12,24,0.88))]"
      />

      <div className="container-veda relative grid gap-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-20">
        <div className="flex flex-col">
          <p className="label flex items-center gap-4 text-gold-500">
            <span aria-hidden className="h-px w-10 bg-gold-500/60" />
            {copy.label}
          </p>
          <h2
            id="contact-title"
            className="mt-6 font-display text-[clamp(2.75rem,6.4vw,6rem)] leading-[0.98] font-light text-ivory-100"
          >
            <span className="block overflow-hidden pb-[0.06em]">
              <span data-contact-line="" className="block">
                {copy.titleLead}
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.12em]">
              <em data-contact-line="" className="text-gold-gradient block font-normal">
                {copy.titleAccent}
              </em>
            </span>
          </h2>
          <p className="mt-8 max-w-md text-[1.02rem] leading-relaxed text-ivory-100/75">
            {contactForm.intro}
          </p>

          <div className="mt-12 lg:mt-auto lg:pt-16">
            <p className="label text-[0.62rem] text-slate-400">{contactForm.channelsTitle}</p>
            <ul className="mt-5 flex flex-col gap-3">
              {channels.map((c) => (
                <li key={c.key}>
                  <a
                    href={c.href}
                    target={c.key === "email" ? undefined : "_blank"}
                    rel={c.key === "email" ? undefined : "noopener noreferrer"}
                    data-cursor="link"
                    className="group flex items-center gap-4 rounded-2xl border border-ivory-100/10 bg-navy-950/40 p-4 backdrop-blur-sm transition-[border-color,background-color] duration-500 ease-veda hover:border-gold-500/50 hover:bg-navy-900/70"
                  >
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-gold-500/30 text-gold-500 transition-colors duration-500 group-hover:border-gold-500">
                      <svg viewBox={c.box} className="h-5 w-5" aria-hidden>
                        {c.icon}
                      </svg>
                    </span>
                    <span className="min-w-0">
                      <span className="block text-ivory-100">{c.label}</span>
                      <span className="block truncate text-[0.82rem] text-slate-400">
                        {c.detail}
                      </span>
                    </span>
                    <span
                      aria-hidden
                      className="ml-auto text-gold-300 transition-transform duration-500 ease-veda group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    >
                      ↗
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="glass rounded-3xl border border-gold-500/15 p-6 sm:p-9 md:p-11">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
