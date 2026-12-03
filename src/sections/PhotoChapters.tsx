import { WeddingBackdrop } from "../components/WeddingBackdrop";
import { useEffect, useRef } from "react";
import { Maximize2 } from "lucide-react";
import chapters from "../../content/chapters.json";
import { photographs } from "../content";

type Photo = (typeof photographs)[number];
type OpenPhoto = (photo: Photo, trigger: HTMLButtonElement) => void;

export function PhotoChapters({ open }: { open: OpenPhoto }) {
  return (
    <div className="chapter-sequence">
      <p className="chapter-note">Illustrative wedding-day photographs</p>
      <nav className="chapter-index" aria-label="Wedding day chapters">
        {chapters.map(({ id, title }) => (
          <a href={`#chapter-${id}`} key={id}>
            {title}
          </a>
        ))}
      </nav>
      {chapters.map((chapter) => {
        const frame = photographs.find((photo) => photo.id === chapter.photo);
        if (!frame) return null;
        return (
          <section
            className="photo-chapter"
            id={`chapter-${chapter.id}`}
            data-day-grade={chapter.grade}
            key={chapter.id}
            aria-labelledby={`title-${chapter.id}`}
            data-wedding-backdrop
          >
            <WeddingBackdrop
              base={chapter.id === "night" ? "reception" : "courtyard"}
              reveal={chapter.id === "muhurtham" ? "silk" : "mandapam"}
            />
            <div className="chapter-copy" data-reveal>
              <span lang="ta" className="chapter-tamil">
                {chapter.tamil}
              </span>
              <h2 id={`title-${chapter.id}`}>{chapter.title}</h2>
              <p>{chapter.description}</p>
            </div>
            <button
              type="button"
              className="chapter-photo"
              aria-label={`Open ${chapter.title} photograph`}
              onClick={(event) => open(frame, event.currentTarget)}
            >
              <img
                src={`/images/${frame.id}.webp`}
                alt={frame.alt}
                width="512"
                height="512"
                loading="lazy"
                decoding="async"
              />
              <span className="chapter-expand">
                <Maximize2 size={17} aria-hidden="true" />
              </span>
            </button>
          </section>
        );
      })}
    </div>
  );
}

export function ContactSheet({ open }: { open: OpenPhoto }) {
  const strip = useRef<HTMLDivElement>(null);
  const loupe = useRef<HTMLDivElement>(null);
  const snapshot = useRef({ left: 0, top: 0, width: 0, height: 0 });
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const leave = () => {
    if (strip.current) delete strip.current.dataset.loupe;
  };

  return (
    <section
      className="contact-sheet"
      aria-labelledby="sheet-title"
      data-wedding-backdrop
    >
      <WeddingBackdrop base="silk" reveal="reception" />
      <div className="sheet-heading">
        <div>
          <p className="eyebrow">Selected photographs</p>
          <h2 id="sheet-title">The contact sheet</h2>
        </div>
        <a className="text-link" href="#films">
          Skip the contact sheet
        </a>
      </div>
      <div className="sheet-viewport">
        <div
          className="sheet-frames"
          ref={strip}
          onPointerLeave={leave}
          onScroll={leave}
        >
          {photographs.map((photo, index) => (
            <button
              type="button"
              key={photo.id}
              aria-label={`Inspect ${photo.title}`}
              onClick={(event) => open(photo, event.currentTarget)}
              onPointerEnter={(event) => {
                if (event.pointerType !== "mouse" || !loupe.current) return;
                const frame = event.currentTarget.querySelector("img");
                if (!frame) return;
                const { left, top, width, height } =
                  frame.getBoundingClientRect();
                snapshot.current = { left, top, width, height };
                loupe.current.style.backgroundImage = `url("/images/${photo.id}-small.webp")`;
                loupe.current.style.backgroundSize = `${width * 2}px ${height * 2}px`;
              }}
              onPointerMove={(event) => {
                if (
                  event.pointerType !== "mouse" ||
                  !loupe.current ||
                  !strip.current
                )
                  return;
                const bounds = strip.current.getBoundingClientRect();
                const { left, top, width, height } = snapshot.current;
                const x = event.clientX - left;
                const y = event.clientY - top;
                if (x < 0 || y < 0 || x > width || y > height) {
                  leave();
                  return;
                }
                loupe.current.style.transform = `translate3d(${event.clientX - bounds.left - 57}px, ${event.clientY - bounds.top - 57}px, 0)`;
                loupe.current.style.backgroundPosition = `${57 - x * 2}px ${57 - y * 2}px`;
                strip.current.dataset.loupe = "true";
                clearTimeout(timer.current);
                timer.current = window.setTimeout(leave, 1100);
              }}
              onKeyDown={(event) => {
                if (event.key !== "ArrowLeft" && event.key !== "ArrowRight")
                  return;
                event.preventDefault();
                const next = index + (event.key === "ArrowRight" ? 1 : -1);
                strip.current?.querySelectorAll("button")[next]?.focus();
              }}
            >
              <img
                src={`/images/${photo.id}-small.webp`}
                alt=""
                width="384"
                height="384"
                loading="lazy"
                decoding="async"
              />
              <span>{photo.title}</span>
            </button>
          ))}
        </div>
        <div className="sheet-loupe" ref={loupe} aria-hidden="true" />
      </div>
    </section>
  );
}
