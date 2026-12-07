import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { PageFlip } from "page-flip";
import { WhitePaintSplash } from "../components/WhitePaintSplash";
import {
  albumFabrics,
  albumSpreads,
  type AlbumFabricId,
  type AlbumSpread,
} from "../content";

type WindowWithAudio = Window & {
  AudioContext?: typeof AudioContext;
  webkitAudioContext?: typeof AudioContext;
};

function playPageTurnSound(ctxRef: { current: AudioContext | null }) {
  try {
    const win = window as WindowWithAudio;
    const Ctor = win.AudioContext ?? win.webkitAudioContext;
    if (!Ctor) return;
    if (!ctxRef.current) {
      ctxRef.current = new Ctor();
    }
    const ctx = ctxRef.current;
    if (ctx.state === "suspended") {
      void ctx.resume();
    }
    const duration = 0.14;
    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const channel = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      const env = Math.sin((i / sampleCount) * Math.PI);
      channel[i] = (Math.random() * 2 - 1) * env;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.setValueAtTime(1.6, ctx.currentTime);
    filter.frequency.setValueAtTime(1500, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(
      460,
      ctx.currentTime + duration,
    );

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.09, ctx.currentTime + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();
    source.stop(ctx.currentTime + duration);
  } catch {
    // Ignore audio context restrictions
  }
}

function buildAlbumPageNode(spread: AlbumSpread, index: number) {
  const layout = spread.layout ?? spread.kind;
  const sideClass =
    index > 0 && index < albumSpreads.length - 1
      ? index % 2 === 1
        ? "album-page--left"
        : "album-page--right"
      : "";

  const page = document.createElement("article");
  page.className =
    `album-page album-page--${spread.kind} album-layout--${layout} ${sideClass}`.trim();
  if (spread.kind !== "photo") {
    page.dataset.density = "hard";
  }

  const spine = document.createElement("span");
  spine.className = "album-spine-crease";
  spine.setAttribute("aria-hidden", "true");
  page.append(spine);

  const inner = document.createElement("div");
  inner.className = "album-page-inner";

  if (spread.kind === "cover" || spread.kind === "back") {
    const frame = document.createElement("div");
    frame.className = "album-cover-frame";

    const top = document.createElement("div");
    top.className = "album-cover-top";

    const brandOrNo = document.createElement("span");
    brandOrNo.className = "album-page-no";
    brandOrNo.textContent =
      spread.kind === "cover" ? "KAVIARASU PHOTOGRAPHY" : spread.pageNo;

    const tamil = document.createElement("span");
    tamil.className = "album-page-ta";
    tamil.lang = "ta";
    tamil.textContent = spread.tamil;

    top.append(brandOrNo, tamil);
    frame.append(top);

    if (spread.kind === "cover" && spread.image) {
      const cameo = document.createElement("div");
      cameo.className = "album-cover-cameo";
      const img = document.createElement("img");
      img.src = spread.image;
      img.alt = spread.alt ?? spread.title;
      img.loading = "eager";
      img.decoding = "async";
      img.draggable = false;
      cameo.append(img);
      frame.append(cameo);
    } else if (spread.kind === "back") {
      const crest = document.createElement("div");
      crest.className = "album-back-crest";
      crest.setAttribute("aria-hidden", "true");
      const mono = document.createElement("span");
      mono.textContent = "KP";
      const est = document.createElement("small");
      est.textContent = "EST. TAMIL NADU";
      crest.append(mono, est);
      frame.append(crest);
    }

    const rule = document.createElement("span");
    rule.className = "album-cover-rule";
    rule.setAttribute("aria-hidden", "true");
    rule.textContent = "✦";

    const copy = document.createElement("div");
    copy.className = "album-page-copy";
    const heading = document.createElement("h3");
    heading.textContent = spread.title;
    const caption = document.createElement("p");
    caption.textContent = spread.caption;
    copy.append(heading, caption);

    frame.append(rule, copy);

    if (spread.plateLabel) {
      const spec = document.createElement("span");
      spec.className = "album-cover-spec";
      spec.textContent = spread.plateLabel;
      frame.append(spec);
    }

    inner.append(frame);
    page.append(inner);
    return page;
  }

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
    const mediaFrame = document.createElement("div");
    mediaFrame.className = "album-page-media";
    const img = document.createElement("img");
    img.src = spread.image;
    img.alt = spread.alt ?? spread.title;
    img.loading = "lazy";
    img.decoding = "async";
    img.draggable = false;
    mediaFrame.append(img);
    inner.append(mediaFrame);
  }

  const copy = document.createElement("div");
  copy.className = "album-page-copy";

  if (spread.plateLabel) {
    const plate = document.createElement("span");
    plate.className = "album-plate-label";
    plate.textContent = spread.plateLabel;
    copy.append(plate);
  }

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
  const audioCtxRef = useRef<AudioContext | null>(null);
  const pageSoundRef = useRef(true);
  const [page, setPage] = useState(0);
  const [fabric, setFabric] = useState<AlbumFabricId>("obsidian");
  const [pageSound, setPageSound] = useState(true);

  useEffect(() => {
    pageSoundRef.current = pageSound;
  }, [pageSound]);

  useEffect(() => {
    return () => {
      void audioCtxRef.current?.close().catch(() => {});
      audioCtxRef.current = null;
    };
  }, []);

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
          if (pageSoundRef.current) {
            playPageTurnSound(audioCtxRef);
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

  function goToPage(targetIndex: number) {
    if (targetIndex < 0 || targetIndex >= albumSpreads.length) return;
    if (interactive && flipRef.current) {
      try {
        flipRef.current.flip(targetIndex, "top");
      } catch {
        flipRef.current.turnToPage(targetIndex);
        setPage(targetIndex);
      }
      return;
    }
    if (pageSound) playPageTurnSound(audioCtxRef);
    setPage(targetIndex);
  }

  function prev() {
    if (interactive && flipRef.current) {
      flipRef.current.flipPrev("top");
    } else {
      if (pageSound) playPageTurnSound(audioCtxRef);
      setPage((current) => Math.max(0, current - 1));
    }
  }

  function next() {
    if (interactive && flipRef.current) {
      flipRef.current.flipNext("top");
    } else {
      if (pageSound) playPageTurnSound(audioCtxRef);
      setPage((current) => Math.min(albumSpreads.length - 1, current + 1));
    }
  }

  const currentSpread = albumSpreads[page] ?? albumSpreads[0];
  const currentLayout = currentSpread.layout ?? currentSpread.kind;
  const activeFabric =
    albumFabrics.find((item) => item.id === fabric) ?? albumFabrics[0];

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
          <WhitePaintSplash variant="streak" className="paint-splash--album" />
          <div className="album-toolbar">
            <div
              className="album-swatches"
              role="group"
              aria-label="Album cover material"
            >
              {albumFabrics.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="album-swatch"
                  aria-pressed={fabric === item.id}
                  onClick={() => setFabric(item.id)}
                >
                  <span
                    className="album-swatch-dot"
                    style={{ backgroundColor: item.swatch }}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
            <button
              type="button"
              className="album-sound-btn"
              aria-pressed={pageSound}
              onClick={() => setPageSound((on) => !on)}
            >
              {pageSound ? (
                <Volume2 size={15} aria-hidden="true" />
              ) : (
                <VolumeX size={15} aria-hidden="true" />
              )}
              <span>{pageSound ? "Page sound: On" : "Page sound: Off"}</span>
            </button>
          </div>
          <div className="album-stage-shell" data-fabric={fabric}>
            <div className="album-table-caption" aria-live="polite">
              <span>
                <span lang="ta">{activeFabric.tamil}</span> ·{" "}
                {activeFabric.note}
              </span>
              <strong>
                {currentSpread.pageNo} · {currentSpread.title}
              </strong>
            </div>

            <div
              ref={stageRef}
              className="album-stage"
              data-fabric={fabric}
              data-cursor="DRAG"
            >
              {!interactive && (
                <article
                  className={`album-fallback-card album-page--${currentSpread.kind} album-layout--${currentLayout}`}
                >
                  <span className="album-spine-crease" aria-hidden="true" />
                  <div className="album-page-inner">
                    {currentSpread.kind === "cover" ||
                    currentSpread.kind === "back" ? (
                      <div className="album-cover-frame">
                        <div className="album-cover-top">
                          <span className="album-page-no">
                            {currentSpread.kind === "cover"
                              ? "KAVIARASU PHOTOGRAPHY"
                              : currentSpread.pageNo}
                          </span>
                          <span className="album-page-ta" lang="ta">
                            {currentSpread.tamil}
                          </span>
                        </div>
                        {currentSpread.kind === "cover" &&
                        currentSpread.image ? (
                          <div className="album-cover-cameo">
                            <img
                              src={currentSpread.image}
                              alt={currentSpread.alt ?? currentSpread.title}
                              width="768"
                              height="512"
                              loading="eager"
                              decoding="async"
                            />
                          </div>
                        ) : (
                          <div className="album-back-crest" aria-hidden="true">
                            <span>KP</span>
                            <small>EST. TAMIL NADU</small>
                          </div>
                        )}
                        <span className="album-cover-rule" aria-hidden="true">
                          ✦
                        </span>
                        <div className="album-page-copy">
                          <h3>{currentSpread.title}</h3>
                          <p>{currentSpread.caption}</p>
                        </div>
                        {currentSpread.plateLabel && (
                          <span className="album-cover-spec">
                            {currentSpread.plateLabel}
                          </span>
                        )}
                      </div>
                    ) : (
                      <>
                        <div className="album-page-head">
                          <span className="album-page-no">
                            {currentSpread.pageNo}
                          </span>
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
                          {currentSpread.plateLabel && (
                            <span className="album-plate-label">
                              {currentSpread.plateLabel}
                            </span>
                          )}
                          <h3>{currentSpread.title}</h3>
                          <p>{currentSpread.caption}</p>
                        </div>
                      </>
                    )}
                  </div>
                </article>
              )}
            </div>
          </div>

          <div
            className="album-thumbs"
            role="group"
            aria-label="Jump to album page"
          >
            {albumSpreads.map((spread, index) => (
              <button
                key={spread.id}
                type="button"
                className="album-thumb"
                aria-pressed={page === index}
                onClick={() => goToPage(index)}
              >
                <span
                  className={`album-thumb-preview album-thumb-preview--${spread.kind}`}
                  aria-hidden="true"
                >
                  {spread.image ? (
                    <img
                      src={spread.image}
                      alt=""
                      width="72"
                      height="72"
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <span>KP</span>
                  )}
                </span>
                <span className="album-thumb-meta">
                  <small>{spread.pageNo}</small>
                  <span>{spread.shortLabel}</span>
                </span>
              </button>
            ))}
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
