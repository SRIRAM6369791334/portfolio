import { WeddingBackdrop } from "../components/WeddingBackdrop";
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
    <section id="films" className="film" data-wedding-backdrop>
      <WeddingBackdrop base="mandapam" reveal="reception" />
      <span
        className="day-grade-band"
        data-grade-transition="golden-hour"
        aria-hidden="true"
      />
      <div className="wrap">
        <div className="section-heading" data-reveal>
          <div>
            <p className="eyebrow">
              <Clapperboard size={15} /> Wedding films
            </p>
            <h2 data-text-reveal>
              Stories in <em>motion.</em>
            </h2>
          </div>
          <p data-text-reveal>
            The same care for the quiet moments, now in motion.
          </p>
        </div>
        {film.source || film.embed ? (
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
            <span
              className="film-curtain film-curtain-left"
              aria-hidden="true"
            />
            <span
              className="film-curtain film-curtain-right"
              aria-hidden="true"
            />
            <span className="play">
              <Play fill="currentColor" size={23} />
            </span>
            <span className="sr-only">Play </span>
            <span className="film-caption">
              <small>{film.description}</small> <strong>{film.title}</strong>
            </span>
          </button>
        ) : (
          <div className="film-poster">
            <img
              src={film.poster}
              alt=""
              width="1536"
              height="1024"
              loading="lazy"
              decoding="async"
            />
            <span
              className="film-curtain film-curtain-left"
              aria-hidden="true"
            />
            <span
              className="film-curtain film-curtain-right"
              aria-hidden="true"
            />
            <span className="film-caption">
              <strong>Films coming soon</strong>
            </span>
          </div>
        )}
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
  const [turnState, setTurnState] = useState({
    page: 0,
    previous: 0,
    direction: 1,
    revision: 0,
  });
  const [settled, setSettled] = useState(0);
  const start = useRef<{ x: number; y: number } | null>(null);
  const { page, previous, direction, revision } = turnState;
  const turning = motion && revision !== settled;
  function turn(delta: number) {
    setTurnState((current) => ({
      page: (current.page + delta + album.length) % album.length,
      previous: current.page,
      direction: delta,
      revision: current.revision + 1,
    }));
  }
  const spread = album[page];
  const oldSpread = album[previous];
  if (!spread || !oldSpread) return null;
  return (
    <section
      className="testimonials"
      aria-labelledby="album-title"
      data-wedding-backdrop
    >
      <WeddingBackdrop base="silk" reveal="reception" />
      <div className="wrap album-grid">
        <div data-reveal>
          <p className="eyebrow">Studio album</p>
          <h2 data-text-reveal id="album-title">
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
            start.current = {
              x: event.touches[0].clientX,
              y: event.touches[0].clientY,
            };
          }}
          onTouchCancel={() => {
            start.current = null;
          }}
          onTouchEnd={(event) => {
            if (start.current === null) return;
            const touch = event.changedTouches[0];
            const delta = touch.clientX - start.current.x;
            if (
              Math.abs(delta) > 48 &&
              Math.abs(delta) > Math.abs(touch.clientY - start.current.y)
            )
              turn(delta < 0 ? 1 : -1);
            start.current = null;
          }}
        >
          <div
            key={page}
            className={`album-spread ${motion ? "" : "album-fade"}`}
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
              <figcaption>{spread.name}</figcaption>
            </figure>
          </div>
          {turning && (
            <div
              key={revision}
              className={`album-leaf ${direction > 0 ? "turn-forward" : "turn-back"}`}
              aria-hidden="true"
              onAnimationEnd={() => setSettled(revision)}
            >
              <div className="leaf-front">
                {direction > 0 ? (
                  <p>“{oldSpread.quote}”</p>
                ) : (
                  <img src={oldSpread.image} alt="" />
                )}
              </div>
              <div className="leaf-back">
                {direction > 0 ? (
                  <img src={spread.image} alt="" />
                ) : (
                  <p>“{spread.quote}”</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
