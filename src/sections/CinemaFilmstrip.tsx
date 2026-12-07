import { Film } from "lucide-react";
import { filmstripFrames } from "../content";

export function CinemaFilmstrip() {
  return (
    <section
      id="filmstrip"
      className="filmstrip"
      aria-labelledby="filmstrip-title"
    >
      <div className="wrap filmstrip-header" data-reveal>
        <div>
          <p className="eyebrow">
            <Film size={14} aria-hidden="true" /> 35mm Wedding Reel
          </p>
          <h2 id="filmstrip-title">
            Frames in <em>rhythm.</em>
          </h2>
        </div>
        <p className="heading-lead">
          Six continuous frames from dawn rituals to twilight lanterns — moving
          as one unbroken wedding reel.
        </p>
      </div>

      <div
        className="filmstrip-viewport"
        role="region"
        aria-label="35mm wedding photography reel"
        tabIndex={0}
      >
        <div className="filmstrip-sprockets" aria-hidden="true" />
        <div className="filmstrip-track">
          {filmstripFrames.map((frame) => (
            <figure
              className="filmstrip-frame"
              key={frame.id}
              data-cursor="VIEW"
            >
              <div className="filmstrip-frame-meta">
                <span>{frame.code}</span>
                <span lang="ta">{frame.tamil}</span>
              </div>
              <div className="filmstrip-media">
                <img
                  src={frame.image}
                  alt={frame.alt}
                  width="960"
                  height="720"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <figcaption>{frame.title}</figcaption>
            </figure>
          ))}
        </div>
        <div className="filmstrip-sprockets" aria-hidden="true" />
      </div>
    </section>
  );
}
