import { useRef, useState } from "react";
import { BookOpen, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import chapters from "../../content/chapters.json";

const chapterFrames = [
  {
    id: chapters[0].id,
    title: chapters[0].title,
    tamil: chapters[0].tamil,
    description: chapters[0].description,
    image: "/images/portrait.webp",
    alt: "Bride wearing jasmine flowers and gold jewelry in soft morning light",
    portrait: false,
    size: 1024,
  },
  {
    id: chapters[1].id,
    title: chapters[1].title,
    tamil: chapters[1].tamil,
    description: chapters[1].description,
    image: "/images/wedding-mandapam.webp",
    alt: "Tamil bride and groom in traditional wedding attire beneath a carved mandapam",
    portrait: true,
    size: 500,
  },
  {
    id: chapters[2].id,
    title: chapters[2].title,
    tamil: chapters[2].tamil,
    description: chapters[2].description,
    image: "/images/prewedding.webp",
    alt: "Couple walking past sunlit heritage architecture during golden hour",
    portrait: false,
    size: 512,
  },
  {
    id: chapters[3].id,
    title: chapters[3].title,
    tamil: chapters[3].tamil,
    description: chapters[3].description,
    image: "/images/events.webp",
    alt: "Wedding guests celebrating under warm evening lights",
    portrait: false,
    size: 1024,
  },
] as const;

const questions = [
  {
    question: "How do I check if my date is available?",
    answer:
      "Send your event date, location, and the coverage you’re looking for through the booking form below. You can review the drafted message before sending it by WhatsApp or email.",
  },
  {
    question: "Can I enquire about photography and film together?",
    answer:
      "Yes. You can enquire about photography, videography, or both. Choose the closest event type and note any additional coverage in your message.",
  },
  {
    question: "What should I include if I have more than one event?",
    answer:
      "Share the dates, venues, and main ceremonies—engagement, muhurtham, and reception. If your schedule is still taking shape, share what you know so far.",
  },
  {
    question: "How are packages and delivery timelines confirmed?",
    answer:
      "Once we know your events and whether you need photographs, films, or both, you receive a clear itemised quote covering hours, team size, deliverables, and timeline.",
  },
  {
    question: "Can I request that my photographs stay private?",
    answer:
      "Yes. Let us know your privacy preferences in your enquiry so we honour them from the start.",
  },
];

export function FeaturedStory() {
  const [active, setActive] = useState(0);
  const touchStart = useRef<number | null>(null);
  const current = chapterFrames[active];

  return (
    <section
      className="featured-story"
      id="featured-story"
      aria-labelledby="story-title"
    >
      <div className="wrap story-layout">
        <div className="story-copy" data-reveal>
          <p className="eyebrow">
            <BookOpen size={14} aria-hidden="true" /> A Tamil wedding day
          </p>
          <h2 id="story-title">
            Four hours of <em>light.</em>
          </h2>
          <div
            className="story-picker"
            role="group"
            aria-label="Choose a wedding chapter"
          >
            {chapterFrames.map((chapter, index) => (
              <button
                type="button"
                key={chapter.id}
                aria-pressed={index === active}
                onClick={() => setActive(index)}
              >
                <span lang="ta" className="story-tamil-tab">
                  {chapter.tamil}
                </span>
                <span>{chapter.title}</span>
              </button>
            ))}
          </div>

          <div className="story-description" aria-live="polite">
            <span lang="ta" className="chapter-tamil-badge">
              {current.tamil}
            </span>
            <h3>{current.title}</h3>
            <p>{current.description}</p>
          </div>

          <div className="story-actions">
            <div className="story-arrows">
              <button
                type="button"
                className="round-btn"
                aria-label="Previous chapter"
                onClick={() =>
                  setActive(
                    (active - 1 + chapterFrames.length) % chapterFrames.length,
                  )
                }
              >
                <ChevronLeft size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="round-btn"
                aria-label="Next chapter"
                onClick={() => setActive((active + 1) % chapterFrames.length)}
              >
                <ChevronRight size={18} aria-hidden="true" />
              </button>
              <span className="story-counter" aria-live="polite">
                {String(active + 1).padStart(2, "0")} /{" "}
                {String(chapterFrames.length).padStart(2, "0")}
              </span>
            </div>
            <a className="text-link" href="#contact">
              Check your date
            </a>
          </div>
        </div>

        <div
          className="story-stage"
          onTouchStart={(event) => {
            touchStart.current = event.touches[0].clientX;
          }}
          onTouchEnd={(event) => {
            if (touchStart.current === null) return;
            const delta = event.changedTouches[0].clientX - touchStart.current;
            touchStart.current = null;
            if (Math.abs(delta) > 45) {
              setActive(
                (active + (delta < 0 ? 1 : -1) + chapterFrames.length) %
                  chapterFrames.length,
              );
            }
          }}
        >
          <figure
            className={`story-frame${current.portrait ? " is-portrait" : ""}`}
            key={current.id}
            data-tilt-card
          >
            <img
              src={current.image}
              alt={current.alt}
              width={current.portrait ? 500 : current.size}
              height={current.portrait ? 1000 : current.size}
              loading="lazy"
              decoding="async"
            />
          </figure>
        </div>
      </div>
    </section>
  );
}

export function BookingFaq() {
  return (
    <section className="booking-faq" id="faq" aria-labelledby="faq-title">
      <div className="wrap faq-layout">
        <div data-reveal>
          <p className="eyebrow">Booking questions</p>
          <h2 id="faq-title">
            Before <em>we meet.</em>
          </h2>
          <p className="faq-intro">
            Clear answers about availability, multi-event coverage, and privacy.
          </p>
          <a className="text-link" href="#contact">
            Ask about your date
          </a>
        </div>
        <div className="faq-list">
          {questions.map(({ question, answer }) => (
            <details name="booking-questions" key={question}>
              <summary>
                <span>{question}</span>
                <Plus size={18} aria-hidden="true" />
              </summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
