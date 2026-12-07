import { useState } from "react";
import {
  BookOpen,
  Check,
  Gift,
  Image as ImageIcon,
  KeyRound,
  Sparkles,
  Usb,
} from "lucide-react";
import { WhitePaintSplash } from "../components/WhitePaintSplash";
import { keepsakeItems } from "../content";

function renderSlotProp(id: string) {
  switch (id) {
    case "heirloom-album":
      return (
        <span className="keepsake-prop keepsake-prop--album" aria-hidden="true">
          <BookOpen size={18} />
        </span>
      );
    case "crystal-usb":
      return (
        <span className="keepsake-prop keepsake-prop--usb" aria-hidden="true">
          <Usb size={18} />
        </span>
      );
    case "fine-art-prints":
      return (
        <span
          className="keepsake-prop keepsake-prop--prints"
          aria-hidden="true"
        >
          <ImageIcon size={18} />
        </span>
      );
    default:
      return (
        <span className="keepsake-prop keepsake-prop--pass" aria-hidden="true">
          <KeyRound size={18} />
        </span>
      );
  }
}

export function KeepsakeBox({
  interactive,
  onEnquire,
}: {
  interactive: boolean;
  onEnquire: (serviceName: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string>(keepsakeItems[0].id);

  const selected =
    keepsakeItems.find((item) => item.id === selectedId) ?? keepsakeItems[0];

  function handleSelect(id: string) {
    setSelectedId(id);
    if (!isOpen) setIsOpen(true);
  }

  return (
    <section
      id="keepsake-box"
      className="keepsake-section"
      aria-labelledby="keepsake-title"
    >
      <div className="wrap">
        <div className="section-heading" data-reveal>
          <div>
            <p className="eyebrow">
              <Gift size={14} aria-hidden="true" /> Wedding Delivery Experience
            </p>
            <h2 id="keepsake-title">
              Unbox your <em>heirloom keepsake.</em>
            </h2>
          </div>
          <p className="heading-lead">
            Untie the brass-sealed presentation box to inspect the handcrafted
            albums, 4K film drive, and archival prints delivered with your
            wedding story.
          </p>
        </div>

        <div className="keepsake-layout" data-reveal>
          <div
            className="keepsake-stage"
            data-open={isOpen}
            data-motion={interactive ? "full" : "reduced"}
          >
            <WhitePaintSplash
              variant="splatter"
              className="paint-splash--keepsake"
            />
            <div className="keepsake-box-3d">
              <div
                className="keepsake-tray"
                aria-hidden={!isOpen ? true : undefined}
              >
                {keepsakeItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`keepsake-slot keepsake-slot--${item.id}`}
                    tabIndex={isOpen ? 0 : -1}
                    aria-pressed={selectedId === item.id}
                    onClick={() => handleSelect(item.id)}
                  >
                    {renderSlotProp(item.id)}
                    <span className="keepsake-slot-label">{item.label}</span>
                    <span className="keepsake-slot-badge">{item.badge}</span>
                  </button>
                ))}
              </div>

              <div
                className="keepsake-lid"
                aria-hidden={isOpen ? true : undefined}
              >
                <span className="keepsake-ribbon ribbon-h" aria-hidden="true" />
                <span className="keepsake-ribbon ribbon-v" aria-hidden="true" />
                <span className="keepsake-crest" aria-hidden="true">
                  <Sparkles size={16} />
                  <small>KAVIARASU HEIRLOOM</small>
                </span>
                <button
                  type="button"
                  className="keepsake-seal-btn"
                  tabIndex={isOpen ? -1 : 0}
                  onClick={() => setIsOpen(true)}
                >
                  Untie &amp; open box
                </button>
              </div>
            </div>

            <div className="keepsake-box-actions">
              <button
                type="button"
                className="button button-outline"
                aria-expanded={isOpen}
                onClick={() => setIsOpen((open) => !open)}
              >
                {isOpen ? "Close keepsake box" : "Open keepsake box"}
              </button>
            </div>
          </div>

          <div className="keepsake-inspector" data-spotlight>
            <div
              className="keepsake-tabs"
              role="group"
              aria-label="Inside the keepsake box"
            >
              {keepsakeItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="keepsake-tab"
                  aria-pressed={isOpen && selectedId === item.id}
                  onClick={() => handleSelect(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="keepsake-detail" aria-live="polite">
              <div className="keepsake-detail-media">
                <img
                  src={selected.image}
                  alt={selected.alt}
                  width="768"
                  height="512"
                  loading="lazy"
                  decoding="async"
                />
                <span className="keepsake-detail-badge">{selected.badge}</span>
              </div>

              <div className="keepsake-detail-copy">
                <span className="keepsake-detail-ta" lang="ta">
                  {selected.tamil}
                </span>
                <h3>{selected.label}</h3>
                <p>{selected.description}</p>

                <ul className="keepsake-spec-list">
                  {selected.specs.map((spec) => (
                    <li key={spec}>
                      <Check size={14} aria-hidden="true" />
                      <span>{spec}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="keepsake-detail-foot">
                {isOpen ? (
                  <a
                    href="#contact"
                    className="button button-gold"
                    data-magnetic
                    onClick={() => onEnquire(selected.serviceName)}
                  >
                    Enquire about {selected.label}
                  </a>
                ) : (
                  <button
                    type="button"
                    className="button button-gold"
                    data-magnetic
                    onClick={() => setIsOpen(true)}
                  >
                    Untie &amp; open box
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
