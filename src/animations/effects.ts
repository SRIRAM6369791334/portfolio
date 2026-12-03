import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

export function enableMotion(high: boolean) {
  const media = gsap.matchMedia();
  if (high) {
    media.add(
      "(min-width: 800px) and (prefers-reduced-motion: no-preference)",
      () => {
        const lenis = new Lenis({ anchors: false, autoRaf: false });
        const tick = (seconds: number) => lenis.raf(seconds * 1000);
        lenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.lagSmoothing(0);
        gsap.ticker.add(tick);
        return () => {
          gsap.ticker.remove(tick);
          lenis.destroy();
          gsap.ticker.lagSmoothing(500, 33);
        };
      },
    );
  }
  const context = gsap.context(() => {
    const desktop = matchMedia("(min-width: 761px)");
    gsap.fromTo(
      ".kolam-trace",
      { strokeDashoffset: 1 },
      {
        strokeDashoffset: 0,
        ease: "none",
        scrollTrigger: { start: 0, end: "max", scrub: true },
      },
    );
    for (const edge of document.querySelectorAll<HTMLElement>(
      ".section-reveal",
    )) {
      const seam = edge.firstElementChild;
      gsap
        .timeline({
          scrollTrigger: {
            trigger: edge.parentElement,
            start: "top 98%",
            end: "top 55%",
            scrub: 0.3,
          },
        })
        .fromTo(
          edge,
          { opacity: 0.9, scaleY: 1 },
          {
            opacity: 0,
            scaleY: 0.25,
            ease: "sine.inOut",
          },
          0,
        )
        .fromTo(seam, { scaleX: 0.22 }, { scaleX: 1, ease: "power2.out" }, 0);
    }
    let previousGrade = "dawn";
    for (const band of document.querySelectorAll<HTMLElement>(
      "[data-grade-transition]",
    )) {
      const nextGrade = band.dataset.gradeTransition;
      const fade = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: band,
          start: "top 82%",
          end: "bottom 38%",
          scrub: true,
        },
      });
      fade
        .to(`[data-color-grade="${previousGrade}"]`, { autoAlpha: 0 }, 0)
        .to(`[data-color-grade="${nextGrade}"]`, { autoAlpha: 1 }, 0);
      previousGrade = nextGrade ?? previousGrade;
    }
    const heroExit = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: ".hero-track",
        start: "top top",
        end: "bottom 24%",
        scrub: 0.25,
        invalidateOnRefresh: true,
      },
    });
    heroExit
      .to(".hero-scene", { scale: 1.055, yPercent: 8 }, 0)
      .to(".hero-shade", { "--scroll-shade": 0.7 }, 0);

    if (high && desktop.matches) {
      gsap.utils.toArray<HTMLElement>(".photo-chapter").forEach((chapter) => {
        const photo = chapter.querySelector(".chapter-photo img");
        if (!photo) return;
        gsap.fromTo(
          photo,
          { scale: 1.08, yPercent: -2 },
          {
            scale: 1.08,
            yPercent: 2,
            ease: "none",
            scrollTrigger: {
              trigger: chapter,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.35,
            },
          },
        );
      });
    }

    gsap.fromTo(
      ".story-album",
      { "--arch": 0 },
      {
        "--arch": 1,
        ease: "none",
        scrollTrigger: {
          trigger: ".story-album",
          start: "top 95%",
          end: "top 42%",
          scrub: true,
        },
      },
    );
    if (desktop.matches) {
      gsap.fromTo(
        "[data-diorama]",
        { "--depth": 0 },
        {
          "--depth": 1,
          ease: "none",
          scrollTrigger: {
            trigger: "[data-diorama]",
            start: "top 90%",
            end: "bottom 20%",
            scrub: true,
          },
        },
      );
    }
    gsap.from(".footer-prints a", {
      y: 14,
      opacity: 0.55,
      stagger: 0.09,
      duration: 0.45,
      scrollTrigger: {
        trigger: ".footer-prints",
        start: "top 93%",
        once: true,
      },
    });
    gsap.fromTo(
      ".film-poster",
      { "--curtain": 0 },
      {
        "--curtain": 1,
        ease: "none",
        scrollTrigger: {
          trigger: ".film-poster",
          start: "top 90%",
          end: "top 43%",
          scrub: true,
        },
      },
    );
    gsap.fromTo(
      ".album-book",
      { "--book-pitch": 24 },
      {
        "--book-pitch": 0,
        ease: "power2.out",
        scrollTrigger: {
          trigger: ".album-book",
          start: "top 92%",
          end: "center 58%",
          scrub: true,
        },
      },
    );

    for (const text of document.querySelectorAll<HTMLElement>(
      "[data-text-reveal]",
    )) {
      gsap.fromTo(
        text,
        { y: 12, opacity: 0.45, clipPath: "inset(0 -0.25em 85% -0.25em)" },
        {
          y: 0,
          opacity: 1,
          clipPath: "inset(-0.25em)",
          clearProps: "transform,opacity,clipPath",
          immediateRender: false,
          duration: text.tagName === "H2" ? 0.64 : 0.46,
          ease: "power2.out",
          scrollTrigger: { trigger: text, start: "top 96%", once: true },
        },
      );
    }

    gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((element) => {
      gsap.from(element, {
        y: 22,
        duration: 0.7,
        ease: "power2.out",
        scrollTrigger: { trigger: element, start: "top 93%", once: true },
      });
    });
    gsap.from(".ascii-portrait", {
      scale: 1.055,
      clipPath: "inset(7% 2% 7% 2%)",
      scrollTrigger: {
        trigger: ".about-photo",
        start: "top 90%",
        end: "top 50%",
        scrub: true,
      },
    });
    gsap.fromTo(
      ".process-steps",
      { "--process-progress": 0 },
      {
        "--process-progress": 1,
        ease: "none",
        scrollTrigger: {
          trigger: ".process-steps",
          start: "top 88%",
          end: () => (desktop.matches ? "top 46%" : "bottom 65%"),
          scrub: true,
          invalidateOnRefresh: true,
        },
      },
    );
    gsap.from(".film-poster img", {
      scale: 1.12,
      scrollTrigger: {
        trigger: ".film-poster",
        start: "top bottom",
        end: "center center",
        scrub: true,
      },
    });
    gsap.to(".contact", {
      "--sunset": 1,
      scrollTrigger: {
        trigger: ".contact",
        start: "top bottom",
        end: "top 32%",
        scrub: true,
      },
    });
  });
  const host = document.querySelector<HTMLElement>(".hero");
  const nav = document.querySelector<HTMLElement>(".nav-shell");
  const pointerEffects = matchMedia(
    "(hover: hover) and (pointer: fine)",
  ).matches;
  const letters = host?.querySelectorAll<HTMLElement>("[data-letter]");
  let frame = 0;

  function follow(event: PointerEvent) {
    if (event.pointerType !== "mouse" || !letters || document.hidden) return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const x = (event.clientX / innerWidth - 0.5) * 2;
      const y = (event.clientY / innerHeight - 0.5) * 2;
      letters.forEach((letter, index) => {
        const shift = Math.sin(index * 0.28 + x * 1.2);
        letter.style.transform = `translate3d(${x * shift * 5}px,${y * shift * 8}px,0) rotate(${shift * x * 2}deg)`;
      });
    });
  }
  function unfollow() {
    cancelAnimationFrame(frame);
    letters?.forEach((letter) => letter.style.removeProperty("transform"));
  }
  function reflect(event: PointerEvent) {
    if (!nav || event.pointerType !== "mouse") return;
    const bounds = nav.getBoundingClientRect();
    nav.style.setProperty("--glass-x", `${event.clientX - bounds.left}px`);
  }
  function ripple(event: PointerEvent) {
    if (event.pointerType !== "mouse" || !(event.target instanceof Element))
      return;
    const element = event.target.closest<HTMLElement>(".ripple");
    if (!element || element.contains(event.relatedTarget as Node | null))
      return;
    const rect = element.getBoundingClientRect();
    element.style.setProperty("--ripple-x", `${event.clientX - rect.left}px`);
    element.style.setProperty("--ripple-y", `${event.clientY - rect.top}px`);
    element
      .getAnimations({ subtree: true })
      .filter((animation) => animation.id === "pond")
      .forEach((animation) => animation.cancel());
    const animation = element.querySelector("img")?.animate(
      [
        { transform: "scale(1.01) skew(0deg)", filter: "brightness(1)" },
        {
          transform: "scale(1.035) skew(0.65deg, -0.45deg)",
          filter: "brightness(1.08)",
        },
        { transform: "scale(1.02) skew(0deg)", filter: "brightness(1)" },
      ],
      { duration: 650, easing: "ease-out" },
    );
    if (animation) animation.id = "pond";
    element.querySelector(".ripple-ring")?.animate(
      [
        { opacity: 0, scale: "0.4" },
        { opacity: 0.58, offset: 0.22 },
        { opacity: 0, scale: "10" },
      ],
      { duration: 730, easing: "ease-out" },
    );
  }

  const magnetic = [
    ...document.querySelectorAll<HTMLElement>(
      ".hero-actions a, .service-list .text-link",
    ),
  ];
  function drawMagnet(event: PointerEvent) {
    if (
      event.pointerType !== "mouse" ||
      !(event.currentTarget instanceof HTMLElement)
    )
      return;
    const link = event.currentTarget;
    const { left, top, width, height } = link.getBoundingClientRect();
    gsap.to(link, {
      x: (event.clientX - left - width / 2) * 0.12,
      y: (event.clientY - top - height / 2) * 0.14,
      duration: 0.25,
      overwrite: "auto",
    });
  }
  function releaseMagnet(event: PointerEvent) {
    gsap.to(event.currentTarget, {
      x: 0,
      y: 0,
      duration: 0.28,
      overwrite: "auto",
    });
  }

  if (pointerEffects) {
    nav?.addEventListener("pointermove", reflect);
    magnetic.forEach((link) => {
      link.addEventListener("pointermove", drawMagnet);
      link.addEventListener("pointerleave", releaseMagnet);
    });
    host?.addEventListener("pointermove", follow);
    host?.addEventListener("pointerleave", unfollow);
    document.addEventListener("pointerover", ripple);
  }
  return () => {
    context.revert();
    nav?.removeEventListener("pointermove", reflect);
    nav?.style.removeProperty("--glass-x");
    media.revert();
    host?.removeEventListener("pointermove", follow);
    host?.removeEventListener("pointerleave", unfollow);
    document.removeEventListener("pointerover", ripple);
    magnetic.forEach((link) => {
      link.removeEventListener("pointermove", drawMagnet);
      link.removeEventListener("pointerleave", releaseMagnet);
    });
    gsap.killTweensOf(magnetic);
    gsap.set(magnetic, { clearProps: "transform" });
    unfollow();
  };
}
