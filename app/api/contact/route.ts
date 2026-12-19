import { NextResponse, type NextRequest } from "next/server";
import { contactSchema } from "@/lib/contactSchema";
import { getMailProvider, mailAddresses } from "@/lib/mailer";

export const runtime = "nodejs";

/*
 * Best-effort rate limit: 5 enquiries per IP per 10 minutes. It lives in
 * this server instance's memory, so on serverless it only slows bursts;
 * put a shared store (e.g. Upstash) here if abuse becomes real.
 */
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ").trim();
const escapeHtml = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(ip)) {
    return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "invalid", fields: parsed.error.flatten().fieldErrors },
      { status: 422 },
    );
  }
  const data = parsed.data;

  // Honeypot filled in: pretend success, send nothing.
  if (data.website) return NextResponse.json({ ok: true });

  const provider = getMailProvider();
  const { to, from } = mailAddresses();
  if (!provider || (provider.name !== "console" && !to)) {
    console.error("[contact] mail is not configured (RESEND_API_KEY / CONTACT_TO_EMAIL)");
    return NextResponse.json({ ok: false, error: "not_configured" }, { status: 503 });
  }

  const rows: [string, string][] = [
    ["Name", data.name],
    ["Email", data.email],
    ["Company", data.company || "—"],
    ["Services", data.services.join(", ")],
    ["Budget", data.budget || "—"],
  ];
  const text = `${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\n${data.message}`;
  const html = `<table cellpadding="6" style="font-family:sans-serif;font-size:14px">${rows
    .map(([k, v]) => `<tr><td style="color:#888">${k}</td><td>${escapeHtml(v)}</td></tr>`)
    .join(
      "",
    )}</table><p style="font-family:sans-serif;font-size:14px;white-space:pre-wrap">${escapeHtml(
    data.message,
  )}</p>`;

  try {
    await provider.send({
      to: to || "dev@localhost",
      from,
      replyTo: data.email,
      subject: oneLine(`New enquiry — ${data.name} (${data.services.join(", ")})`).slice(0, 180),
      text,
      html,
    });
  } catch (err) {
    console.error("[contact] send failed:", err);
    return NextResponse.json({ ok: false, error: "send_failed" }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
