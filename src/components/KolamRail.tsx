const stops = [
  ["chapter-dawn", "Dawn"],
  ["chapter-muhurtham", "The muhurtham"],
  ["chapter-golden-hour", "Golden hour"],
  ["chapter-night", "Night"],
] as const;

const path =
  "M20 8 C5 8 4 28 20 40 S35 70 20 80 S4 110 20 120 S35 150 20 160 S4 190 20 200 S35 229 20 242";

function KolamPath({ compact = false }: { compact?: boolean }) {
  return (
    <svg
      className={compact ? "kolam-mobile" : undefined}
      viewBox="0 0 40 250"
      aria-hidden="true"
    >
      <path className="kolam-guide" d={path} />
      <path className="kolam-trace" d={path} pathLength="1" />
    </svg>
  );
}

export function KolamRail() {
  return (
    <>
      <nav className="kolam-rail" aria-label="Chapters">
        <KolamPath />
        {stops.map(([id, label]) => (
          <a key={id} href={`#${id}`} aria-label={label}>
            <span />
          </a>
        ))}
      </nav>
      <KolamPath compact />
    </>
  );
}
