import { Plus } from "lucide-react";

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
