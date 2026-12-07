type PaintVariant = "arc" | "corner" | "streak" | "splatter";

export function WhitePaintSplash({
  variant,
  className = "",
}: {
  variant: PaintVariant;
  className?: string;
}) {
  const classes = `paint-splash paint-splash--${variant} ${className}`.trim();

  if (variant === "arc") {
    return (
      <svg
        className={classes}
        viewBox="0 0 320 220"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M22 178C74 118 148 64 274 34C284 32 291 45 280 51C166 96 102 146 42 196C30 206 11 190 22 178Z"
          fill="currentColor"
        />
        <path
          d="M66 190C128 138 192 92 294 64"
          stroke="currentColor"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray="12 10 26 8"
          opacity="0.72"
        />
        <circle cx="294" cy="28" r="6" fill="currentColor" />
        <circle cx="254" cy="20" r="3.5" fill="currentColor" opacity="0.85" />
        <circle cx="305" cy="52" r="3" fill="currentColor" opacity="0.7" />
        <circle cx="14" cy="202" r="4" fill="currentColor" opacity="0.75" />
      </svg>
    );
  }

  if (variant === "corner") {
    return (
      <svg
        className={classes}
        viewBox="0 0 260 260"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M214 26C198 92 152 162 46 216C34 222 25 204 38 195C130 144 176 82 194 20C198 8 218 13 214 26Z"
          fill="currentColor"
        />
        <path
          d="M236 64C212 130 162 192 84 234"
          stroke="currentColor"
          strokeWidth="12"
          strokeLinecap="round"
          opacity="0.82"
        />
        <path
          d="M244 106C226 154 188 198 136 228"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray="8 12"
          opacity="0.65"
        />
        <circle cx="228" cy="36" r="5" fill="currentColor" />
        <circle cx="56" cy="236" r="4.5" fill="currentColor" />
        <circle cx="24" cy="226" r="3" fill="currentColor" opacity="0.75" />
      </svg>
    );
  }

  if (variant === "streak") {
    return (
      <svg
        className={classes}
        viewBox="0 0 340 120"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M14 68C96 42 204 34 316 54C328 56 324 75 310 74C202 64 102 72 22 88C9 91 3 72 14 68Z"
          fill="currentColor"
        />
        <path
          d="M42 46C124 28 212 24 286 36"
          stroke="currentColor"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray="18 12 6 10"
          opacity="0.75"
        />
        <circle cx="326" cy="40" r="4.5" fill="currentColor" />
        <circle cx="298" cy="88" r="3.5" fill="currentColor" opacity="0.8" />
        <circle cx="16" cy="98" r="3" fill="currentColor" opacity="0.7" />
      </svg>
    );
  }

  return (
    <svg
      className={classes}
      viewBox="0 0 240 200"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M36 138C74 96 122 68 184 52C195 49 201 64 189 69C134 90 92 118 52 154C42 163 26 149 36 138Z"
        fill="currentColor"
      />
      <circle cx="204" cy="42" r="7" fill="currentColor" />
      <circle cx="172" cy="28" r="4" fill="currentColor" opacity="0.8" />
      <circle cx="216" cy="72" r="3.5" fill="currentColor" opacity="0.7" />
      <circle cx="122" cy="118" r="5" fill="currentColor" opacity="0.85" />
      <circle cx="88" cy="148" r="3" fill="currentColor" opacity="0.65" />
      <circle cx="26" cy="168" r="4.5" fill="currentColor" opacity="0.75" />
    </svg>
  );
}
