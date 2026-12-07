import { useEffect, useRef } from "react";

export function CinemaCursor({ active }: { active: boolean }) {
  const cursorRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    const label = labelRef.current;
    if (!active || !cursor || !label) return;
    if (
      !matchMedia("(hover: hover) and (pointer: fine)").matches ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let targetX = -120;
    let targetY = -120;
    let currentX = -120;
    let currentY = -120;
    let rafId = 0;
    let visible = false;

    const tick = () => {
      currentX += (targetX - currentX) * 0.18;
      currentY += (targetY - currentY) * 0.18;
      cursor.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0)`;
      if (
        Math.abs(targetX - currentX) > 0.25 ||
        Math.abs(targetY - currentY) > 0.25
      ) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const wake = () => {
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") {
        visible = false;
        cursor.dataset.visible = "false";
        return;
      }
      if (!visible) {
        currentX = event.clientX;
        currentY = event.clientY;
        visible = true;
        cursor.dataset.visible = "true";
      }
      targetX = event.clientX;
      targetY = event.clientY;

      const target = event.target instanceof Element ? event.target : null;
      const labelled = target?.closest<HTMLElement>("[data-cursor]");
      if (labelled) {
        const text = labelled.dataset.cursor ?? "";
        cursor.dataset.state = "label";
        if (label.textContent !== text) label.textContent = text;
      } else if (target?.closest("a, button, summary, input[type='range']")) {
        cursor.dataset.state = "link";
        if (label.textContent) label.textContent = "";
      } else {
        cursor.dataset.state = "dot";
        if (label.textContent) label.textContent = "";
      }
      wake();
    };

    const hide = () => {
      visible = false;
      cursor.dataset.visible = "false";
    };

    document.addEventListener("pointermove", onPointerMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", hide);
    window.addEventListener("blur", hide);

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("pointerleave", hide);
      window.removeEventListener("blur", hide);
    };
  }, [active]);

  if (!active) return null;

  return (
    <div
      ref={cursorRef}
      className="cinema-cursor"
      data-visible="false"
      data-state="dot"
      aria-hidden="true"
    >
      <span ref={labelRef} className="cinema-cursor-label" />
    </div>
  );
}
