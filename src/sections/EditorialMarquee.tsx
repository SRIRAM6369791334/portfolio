import { marqueeItems } from "../content";

export function EditorialMarquee() {
  return (
    <div className="editorial-marquee" aria-hidden="true">
      <div className="marquee-track">
        {[0, 1].map((copy) => (
          <div className="marquee-group" key={copy}>
            {marqueeItems.map((item) => (
              <span
                className="marquee-item"
                key={`${copy}-${item}`}
                lang={/[\u0B80-\u0BFF]/.test(item) ? "ta" : undefined}
              >
                <span>{item}</span>
                <span className="marquee-diamond">✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
