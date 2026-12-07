import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { enableHeroFrames } from "./heroFrames";

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const DECK_HOLD_MAP: Record<string, { selector: string; hold: number }> = {
  filmstrip: { selector: '[data-z-deck="cinema"]', hold: 0.16 },
  films: { selector: '[data-z-deck="cinema"]', hold: 0.5 },
  "colour-grade": { selector: '[data-z-deck="cinema"]', hold: 0.86 },
  album: { selector: '[data-z-deck="craft"]', hold: 0.16 },
  "light-table": { selector: '[data-z-deck="craft"]', hold: 0.5 },
  "keepsake-box": { selector: '[data-z-deck="craft"]', hold: 0.86 },
  about: { selector: '[data-z-deck="about"]', hold: 0.48 },
};

export function enableMotion(high: boolean) {
  const useZDecks =
    high &&
    matchMedia(
      "(min-width: 1024px) and (min-height: 680px) and (prefers-reduced-motion: no-preference)",
    ).matches;

  if (useZDecks) {
    document.documentElement.classList.add("has-z-decks");
  }

  const resolveDeckScrollY = (id: string): number | null => {
    if (!useZDecks) return null;
    const entry = DECK_HOLD_MAP[id];
    if (!entry) return null;
    const deck = document.querySelector<HTMLElement>(entry.selector);
    if (!deck) return null;
    const deckTop = deck.getBoundingClientRect().top + window.scrollY;
    const range = Math.max(0, deck.offsetHeight - window.innerHeight);
    return deckTop + range * entry.hold;
  };

  const media = gsap.matchMedia();
  if (high) {
    media.add(
      "(min-width: 800px) and (prefers-reduced-motion: no-preference)",
      () => {
        const lenis = new Lenis({
          anchors: false,
          autoRaf: false,
          duration: 1.25,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smoothWheel: true,
          wheelMultiplier: 0.95,
        });
        const tick = (seconds: number) => lenis.raf(seconds * 1000);
        const onHash = () => {
          const id = location.hash.slice(1);
          if (!id) return;
          const deckY = resolveDeckScrollY(id);
          if (deckY !== null) {
            lenis.scrollTo(deckY, { immediate: true, force: true });
            ScrollTrigger.update();
            return;
          }
          const target = document.getElementById(id);
          if (!target) return;
          lenis.scrollTo(target, { immediate: true, force: true });
          ScrollTrigger.update();
        };
        addEventListener("hashchange", onHash);
        if (location.hash) {
          const id = location.hash.slice(1);
          const deckY = resolveDeckScrollY(id);
          if (deckY !== null) {
            lenis.scrollTo(deckY, { immediate: true, force: true });
            ScrollTrigger.update();
          } else {
            const initialTarget = document.getElementById(id);
            if (
              initialTarget &&
              initialTarget.getBoundingClientRect().top > 80
            ) {
              lenis.scrollTo(initialTarget, { immediate: true, force: true });
              ScrollTrigger.update();
            }
          }
        }
        lenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.lagSmoothing(0);
        gsap.ticker.add(tick);
        return () => {
          removeEventListener("hashchange", onHash);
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

  // Safe, never-stuck editorial reveal observer for [data-reveal] blocks
  const revealTargets = [
    ...document.querySelectorAll<HTMLElement>("[data-reveal]"),
  ];
  const pendingReveals = new Set<HTMLElement>();

  const showElement = (el: HTMLElement, duration = 0.82) => {
    if (!pendingReveals.has(el)) return;
    pendingReveals.delete(el);
    revealObserver.unobserve(el);
    gsap.to(el, {
      y: 0,
      opacity: 1,
      clearProps: "transform,opacity",
      duration,
      ease: "power3.out",
    });
  };

  const revealObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        showElement(entry.target as HTMLElement);
      }
    },
    { rootMargin: "120px 0px 120px 0px", threshold: 0.01 },
  );

  for (const element of revealTargets) {
    const rect = element.getBoundingClientRect();
    if (
      rect.top < innerHeight + 80 ||
      (useZDecks && element.closest(".z-deck-viewport"))
    ) {
      gsap.set(element, { opacity: 1, y: 0 });
    } else {
      pendingReveals.add(element);
      gsap.set(element, { opacity: 0, y: 36 });
      revealObserver.observe(element);
    }
  }

  const revealVisible = () => {
    for (const element of pendingReveals) {
      if (element.getBoundingClientRect().top < innerHeight + 220) {
        showElement(element, 0.48);
      }
    }
  };
  addEventListener("hashchange", revealVisible);
  addEventListener("scroll", revealVisible, { passive: true });

  // Section-by-section scroll choreography
  const context = gsap.context(() => {
    // 1. Hero scroll lift as the 2.5D camera pushes into the mandapam
    const heroTrack = document.querySelector(".hero-track");
    if (heroTrack) {
      gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: heroTrack,
            start: "top top",
            end: "bottom top",
            scrub: 0.4,
          },
        })
        .to(".hero-inner", { yPercent: -14, duration: 1 }, 0);
    }

    // 2. Evening sequence diptych curtain reveals & counter-parallax
    const eveningFigures = gsap.utils.toArray<HTMLElement>(
      ".evening-sequence figure",
    );
    eveningFigures.forEach((figure) => {
      const img = figure.querySelector("img");
      if (!img) return;
      gsap.fromTo(
        img,
        { clipPath: "inset(14% 0% 0% 0%)", scale: 1.09 },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          scale: 1,
          duration: 0.95,
          ease: "power3.out",
          clearProps: "clipPath,transform",
          scrollTrigger: {
            trigger: figure,
            start: "top 88%",
            once: true,
          },
        },
      );
    });

    if (
      matchMedia("(min-width: 761px)").matches &&
      eveningFigures.length >= 2
    ) {
      gsap.fromTo(
        eveningFigures[0],
        { y: 28 },
        {
          y: -26,
          ease: "none",
          scrollTrigger: {
            trigger: ".evening-sequence",
            start: "top bottom",
            end: "bottom top",
            scrub: 0.55,
          },
        },
      );
      gsap.fromTo(
        eveningFigures[1],
        { y: 64 },
        {
          y: -36,
          ease: "none",
          scrollTrigger: {
            trigger: ".evening-sequence",
            start: "top bottom",
            end: "bottom top",
            scrub: 0.55,
          },
        },
      );
    }

    // 3. Portfolio gallery multi-column depth parallax on desktop
    if (matchMedia("(min-width: 961px)").matches) {
      gsap.fromTo(
        ".archive-card:nth-child(3n + 2)",
        { y: 32 },
        {
          y: -32,
          ease: "none",
          scrollTrigger: {
            trigger: "#portfolio",
            start: "top 80%",
            end: "bottom 20%",
            scrub: 0.6,
          },
        },
      );
      gsap.fromTo(
        ".archive-card:nth-child(3n)",
        { y: 18 },
        {
          y: -18,
          ease: "none",
          scrollTrigger: {
            trigger: "#portfolio",
            start: "top 80%",
            end: "bottom 20%",
            scrub: 0.6,
          },
        },
      );
    }

    // 3b. Horizontal Scroll Cinema Filmstrip on non-deck viewports
    const stripViewport = document.querySelector<HTMLElement>(
      ".filmstrip-viewport",
    );
    const stripTrack =
      stripViewport?.querySelector<HTMLElement>(".filmstrip-track");
    if (
      !useZDecks &&
      stripViewport &&
      stripTrack &&
      matchMedia("(min-width: 900px)").matches
    ) {
      gsap.fromTo(
        stripTrack,
        { x: 0 },
        {
          x: () =>
            -Math.max(0, stripTrack.scrollWidth - stripViewport.clientWidth),
          ease: "none",
          scrollTrigger: {
            trigger: ".filmstrip",
            start: "top 82%",
            end: "bottom 18%",
            scrub: 0.65,
            invalidateOnRefresh: true,
          },
        },
      );
    }

    if (!useZDecks) {
      // 4. Film screening room scale-in & ambient zoom
      const filmShell = document.querySelector(".film-stage-shell");
      if (filmShell) {
        gsap.fromTo(
          filmShell,
          { scale: 0.91, y: 38 },
          {
            scale: 1,
            y: 0,
            ease: "none",
            scrollTrigger: {
              trigger: filmShell,
              start: "top 92%",
              end: "center center",
              scrub: 0.55,
            },
          },
        );
        const filmMedia = filmShell.querySelector(".film-ambient, img");
        if (filmMedia) {
          gsap.fromTo(
            filmMedia,
            { scale: 1.12 },
            {
              scale: 1,
              ease: "none",
              scrollTrigger: {
                trigger: filmShell,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.5,
              },
            },
          );
        }
      }

      // 4b. Colour grade comparison stage reveal
      const gradeStage = document.querySelector(".grade-compare-stage");
      if (gradeStage) {
        gsap.from(gradeStage, {
          y: 36,
          scale: 0.97,
          duration: 0.85,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: gradeStage,
            start: "top 88%",
            once: true,
          },
        });
      }

      // 5. About portrait curtain reveal, parallax, and ethos stagger
      const aboutPhotoInner = document.querySelector(".about-photo-inner");
      const aboutImg = aboutPhotoInner?.querySelector("img");
      if (aboutPhotoInner) {
        gsap.fromTo(
          aboutPhotoInner,
          { clipPath: "inset(12% 0% 0% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 0.95,
            ease: "power3.out",
            clearProps: "clipPath",
            scrollTrigger: {
              trigger: aboutPhotoInner,
              start: "top 86%",
              once: true,
            },
          },
        );
      }
      if (aboutImg) {
        gsap.fromTo(
          aboutImg,
          { yPercent: -5, scale: 1.09 },
          {
            yPercent: 5,
            scale: 1.02,
            ease: "none",
            scrollTrigger: {
              trigger: "#about",
              start: "top bottom",
              end: "bottom top",
              scrub: 0.5,
            },
          },
        );
      }
      const ethosItems = gsap.utils.toArray<HTMLElement>(".about-ethos > div");
      if (ethosItems.length) {
        gsap.from(ethosItems, {
          y: 22,
          duration: 0.65,
          stagger: 0.1,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: ".about-ethos",
            start: "top 88%",
            once: true,
          },
        });
      }
    }

    // 6. Services staggered rows & Process timeline golden line draw
    const serviceRows = gsap.utils.toArray<HTMLElement>(
      ".service-list article",
    );
    if (serviceRows.length) {
      gsap.from(serviceRows, {
        y: 24,
        duration: 0.65,
        stagger: 0.06,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".service-list",
          start: "top 86%",
          once: true,
        },
      });
    }

    const processList = document.querySelector<HTMLElement>(".process-steps");
    if (processList) {
      gsap.fromTo(
        processList,
        { "--timeline-scale": 0 },
        {
          "--timeline-scale": 1,
          ease: "none",
          scrollTrigger: {
            trigger: ".process-strip",
            start: "top 84%",
            end: "center 56%",
            scrub: 0.4,
          },
        },
      );
      gsap.from(".process-steps li", {
        y: 28,
        scale: 0.95,
        duration: 0.65,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".process-steps",
          start: "top 86%",
          once: true,
        },
      });
    }

    // 7. FAQ & Contact booking folio entrance
    const faqItems = gsap.utils.toArray<HTMLElement>(".faq-list details");
    if (faqItems.length) {
      gsap.from(faqItems, {
        y: 20,
        duration: 0.6,
        stagger: 0.06,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".faq-list",
          start: "top 86%",
          once: true,
        },
      });
    }

    const enquiryBezel = document.querySelector(".enquiry-bezel");
    if (enquiryBezel) {
      gsap.from(enquiryBezel, {
        y: 42,
        scale: 0.97,
        duration: 0.85,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: enquiryBezel,
          start: "top 88%",
          once: true,
        },
      });
    }

    const contactLinks = gsap.utils.toArray<HTMLElement>(".contact-links a");
    if (contactLinks.length) {
      gsap.from(contactLinks, {
        y: 18,
        duration: 0.55,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".contact-links",
          start: "top 90%",
          once: true,
        },
      });
    }

    // 8. Kinetic masked headline reveals for below-the-fold sections (outside pinned decks)
    const headings = gsap.utils.toArray<HTMLElement>("section:not(#home) h2");
    headings.forEach((heading) => {
      if (useZDecks && heading.closest(".z-deck-viewport")) return;
      if (heading.getBoundingClientRect().top < innerHeight + 40) return;
      gsap.fromTo(
        heading,
        { clipPath: "inset(0 0 100% 0)", y: 34 },
        {
          clipPath: "inset(0 0 0% 0)",
          y: 0,
          duration: 0.9,
          ease: "power4.out",
          clearProps: "clipPath,transform",
          scrollTrigger: {
            trigger: heading,
            start: "top 90%",
            once: true,
          },
        },
      );
    });

    // 9. Unique Z-axis forward reveal & exit choreography per section (transform & clip-path only)
    const animateZone = (
      selector: string,
      enterFrom: gsap.TweenVars,
      exitTo?: gsap.TweenVars,
    ) => {
      const el = document.querySelector<HTMLElement>(selector);
      const section = el?.closest("section");
      if (!el || !section) return;

      const usesClip = "clipPath" in enterFrom;
      if (section.getBoundingClientRect().top > innerHeight * 0.65) {
        gsap.fromTo(
          el,
          { transformPerspective: 1400, ...enterFrom },
          {
            scale: 1,
            x: 0,
            y: 0,
            rotateX: 0,
            rotateY: 0,
            rotateZ: 0,
            transformPerspective: 1400,
            ...(usesClip ? { clipPath: "inset(0% 0% 0% 0% round 0px)" } : {}),
            ease: "none",
            clearProps: usesClip ? "clipPath,transform" : "transform",
            scrollTrigger: {
              trigger: section,
              start: "top 98%",
              end: "top 32%",
              scrub: 0.5,
            },
          },
        );
      }

      if (exitTo) {
        gsap.to(el, {
          transformPerspective: 1400,
          ...exitTo,
          ease: "none",
          immediateRender: false,
          scrollTrigger: {
            trigger: section,
            start: "bottom 42%",
            end: "bottom -15%",
            scrub: 0.5,
          },
        });
      }
    };

    if (useZDecks) {
      // Deck 1: Cinema Darkroom (#filmstrip -> #films -> #colour-grade) pinned Z-tunnel
      const cinemaDeck = document.querySelector<HTMLElement>(
        '[data-z-deck="cinema"]',
      );
      const filmstripEl = cinemaDeck?.querySelector<HTMLElement>("#filmstrip");
      const filmsEl = cinemaDeck?.querySelector<HTMLElement>("#films");
      const gradeEl = cinemaDeck?.querySelector<HTMLElement>("#colour-grade");
      if (cinemaDeck && filmstripEl && filmsEl && gradeEl) {
        gsap.set(filmstripEl, {
          zIndex: 3,
          scale: 0.5,
          rotateX: 18,
          transformPerspective: 1400,
          autoAlpha: 1,
        });
        gsap.set(filmsEl, {
          zIndex: 2,
          scale: 0.44,
          clipPath: "inset(24% 8% 24% 8% round 4px)",
          transformPerspective: 1400,
          autoAlpha: 0,
        });
        gsap.set(gradeEl, {
          zIndex: 1,
          scale: 0.46,
          rotateZ: -4,
          transformPerspective: 1400,
          autoAlpha: 0,
        });
        const cinemaTl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: cinemaDeck,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.55,
            invalidateOnRefresh: true,
          },
        });
        cinemaTl.to(filmstripEl, { scale: 1, rotateX: 0, duration: 0.11 }, 0);
        if (stripViewport && stripTrack) {
          cinemaTl.to(
            stripTrack,
            {
              x: () =>
                -Math.max(
                  0,
                  stripTrack.scrollWidth - stripViewport.clientWidth,
                ),
              duration: 0.14,
            },
            0.11,
          );
        }
        cinemaTl
          .to(
            filmstripEl,
            { scale: 1.32, rotateX: -16, autoAlpha: 0, duration: 0.1 },
            0.26,
          )
          .to(
            filmsEl,
            {
              autoAlpha: 1,
              scale: 1,
              clipPath: "inset(0% 0% 0% 0% round 0px)",
              duration: 0.13,
            },
            0.3,
          )
          .to(filmsEl, { scale: 1.36, autoAlpha: 0, duration: 0.12 }, 0.58)
          .to(
            gradeEl,
            { autoAlpha: 1, scale: 1, rotateZ: 0, duration: 0.14 },
            0.64,
          )
          .to(gradeEl, { scale: 1.14, rotateZ: 2.5, duration: 0.08 }, 0.92);
      }

      // Deck 2: Velvet Craft Desk (#album -> #light-table -> #keepsake-box) pinned Z-tunnel
      const craftDeck = document.querySelector<HTMLElement>(
        '[data-z-deck="craft"]',
      );
      const albumEl = craftDeck?.querySelector<HTMLElement>("#album");
      const tableEl = craftDeck?.querySelector<HTMLElement>("#light-table");
      const boxEl = craftDeck?.querySelector<HTMLElement>("#keepsake-box");
      if (craftDeck && albumEl && tableEl && boxEl) {
        gsap.set(albumEl, {
          zIndex: 3,
          scale: 0.5,
          rotateX: 20,
          transformPerspective: 1400,
          autoAlpha: 1,
        });
        gsap.set(tableEl, {
          zIndex: 2,
          scale: 0.46,
          rotateY: -14,
          transformPerspective: 1400,
          autoAlpha: 0,
        });
        gsap.set(boxEl, {
          zIndex: 1,
          scale: 0.46,
          clipPath: "inset(0% 18% 0% 18% round 6px)",
          transformPerspective: 1400,
          autoAlpha: 0,
        });
        const craftTl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: craftDeck,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.55,
          },
        });
        craftTl
          .to(albumEl, { scale: 1, rotateX: 0, duration: 0.11 }, 0)
          .to(
            albumEl,
            { scale: 1.3, rotateX: -14, autoAlpha: 0, duration: 0.1 },
            0.26,
          )
          .to(
            tableEl,
            { autoAlpha: 1, scale: 1, rotateY: 0, duration: 0.13 },
            0.3,
          )
          .to(
            tableEl,
            { scale: 1.3, rotateY: 12, autoAlpha: 0, duration: 0.12 },
            0.58,
          )
          .to(
            boxEl,
            {
              autoAlpha: 1,
              scale: 1,
              clipPath: "inset(0% 0% 0% 0% round 0px)",
              duration: 0.14,
            },
            0.64,
          )
          .to(boxEl, { scale: 1.14, duration: 0.08 }, 0.92);
      }

      // Deck 3: Studio Artist Portrait (#about) pinned editorial monograph stage
      const aboutDeck = document.querySelector<HTMLElement>(
        '[data-z-deck="about"]',
      );
      const aboutEl = aboutDeck?.querySelector<HTMLElement>("#about");
      if (aboutDeck && aboutEl) {
        gsap.set(aboutEl, {
          scale: 0.52,
          rotateY: 16,
          transformPerspective: 1400,
          autoAlpha: 1,
        });
        const aboutTl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: aboutDeck,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.5,
          },
        });
        aboutTl
          .to(aboutEl, { scale: 1, rotateY: 0, duration: 0.34 }, 0)
          .to(aboutEl, { scale: 1.24, rotateY: -12, duration: 0.28 }, 0.72);
      }

      // Tall scrollable / destination sections keep unique Z-depth arrival & exit
      animateZone(
        ".portfolio > .wrap",
        { scale: 0.78, y: 48, clipPath: "inset(8% 6% 8% 6% round 32px)" },
        { scale: 1.08, y: -24 },
      );
      animateZone(
        ".services > .wrap",
        { scale: 0.82, y: 50, rotateX: 9 },
        { scale: 1.05, y: -20, rotateX: -6 },
      );
      animateZone(
        ".booking-faq > .wrap",
        { scale: 0.84, y: 36 },
        { scale: 1.04, y: -16 },
      );
      animateZone(".contact > .wrap", {
        scale: 0.8,
        y: 44,
        clipPath: "inset(6% 4% 6% 4% round 8px)",
      });
    } else {
      // Fallback for narrow desktop / short viewports: non-pinned Z-axis approaches & exits
      animateZone(
        ".portfolio > .wrap",
        { scale: 0.78, y: 48, clipPath: "inset(8% 6% 8% 6% round 32px)" },
        { scale: 1.08, y: -24 },
      );
      animateZone(
        ".filmstrip > .wrap",
        { scale: 0.8, rotateX: 14, y: 44 },
        { scale: 1.06, rotateX: -11, y: -20 },
      );
      animateZone(
        ".film > .wrap",
        { scale: 0.76, clipPath: "inset(16% 5% 16% 5% round 4px)" },
        { scale: 1.1, y: -28 },
      );
      animateZone(
        ".colour-grade > .wrap",
        { scale: 0.8, rotateZ: -1.6, y: 42 },
        { scale: 1.07, rotateZ: 1.4, y: -20 },
      );
      animateZone(
        ".wedding-album > .wrap",
        { scale: 0.78, rotateX: 16, y: 52 },
        { scale: 1.06, rotateX: -9, y: -20 },
      );
      animateZone(
        ".light-table-section > .wrap",
        { scale: 0.76, rotateY: -6, y: 40 },
        { scale: 1.07, rotateY: 5, y: -20 },
      );
      animateZone(
        ".keepsake-section > .wrap",
        { scale: 0.75, y: 46, clipPath: "inset(0% 10% 0% 10% round 6px)" },
        { scale: 1.08, y: -24 },
      );
      animateZone(
        ".about > .wrap",
        { scale: 0.8, rotateY: 9, y: 40 },
        { scale: 1.05, rotateY: -7, y: -18 },
      );
      animateZone(
        ".services > .wrap",
        { scale: 0.82, y: 50, rotateX: 9 },
        { scale: 1.05, y: -20, rotateX: -6 },
      );
      animateZone(
        ".booking-faq > .wrap",
        { scale: 0.84, y: 36 },
        { scale: 1.04, y: -16 },
      );
      animateZone(".contact > .wrap", {
        scale: 0.8,
        y: 44,
        clipPath: "inset(6% 4% 6% 4% round 8px)",
      });
    }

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

  if (useZDecks) {
    ScrollTrigger.refresh();
    if (location.hash) {
      const deckY = resolveDeckScrollY(location.hash.slice(1));
      if (deckY !== null) {
        window.scrollTo(0, deckY);
        ScrollTrigger.update();
      }
    }
  }

  // Subtle 3D magnetic tilt, magnetic buttons, and candlelight spotlight glow
  const pointerEffects = matchMedia(
    "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
  ).matches;

  const tiltCards = [
    ...document.querySelectorAll<HTMLElement>("[data-tilt-card]"),
  ];
  const magneticButtons = [
    ...document.querySelectorAll<HTMLElement>("[data-magnetic]"),
  ];
  const spotlightCards = [
    ...document.querySelectorAll<HTMLElement>("[data-spotlight]"),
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

  const magneticCleanups: (() => void)[] = [];
  function onSpotlightMove(event: PointerEvent) {
    if (
      event.pointerType !== "mouse" ||
      !(event.currentTarget instanceof HTMLElement)
    )
      return;
    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${(event.clientX - rect.left).toFixed(1)}px`);
    el.style.setProperty("--my", `${(event.clientY - rect.top).toFixed(1)}px`);
  }

  if (pointerEffects) {
    tiltCards.forEach((card) => {
      card.addEventListener("pointermove", onTiltMove);
      card.addEventListener("pointerleave", onTiltLeave);
    });
    magneticButtons.forEach((btn) => {
      const moveX = gsap.quickTo(btn, "x", {
        duration: 0.35,
        ease: "power3.out",
      });
      const moveY = gsap.quickTo(btn, "y", {
        duration: 0.35,
        ease: "power3.out",
      });
      const onMove = (event: PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        const rect = btn.getBoundingClientRect();
        const dx = (event.clientX - (rect.left + rect.width / 2)) * 0.22;
        const dy = (event.clientY - (rect.top + rect.height / 2)) * 0.28;
        moveX(Math.max(-9, Math.min(9, dx)));
        moveY(Math.max(-7, Math.min(7, dy)));
      };
      const onLeave = () => {
        moveX(0);
        moveY(0);
      };
      btn.addEventListener("pointermove", onMove);
      btn.addEventListener("pointerleave", onLeave);
      magneticCleanups.push(() => {
        btn.removeEventListener("pointermove", onMove);
        btn.removeEventListener("pointerleave", onLeave);
        gsap.set(btn, { clearProps: "x,y" });
      });
    });
    spotlightCards.forEach((card) => {
      card.addEventListener("pointermove", onSpotlightMove);
    });
  }

  return () => {
    document.documentElement.classList.remove("has-z-decks");
    revealObserver.disconnect();
    pendingReveals.clear();
    removeEventListener("hashchange", revealVisible);
    removeEventListener("scroll", revealVisible);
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
    magneticCleanups.forEach((clean) => clean());
    spotlightCards.forEach((card) => {
      card.removeEventListener("pointermove", onSpotlightMove);
      card.style.removeProperty("--mx");
      card.style.removeProperty("--my");
    });
  };
}
