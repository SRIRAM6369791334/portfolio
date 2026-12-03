import { useEffect, useRef } from "react";

// Portrait adaptation of the Aceternity UI ASCII Art registry component.
// https://ui.aceternity.com/registry/ascii-art-demo.json
const characters = " .,:;i1tfLCG08@";
const columns = 88;

function paintPortrait(image: HTMLImageElement, canvas: HTMLCanvasElement) {
  const { width, height } = image.getBoundingClientRect();
  if (!width || !height || !image.naturalWidth) return false;

  const output = canvas.getContext("2d");
  const sampler = document.createElement("canvas");
  const input = sampler.getContext("2d");
  if (!output || !input) return false;

  const cellWidth = width / columns;
  const rows = Math.max(1, Math.floor(height / (cellWidth * 1.68)));
  const cellHeight = height / rows;
  sampler.width = columns;
  sampler.height = rows;

  const cover = Math.max(
    width / image.naturalWidth,
    height / image.naturalHeight,
  );
  const cropWidth = width / cover;
  const cropHeight = height / cover;
  input.drawImage(
    image,
    (image.naturalWidth - cropWidth) * 0.5,
    (image.naturalHeight - cropHeight) * 0.44,
    cropWidth,
    cropHeight,
    0,
    0,
    columns,
    rows,
  );
  const { data } = input.getImageData(0, 0, columns, rows);

  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  output.scale(pixelRatio, pixelRatio);
  output.font = `600 ${cellHeight * 1.14}px monospace`;
  output.textBaseline = "middle";
  output.textAlign = "center";
  output.fillStyle = "rgba(19, 14, 12, 0.74)";
  output.fillRect(0, 0, width, height);

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      const offset = (row * columns + col) * 4;
      const [red, green, blue] = [
        data[offset],
        data[offset + 1],
        data[offset + 2],
      ];
      const luminance = (red * 0.299 + green * 0.587 + blue * 0.114) / 255;
      const index = Math.round(Math.sqrt(luminance) * (characters.length - 1));
      output.fillStyle = `rgb(${red} ${green} ${blue})`;
      output.fillText(
        characters[index],
        (col + 0.5) * cellWidth,
        (row + 0.53) * cellHeight,
      );
    }
  }
  return true;
}

export function AsciiPortrait({
  src,
  alt,
  animate,
}: {
  src: string;
  alt: string;
  animate: boolean;
}) {
  const image = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const photograph = image.current;
    const overlay = canvas.current;
    if (!animate || !photograph || !overlay) return;

    const suitable = window.matchMedia(
      "(min-width: 761px) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    if (!suitable.matches) return;

    let disposed = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        void photograph
          .decode()
          .then(() => {
            if (
              !disposed &&
              suitable.matches &&
              paintPortrait(photograph, overlay)
            ) {
              overlay.dataset.asciiReveal = "true";
            }
          })
          .catch(() => {});
      },
      { threshold: 0.28 },
    );
    observer.observe(photograph);
    return () => {
      disposed = true;
      observer.disconnect();
      delete overlay.dataset.asciiReveal;
    };
  }, [animate, src]);

  return (
    <div className="ascii-portrait">
      <img
        ref={image}
        src={src}
        alt={alt}
        width="720"
        height="1080"
        loading="lazy"
        decoding="async"
      />
      <canvas
        ref={canvas}
        className="ascii-portrait-overlay"
        aria-hidden="true"
      />
    </div>
  );
}
