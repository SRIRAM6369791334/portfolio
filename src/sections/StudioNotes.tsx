import { WeddingBackdrop } from "../components/WeddingBackdrop";
import { useRef, useState } from "react";
import { BookOpen, Plus } from "lucide-react";
import { photographs } from "../content";

const moments = [
  {
    photo: photographs[0],
    label: "The ceremony",
    description:
      "The flowers, the silk and the gestures that carry meaning. A wide frame holds the setting, while a close frame makes room for the details.",
  },
  {
    photo: photographs[1],
    label: "A quiet moment",
    description:
      "A pause away from the crowd. A little space and natural light let the couple settle into a moment that feels like their own.",
  },
  {
    photo: photographs[4],
    label: "The celebration",
    description:
      "By evening the room has its own rhythm. The photographs follow the laughter and the people who came to share it.",
  },
] as const;

const questions = [
  {
    question: "How do I check if my date is available?",
    answer:
      "Send your event date, location and the coverage you’re looking for through the booking form. You can review the drafted message before sending it by WhatsApp or email.",
  },
  {
    question: "Can I enquire about photography and film together?",
    answer:
      "Yes. You can enquire about photography, videography or both. Choose the closest event type and mention the other coverage you’d like in your message.",
  },
  {
    question: "What should I include if I have more than one event?",
    answer:
      "Include the dates, locations and main ceremonies you’d like covered. If the schedule is still taking shape, share what you know so far.",
  },
  {
    question: "How are packages and delivery timelines confirmed?",
    answer:
      "Tell us which events you want covered and whether you need photographs, films or both. Ask for a written quote and delivery timeline for that coverage before confirming your booking.",
  },
  {
    question: "Can I request that my photographs stay private?",
    answer:
      "Include your privacy preferences in the enquiry so they can be discussed before you book.",
  },
  {
    question: "Where can I see examples of the photography and films?",
    answer:
      "Browse the portfolio by category. The current images are illustrative samples, and wedding films will be added when approved footage is available.",
  },
];

export function FeaturedStory() {
  const [active, setActive] = useState(0);
  const { photo, label, description } = moments[active];
  const touchStart = useRef<number | null>(null);

  return (
    <section
      className="featured-story"
      id="featured-story"
      aria-labelledby="story-title"
      data-wedding-backdrop
    >
      <WeddingBackdrop base="reception" reveal="courtyard" />
      <div className="wrap story-layout">
        <div className="story-copy">
          <p className="eyebrow">
            <BookOpen size={14} /> Featured story · Studio sample
          </p>
          <h2 data-text-reveal id="story-title">
            A wedding day <em>in three frames.</em>
          </h2>
          <div
            className="story-picker"
            role="group"
            aria-label="Choose a story frame"
          >
            {moments.map((moment, index) => (
              <button
                type="button"
                key={moment.photo.id}
                aria-pressed={index === active}
                onClick={() => setActive(index)}
              >
                {moment.label}
              </button>
            ))}
          </div>
          <div className="story-description" aria-live="polite">
            <h3>{label}</h3>
            <p>{description}</p>
          </div>
          <a className="text-link" href="#portfolio">
            Explore the full gallery
          </a>
        </div>
        <div
          className="story-album"
          onTouchStart={(event) => {
            touchStart.current = event.touches[0].clientX;
          }}
          onTouchEnd={(event) => {
            if (touchStart.current === null) return;
            const delta = event.changedTouches[0].clientX - touchStart.current;
            touchStart.current = null;
            if (Math.abs(delta) > 45)
              setActive(
                Math.max(
                  0,
                  Math.min(moments.length - 1, active + (delta < 0 ? 1 : -1)),
                ),
              );
          }}
        >
          <figure className="story-frame" key={photo.id}>
            <img
              src={`/images/${photo.id}.webp`}
              alt={photo.alt}
              width="512"
              height="512"
              loading="lazy"
              decoding="async"
            />
            <figcaption>{photo.title}</figcaption>
          </figure>
          <div className="album-controls">
            <button
              type="button"
              disabled={active === 0}
              onClick={() => setActive(active - 1)}
            >
              Previous page
            </button>
            <button
              type="button"
              disabled={active === moments.length - 1}
              onClick={() => setActive(active + 1)}
            >
              Next page
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export function BookingFaq() {
  return (
    <section
      className="booking-faq"
      id="faq"
      aria-labelledby="faq-title"
      data-wedding-backdrop
    >
      <WeddingBackdrop base="silk" reveal="courtyard" />
      <div className="wrap faq-layout">
        <div>
          <p className="eyebrow">Booking questions</p>
          <h2 data-text-reveal id="faq-title">
            Before <em>we meet.</em>
          </h2>
          <a className="text-link" href="#contact">
            Ask about your date
          </a>
        </div>
        <div className="faq-list">
          {questions.map(({ question, answer }) => (
            <details name="booking-questions" key={question}>
              <summary>
                {question}
                <Plus size={19} aria-hidden="true" />
              </summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
