import { useEffect, useRef, useState } from "react";
import { Aperture, ArrowDown, ArrowUp, Camera, Menu, X } from "lucide-react";
import {
  hero,
  navigation,
  processSteps,
  profile,
  services,
  studio,
} from "./content";
import { Contact } from "./sections/Contact";
import { FilmShowcase, Album } from "./sections/FilmAlbum";
import { Gallery } from "./sections/Gallery";

type Quality = "high" | "medium" | "low";

function Brand() {
  return (
    <a className="brand" href="#home" aria-label="Kaviarasu Photography home">
      <Aperture size={26} strokeWidth={1.45} />
      <span>
        KAVIARASU <small>PHOTOGRAPHY</small>
      </span>
    </a>
  );
}

function HeroLine({ text }: { text: string }) {
  return (
    <span aria-hidden="true">
      {text.split(" ").map((word, index) => (
        <span className="hero-word" key={word}>
          {index > 0 && " "}
          {Array.from(word).map((letter, position) => (
            <span data-letter key={position}>
              {letter}
            </span>
          ))}
        </span>
      ))}
    </span>
  );
}

function getQuality(reduced: boolean): Quality {
  if (reduced || matchMedia("(prefers-reduced-motion: reduce)").matches)
    return "low";
  const mobile = matchMedia("(pointer: coarse) and (max-width: 900px)").matches;
  const device = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  if (
    device.connection?.saveData ||
    (mobile &&
      (navigator.hardwareConcurrency <= 4 ||
        (device.deviceMemory ?? Infinity) <= 2))
  )
    return "low";
  return matchMedia("(hover: hover) and (pointer: fine) and (min-width: 900px)")
    .matches && navigator.hardwareConcurrency >= 6
    ? "high"
    : "medium";
}

export default function App() {
  const [reduced, setReduced] = useState(
    () => localStorage.getItem("kav-reduced") === "true",
  );
  const [quality, setQuality] = useState<Quality>(() => getQuality(reduced));
  const [active, setActive] = useState("home");
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [enquiry, setEnquiry] = useState({ type: "", count: 0 });
  const image = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const canPullCloth =
    quality !== "low" &&
    matchMedia("(hover: hover) and (pointer: fine)").matches;
  const progress = useRef<HTMLDivElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const media = [
      matchMedia("(pointer: coarse) and (max-width: 900px)"),
      matchMedia("(hover: hover) and (pointer: fine)"),
      matchMedia("(prefers-reduced-motion: reduce)"),
      matchMedia("(hover: hover) and (pointer: fine) and (min-width: 900px)"),
    ];
    const update = () => setQuality(getQuality(reduced));
    update();
    media.forEach((query) => query.addEventListener("change", update));
    return () =>
      media.forEach((query) => query.removeEventListener("change", update));
  }, [reduced]);

  useEffect(() => {
    const fallback = window.setTimeout(() => setLoading(false), 1400);
    if (image.current?.complete) setLoading(false);
    return () => clearTimeout(fallback);
  }, []);

  useEffect(() => {
    let id = 0;
    const render = () => {
      id = 0;
      const offset = scrollY;
      setScrolled(offset > 32);
      const range = document.documentElement.scrollHeight - innerHeight;
      if (progress.current)
        progress.current.style.transform = `scaleX(${range > 0 ? offset / range : 0})`;
      const current = [...navigation]
        .reverse()
        .find(
          ([, target]) =>
            (document.getElementById(target)?.getBoundingClientRect().top ??
              Infinity) <
            innerHeight * 0.37,
        );
      setActive(current?.[1] ?? "home");
    };
    const schedule = () => {
      if (!id) id = requestAnimationFrame(render);
    };
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
    schedule();
    return () => {
      cancelAnimationFrame(id);
      removeEventListener("scroll", schedule);
      removeEventListener("resize", schedule);
    };
  }, []);

  useEffect(() => {
    if (quality === "low") return;
    let disposed = false;
    let cleanMotion: (() => void) | undefined;
    const launch = () => {
      void import("./animations/effects")
        .then(({ enableMotion }) => {
          if (!disposed) cleanMotion = enableMotion(quality === "high");
        })
        .catch(() => {});
    };
    const supportsIdle = typeof requestIdleCallback === "function";
    const idle = supportsIdle
      ? requestIdleCallback(launch, { timeout: 2500 })
      : window.setTimeout(launch, 250);
    return () => {
      disposed = true;
      if (supportsIdle) cancelIdleCallback(idle);
      else clearTimeout(idle);
      cleanMotion?.();
    };
  }, [quality]);

  useEffect(() => {
    const surface = canvas.current;
    const heroImage = image.current;
    const section = surface?.closest<HTMLElement>(".hero");
    if (!canPullCloth || !surface || !heroImage || !section) return;
    let disposed = false;
    let loading = false;
    let mounted:
      ReturnType<typeof import("./animations/silk").mountSilk> | undefined;
    let cursor: PointerEvent | undefined;

    function fallback() {
      mounted?.dispose();
      mounted = undefined;
      section?.removeEventListener("pointermove", pull);
    }
    function pull(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;
      if (mounted) {
        mounted.pull(event);
        return;
      }
      cursor = event;
      if (loading) return;
      loading = true;
      void heroImage
        ?.decode()
        .then(() => import("./animations/silk"))
        .then(({ mountSilk }) => {
          if (disposed || !surface || !heroImage || !section) return;
          mounted = mountSilk(
            surface,
            heroImage,
            fallback,
            quality === "medium",
          );
          if (cursor) mounted?.pull(cursor);
        })
        .catch(fallback);
    }
    function release() {
      cursor = undefined;
      mounted?.release();
    }

    section.addEventListener("pointermove", pull);
    section.addEventListener("pointerleave", release);
    return () => {
      disposed = true;
      fallback();
      section.removeEventListener("pointerleave", release);
    };
  }, [canPullCloth, quality]);

  function toggleMotion() {
    localStorage.setItem("kav-reduced", String(!reduced));
    setReduced(!reduced);
  }

  return (
    <div className="site" data-quality={quality}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      {loading && quality === "high" && (
        <div className="preloader" aria-hidden="true">
          <Aperture size={36} />
          <span>KAVIARASU</span>
          <span className="loading-count" />
        </div>
      )}
      <div className="scroll-progress" ref={progress} aria-hidden="true" />
      <header className={`site-header ${scrolled ? "header-scrolled" : ""}`}>
        <div className="nav-shell">
          <Brand />
          <nav
            className={menuOpen ? "nav-open" : ""}
            aria-label="Main navigation"
            id="navigation"
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                setMenuOpen(false);
                menuButton.current?.focus();
              }
            }}
          >
            {navigation.map(([name, id]) => (
              <a
                href={`#${id}`}
                key={id}
                aria-current={active === id ? "location" : undefined}
                onClick={() => setMenuOpen(false)}
              >
                {name}
              </a>
            ))}
            <a
              href="#contact"
              className="button nav-mobile-cta"
              onClick={() => setMenuOpen(false)}
            >
              Book Your Date
            </a>
          </nav>
          <a href="#contact" className="button nav-cta">
            Book Your Date
          </a>
          <button
            ref={menuButton}
            className="menu-toggle"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="navigation"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main id="main">
        <section id="home" className="hero-track">
          <div className="hero">
            <div className="hero-scene">
              <img
                ref={image}
                className="hero-image"
                src={hero.image}
                srcSet={`${hero.smallImage} 768w, ${hero.image} 1536w`}
                sizes="100vw"
                alt={hero.alt}
                fetchPriority="high"
                width="1536"
                height="1024"
                onLoad={() => setLoading(false)}
                onError={() => setLoading(false)}
              />
              {canPullCloth && (
                <canvas className="silk" aria-hidden="true" ref={canvas} />
              )}
            </div>
            <div className="hero-foreground" aria-hidden="true">
              <img
                src={hero.image}
                srcSet={`${hero.smallImage} 768w, ${hero.image} 1536w`}
                sizes="100vw"
                alt=""
                width="1536"
                height="1024"
                decoding="async"
              />
            </div>
            <div className="hero-shade" />
            <div className="story-pillar hero-pillar" aria-hidden="true" />
            <div className="wrap hero-inner">
              <p className="eyebrow hero-eyebrow">
                <span /> {studio.tagline}
              </p>
              <h1 aria-label={`${hero.firstLine} ${hero.secondLine}`}>
                <HeroLine text={hero.firstLine} />
                <em>
                  <HeroLine text={hero.secondLine} />
                </em>
              </h1>
              <p className="hero-description">
                Wedding photographs and films for the feeling of being there
                again.
              </p>
              <div className="hero-actions">
                <a className="button button-gold" href="#portfolio">
                  Explore Portfolio
                </a>
                <a className="button button-outline" href="#contact">
                  Book Your Date
                </a>
              </div>
            </div>
            <div className="hero-foot">
              <a href="#portfolio">
                <ArrowDown strokeWidth={1.4} size={16} />
                <span>Scroll to explore</span>
              </a>
              <span>
                <Camera size={15} strokeWidth={1.5} /> Photography &amp; films
              </span>
            </div>
          </div>
        </section>
        <Gallery />
        <FilmShowcase />
        <Album motion={quality !== "low"} />
        <Contact selection={enquiry} />
        <section id="about" className="about">
          <div className="wrap about-grid">
            <figure className="about-photo" data-reveal>
              <img
                src={profile.image}
                alt={profile.alt}
                width="720"
                height="1080"
                loading="lazy"
                decoding="async"
              />
              <figcaption>Illustrative studio portrait</figcaption>
            </figure>
            <div className="about-copy" data-reveal>
              <p className="eyebrow">
                <Aperture size={14} /> Behind the lens
              </p>
              <h2>
                A feeling
                <br /> <em>worth keeping.</em>
              </h2>
              <p>{profile.intro}</p>
              <p>{profile.philosophy}</p>
              <div className="signature" aria-label="Kaviarasu">
                Kaviarasu
              </div>
              <a href="#contact" className="text-link">
                Let’s talk about your day
              </a>
            </div>
          </div>
        </section>
        <section id="services" className="services">
          <div className="wrap">
            <div className="section-heading" data-reveal>
              <div>
                <p className="eyebrow">
                  <Camera size={14} /> What I do
                </p>
                <h2>
                  Made for <em>your day.</em>
                </h2>
              </div>
              <p>
                Coverage for a single celebration, a gathering of family and
                friends, or a wedding told in photographs and film.
              </p>
            </div>
            <div className="service-list">
              {services.map(({ name, text, icon: Icon }) => (
                <article key={name} data-reveal>
                  <Icon size={27} strokeWidth={1.35} />
                  <div>
                    <h3>{name}</h3>
                    <p>{text}</p>
                  </div>
                  <a
                    className="text-link"
                    href="#contact"
                    aria-label={`Enquire about ${name}`}
                    onClick={() =>
                      setEnquiry({ type: name, count: enquiry.count + 1 })
                    }
                  >
                    Enquire
                  </a>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="process">
          <div className="wrap">
            <div className="section-heading" data-reveal>
              <div>
                <p className="eyebrow">The process</p>
                <h2>
                  From hello <em>to keepsake.</em>
                </h2>
              </div>
            </div>
            <ol className="process-steps">
              {processSteps.map(([title, text], index) => (
                <li key={title} data-reveal>
                  <span className="step-marker" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>
      <footer className="footer">
        <div className="wrap">
          <div className="footer-invitation">
            <h2>
              Have a day <em>in mind?</em>
            </h2>
            <a className="button button-outline" href="#contact">
              Book Your Date
            </a>
          </div>
          <div className="footer-main">
            <div>
              <Brand />
              <p>
                Wedding and lifestyle photography
                <br /> with Kaviarasu.
              </p>
            </div>
            <nav aria-label="Footer navigation">
              {navigation.slice(1).map(([label, id]) => (
                <a key={id} href={`#${id}`}>
                  {label}
                </a>
              ))}
            </nav>
            <div className="footer-contact">
              <a href={`mailto:${studio.email}`}>{studio.email}</a>
              <a href={`tel:${studio.phone}`}>{studio.phoneLabel}</a>
              {studio.instagram && (
                <a href={studio.instagram}>
                  <Camera size={16} /> Instagram
                </a>
              )}
            </div>
          </div>
          <div className="footer-end">
            <span>
              © {new Date().getFullYear()} {studio.name}
            </span>
            <button onClick={toggleMotion} aria-pressed={reduced}>
              {reduced ? "Reduced motion on" : "Reduce motion"}
            </button>
            <a href="#home">
              <ArrowUp size={15} /> Back to top
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
