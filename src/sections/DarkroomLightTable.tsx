import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { FlipHorizontal2, Grid2x2, Lamp, Layers, Shuffle } from "lucide-react";
import { WhitePaintSplash } from "../components/WhitePaintSplash";
import { lightTablePrints } from "../content";

type PrintPosition = {
  x: number;
  y: number;
  rotate: number;
  z: number;
};

type DragState = {
  id: string;
  pointerId: number;
  startX: number;
  startY: number;
  originX: number;
  originY: number;
  moved: boolean;
};

const SCATTER_PRESETS: readonly (readonly {
  x: number;
  y: number;
  rotate: number;
}[])[] = [
  lightTablePrints.map((item) => item.scatter),
  [
    { x: 64, y: 44, rotate: 4 },
    { x: 7, y: 12, rotate: -4.5 },
    { x: 37, y: 46, rotate: 2.5 },
    { x: 65, y: 8, rotate: -3.5 },
    { x: 10, y: 46, rotate: 5 },
    { x: 36, y: 6, rotate: -2.5 },
  ],
  [
    { x: 36, y: 8, rotate: -3 },
    { x: 66, y: 14, rotate: 4.5 },
    { x: 6, y: 42, rotate: -5 },
    { x: 39, y: 45, rotate: 3 },
    { x: 65, y: 44, rotate: -2.5 },
    { x: 8, y: 7, rotate: 4 },
  ],
];

function buildInitialPositions(): Record<string, PrintPosition> {
  const map: Record<string, PrintPosition> = {};
  lightTablePrints.forEach((item, index) => {
    map[item.id] = {
      x: item.scatter.x,
      y: item.scatter.y,
      rotate: item.scatter.rotate,
      z: index + 1,
    };
  });
  return map;
}

export function DarkroomLightTable({ interactive }: { interactive: boolean }) {
  const surfaceRef = useRef<HTMLDivElement>(null);
  const topZRef = useRef(10);
  const dragRef = useRef<DragState | null>(null);
  const suppressNextClickRef = useRef(false);
  const presetIndexRef = useRef(0);

  const [layout, setLayout] = useState<"scatter" | "grid">("scatter");
  const [lampOn, setLampOn] = useState(true);
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});
  const [positions, setPositions] = useState<Record<string, PrintPosition>>(
    buildInitialPositions,
  );
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const effectiveLayout = interactive ? layout : "grid";
  const allFlipped = lightTablePrints.every((item) => flipped[item.id]);

  function bringToFront(id: string) {
    topZRef.current += 1;
    const nextZ = topZRef.current;
    setPositions((prev) => ({
      ...prev,
      [id]: { ...prev[id], z: nextZ },
    }));
  }

  function handleCardClick(id: string) {
    if (suppressNextClickRef.current) {
      suppressNextClickRef.current = false;
      return;
    }
    suppressNextClickRef.current = false;
    bringToFront(id);
    setFlipped((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  }

  function handleShuffle() {
    presetIndexRef.current =
      (presetIndexRef.current + 1) % SCATTER_PRESETS.length;
    const preset = SCATTER_PRESETS[presetIndexRef.current];
    const nextPositions: Record<string, PrintPosition> = {};
    lightTablePrints.forEach((item, index) => {
      const coords = preset[index] ?? item.scatter;
      topZRef.current += 1;
      nextPositions[item.id] = {
        x: coords.x,
        y: coords.y,
        rotate: coords.rotate,
        z: topZRef.current,
      };
    });
    setLayout("scatter");
    setFlipped({});
    setPositions(nextPositions);
  }

  function handleFlipAll() {
    if (allFlipped) {
      setFlipped({});
      return;
    }
    const next: Record<string, boolean> = {};
    for (const item of lightTablePrints) {
      next[item.id] = true;
    }
    setFlipped(next);
  }

  function handlePointerDown(id: string, event: PointerEvent<HTMLElement>) {
    if (
      !interactive ||
      layout !== "scatter" ||
      event.button !== 0 ||
      !window.matchMedia("(min-width: 761px)").matches
    ) {
      return;
    }
    const current = positions[id];
    if (!current) return;

    suppressNextClickRef.current = false;
    bringToFront(id);
    dragRef.current = {
      id,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: current.x,
      originY: current.y,
      moved: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    const drag = dragRef.current;
    const surface = surfaceRef.current;
    if (!drag || drag.pointerId !== event.pointerId || !surface) return;

    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) < 6) return;

    if (!drag.moved) {
      drag.moved = true;
      setDraggingId(drag.id);
    }

    const rect = surface.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const nextX = Math.min(
      72,
      Math.max(2, drag.originX + (dx / rect.width) * 100),
    );
    const nextY = Math.min(
      52,
      Math.max(3, drag.originY + (dy / rect.height) * 100),
    );

    setPositions((prev) => ({
      ...prev,
      [drag.id]: {
        ...prev[drag.id],
        x: nextX,
        y: nextY,
      },
    }));
  }

  function handlePointerEnd(event: PointerEvent<HTMLElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (drag.moved) {
      suppressNextClickRef.current = true;
    }
    dragRef.current = null;
    setDraggingId(null);
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // Pointer capture may already be released
    }
  }

  return (
    <section
      id="light-table"
      className="light-table-section"
      aria-labelledby="light-table-title"
    >
      <div className="wrap">
        <div className="section-heading" data-reveal>
          <div>
            <p className="eyebrow">
              <Layers size={14} aria-hidden="true" /> Darkroom Contact Sheet
            </p>
            <h2 id="light-table-title">
              Touch &amp; flip <em>fine-art prints.</em>
            </h2>
          </div>
          <p className="heading-lead">
            Drag prints across the illuminated table to arrange a sequence, or
            click any photograph to turn it over and read the field notes behind
            the shot.
          </p>
        </div>

        <div className="light-table-toolbar" data-reveal>
          {interactive && (
            <>
              <button
                type="button"
                className="light-table-btn"
                aria-pressed={layout === "grid"}
                onClick={() =>
                  setLayout((mode) => (mode === "scatter" ? "grid" : "scatter"))
                }
              >
                <Grid2x2 size={15} aria-hidden="true" />
                <span>
                  {layout === "scatter" ? "Arrange grid" : "Scatter prints"}
                </span>
              </button>
              <button
                type="button"
                className="light-table-btn"
                onClick={handleShuffle}
              >
                <Shuffle size={15} aria-hidden="true" />
                <span>Shuffle table</span>
              </button>
            </>
          )}
          <button
            type="button"
            className="light-table-btn"
            aria-pressed={allFlipped}
            onClick={handleFlipAll}
          >
            <FlipHorizontal2 size={15} aria-hidden="true" />
            <span>{allFlipped ? "Show all fronts" : "Flip all backs"}</span>
          </button>
          <button
            type="button"
            className="light-table-btn"
            aria-pressed={lampOn}
            onClick={() => setLampOn((on) => !on)}
          >
            <Lamp size={15} aria-hidden="true" />
            <span>{lampOn ? "Backlight: Warm" : "Backlight: Dim"}</span>
          </button>
        </div>

        <div
          ref={surfaceRef}
          className="light-table-surface"
          data-layout={effectiveLayout}
          data-lamp={lampOn ? "warm" : "dim"}
          data-cursor={effectiveLayout === "scatter" ? "DRAG" : undefined}
          data-reveal
        >
          <WhitePaintSplash
            variant="splatter"
            className="paint-splash--table"
          />
          {lightTablePrints.map((item) => {
            const pos = positions[item.id] ?? {
              ...item.scatter,
              z: 1,
            };
            const isFlipped = Boolean(flipped[item.id]);
            const cardStyle: CSSProperties &
              Record<"--px" | "--py" | "--rot", string> = {
              "--px": `${pos.x}%`,
              "--py": `${pos.y}%`,
              "--rot": `${pos.rotate}deg`,
              zIndex: pos.z,
            };

            return (
              <article
                key={item.id}
                className={`print-card${draggingId === item.id ? " is-dragging" : ""}`}
                style={cardStyle}
                onPointerDown={(event) => handlePointerDown(item.id, event)}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerEnd}
                onPointerCancel={handlePointerEnd}
              >
                <button
                  type="button"
                  className="print-card-btn"
                  aria-pressed={isFlipped}
                  onClick={() => handleCardClick(item.id)}
                >
                  <span className="print-card-3d">
                    <span className="print-card-face print-card-front">
                      <span className="print-card-photo">
                        <img
                          src={item.image}
                          alt={item.alt}
                          width="768"
                          height="576"
                          loading="lazy"
                          decoding="async"
                          draggable={false}
                        />
                      </span>
                      <span className="print-card-meta">
                        <span className="print-no">PRINT {item.printNo}</span>
                        <span className="print-ta" lang="ta">
                          {item.tamil}
                        </span>
                      </span>
                      <span className="print-title">{item.title}</span>
                      <span className="print-flip-cue" aria-hidden="true">
                        Flip for story →
                      </span>
                    </span>

                    <span className="print-card-face print-card-back">
                      <span className="print-back-stamp">
                        KAVIARASU ARCHIVE · #{item.printNo}
                      </span>
                      <span className="print-back-place">
                        {item.location} · {item.time}
                      </span>
                      <span className="print-story-note">{item.note}</span>
                      <span className="print-exif">{item.exif}</span>
                      <span className="print-flip-cue" aria-hidden="true">
                        ← Flip to photo
                      </span>
                    </span>
                  </span>
                </button>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
