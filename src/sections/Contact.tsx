import { WeddingBackdrop } from "../components/WeddingBackdrop";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useForm } from "react-hook-form";
import { CalendarDays, Mail, MessageCircle, Phone } from "lucide-react";
import { services, studio, whatsapp } from "../content";
import {
  enquiryMessage,
  enquirySchema,
  localDate,
  type Enquiry,
} from "../enquiry";

export function Contact({
  selection,
  animateInvitation,
}: {
  selection: { type: string; count: number };
  animateInvitation: boolean;
}) {
  const [invitationOpen, setInvitationOpen] = useState(
    () => location.hash === "#contact",
  );
  // A service "Enquire" link lands here with a selection: arrive open.
  const open = invitationOpen || !animateInvitation || Boolean(selection.type);
  const stage = useRef<HTMLDivElement>(null);

  // The invitation opens once, by itself, when it is mostly on screen, so the
  // form is never waiting on a click. The seal stays as a manual shortcut.
  useEffect(() => {
    if (open || !stage.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setInvitationOpen(true);
      },
      { threshold: 0.55 },
    );
    observer.observe(stage.current);
    return () => observer.disconnect();
  }, [open]);

  const [status, setStatus] = useState("");
  const [draft, setDraft] = useState("");
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<Enquiry>({
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      type: "",
      date: "",
      location: "",
      message: "",
    },
  });
  useEffect(() => {
    if (selection.type) {
      setValue("type", selection.type, { shouldDirty: true });
      clearErrors("type");
    }
  }, [selection, setValue, clearErrors]);

  const invalid = (key: keyof Enquiry) => ({
    "aria-invalid": Boolean(errors[key]),
    "aria-describedby": errors[key] ? `error-${key}` : undefined,
  });
  const error = (key: keyof Enquiry) =>
    errors[key]?.message && (
      <small id={`error-${key}`} className="field-error">
        {errors[key].message}
      </small>
    );

  async function send(raw: Enquiry) {
    clearErrors();
    setStatus("");
    setDraft("");
    const parsed = enquirySchema.safeParse(raw);
    if (!parsed.success) {
      const issues = parsed.error.flatten().fieldErrors;
      let focus = true;
      for (const key of Object.keys(issues) as (keyof Enquiry)[]) {
        setError(key, { message: issues[key]?.[0] }, { shouldFocus: focus });
        focus = false;
      }
      return;
    }
    const message = enquiryMessage(parsed.data);
    setDraft(message);
    if (!studio.enquiryEndpoint) {
      setStatus(
        "Your draft is ready. Open WhatsApp or email to review and send it.",
      );
      return;
    }
    try {
      const response = await fetch(studio.enquiryEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
        signal: AbortSignal.timeout(12000),
      });
      if (!response.ok) throw new Error("Submission failed");
      setDraft("");
      setStatus("Your enquiry was sent. Thank you for getting in touch.");
    } catch {
      setStatus(
        "Your enquiry could not be sent. Try again or send your draft by WhatsApp or email.",
      );
    }
  }

  return (
    <section id="contact" className="contact" data-wedding-backdrop>
      <WeddingBackdrop base="reception" reveal="silk" />
      <span
        className="day-grade-band"
        data-grade-transition="night"
        aria-hidden="true"
      />
      <div className="wrap contact-grid">
        <div className="contact-intro" data-reveal>
          <p className="eyebrow">
            <CalendarDays size={14} /> Booking enquiries
          </p>
          <h2 data-text-reveal>
            Let’s tell
            <br />
            <em>your story.</em>
          </h2>
          <p>
            Share a little about the day you have in mind. I’d love to hear what
            you’re planning.
          </p>
          <div className="contact-links">
            <a href={whatsapp()}>
              <MessageCircle size={18} /> Enquire on WhatsApp
            </a>
            <a href={`mailto:${studio.email}`}>
              <Mail size={18} /> {studio.email}
            </a>
            <a href={`tel:${studio.phone}`}>
              <Phone size={18} /> {studio.phoneLabel}
            </a>
          </div>
        </div>
        <div className="invitation-stage" ref={stage}>
          <div className="pathirikai" data-open={open}>
            <div className="pathirikai-paper">
              <span lang="ta">அன்புடன் அழைக்கிறோம்</span>
              <p>You’re invited to get in touch</p>
            </div>
            <div className="pathirikai-flap is-left" aria-hidden="true">
              <span className="flap-front" />
              <span className="flap-back" />
            </div>
            <div className="pathirikai-flap is-right" aria-hidden="true">
              <span className="flap-front" />
              <span className="flap-back" />
            </div>
            {!open && (
              <button
                type="button"
                className="pathirikai-seal"
                onClick={() => {
                  // Commit first: the heading is inside the inert form.
                  flushSync(() => setInvitationOpen(true));
                  // Focus without scrolling, so the page does not jump.
                  document
                    .getElementById("enquiry-title")
                    ?.focus({ preventScroll: true });
                }}
              >
                Open invitation
              </button>
            )}
          </div>
          {/* A sibling of the 3D invitation, never inside its transform:
              iOS misplaces the caret in inputs under 3D transforms. Inert
              until the invitation opens, so it cannot be half-used. */}
          <form
            className="enquiry"
            inert={!open}
            data-open={open}
            onSubmit={handleSubmit(send)}
            noValidate
            aria-labelledby="enquiry-title"
          >
            <div className="enquiry-heading span">
              <h3 id="enquiry-title" tabIndex={-1}>
                Tell us about your day.
              </h3>
            </div>
            <label>
              Full name
              <input
                autoComplete="name"
                required
                {...register("name")}
                {...invalid("name")}
              />
              {error("name")}
            </label>
            <label>
              Phone number
              <input
                type="tel"
                autoComplete="tel"
                required
                {...register("phone")}
                {...invalid("phone")}
              />
              {error("phone")}
            </label>
            <label className="span">
              Email address
              <input
                type="email"
                autoComplete="email"
                required
                {...register("email")}
                {...invalid("email")}
              />
              {error("email")}
            </label>
            <label>
              Event type
              <select required {...register("type")} {...invalid("type")}>
                <option value="">Select event type</option>
                {services.map(({ name }) => (
                  <option key={name}>{name}</option>
                ))}
                <option>Other</option>
              </select>
              {error("type")}
            </label>
            <label>
              Event date
              <input
                type="date"
                min={localDate()}
                required
                {...register("date")}
                {...invalid("date")}
              />
              {error("date")}
            </label>
            <label className="span">
              Event location
              <input
                autoComplete="address-level2"
                required
                {...register("location")}
                {...invalid("location")}
              />
              {error("location")}
            </label>
            <label className="span">
              Message <span>(optional)</span>
              <textarea
                rows={3}
                maxLength={2000}
                {...register("message")}
                {...invalid("message")}
              />
              {error("message")}
            </label>
            {!studio.enquiryEndpoint && (
              <p className="form-note span">
                This form prepares a draft for WhatsApp or email. You send it
                from the app you choose.
              </p>
            )}
            <button className="button button-gold span" disabled={isSubmitting}>
              {isSubmitting
                ? "Sending…"
                : studio.enquiryEndpoint
                  ? "Send enquiry"
                  : "Prepare enquiry"}
            </button>
            <p className="form-status span" aria-live="polite">
              {status}
            </p>
            {draft && (
              <div className="draft-links span">
                <a
                  className="button button-outline"
                  href={whatsapp(draft)}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open WhatsApp
                </a>
                <a
                  className="button button-outline"
                  href={`mailto:${studio.email}?subject=Photography%20booking&body=${encodeURIComponent(draft)}`}
                >
                  Open email
                </a>
              </div>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
