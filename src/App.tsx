import { WeddingBackdrop } from "./components/WeddingBackdrop";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Aperture,
  ArrowDown,
  ArrowUp,
  Camera,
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
import { KolamRail } from "./components/KolamRail";
import { DayGrade } from "./components/DayGrade";
import { BookingFaq, FeaturedStory } from "./sections/StudioNotes";
import { AsciiPortrait } from "./components/ui/ascii-art";
import { FilmShowcase, Album } from "./sections/FilmAlbum";
import { Gallery } from "./sections/Gallery";
import { WeddingCoverage } from "./sections/WeddingEdit";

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
      <Aperture size={26} strokeWidth={1.45} />
      <span>
        KAVIARASU <small>PHOTOGRAPHY</small>
      </span>
    </a>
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
    slot("site").dataset.quality = quality;
  }, [quality]);

  useEffect(() => {
    const stage = slot("hero");
    stage.dataset.cardOpen = String(cardOpen);
    if (quality === "low" || cardOpen) {
      delete stage.dataset.lightOn;
      return;
    }
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const bounds = stage.getBoundingClientRect();
      stage.style.setProperty("--light-x", `${event.clientX - bounds.left}px`);
      stage.style.setProperty("--light-y", `${event.clientY - bounds.top}px`);
      stage.dataset.lightOn = "true";
    };
    const leave = () => delete stage.dataset.lightOn;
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

  return (
    <>
      {createPortal(
        <>
          <a className="skip" href="#main">
            Skip to content
          </a>
          <DayGrade />
          <KolamRail />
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
          <a
            className="whatsapp-float"
            href={whatsapp(dateCheckMessage)}
            target="_blank"
            rel="noreferrer"
            data-visible={pastHero && active !== "contact"}
            tabIndex={pastHero && active !== "contact" ? undefined : -1}
            aria-hidden={pastHero && active !== "contact" ? undefined : true}
          >
            <MessageCircle size={22} aria-hidden="true" />
            <span>Check my date</span>
          </a>
        </>,
        slot("site-top"),
      )}
      {createPortal(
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
        </div>,
        slot("hero-card-slot"),
      )}
      {createPortal(
        <button
          className="flashlight-toggle"
          type="button"
          aria-controls="studio-card"
          aria-pressed={cardOpen}
          onClick={() => setCardOpen((visible) => !visible)}
        >
          <Flashlight size={16} aria-hidden="true" />
          {cardOpen ? "Hide visiting card" : "Reveal visiting card"}
        </button>,
        slot("hero-controls-slot"),
      )}
      {createPortal(
        <div className="hero-foot">
          <a href="#portfolio">
            <ArrowDown strokeWidth={1.4} size={16} />
            <span>Scroll to explore</span>
          </a>
          <span>
            <Camera size={15} strokeWidth={1.5} /> Photography &amp; films
          </span>
        </div>,
        slot("hero-foot-slot"),
      )}
      {createPortal(
        <>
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
                <div className="heading-aside">
                  <p>
                    Coverage for a single celebration, a gathering of family and
                    friends, or a wedding told in photographs and film.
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
        </>,
        slot("main"),
      )}
      {createPortal(
        <footer className="footer" data-wedding-backdrop>
          <WeddingBackdrop base="reception" reveal="mandapam" />
          <div className="wrap">
            <div className="footer-invitation">
              <div>
                <h2 data-text-reveal>
                  Let’s keep <em>the day.</em>
                </h2>
                <p data-text-reveal>
                  Tell us when and where you’re celebrating.
                </p>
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
        </footer>,
        slot("site"),
      )}
    </>
  );
}
