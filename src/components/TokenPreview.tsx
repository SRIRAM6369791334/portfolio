const tokens = [
  "granite",
  "jasmine",
  "kumkum",
  "turmeric",
  "silk-green",
  "lamp",
  "dawn",
  "muhurtham",
  "golden-hour",
  "night",
] as const;

const pairs = [
  ["jasmine", "granite"],
  ["jasmine", "lamp"],
  ["jasmine", "kumkum"],
  ["kumkum", "jasmine"],
  ["turmeric", "granite"],
  ["silk-green", "jasmine"],
  ["jasmine", "dawn"],
  ["granite", "muhurtham"],
  ["jasmine", "golden-hour"],
  ["jasmine", "night"],
] as const;

function luminance(color: string) {
  const hex = color.trim().slice(1);
  const channels = [0, 2, 4].map((offset) => {
    const level = parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return level <= 0.04045 ? level / 12.92 : ((level + 0.055) / 1.055) ** 2.4;
  });
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

export function TokenPreview() {
  const css = getComputedStyle(document.documentElement);
  const color = (name: (typeof tokens)[number]) =>
    css.getPropertyValue(`--${name}`).trim();
  return (
    <main className="wrap token-preview">
      <h1>Design tokens</h1>
      <p>
        Contrast measured from the current color tokens. Normal text requires
        4.5:1.
      </p>
      <dl>
        {tokens.map((token) => (
          <div key={token}>
            <dt>{token}</dt>
            <dd>
              <span style={{ background: color(token) }} />
              {color(token)}
            </dd>
          </div>
        ))}
      </dl>
      <ul>
        {pairs.map(([foreground, background]) => {
          const a = luminance(color(foreground));
          const b = luminance(color(background));
          const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
          return (
            <li
              key={`${foreground}-${background}`}
              style={{
                color: color(foreground),
                background: color(background),
              }}
            >
              {foreground} on {background} · {ratio.toFixed(2)}:1 ·{" "}
              {ratio >= 4.5 ? "AA" : "Review"}
            </li>
          );
        })}
      </ul>
    </main>
  );
}
