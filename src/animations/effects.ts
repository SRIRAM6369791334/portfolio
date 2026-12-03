import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

export function enableMotion(high: boolean) {
  const lenis = high ? new Lenis({ anchors: false, autoRaf: true }) : null;
  const context = gsap.context(() => {
    const desktop = matchMedia("(min-width: 761px)");
    const entrance = gsap.timeline({
      scrollTrigger: {
        trigger: ".hero-track",
        start: "top top",
        end: () => (desktop.matches ? "bottom 82%" : "bottom top"),
        scrub: 0.4,
        invalidateOnRefresh: true,
      },
    });
    entrance
      .to(
        ".hero-scene",
        {
          scale: () => (desktop.matches ? 1.15 : 1.055),
          yPercent: () => (desktop.matches ? 3 : 6),
          duration: 0.32,
          ease: "power1.out",
        },
        0,
      )
      .to(
        ".hero-scene",
        {
          scale: () => (desktop.matches ? 1.32 : 1.1),
          xPercent: () => (desktop.matches ? -7 : -1),
          yPercent: () => (desktop.matches ? 1 : 8),
          duration: 0.45,
          ease: "power2.inOut",
        },
        0.32,
      )
      .fromTo(
        ".hero-foreground",
        { scale: 1, opacity: 0 },
        {
          scale: 1.37,
          xPercent: -13,
          opacity: () => (desktop.matches ? 0.9 : 0),
          duration: 0.68,
          ease: "power1.inOut",
        },
        0,
      )
      .to(
        ".hero-foreground",
        { xPercent: -29, opacity: 0, duration: 0.22 },
        0.68,
      )
      .to(".hero-shade", { "--scroll-shade": 1, duration: 1, ease: "none" }, 0)
      .to(
        ".hero-inner",
        { "--story-copy": 0, "--story-copy-lift": "-18px", duration: 0.24 },
        0.5,
      )
      .fromTo(
        ".hero-pillar",
        { xPercent: 104, opacity: 0 },
        {
          xPercent: -32,
          opacity: 1,
          duration: 0.27,
          ease: "power2.inOut",
        },
        0.73,
      );

    gsap.fromTo(
      ".gallery-pillar",
      { xPercent: 5, opacity: 0.76 },
      {
        xPercent: -110,
        opacity: 0,
        ease: "none",
        scrollTrigger: {
          trigger: ".portfolio",
          start: "top 88%",
          end: "top 49%",
          scrub: true,
        },
      },
    );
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

    gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((element) => {
      gsap.from(element, {
        y: 22,
        duration: 0.7,
        ease: "power2.out",
        scrollTrigger: { trigger: element, start: "top 93%", once: true },
      });
    });
    gsap.from(".about-photo img", {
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
  const trail = document.querySelector<HTMLElement>("[data-trail]");
  const host = document.querySelector<HTMLElement>(".hero");
  const nav = document.querySelector<HTMLElement>(".nav-shell");
  const pointerEffects = matchMedia(
    "(hover: hover) and (pointer: fine)",
  ).matches;
  const letters = host?.querySelectorAll<HTMLElement>("[data-letter]");
  const photos = Array.from(
    trail?.querySelectorAll<HTMLElement>(".trail-item") ?? [],
  );
  let next = 0;
  let oldX = -100;
  let oldY = -100;
  let frame = 0;

  function follow(event: PointerEvent) {
    if (event.pointerType !== "mouse" || !letters || document.hidden) return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const x = (event.clientX / innerWidth - 0.5) * 2;
      const y = (event.clientY / innerHeight - 0.5) * 2;
      if (host) {
        host.style.setProperty("--silk-x", `${x * 7}px`);
        host.style.setProperty("--silk-y", `${y * 5}px`);
        host.style.setProperty("--silk-tilt", `${x * 2.8}deg`);
        host.dataset.silkLite = "true";
      }
      letters.forEach((letter, index) => {
        const shift = Math.sin(index * 0.28 + x * 1.2);
        letter.style.transform = `translate3d(${x * shift * 5}px,${y * shift * 8}px,0) rotate(${shift * x * 2}deg)`;
      });
    });
  }
  function unfollow() {
    cancelAnimationFrame(frame);
    if (host) {
      delete host.dataset.silkLite;
      host.style.removeProperty("--silk-x");
      host.style.removeProperty("--silk-y");
      host.style.removeProperty("--silk-tilt");
    }
    letters?.forEach((letter) => letter.style.removeProperty("transform"));
  }
  function reflect(event: PointerEvent) {
    if (!nav || event.pointerType !== "mouse") return;
    const bounds = nav.getBoundingClientRect();
    nav.style.setProperty("--glass-x", `${event.clientX - bounds.left}px`);
  }
  function trace(event: PointerEvent) {
    if (
      event.pointerType !== "mouse" ||
      !trail ||
      !photos.length ||
      document.hidden
    )
      return;
    const { left, top } = trail.getBoundingClientRect();
    const x = event.clientX - left;
    const y = event.clientY - top;
    if (Math.hypot(x - oldX, y - oldY) < 57) return;
    oldX = x;
    oldY = y;
    const image = photos[next % photos.length];
    const rotation = ((next++ % 7) - 3) * 4;
    gsap.killTweensOf(image);
    gsap.fromTo(
      image,
      { x: x - 57, y: y - 57, rotation, opacity: 1, scale: 0.78 },
      {
        y: y - 82,
        rotation: rotation + 9,
        opacity: 0,
        scale: 1.08,
        duration: 0.75,
        ease: "power2.out",
      },
    );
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
    trail?.addEventListener("pointermove", trace);
    document.addEventListener("pointerover", ripple);
  }
  return () => {
    context.revert();
    nav?.removeEventListener("pointermove", reflect);
    nav?.style.removeProperty("--glass-x");
    lenis?.destroy();
    host?.removeEventListener("pointermove", follow);
    host?.removeEventListener("pointerleave", unfollow);
    trail?.removeEventListener("pointermove", trace);
    document.removeEventListener("pointerover", ripple);
    magnetic.forEach((link) => {
      link.removeEventListener("pointermove", drawMagnet);
      link.removeEventListener("pointerleave", releaseMagnet);
    });
    gsap.killTweensOf(magnetic);
    gsap.set(magnetic, { clearProps: "transform" });
    gsap.killTweensOf(photos);
    photos.forEach((photo) => photo.removeAttribute("style"));
    unfollow();
  };
}
