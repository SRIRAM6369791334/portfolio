import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { CalendarDays, Mail, MessageCircle, Phone } from "lucide-react";
import { WhitePaintSplash } from "../components/WhitePaintSplash";
import { services, studio, whatsapp } from "../content";
import {
  enquiryMessage,
  enquirySchema,
  localDate,
  type Enquiry,
} from "../enquiry";

export function Contact({
  selection,
}: {
  selection: { type: string; count: number };
}) {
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
        "Your enquiry could not be sent directly. Please send your draft by WhatsApp or email.",
      );
    }
  }

  return (
    <section id="contact" className="contact" aria-labelledby="contact-title">
      <div className="wrap contact-grid">
        <div className="contact-intro" data-reveal>
          <p className="eyebrow">
            <CalendarDays size={14} aria-hidden="true" />
            <span lang="ta">அன்புடன் அழைக்கிறோம்</span> · Booking enquiries
          </p>
          <h2 id="contact-title">
            Let’s tell
            <br />
            <em>your story.</em>
          </h2>
          <p className="contact-lead">
            Share the dates, venues, and ceremonies you have in mind. We respond
            personally with availability and an itemised quote.
          </p>
          <div className="contact-links">
            <a
              href={whatsapp()}
              target="_blank"
              rel="noreferrer"
              data-spotlight
            >
              <MessageCircle size={17} aria-hidden="true" />
              <span>Enquire on WhatsApp</span>
            </a>
            <a href={`mailto:${studio.email}`} data-spotlight>
              <Mail size={17} aria-hidden="true" />
              <span>{studio.email}</span>
            </a>
            <a href={`tel:${studio.phone}`} data-spotlight>
              <Phone size={17} aria-hidden="true" />
              <span>{studio.phoneLabel}</span>
            </a>
          </div>
        </div>

        <div className="enquiry-stage">
          <WhitePaintSplash
            variant="corner"
            className="paint-splash--contact"
          />
          <div className="enquiry-bezel" data-spotlight>
            <form
              className="enquiry"
              onSubmit={handleSubmit(send)}
              noValidate
              aria-labelledby="enquiry-title"
            >
              <div className="enquiry-heading span">
                <h3 id="enquiry-title">Tell us about your day.</h3>
                <p>Wedding, engagement, or private celebration.</p>
              </div>
              <label>
                Full name
                <input
                  autoComplete="name"
                  placeholder="Your name"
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
                  placeholder="+91 98765 43210"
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
                  placeholder="you@example.com"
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
                  placeholder="City or venue"
                  required
                  {...register("location")}
                  {...invalid("location")}
                />
                {error("location")}
              </label>
              <label className="span">
                Message (optional)
                <textarea
                  rows={3}
                  placeholder="Ceremonies, timings, or anything else you’d like to share"
                  {...register("message")}
                  {...invalid("message")}
                />
                {error("message")}
              </label>
              <div className="enquiry-actions span">
                <button
                  type="submit"
                  className="button button-gold"
                  data-magnetic
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Preparing…" : "Prepare enquiry"}
                </button>
                {status && (
                  <p className="enquiry-status" role="status">
                    {status}
                  </p>
                )}
                {draft && (
                  <div className="enquiry-draft">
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
                      href={`mailto:${studio.email}?subject=${encodeURIComponent("Photography booking enquiry")}&body=${encodeURIComponent(draft)}`}
                    >
                      Open email
                    </a>
                  </div>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
