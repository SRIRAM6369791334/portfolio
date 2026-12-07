import { useState, type CSSProperties } from "react";
import { MoveHorizontal, SlidersHorizontal } from "lucide-react";
import { colourGradeFrames } from "../content";

export function ColourGradeShowcase({
  onEnquire,
}: {
  onEnquire: (serviceName: string) => void;
}) {
  const [frameIndex, setFrameIndex] = useState(0);
  const [split, setSplit] = useState(52);
  const current = colourGradeFrames[frameIndex];

  return (
    <section
      id="colour-grade"
      className="colour-grade"
      aria-labelledby="grade-title"
    >
      <div className="wrap">
        <div className="section-heading" data-reveal>
          <div>
            <p className="eyebrow">
              <SlidersHorizontal size={14} aria-hidden="true" /> Finishing &amp;
              Colour
            </p>
            <h2 id="grade-title">
              From camera RAW <em>to cinema.</em>
            </h2>
          </div>
          <div className="heading-aside">
            <p className="heading-lead">
              Drag across the frame to compare flat camera log footage against
              Kaviarasu’s finished warmth, skin tones, and shadow depth.
            </p>
            <div
              className="grade-tabs"
              role="group"
              aria-label="Select colour grade comparison frame"
            >
              {colourGradeFrames.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={frameIndex === index}
                  onClick={() => setFrameIndex(index)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div
          className="grade-compare-stage"
          data-cursor="DRAG"
          style={{ "--split": `${split}%` } as CSSProperties}
        >
          <img
            className="grade-img grade-img--after"
            src={current.image}
            alt={current.alt}
            width="1536"
            height="1024"
            loading="lazy"
            decoding="async"
          />
          <div className="grade-raw-layer" aria-hidden="true">
            <img
              className="grade-img grade-img--before"
              src={current.image}
              alt=""
              width="1536"
              height="1024"
              loading="lazy"
              decoding="async"
            />
          </div>

          <span className="grade-badge grade-badge--before" aria-hidden="true">
            Camera RAW · Log
          </span>
          <span className="grade-badge grade-badge--after" aria-hidden="true">
            Cinema Grade · 4K
          </span>

          <div className="grade-divider" aria-hidden="true">
            <span className="grade-handle">
              <MoveHorizontal size={16} />
            </span>
          </div>

          <input
            type="range"
            className="grade-slider"
            min={5}
            max={95}
            value={split}
            onChange={(event) => setSplit(Number(event.target.value))}
            aria-label="Compare camera RAW log footage and Kaviarasu cinema colour grade"
          />
        </div>

        <div className="grade-foot" data-reveal>
          <p>{current.caption}</p>
          <a
            className="text-link"
            href="#contact"
            onClick={() => onEnquire("Video Editing & Colour Grading")}
          >
            Enquire about Colour Grading
          </a>
        </div>
      </div>
    </section>
  );
}
