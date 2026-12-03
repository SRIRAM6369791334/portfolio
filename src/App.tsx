import { WeddingBackdrop } from "./components/WeddingBackdrop";
import { useEffect, useRef, useState } from "react";
import {
  Aperture,
  ArrowDown,
  ArrowUp,
  Camera,
  Flashlight,
  Menu,
  X,
} from "lucide-react";
import {
  hero,
  navigation,
  processSteps,
  profile,
  services,
  studio,
  whatsapp,
} from "./content";
import { Contact } from "./sections/Contact";
import { KolamRail } from "./components/KolamRail";
import { DayGrade } from "./components/DayGrade";
import { BookingFaq, FeaturedStory } from "./sections/StudioNotes";
import { AsciiPortrait } from "./components/ui/ascii-art";
import { FilmShowcase, Album } from "./sections/FilmAlbum";
import { Gallery } from "./sections/Gallery";
import { WeddingCoverage } from "./sections/WeddingEdit";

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
  const [loadingHero, setLoadingHero] = useState(
    () => !location.hash && quality !== "low",
  );
  const heroImage = useRef<HTMLImageElement>(null);
  useEffect(() => {
    if (!loadingHero) return;
    const image = heroImage.current;
    const timer = window.setTimeout(() => setLoadingHero(false), 1200);
    if (image?.complete) {
      void image
        .decode()
        .catch(() => {})
        .finally(() => setLoadingHero(false));
    }
    return () => window.clearTimeout(timer);
  }, [loadingHero]);
  const [active, setActive] = useState("home");
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [cardOpen, setCardOpen] = useState(false);
  const [activeService, setActiveService] = useState(0);
  const [enquiry, setEnquiry] = useState({ type: "", count: 0 });
  const menuButton = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!menuOpen || !matchMedia("(max-width: 760px)").matches) return;
    menu.current?.querySelector("a")?.focus();
  }, [menuOpen]);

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
    let id = 0;
    const render = () => {
      id = 0;
      const offset = scrollY;
      setScrolled(offset > 32);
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

  function toggleMotion() {
    localStorage.setItem("kav-reduced", String(!reduced));
    setReduced(!reduced);
  }

  return (
    <div className="site" data-quality={quality}>
      {loadingHero && (
        <div className="studio-loader" aria-hidden="true">
          <Aperture size={38} strokeWidth={1.1} />
          <span>Kaviarasu Photography</span>
        </div>
      )}
      <a className="skip" href="#main">
        Skip to content
      </a>
      <DayGrade />
      <KolamRail />
      <header className={`site-header ${scrolled ? "header-scrolled" : ""}`}>
        <div className="nav-shell">
          <Brand />
          <nav
            className={menuOpen ? "nav-open" : ""}
            aria-label="Main navigation"
            id="navigation"
            ref={menu}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                setMenuOpen(false);
                menuButton.current?.focus();
              }
              if (menuOpen && event.key === "Tab") {
                const links = event.currentTarget.querySelectorAll("a");
                const first = links[0];
                const last = links[links.length - 1];
                if (event.shiftKey && document.activeElement === first) {
                  event.preventDefault();
                  last?.focus();
                } else if (!event.shiftKey && document.activeElement === last) {
                  event.preventDefault();
                  first?.focus();
                }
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
          <div
            className="hero hero--flashlight"
            data-card-open={cardOpen}
            onPointerMove={(event) => {
              if (
                event.pointerType !== "mouse" ||
                quality === "low" ||
                cardOpen
              )
                return;
              const stage = event.currentTarget;
              const bounds = stage.getBoundingClientRect();
              stage.style.setProperty(
                "--light-x",
                `${event.clientX - bounds.left}px`,
              );
              stage.style.setProperty(
                "--light-y",
                `${event.clientY - bounds.top}px`,
              );
              stage.dataset.lightOn = "true";
            }}
            onPointerLeave={(event) =>
              delete event.currentTarget.dataset.lightOn
            }
          >
            <div className="hero-photo-layer">
              <div className="hero-scene">
                <img
                  className="flashlight-photo"
                  ref={heroImage}
                  onLoad={() => setLoadingHero(false)}
                  onError={() => setLoadingHero(false)}
                  src={hero.image}
                  srcSet={`${hero.smallImage} 768w, ${hero.image} 1536w`}
                  sizes="100vw"
                  alt={hero.alt}
                  fetchPriority="high"
                  width="1536"
                  height="1024"
                  decoding="async"
                />
              </div>
            </div>
            <div className="hero-card-layer" id="studio-card">
              <div
                className="visiting-card"
                aria-label="Kaviarasu Photography visiting card"
              >
                <div className="visiting-copy">
                  <Aperture size={31} strokeWidth={1.35} aria-hidden="true" />
                  <strong>Kaviarasu</strong>
                  <span>{studio.tagline}</span>
                  <div className="visiting-contact">
                    <span>{studio.phoneLabel}</span>
                    <span>{studio.email}</span>
                  </div>
                </div>
                <img
                  className="hero-image"
                  src={hero.smallImage}
                  srcSet={`${hero.smallImage} 768w, ${hero.image} 1536w`}
                  sizes="(max-width: 760px) 42vw, 23vw"
                  alt=""
                  width="1536"
                  height="1024"
                  draggable={false}
                />
              </div>
            </div>
            <div className="hero-shade" />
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
              <button
                className="flashlight-toggle"
                type="button"
                aria-controls="studio-card"
                aria-pressed={cardOpen}
                onClick={() => setCardOpen((visible) => !visible)}
              >
                <Flashlight size={16} aria-hidden="true" />
                {cardOpen ? "Hide visiting card" : "Reveal visiting card"}
              </button>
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
        <section id="about" className="about" data-wedding-backdrop>
          <WeddingBackdrop base="mandapam" reveal="courtyard" />
          <div className="wrap about-grid">
            <figure className="about-photo" data-reveal>
              <AsciiPortrait
                src={profile.image}
                alt={profile.alt}
                animate={quality !== "low"}
              />
              <figcaption>Illustrative studio portrait</figcaption>
            </figure>
            <div className="about-copy" data-reveal>
              <p className="eyebrow">
                <Aperture size={14} /> Behind the lens
              </p>
              <h2 data-text-reveal>
                A feeling
                <br /> <em>worth keeping.</em>
              </h2>
              <p data-text-reveal>{profile.intro}</p>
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
        <FeaturedStory />
        <WeddingCoverage />
        <section id="services" className="services" data-wedding-backdrop>
          <WeddingBackdrop
            base="silk"
            reveal={
              activeService === 1 || activeService === 3
                ? "reception"
                : activeService === 2
                  ? "courtyard"
                  : "mandapam"
            }
          />
          <div className="wrap">
            <div className="section-heading" data-reveal>
              <div>
                <p className="eyebrow">
                  <Camera size={14} /> What I do
                </p>
                <h2 data-text-reveal>
                  Made for <em>your day.</em>
                </h2>
              </div>
              <p>
                Coverage for a single celebration, a gathering of family and
                friends, or a wedding told in photographs and film.
              </p>
            </div>
            <figure className="service-preview">
              <img
                key={services[activeService].photo}
                src={`/images/${services[activeService].photo}.webp`}
                alt=""
                loading="lazy"
                decoding="async"
              />
              <figcaption aria-live="polite">
                {services[activeService].name}
              </figcaption>
            </figure>
            <div className="service-list">
              {services.map(({ name, text, icon: Icon }, index) => (
                <article key={name} data-reveal>
                  <Icon size={27} strokeWidth={1.35} aria-hidden="true" />
                  <div>
                    <h3>
                      <button
                        type="button"
                        className="service-picker"
                        aria-pressed={activeService === index}
                        onClick={() => setActiveService(index)}
                      >
                        {name}
                      </button>
                    </h3>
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
        <section className="process" data-wedding-backdrop>
          <WeddingBackdrop base="courtyard" reveal="silk" />
          <div className="wrap">
            <div className="section-heading" data-reveal>
              <div>
                <p className="eyebrow">The process</p>
                <h2 data-text-reveal>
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
        <BookingFaq />
        <Contact selection={enquiry} animateInvitation={quality !== "low"} />
      </main>
      <footer className="footer" data-wedding-backdrop>
        <WeddingBackdrop base="reception" reveal="mandapam" />
        <div className="wrap">
          <div className="footer-invitation">
            <div>
              <h2 data-text-reveal>
                Let’s keep <em>the day.</em>
              </h2>
              <p data-text-reveal>Tell us when and where you’re celebrating.</p>
              <div className="footer-actions">
                <a className="button button-gold" href="#contact">
                  Book Your Date
                </a>
                <a className="button button-outline" href={whatsapp()}>
                  Chat on WhatsApp
                </a>
              </div>
            </div>
            <div className="footer-prints">
              <a href="#chapter-dawn" aria-label="Explore Dawn">
                <img
                  src="/images/portrait-small.webp"
                  width="384"
                  height="384"
                  alt=""
                  loading="lazy"
                />
              </a>
              <a href="#chapter-muhurtham" aria-label="Explore the muhurtham">
                <img
                  src="/images/wedding-mandapam.webp"
                  width="500"
                  height="1000"
                  alt=""
                  loading="lazy"
                />
              </a>
              <a href="#chapter-night" aria-label="Explore Night">
                <img
                  src="/images/wedding-reception.webp"
                  width="500"
                  height="1000"
                  alt=""
                  loading="lazy"
                />
              </a>
            </div>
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
              <a href="#wedding-edit">Wedding Edit</a>
              <a href="#faq">Booking FAQ</a>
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
