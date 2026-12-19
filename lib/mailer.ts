import "server-only";
import { Resend } from "resend";

/**
 * Outgoing mail behind a tiny interface, so the provider can be swapped
 * (Resend today; SMTP, Postmark, SES… later) without touching the route.
 *
 * Environment (see .env.example):
 *   RESEND_API_KEY      — enables the Resend provider
 *   CONTACT_TO_EMAIL    — inbox that receives enquiries
 *   CONTACT_FROM_EMAIL  — verified sender, e.g. "Vedatvaya <web@vedatvaya.com>"
 */

export interface MailMessage {
  to: string;
  from: string;
  replyTo?: string;
  subject: string;
  text: string;
  html?: string;
}

export interface MailProvider {
  readonly name: string;
  send(message: MailMessage): Promise<void>;
}

class ResendProvider implements MailProvider {
  readonly name = "resend";
  private client: Resend;
  constructor(apiKey: string) {
    this.client = new Resend(apiKey);
  }
  async send(m: MailMessage) {
    const { error } = await this.client.emails.send({
      from: m.from,
      to: m.to,
      replyTo: m.replyTo,
      subject: m.subject,
      text: m.text,
      html: m.html,
    });
    if (error) throw new Error(`Resend: ${error.name}: ${error.message}`);
  }
}

/** Development only: prints the message instead of sending it. */
class ConsoleProvider implements MailProvider {
  readonly name = "console";
  async send(m: MailMessage) {
    console.info(`[mailer:console] would send "${m.subject}" to ${m.to}\n${m.text}`);
  }
}

/** Returns null when nothing is configured in production (the route reports 503). */
export function getMailProvider(): MailProvider | null {
  const key = process.env.RESEND_API_KEY;
  if (key) return new ResendProvider(key);
  if (process.env.NODE_ENV !== "production") return new ConsoleProvider();
  return null;
}

export function mailAddresses() {
  return {
    to: process.env.CONTACT_TO_EMAIL ?? "",
    from: process.env.CONTACT_FROM_EMAIL ?? "Vedatvaya Website <onboarding@resend.dev>",
  };
}
