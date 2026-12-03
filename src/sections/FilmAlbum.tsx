import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Clapperboard, Play, X } from "lucide-react";
import { album, film } from "../content";

export function FilmShowcase() {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);
  return (
    <section id="films" className="film">
      <div className="wrap">
        <div className="section-heading" data-reveal>
          <div>
            <p className="eyebrow">
              <Clapperboard size={15} /> Wedding films
            </p>
            <h2>
              Stories in <em>motion.</em>
            </h2>
          </div>
          <p>The same care for the quiet moments, now in motion.</p>
        </div>
        <button
          ref={trigger}
          className="film-poster"
          onClick={() => setOpen(true)}
        >
          <img
            src={film.poster}
            alt=""
            width="1536"
            height="1024"
            loading="lazy"
            decoding="async"
          />
          <span className="play">
            <Play fill="currentColor" size={23} />
          </span>
          <span className="sr-only">Play </span>
          <span className="film-caption">
            <small>{film.description}</small> <strong>{film.title}</strong>
          </span>
        </button>
      </div>
      <dialog
        ref={dialog}
        className="film-dialog"
        aria-label={film.title}
        onClose={() => {
          setOpen(false);
          trigger.current?.focus();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        {open && (
          <div className="film-player">
            <button
              type="button"
              aria-label="Close film"
              onClick={() => dialog.current?.close()}
            >
              <X size={22} />
            </button>
            {film.embed ? (
              <iframe
                title={film.title}
                src={film.embed}
                allow="fullscreen; encrypted-media; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <video
                controls
                playsInline
                preload="metadata"
                poster={film.poster}
                src={film.source}
                aria-label={film.title}
              />
            )}
          </div>
        )}
      </dialog>
    </section>
  );
}

export function Album({ motion }: { motion: boolean }) {
  const [page, setPage] = useState(0);
  const [direction, setDirection] = useState(1);
  const start = useRef<number | null>(null);
  function turn(delta: number) {
    setDirection(delta);
    setPage((current) => (current + delta + album.length) % album.length);
  }
  const spread = album[page];
  return (
    <section className="testimonials" aria-labelledby="album-title">
      <div className="wrap album-grid">
        <div data-reveal>
          <p className="eyebrow">Studio album</p>
          <h2 id="album-title">
            Words to <em>keep.</em>
          </h2>
          <p>Sample testimonials shown as an album preview.</p>
          <div className="album-controls">
            <button onClick={() => turn(-1)} aria-label="Previous album page">
              <ChevronLeft size={20} />
            </button>
            <button onClick={() => turn(1)} aria-label="Next album page">
              <ChevronRight size={20} />
            </button>
            <span aria-live="polite">
              {page + 1} / {album.length}
            </span>
          </div>
        </div>
        <div
          className="album-book"
          onTouchStart={(event) => {
            start.current = event.touches[0].clientX;
          }}
          onTouchEnd={(event) => {
            if (start.current === null) return;
            const delta = event.changedTouches[0].clientX - start.current;
            if (Math.abs(delta) > 48) turn(delta < 0 ? 1 : -1);
            start.current = null;
          }}
        >
          <div
            key={page}
            className={`album-spread ${motion ? (direction > 0 ? "turn-forward" : "turn-back") : "album-fade"}`}
          >
            <img
              src={spread.image}
              width="512"
              height="512"
              alt=""
              loading="lazy"
            />
            <figure>
              <blockquote>“{spread.quote}”</blockquote>
              <figcaption>{spread.name} · Illustrative</figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
