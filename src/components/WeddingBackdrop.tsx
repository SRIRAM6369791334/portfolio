import { useEffect, useId, useRef, useState } from "react";

type Texture = "mandapam" | "silk" | "reception" | "courtyard";
type Point = { x: number; y: number; time: number };

const lifetime = 520;
const imagePath = (texture: Texture) => `/images/backdrop-${texture}.webp`;

export function WeddingBackdrop({
  base,
  reveal,
}: {
  base: Texture;
  reveal: Texture;
}) {
  const layer = useRef<SVGSVGElement>(null);
  const brush = useRef<SVGPathElement>(null);
  const [near, setNear] = useState(false);
  const mask = useId();

  useEffect(() => {
    const canvas = layer.current;
    const path = brush.current;
    const host = canvas?.parentElement;
    if (!canvas || !path || !host) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: "240px" },
    );
    observer.observe(host);

    const motion = matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    let frame = 0;
    let points: Point[] = [];
    let cursor: Point | undefined;

    function paint(now: number) {
      frame = 0;
      if (!canvas || !path) return;
      points = points.filter((point) => now - point.time < lifetime);
      const stamps = cursor ? [...points, cursor] : points;
      let outline = "";
      for (const [i, point] of stamps.entries()) {
        const age =
          point === cursor ? 0 : Math.max(0, (now - point.time) / lifetime);
        const radius = 102 * (1 - age ** 1.6);
        const previous = stamps[i - 1] ?? point;
        const distance = Math.hypot(point.x - previous.x, point.y - previous.y);
        const steps = Math.max(1, Math.min(7, Math.ceil(distance / 22)));
        for (let step = 1; step <= steps; step++) {
          const x = Math.round(
            previous.x + ((point.x - previous.x) * step) / steps,
          );
          const y = Math.round(
            previous.y + ((point.y - previous.y) * step) / steps,
          );
          const r = Math.round(radius * (0.94 + 0.06 * Math.sin(i * 2 + step)));
          if (r > 1)
            outline += `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
        }
      }
      path.setAttribute("d", outline);
      if (points.length) frame = requestAnimationFrame(paint);
    }

    function move(event: PointerEvent) {
      if (
        !canvas ||
        !motion.matches ||
        event.pointerType !== "mouse" ||
        canvas.closest('[data-quality="low"]')
      )
        return;
      if (
        event.target instanceof Element &&
        event.target.closest("[data-wedding-backdrop]") !== host
      ) {
        leave();
        return;
      }
      const bounds = canvas.getBoundingClientRect();
      const next = {
        x: event.clientX - bounds.left,
        y: event.clientY - bounds.top,
        time: performance.now(),
      };
      if (cursor && Math.hypot(next.x - cursor.x, next.y - cursor.y) < 9)
        return;
      if (cursor && Math.hypot(next.x - cursor.x, next.y - cursor.y) < 250) {
        points = [...points.slice(-23), { ...cursor, time: next.time }];
      }
      cursor = next;
      if (!frame) frame = requestAnimationFrame(paint);
    }

    function leave() {
      if (!cursor || !path) return;
      points = [...points, { ...cursor, time: performance.now() }];
      cursor = undefined;
      if (!frame) frame = requestAnimationFrame(paint);
    }

    host.addEventListener("pointermove", move, { passive: true });
    host.addEventListener("pointerleave", leave);
    motion.addEventListener("change", leave);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      motion.removeEventListener("change", leave);
    };
  }, []);

  return (
    <>
      <svg
        ref={layer}
        className="wedding-backdrop"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <filter
            id={`${mask}-edge`}
            x="-12%"
            y="-12%"
            width="124%"
            height="124%"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency=".014"
              numOctaves="2"
              seed="8"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="42"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
          <mask
            id={mask}
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width="100%"
            height="100%"
          >
            <path ref={brush} fill="white" filter={`url(#${mask}-edge)`} />
          </mask>
        </defs>
        {near && (
          <>
            <image
              className="wedding-backdrop-base"
              href={imagePath(base)}
              width="100%"
              height="100%"
              preserveAspectRatio="xMidYMid slice"
            />
            <image
              className="wedding-backdrop-reveal"
              href={imagePath(reveal)}
              width="100%"
              height="100%"
              preserveAspectRatio="xMidYMid slice"
              mask={`url(#${mask})`}
            />
          </>
        )}
      </svg>
      <span className="section-reveal" aria-hidden="true">
        <span />
      </span>
    </>
  );
}
