import { WeddingBackdrop } from "../components/WeddingBackdrop";
import { Maximize2 } from "lucide-react";

import { weddingEdit } from "../content";

export function WeddingEdit({
  open,
}: {
  open: (index: number, trigger: HTMLButtonElement) => void;
}) {
  return (
    <section
      id="wedding-edit"
      className="wedding-edit"
      aria-labelledby="wedding-edit-title"
      data-wedding-backdrop
    >
      <WeddingBackdrop base="mandapam" reveal="silk" />
      <div className="wedding-edit-heading">
        <h2 data-text-reveal id="wedding-edit-title">
          The wedding <em>edit.</em>
        </h2>
        <p>Illustrative wedding imagery</p>
      </div>
      <div className="wedding-edit-grid">
        {weddingEdit.map((photo, index) => (
          <button
            type="button"
            key={photo.id}
            aria-label={`Open ${photo.title}`}
            onClick={(event) => open(index, event.currentTarget)}
          >
            <img
              src={`/images/${photo.id}.webp`}
              width={photo.width}
              height={photo.height}
              alt={photo.alt}
              loading="lazy"
              decoding="async"
            />
            <span>
              {photo.title}
              <Maximize2 size={18} aria-hidden="true" />
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

export function WeddingCoverage() {
  return (
    <section
      className="wedding-coverage"
      aria-labelledby="coverage-title"
      data-wedding-backdrop
    >
      <WeddingBackdrop base="reception" reveal="mandapam" />
      <div className="wrap wedding-coverage-layout">
        <img
          src="/images/wedding-reception.webp"
          width="500"
          height="1000"
          alt="Illustrative wedding reception under warm lights"
          loading="lazy"
          decoding="async"
        />
        <div>
          <h2 data-text-reveal id="coverage-title">
            From the first ritual <em>to the last dance.</em>
          </h2>
          <p>
            Planning an engagement, a muhurtham and a reception? Share the
            dates, venues and ceremonies you want photographed so we can discuss
            the coverage together.
          </p>
          <a className="text-link" href="#services">
            Explore wedding services
          </a>
        </div>
      </div>
    </section>
  );
}
