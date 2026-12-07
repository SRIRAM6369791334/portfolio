import { useEffect, useRef, useState } from "react";
import { BookOpen, ChevronLeft, ChevronRight } from "lucide-react";
import type { PageFlip } from "page-flip";
import { albumSpreads, type AlbumSpread } from "../content";

function buildAlbumPageNode(spread: AlbumSpread) {
  const page = document.createElement("article");
  page.className = `album-page album-page--${spread.kind}`;
  if (spread.kind !== "photo") {
    page.dataset.density = "hard";
  }

  const inner = document.createElement("div");
  inner.className = "album-page-inner";

  const head = document.createElement("div");
  head.className = "album-page-head";

  const num = document.createElement("span");
  num.className = "album-page-no";
  num.textContent = spread.pageNo;

  const tamil = document.createElement("span");
  tamil.className = "album-page-ta";
  tamil.lang = "ta";
  tamil.textContent = spread.tamil;

  head.append(num, tamil);
  inner.append(head);

  if (spread.image) {
    const frame = document.createElement("div");
    frame.className = "album-page-media";
    const img = document.createElement("img");
    img.src = spread.image;
    img.alt = spread.alt ?? spread.title;
    img.loading = "lazy";
    img.decoding = "async";
    img.draggable = false;
    frame.append(img);
    inner.append(frame);
  }

  const copy = document.createElement("div");
  copy.className = "album-page-copy";

  const heading = document.createElement("h3");
  heading.textContent = spread.title;

  const caption = document.createElement("p");
  caption.textContent = spread.caption;

  copy.append(heading, caption);
  inner.append(copy);
  page.append(inner);

  return page;
}

export function WeddingAlbum({
  interactive,
  onEnquire,
}: {
  interactive: boolean;
  onEnquire: (serviceName: string) => void;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const flipRef = useRef<PageFlip | null>(null);
  const [page, setPage] = useState(0);

  useEffect(() => {
    const container = stageRef.current;
    if (!interactive || !container) return;

    let disposed = false;
    let instance: PageFlip | null = null;
    const host = document.createElement("div");
    host.className = "album-book-host";
    container.append(host);

    const nodes = albumSpreads.map(buildAlbumPageNode);
    host.append(...nodes);

    void import("page-flip")
      .then(({ PageFlip: PageFlipCtor }) => {
        if (disposed) return;
        const flip = new PageFlipCtor(host, {
          width: 440,
          height: 560,
          size: "stretch",
          minWidth: 260,
          maxWidth: 520,
          minHeight: 340,
          maxHeight: 640,
          maxShadowOpacity: 0.55,
          showCover: true,
          mobileScrollSupport: true,
          drawShadow: true,
          flippingTime: 780,
          usePortrait: true,
          autoSize: true,
          showPageCorners: true,
        });
        flip.loadFromHTML(nodes);
        flip.on("flip", (event) => {
          if (typeof event.data === "number") {
            setPage(event.data);
          }
        });
        instance = flip;
        flipRef.current = flip;
      })
      .catch(() => {});

    return () => {
      disposed = true;
      flipRef.current = null;
      if (instance) {
        try {
          instance.off("flip");
          instance.destroy();
        } catch {
          // Ignore destroy errors during teardown
        }
      }
      host.remove();
    };
  }, [interactive]);

  function prev() {
    if (interactive && flipRef.current) {
      flipRef.current.flipPrev("top");
    } else {
      setPage((current) => Math.max(0, current - 1));
    }
  }

  function next() {
    if (interactive && flipRef.current) {
      flipRef.current.flipNext("top");
    } else {
      setPage((current) => Math.min(albumSpreads.length - 1, current + 1));
    }
  }

  const currentSpread = albumSpreads[page] ?? albumSpreads[0];

  return (
    <section id="album" className="wedding-album" aria-labelledby="album-title">
      <div className="wrap">
        <div className="section-heading" data-reveal>
          <div>
            <p className="eyebrow">
              <BookOpen size={14} aria-hidden="true" /> Heirloom Keepsake
            </p>
            <h2 id="album-title">
              Turn the <em>wedding album.</em>
            </h2>
          </div>
          <p className="heading-lead">
            Drag any corner or use the controls below to flip through a sample
            flush-mount Tamil wedding album.
          </p>
        </div>

        <div className="album-stage-wrap" data-reveal>
          <div ref={stageRef} className="album-stage" data-cursor="DRAG">
            {!interactive && (
              <article
                className={`album-fallback-card album-page--${currentSpread.kind}`}
              >
                <div className="album-page-head">
                  <span className="album-page-no">{currentSpread.pageNo}</span>
                  <span className="album-page-ta" lang="ta">
                    {currentSpread.tamil}
                  </span>
                </div>
                {currentSpread.image && (
                  <div className="album-page-media">
                    <img
                      src={currentSpread.image}
                      alt={currentSpread.alt ?? currentSpread.title}
                      width="768"
                      height="576"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                )}
                <div className="album-page-copy">
                  <h3>{currentSpread.title}</h3>
                  <p>{currentSpread.caption}</p>
                </div>
              </article>
            )}
          </div>

          <div className="album-controls">
            <div className="album-nav">
              <button
                type="button"
                className="button button-outline"
                aria-label="Previous album page"
                disabled={page === 0}
                onClick={prev}
              >
                <ChevronLeft size={16} aria-hidden="true" />
                Previous
              </button>
              <span className="album-counter" aria-live="polite">
                {String(page + 1).padStart(2, "0")} /{" "}
                {String(albumSpreads.length).padStart(2, "0")}
              </span>
              <button
                type="button"
                className="button button-outline"
                aria-label="Next album page"
                disabled={page >= albumSpreads.length - 1}
                onClick={next}
              >
                Next
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            </div>
            <a
              className="text-link"
              href="#contact"
              onClick={() => onEnquire("Wedding Photography")}
            >
              Enquire about Wedding Albums
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
