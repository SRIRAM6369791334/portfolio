import { CinematicStory } from "./sections/CinematicStory";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Aperture,
  ArrowDown,
  ArrowUp,
  Camera,
  Clapperboard,
  Flashlight,
  Menu,
  MessageCircle,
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
  dateCheckMessage,
  formatRupees,
  pricing,
  proof,
} from "./content";
import { Contact } from "./sections/Contact";
import { AmbientSoundPlayer } from "./components/AmbientSoundPlayer";
import { CinemaCursor } from "./components/CinemaCursor";
import { CinemaPreloader } from "./components/CinemaPreloader";
import { WeddingWorldCanvas } from "./components/three/WeddingWorldCanvas";
import { WhitePaintSplash } from "./components/WhitePaintSplash";
import { BookingFaq } from "./sections/StudioNotes";
import { CinemaFilmstrip } from "./sections/CinemaFilmstrip";
import { ColourGradeShowcase } from "./sections/ColourGradeShowcase";
import { DarkroomLightTable } from "./sections/DarkroomLightTable";
import { EditorialMarquee } from "./sections/EditorialMarquee";
import { FilmShowcase } from "./sections/FilmAlbum";
import { Gallery } from "./sections/Gallery";
import { KeepsakeBox } from "./sections/KeepsakeBox";
import { WeddingAlbum } from "./sections/WeddingAlbum";

type Quality = "high" | "medium" | "low";

// index.html paints the hero before JavaScript runs. React renders the rest
// of the page around it (portals append after the static nodes) instead of
// replacing it, so the first paint is never thrown away and repainted, which
// would delay LCP.
function slot(id: string) {
  const element = document.getElementById(id);
  if (!element) throw new Error(`index.html is missing #${id}.`);
  return element;
}

function Brand() {
  return (
    <a className="brand" href="#home" aria-label="Kaviarasu Photography home">
      <Aperture size={24} strokeWidth={1.4} aria-hidden="true" />
      <span>
        KAVIARASU <small>PHOTOGRAPHY</small>
      </span>
    </a>
  );
}

function getQuality(reduced: boolean): Quality {
  if (reduced || matchMedia("(prefers-reduced-motion: reduce)").matches)
    return "low";
  const device = navigator as Navigator & {
    connection?: { saveData?: boolean };
  };
  if (device.connection?.saveData) return "low";
  return matchMedia("(hover: hover) and (pointer: fine) and (min-width: 900px)")
    .matches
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
  const [pastHero, setPastHero] = useState(false);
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
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - innerHeight,
      );
      document.documentElement.style.setProperty(
        "--scroll-progress",
        Math.min(1, Math.max(0, offset / maxScroll)).toFixed(4),
      );
      setScrolled(offset > 32);
      setPastHero(offset > innerHeight * 0.9);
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
    addEventListener("hashchange", schedule);
    schedule();
    return () => {
      cancelAnimationFrame(id);
      removeEventListener("scroll", schedule);
      removeEventListener("resize", schedule);
      removeEventListener("hashchange", schedule);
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
    slot("site").dataset.quality = quality;
  }, [quality]);

  useEffect(() => {
    const stage = slot("hero");
    stage.dataset.cardOpen = String(cardOpen);
    if (quality === "low") {
      delete stage.dataset.lightOn;
      stage.style.removeProperty("--card-rx");
      stage.style.removeProperty("--card-ry");
      return;
    }
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const bounds = stage.getBoundingClientRect();
      const px = event.clientX - bounds.left;
      const py = event.clientY - bounds.top;
      const nx = (px / Math.max(1, bounds.width) - 0.5) * 2;
      const ny = (py / Math.max(1, bounds.height) - 0.5) * 2;
      stage.style.setProperty("--card-rx", `${(-ny * 6.5).toFixed(2)}deg`);
      stage.style.setProperty("--card-ry", `${(nx * 8.5).toFixed(2)}deg`);
      stage.style.setProperty(
        "--foil-x",
        `${((nx * 0.5 + 0.5) * 100).toFixed(1)}%`,
      );
      stage.style.setProperty(
        "--foil-y",
        `${((ny * 0.5 + 0.5) * 100).toFixed(1)}%`,
      );
      if (!cardOpen) {
        stage.style.setProperty("--light-x", `${px}px`);
        stage.style.setProperty("--light-y", `${py}px`);
        stage.dataset.lightOn = "true";
      }
    };
    const leave = () => {
      delete stage.dataset.lightOn;
      stage.style.setProperty("--card-rx", "0deg");
      stage.style.setProperty("--card-ry", "0deg");
    };
    if (cardOpen) delete stage.dataset.lightOn;
    stage.addEventListener("pointermove", move);
    stage.addEventListener("pointerleave", leave);
    return () => {
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerleave", leave);
    };
  }, [quality, cardOpen]);

  function toggleMotion() {
    localStorage.setItem("kav-reduced", String(!reduced));
    setReduced(!reduced);
  }

  const currentService = services[activeService];

  return (
    <>
      {createPortal(
        <>
          <WeddingWorldCanvas active={quality !== "low"} />
          <div className="scroll-progress" aria-hidden="true" />
          <CinemaPreloader active={quality !== "low"} />
          <CinemaCursor active={quality === "high"} />
          <a className="skip" href="#main">
            Skip to content
          </a>
          <header
            className={`site-header ${scrolled ? "header-scrolled" : ""}`}
          >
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
                    } else if (
                      !event.shiftKey &&
                      document.activeElement === last
                    ) {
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
                  className="button button-gold nav-mobile-cta"
                  onClick={() => setMenuOpen(false)}
                >
                  Book Your Date
                </a>
              </nav>
              <div className="nav-actions">
                <AmbientSoundPlayer />
                <a href="#contact" className="button nav-cta" data-magnetic>
                  Book Your Date
                </a>
                <button
                  ref={menuButton}
                  type="button"
                  className="menu-toggle"
                  aria-label={menuOpen ? "Close menu" : "Open menu"}
                  aria-expanded={menuOpen}
                  aria-controls="navigation"
                  onClick={() => setMenuOpen(!menuOpen)}
                >
                  {menuOpen ? <X size={20} /> : <Menu size={20} />}
                </button>
              </div>
            </div>
          </header>
          <nav className="scroll-rail" aria-label="Chapter progress">
            {navigation.map(([name, id], index) => (
              <a
                key={id}
                href={`#${id}`}
                aria-label={name}
                aria-current={active === id ? "location" : undefined}
              >
                <span className="scroll-rail-dot" aria-hidden="true" />
                <span className="scroll-rail-label" aria-hidden="true">
                  <small>{String(index + 1).padStart(2, "0")}</small> {name}
                </span>
              </a>
            ))}
          </nav>
          <nav
            aria-label="Quick booking"
            aria-hidden={pastHero && active !== "contact" ? undefined : true}
          >
            <a
              className="whatsapp-float"
              href={whatsapp(dateCheckMessage)}
              target="_blank"
              rel="noreferrer"
              data-visible={pastHero && active !== "contact"}
              tabIndex={pastHero && active !== "contact" ? undefined : -1}
              aria-hidden={pastHero && active !== "contact" ? undefined : true}
            >
              <MessageCircle size={19} aria-hidden="true" />
              <span>Check my date</span>
            </a>
          </nav>
        </>,
        slot("site-top"),
      )}

      {createPortal(
        <>
          <div className="hero-card-layer" id="studio-card">
            <div
              className="visiting-card"
              aria-label="Kaviarasu Photography visiting card"
            >
              <div className="visiting-copy">
                <Aperture size={28} strokeWidth={1.35} aria-hidden="true" />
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
        </>,
        slot("hero-card-slot"),
      )}

      {createPortal(
        <div className="hero-controls">
          <a className="hero-reel-link" href="#films">
            <Clapperboard size={14} aria-hidden="true" />
            Watch showreel
          </a>
          <button
            className="flashlight-toggle"
            type="button"
            aria-controls="studio-card"
            aria-pressed={cardOpen}
            onClick={() => setCardOpen((visible) => !visible)}
          >
            <Flashlight size={15} aria-hidden="true" />
            {cardOpen ? "Hide visiting card" : "Studio card"}
          </button>
        </div>,
        slot("hero-controls-slot"),
      )}

      {createPortal(
        <div className="hero-foot">
          <span>Tamil Nadu · Weddings &amp; Films</span>
          <a href="#cinematic-story">
            Scroll to explore <ArrowDown size={13} aria-hidden="true" />
          </a>
        </div>,
        slot("hero-foot-slot"),
      )}

      {createPortal(
        <>
          <CinematicStory simplePlayback={quality === "low" && !reduced} />
          <EditorialMarquee />
          <div className="world-zone world-zone--cinema">
            <Gallery />
            <div className="z-deck z-deck--cinema" data-z-deck="cinema">
              <div className="z-deck-viewport">
                <CinemaFilmstrip />
                <FilmShowcase motion={quality !== "low"} />
                <ColourGradeShowcase
                  onEnquire={(type) =>
                    setEnquiry({ type, count: enquiry.count + 1 })
                  }
                />
              </div>
            </div>
          </div>
          <div className="world-zone world-zone--craft-desk">
            <div className="z-deck z-deck--craft" data-z-deck="craft">
              <div className="z-deck-viewport">
                <WeddingAlbum
                  interactive={quality !== "low"}
                  onEnquire={(type) =>
                    setEnquiry({ type, count: enquiry.count + 1 })
                  }
                />
                <DarkroomLightTable interactive={quality !== "low"} />
                <KeepsakeBox
                  interactive={quality !== "low"}
                  onEnquire={(type) =>
                    setEnquiry({ type, count: enquiry.count + 1 })
                  }
                />
              </div>
            </div>
          </div>
          <div className="world-zone world-zone--studio">
            <div className="z-deck z-deck--about" data-z-deck="about">
              <div className="z-deck-viewport">
                <section
                  id="about"
                  className="about"
                  aria-labelledby="about-title"
                >
                  <div className="wrap about-grid">
                    <figure className="about-photo" data-reveal>
                      <WhitePaintSplash
                        variant="corner"
                        className="paint-splash--about"
                      />
                      <div className="about-photo-inner">
                        <img
                          src={profile.image}
                          alt={profile.alt}
                          width="1080"
                          height="1620"
                          loading="lazy"
                          decoding="async"
                        />
                      </div>
                    </figure>
                    <div className="about-copy" data-reveal>
                      <p className="eyebrow">
                        <Aperture size={14} aria-hidden="true" /> Behind the
                        lens
                      </p>
                      <h2 id="about-title">
                        Meet <em>Kaviarasu.</em>
                      </h2>
                      <p>{profile.intro}</p>
                      <p className="about-philosophy">{profile.philosophy}</p>
                      <dl className="about-ethos">
                        {profile.ethos.map(([label, value]) => (
                          <div key={label}>
                            <dt>{label}</dt>
                            <dd>{value}</dd>
                          </div>
                        ))}
                      </dl>
                      {(proof.weddings !== null ||
                        proof.years !== null ||
                        proof.places.length > 0) && (
                        <dl className="proof-strip">
                          {proof.weddings !== null && (
                            <div>
                              <dt>Weddings photographed</dt>
                              <dd>{proof.weddings}</dd>
                            </div>
                          )}
                          {proof.years !== null && (
                            <div>
                              <dt>Years behind the camera</dt>
                              <dd>{proof.years}</dd>
                            </div>
                          )}
                          {proof.places.length > 0 && (
                            <div>
                              <dt>Where I work</dt>
                              <dd>{proof.places.join(", ")}</dd>
                            </div>
                          )}
                        </dl>
                      )}

                      <a href="#contact" className="text-link">
                        Let’s talk about your day
                      </a>
                    </div>
                  </div>
                </section>
              </div>
            </div>

            <section
              id="services"
              className="services"
              aria-labelledby="services-title"
            >
              <div className="wrap">
                <div className="section-heading" data-reveal>
                  <div>
                    <p className="eyebrow">
                      <Camera size={14} aria-hidden="true" /> Studio services
                    </p>
                    <h2 id="services-title">
                      Wedding <em>coverage.</em>
                    </h2>
                  </div>
                  <div className="heading-aside">
                    <p className="heading-lead">
                      Coverage for an intimate ceremony, a family gathering, or
                      an entire wedding told in photographs and film.
                    </p>
                    {pricing.weddingsFrom !== null && (
                      <p className="pricing-line">
                        <strong>
                          Weddings from {formatRupees(pricing.weddingsFrom)}
                        </strong>{" "}
                        {pricing.note}
                      </p>
                    )}
                  </div>
                </div>

                <div className="services-split">
                  <figure
                    className="service-preview"
                    data-reveal
                    data-spotlight
                  >
                    <div
                      className="service-preview-stage"
                      key={currentService.name}
                    >
                      <div className="service-preview-media">
                        <img
                          src={currentService.image}
                          alt=""
                          loading="lazy"
                          decoding="async"
                        />
                      </div>
                      <div className="service-note" aria-live="polite">
                        <currentService.icon
                          size={28}
                          strokeWidth={1.35}
                          aria-hidden="true"
                        />
                        <h3>{currentService.name}</h3>
                        <p>{currentService.focus}</p>
                        <ul className="service-deliverables">
                          {currentService.deliverables.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </figure>

                  <div className="service-list">
                    {services.map(({ name, text, icon: Icon }, index) => (
                      <article
                        key={name}
                        className={
                          activeService === index ? "is-active" : undefined
                        }
                        data-reveal
                        data-spotlight
                      >
                        <span className="service-index" aria-hidden="true">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <Icon size={22} strokeWidth={1.35} aria-hidden="true" />
                        <div className="service-body">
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
                          {activeService === index && (
                            <p className="service-mobile-focus">
                              {currentService.focus}
                            </p>
                          )}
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

                <div className="process-strip" data-reveal>
                  <div className="process-header">
                    <p className="eyebrow">The process</p>
                    <h3>
                      From hello <em>to keepsake.</em>
                    </h3>
                  </div>
                  <ol className="process-steps">
                    {processSteps.map(([title, text], index) => (
                      <li key={title}>
                        <span className="step-marker" aria-hidden="true">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <h4>{title}</h4>
                        <p>{text}</p>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </section>
          </div>

          <div className="world-zone world-zone--destination">
            <BookingFaq />
            <Contact selection={enquiry} />
          </div>
        </>,
        slot("main"),
      )}

      {createPortal(
        <footer className="footer">
          <div className="wrap">
            <div className="footer-main">
              <div className="footer-brand">
                <Brand />
                <p>
                  Tamil wedding photographs and films, crafted to bring the day
                  back the moment you open them.
                </p>
              </div>
              <nav aria-label="Footer navigation">
                {navigation.map(([label, id]) => (
                  <a key={id} href={`#${id}`}>
                    {label}
                  </a>
                ))}

                <a href="#faq">Booking FAQ</a>
              </nav>
              <div className="footer-contact">
                <a href={whatsapp()} target="_blank" rel="noreferrer">
                  WhatsApp Concierge
                </a>
                <a href={`mailto:${studio.email}`}>{studio.email}</a>
                <a href={`tel:${studio.phone}`}>{studio.phoneLabel}</a>
                {studio.instagram && (
                  <a href={studio.instagram}>
                    <Camera size={15} aria-hidden="true" /> Instagram
                  </a>
                )}
              </div>
            </div>
            <div className="footer-end">
              <span>
                © {new Date().getFullYear()} {studio.name}
              </span>
              <button
                type="button"
                onClick={toggleMotion}
                aria-pressed={reduced}
              >
                {reduced ? "Reduced motion on" : "Reduce motion"}
              </button>
              <a href="#home">
                <ArrowUp size={14} aria-hidden="true" /> Back to top
              </a>
            </div>
          </div>
        </footer>,
        slot("site"),
      )}
    </>
  );
}
