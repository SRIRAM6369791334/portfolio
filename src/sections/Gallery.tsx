import { useEffect, useRef, useState } from "react";
import { Images, Maximize2 } from "lucide-react";
import { categories, photographs, type Category } from "../content";

export function Gallery() {
  const [category, setCategory] = useState<Category>("All");
  const [failed, setFailed] = useState(false);
  const [opening, setOpening] = useState(false);
  const openingRef = useRef(false);
  const lightbox = useRef<{ destroy: () => void } | null>(null);
  useEffect(() => () => lightbox.current?.destroy(), []);
  const visible = photographs.filter(
    (photo) => category === "All" || photo.category === category,
  );

  async function open(index: number, trigger: HTMLButtonElement) {
    if (openingRef.current) return;
    openingRef.current = true;
    setOpening(true);
    setFailed(false);
    try {
      const [{ default: PhotoSwipe }] = await Promise.all([
        import("photoswipe"),
        import("photoswipe/style.css"),
      ]);
      const viewer = new PhotoSwipe({
        index,
        showHideAnimationType:
          matchMedia("(prefers-reduced-motion: reduce)").matches ||
          document.querySelector('[data-quality="low"]')
            ? "none"
            : "fade",
        returnFocus: false,
        dataSource: visible.map((photo) => ({
          src: `/images/${photo.id}.webp`,
          width: 512,
          height: 512,
          alt: photo.alt,
          caption: photo.title,
        })),
      });
      viewer.on("uiRegister", () => {
        viewer.ui?.registerElement({
          name: "caption",
          order: 9,
          isButton: false,
          appendTo: "root",
          onInit: (element, instance) => {
            element.classList.add("gallery-caption");
            instance.on("change", () => {
              element.textContent = instance.currSlide?.data.caption ?? "";
            });
          },
        });
      });
      viewer.on("destroy", () => {
        lightbox.current = null;
        trigger.focus();
      });
      viewer.on("afterInit", () => {
        viewer.element?.setAttribute("aria-label", "Photography gallery");
        viewer.element?.setAttribute("aria-modal", "true");
      });
      lightbox.current = viewer;
      viewer.init();
    } catch {
      setFailed(true);
    } finally {
      openingRef.current = false;
      setOpening(false);
    }
  }

  return (
    <section className="portfolio" id="portfolio">
      <div className="story-pillar gallery-pillar" aria-hidden="true" />
      <div className="wrap">
        <div className="section-heading" data-reveal>
          <div>
            <p className="eyebrow">
              <Images size={14} /> Selected frames
            </p>
            <h2>
              Stories in <em>still.</em>
            </h2>
          </div>
          <p>
            Rituals, portraits and the moments in between. An illustrative
            collection of the stories I’m drawn to.
          </p>
        </div>
        <div className="filters" role="group" aria-label="Filter photographs">
          {categories.map((item) => (
            <button
              key={item}
              aria-pressed={category === item}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <p className="sr-only" aria-live="polite">
          {visible.length} photographs
        </p>
        <div
          className="gallery-grid"
          data-editorial={category === "All"}
          key={category}
        >
          {visible.map((photo, index) => (
            <article className="gallery-card" key={photo.id}>
              <button
                className="photo-frame ripple"
                aria-label={`View ${photo.title}`}
                aria-disabled={opening}
                onClick={(event) => void open(index, event.currentTarget)}
              >
                <img
                  src={`/images/${photo.id}-small.webp`}
                  srcSet={`/images/${photo.id}-small.webp 384w, /images/${photo.id}.webp 512w`}
                  sizes="(max-width: 440px) 92vw, (max-width: 760px) 46vw, 52vw"
                  width="512"
                  height="512"
                  loading="lazy"
                  decoding="async"
                  alt={photo.alt}
                />
                <span className="ripple-ring" aria-hidden="true" />
                <span className="zoom-icon">
                  <Maximize2 size={16} />
                </span>
              </button>
              <div className="photo-caption">
                <h3>{photo.title}</h3>
                <p>{photo.category}</p>
              </div>
            </article>
          ))}
        </div>
        {failed && (
          <p role="alert">The gallery could not open. Please try again.</p>
        )}
        <div className="trail-area" data-trail>
          <div>
            <span className="eyebrow">The contact sheet</span>
            <p>A closer look at the in-between.</p>
          </div>
          <div className="trail-thumbs" aria-hidden="true">
            {photographs.slice(0, 5).map((photo) => (
              <img
                key={photo.id}
                src={`/images/${photo.id}-small.webp`}
                alt=""
                width="92"
                height="75"
                loading="lazy"
              />
            ))}
          </div>
          {photographs.map((photo) => (
            <img
              className="trail-item"
              key={photo.id}
              src={`/images/${photo.id}-small.webp`}
              alt=""
              width="115"
              height="115"
              aria-hidden="true"
              loading="lazy"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
