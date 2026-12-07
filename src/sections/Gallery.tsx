import "photoswipe/style.css";
import { useEffect, useRef, useState } from "react";
import { Images } from "lucide-react";
import { WhitePaintSplash } from "../components/WhitePaintSplash";
import {
  ASSET_VERSION,
  categories,
  photographs,
  weddingEdit,
  type Category,
} from "../content";

type GalleryItem = {
  readonly id: string;
  readonly title: string;
  readonly category: Category;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
  readonly portrait?: boolean;
};

const allFrames: readonly GalleryItem[] = [
  ...photographs.map((item) => ({
    ...item,
    width: item.id === "prewedding" ? 1280 : 1536,
    height: item.id === "prewedding" ? 1280 : 1536,
    portrait: false,
  })),
  ...weddingEdit.map((item) => ({
    ...item,
    category:
      item.id === "wedding-reception"
        ? ("Celebrations" as const)
        : ("Rituals" as const),
    portrait: true,
  })),
];

export function Gallery() {
  const [category, setCategory] = useState<Category>("All");
  const [failed, setFailed] = useState(false);
  const [opening, setOpening] = useState(false);
  const openingRef = useRef(false);
  const lightbox = useRef<{ destroy: () => void } | null>(null);

  useEffect(() => () => lightbox.current?.destroy(), []);

  const visible =
    category === "All"
      ? allFrames
      : allFrames.filter((photo) => photo.category === category);

  async function open(index: number, trigger: HTMLButtonElement) {
    if (openingRef.current || lightbox.current) return;
    openingRef.current = true;
    setOpening(true);
    setFailed(false);
    try {
      const [{ default: PhotoSwipe }] = await Promise.all([
        import("photoswipe"),
      ]);
      const reduce =
        matchMedia("(prefers-reduced-motion: reduce)").matches ||
        Boolean(document.querySelector('[data-quality="low"]'));
      const viewer = new PhotoSwipe({
        index,
        showHideAnimationType: reduce ? "none" : "zoom",
        returnFocus: false,
        dataSource: visible.map((photo, photoIndex) => ({
          element: photoIndex === index ? trigger : undefined,
          thumbCropped: true,
          src: `/images/${photo.id}.webp?${ASSET_VERSION}`,
          width: photo.width,
          height: photo.height,
          alt: photo.alt,
          caption: `${photo.title} — ${photo.category}`,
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
        viewer.element?.setAttribute("aria-label", "Photography archive");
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
    <section
      className="portfolio"
      id="portfolio"
      aria-labelledby="archive-title"
    >
      <div className="wrap">
        <WhitePaintSplash variant="arc" className="paint-splash--gallery" />
        <div className="section-heading" data-reveal>
          <div>
            <p className="eyebrow">
              <Images size={14} aria-hidden="true" /> The portfolio
            </p>
            <h2 id="archive-title">
              Selected <em>photographs.</em>
            </h2>
          </div>
          <p className="heading-lead">
            Rituals, portraits, and the quiet hours between ceremonies—framed
            with natural light and unhurried presence.
          </p>
        </div>

        <div className="filters" role="group" aria-label="Filter photographs">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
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
          className="archive-grid"
          data-single={visible.length === 1}
          key={category}
        >
          {visible.map((photo, index) => (
            <article
              className={`archive-card${photo.portrait ? " is-portrait" : ""}`}
              key={photo.id}
            >
              <button
                type="button"
                className="archive-frame"
                data-tilt-card
                data-cursor="VIEW"
                aria-label={`View ${photo.title}`}
                aria-disabled={opening}
                onClick={(event) => void open(index, event.currentTarget)}
              >
                <span className="archive-frame-inner">
                  <img
                    src={
                      photo.portrait
                        ? `/images/${photo.id}.webp?${ASSET_VERSION}`
                        : `/images/${photo.id}-small.webp?${ASSET_VERSION}`
                    }
                    srcSet={
                      photo.portrait
                        ? undefined
                        : `/images/${photo.id}-small.webp?${ASSET_VERSION} 768w, /images/${photo.id}.webp?${ASSET_VERSION} ${photo.width}w`
                    }
                    sizes="(max-width: 760px) 92vw, (max-width: 960px) 46vw, 40vw"
                    width={photo.width}
                    height={photo.height}
                    loading="lazy"
                    decoding="async"
                    alt={photo.alt}
                  />
                  <span className="archive-view-cue" aria-hidden="true">
                    View frame ↗
                  </span>
                </span>
              </button>
              <div className="archive-meta">
                <h3>{photo.title}</h3>
                <span>{photo.category}</span>
              </div>
            </article>
          ))}
        </div>

        {failed && (
          <p role="alert" className="archive-error">
            The gallery could not open. Please try again.
          </p>
        )}
      </div>
    </section>
  );
}
