import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { enableHeroFrames } from "./heroFrames";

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

  const cleanHero = enableHeroFrames();

  const storyTrack = document.querySelector(".cinematic-track");
  const [pillar, couple, ceremony] =
    storyTrack?.querySelectorAll(".cinematic-shot") ?? [];
  const story = gsap.context(() => {
    if (!storyTrack || !pillar || !couple || !ceremony) return;
    storyTrack.classList.add("is-scrubbing");
    gsap.set(pillar, { zIndex: 3 });
    gsap.set(couple, { zIndex: 2 });
    gsap.set(ceremony, { zIndex: 1 });
    const sequence = gsap
      .timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: storyTrack,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.3,
        },
      })
      .fromTo(
        pillar,
        { clipPath: "inset(0 0% 0 0)" },
        {
          clipPath: "inset(0 100% 0 0)",
          opacity: 0,
          xPercent: -15,
          duration: 0.38,
        },
        0,
      )
      .fromTo(
        couple.querySelector("img"),
        { scale: 1.05 },
        { scale: 1.17, duration: 0.62 },
        0,
      )
      .to(couple, { opacity: 0, duration: 0.23 }, 0.56)
      .fromTo(
        ceremony.querySelector("img"),
        { scale: 1.02 },
        { scale: 1.08, duration: 0.44 },
        0.56,
      );
    const clip = storyTrack.querySelector<HTMLVideoElement>(
      ".cinematic-reveal-clip",
    );
    if (!clip) return () => storyTrack.classList.remove("is-scrubbing");
    const playback = { progress: 0 };
    const syncFrame = () => {
      if (
        clip.readyState < 2 ||
        clip.seeking ||
        !Number.isFinite(clip.duration)
      )
        return;
      const time = playback.progress * Math.max(0, clip.duration - 1 / 24);
      if (Math.abs(clip.currentTime - time) > 1 / 30) {
        clip.currentTime = time;
      } else {
        clip.dataset.ready = "true";
      }
    };
    clip.addEventListener("loadeddata", syncFrame);
    clip.addEventListener("seeked", syncFrame);
    const preload = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || !clip.dataset.src) return;
        clip.preload = "auto";
        clip.src = clip.dataset.src;
        preload.disconnect();
      },
      { rootMargin: "360px" },
    );
    preload.observe(storyTrack);
    sequence
      .to(playback, { progress: 1, duration: 0.62, onUpdate: syncFrame }, 0)
      .to(clip, { opacity: 0, duration: 0.23 }, 0.56);
    return () => {
      storyTrack.classList.remove("is-scrubbing");
      preload.disconnect();
      clip.removeEventListener("loadeddata", syncFrame);
      clip.removeEventListener("seeked", syncFrame);
      delete clip.dataset.ready;
      if (clip.hasAttribute("src")) {
        clip.removeAttribute("src");
        clip.load();
      }
    };
  });

  // Safe, never-stuck reveal observer for [data-reveal] blocks
  const revealTargets = [
    ...document.querySelectorAll<HTMLElement>("[data-reveal]"),
  ];
  const revealObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target as HTMLElement;
        revealObserver.unobserve(el);
        gsap.to(el, {
          y: 0,
          opacity: 1,
          clearProps: "transform,opacity",
          duration: 0.65,
          ease: "power3.out",
        });
      }
    },
    { rootMargin: "100px 0px 100px 0px", threshold: 0.01 },
  );

  for (const element of revealTargets) {
    const rect = element.getBoundingClientRect();
    if (rect.top < innerHeight + 80) {
      gsap.set(element, { opacity: 1, y: 0 });
    } else {
      gsap.set(element, { y: 18 });
      revealObserver.observe(element);
    }
  }

  const revealAll = () => {
    for (const element of revealTargets) {
      if (element.getBoundingClientRect().top < innerHeight + 240) {
        revealObserver.unobserve(element);
        gsap.to(element, {
          y: 0,
          opacity: 1,
          clearProps: "transform,opacity",
          duration: 0.45,
          ease: "power2.out",
        });
      }
    }
  };
  addEventListener("hashchange", revealAll);

  const context = gsap.context(() => {
    if (high) {
      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((mediaEl) => {
        gsap.fromTo(
          mediaEl,
          { yPercent: -3 },
          {
            yPercent: 3,
            ease: "none",
            scrollTrigger: {
              trigger: mediaEl,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.35,
            },
          },
        );
      });
    }
  });

  if (document.fonts?.ready) {
    void document.fonts.ready.then(() => ScrollTrigger.refresh());
  }

  // Subtle 3D magnetic tilt for curated photo cards on desktop fine pointers
  const pointerEffects = matchMedia(
    "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
  ).matches;

  const tiltCards = [
    ...document.querySelectorAll<HTMLElement>("[data-tilt-card]"),
  ];

  function onTiltMove(event: PointerEvent) {
    if (
      event.pointerType !== "mouse" ||
      !(event.currentTarget instanceof HTMLElement)
    )
      return;
    const card = event.currentTarget;
    const rect = card.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (event.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    card.style.setProperty("--rx", `${(-ny * 5.5).toFixed(2)}deg`);
    card.style.setProperty("--ry", `${(nx * 6.5).toFixed(2)}deg`);
    card.style.setProperty("--gx", `${((nx + 0.5) * 100).toFixed(1)}%`);
    card.style.setProperty("--gy", `${((ny + 0.5) * 100).toFixed(1)}%`);
  }

  function onTiltLeave(event: PointerEvent) {
    if (!(event.currentTarget instanceof HTMLElement)) return;
    const card = event.currentTarget;
    card.style.setProperty("--rx", "0deg");
    card.style.setProperty("--ry", "0deg");
  }

  if (pointerEffects) {
    tiltCards.forEach((card) => {
      card.addEventListener("pointermove", onTiltMove);
      card.addEventListener("pointerleave", onTiltLeave);
    });
  }

  return () => {
    revealObserver.disconnect();
    removeEventListener("hashchange", revealAll);
    context.revert();
    story.revert();
    cleanHero();
    media.revert();
    tiltCards.forEach((card) => {
      card.removeEventListener("pointermove", onTiltMove);
      card.removeEventListener("pointerleave", onTiltLeave);
      card.style.removeProperty("--rx");
      card.style.removeProperty("--ry");
    });
  };
}
