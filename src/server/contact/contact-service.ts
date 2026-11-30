import type { ReactElement } from "react";
import { z } from "zod";
import type { ContactFormState } from "@/domain/contact";
import { contactSchema, type ContactInput } from "@/lib/validation/contact";
import type { EmailSender } from "../email/email-sender";
import type { RateLimiter } from "../rate-limit/rate-limiter";

export interface ContactTemplates {
  notification(input: ContactInput): ReactElement;
}

export interface ContactServiceDeps {
  emailSender: EmailSender;
  rateLimiter: RateLimiter;
  templates: ContactTemplates;
  addresses: {
    /** Where new messages are delivered. */
    inbox: string;
    /** Sender for the notification to the inbox. */
    from: string;
  };
  logger?: Pick<Console, "error" | "warn">;
  now?: () => number;
}

/** What the form posts. Nothing here is trusted until the schema parses it. */
export interface ContactSubmission {
  email: unknown;
  message: unknown;
  /** The hidden trap field. People never see it; bots fill it in. */
  trap?: unknown;
}

/**
 * Use case: accept a message from the contact form.
 * Order matters: drop trapped bots, rate-limit (cheap), validate, deliver.
 * Only the owner's inbox is ever emailed, so the form can't be used to send
 * mail to an address a visitor types in.
 * Every collaborator is injected, so the service is fully unit-testable.
 */
export class ContactService {
  constructor(private readonly deps: ContactServiceDeps) {}

  async submit(
    submission: ContactSubmission,
    clientId: string
  ): Promise<ContactFormState> {
    const { rateLimiter, logger = console } = this.deps;
    const now = this.deps.now ?? Date.now;

    // A filled trap means a bot. Report success so it moves on; send nothing.
    if (submission.trap != null && submission.trap !== "") {
      logger.warn("Contact form trap was filled; the message was dropped");
      return { status: "success", message: "Message sent." };
    }

    const decision = rateLimiter.consume(clientId);
    if (!decision.allowed) {
      const minutes = Math.max(
        1,
        Math.ceil((decision.resetAt - now()) / 60_000)
      );
      return {
        status: "error",
        message: `You've sent several messages already. Try again in ${minutes} ${minutes === 1 ? "minute" : "minutes"}.`,
      };
    }

    const parsed = contactSchema.safeParse(submission);
    if (!parsed.success) {
      return {
        status: "error",
        message: "Check the highlighted fields and send again.",
        fieldErrors: z.flattenError(parsed.error).fieldErrors,
      };
    }

    try {
      return await this.deliver(parsed.data);
    } catch (error) {
      logger.error("Contact delivery failed unexpectedly", error);
      return this.deliveryFailed();
    }
  }

  private async deliver(input: ContactInput): Promise<ContactFormState> {
    const { emailSender, templates, addresses, logger = console } = this.deps;

    const notification = await emailSender.send({
      from: addresses.from,
      to: addresses.inbox,
      replyTo: input.email,
      subject: `New message from ${input.email}`,
      react: templates.notification(input),
    });

    if (!notification.ok) {
      logger.error(
        "Contact notification was not delivered",
        notification.error
      );
      return this.deliveryFailed();
    }

    return {
      status: "success",
      message: `Message sent. I'll reply to ${input.email}, usually within a day.`,
    };
  }

  private deliveryFailed(): ContactFormState {
    return {
      status: "error",
      message:
        "Your message couldn't be delivered. Try again, or email me directly.",
    };
  }
}
