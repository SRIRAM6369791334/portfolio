import { useEffect, useRef, useState } from "react";
import { Clapperboard, Play, X } from "lucide-react";
import { WhitePaintSplash } from "../components/WhitePaintSplash";
import { film } from "../content";

export function FilmShowcase({ motion = true }: { motion?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);

  return (
    <section id="films" className="film" aria-labelledby="films-title">
      <div className="wrap">
        <div className="section-heading" data-reveal>
          <div>
            <p className="eyebrow">
              <Clapperboard size={14} aria-hidden="true" /> Motion &amp; Cinema
            </p>
            <h2 id="films-title">
              Stories in <em>motion.</em>
            </h2>
          </div>
          <p className="heading-lead">
            The same quiet patience for light and gesture, shaped into sound,
            pacing, and cinema.
          </p>
        </div>

        <WhitePaintSplash variant="streak" className="paint-splash--film" />
        <div className="film-stage-shell" data-reveal>
          <button
            ref={trigger}
            type="button"
            className="film-poster"
            data-cursor="PLAY"
            onClick={() => setOpen(true)}
          >
            {film.source && motion ? (
              <video
                className="film-ambient"
                src={film.source}
                poster={film.poster}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                aria-hidden="true"
              />
            ) : (
              <img
                src={film.poster}
                alt=""
                width="1920"
                height="1080"
                loading="lazy"
                decoding="async"
              />
            )}
            <span className="film-scrim" aria-hidden="true" />
            <span className="film-meta-badge" aria-hidden="true">
              4K · Colour Graded
            </span>
            <span className="film-play" aria-hidden="true">
              <Play fill="currentColor" size={22} />
            </span>
            <span className="film-caption">
              <span className="sr-only">Play </span>
              <small>{film.description}</small> <strong>{film.title}</strong>
            </span>
          </button>
        </div>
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
              className="film-close"
              aria-label="Close film"
              onClick={() => dialog.current?.close()}
            >
              <X size={20} aria-hidden="true" />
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
                autoPlay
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
