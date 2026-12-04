import { useEffect, useRef, useState } from "react";
import pillar from "../../production/cinematic-kit-v1/images/01-mandapam-pillar.webp";
import couple from "../../production/cinematic-kit-v1/images/02-couple-reveal.webp";
import ceremony from "../../production/cinematic-kit-v1/images/03-muhurtham.webp";
import score from "../../production/cinematic-kit-v1/audio/original-score-sketch.wav";
import "./cinematic-story.css";

const shots = [
  {
    title: "Into the mandapam",
    image: pillar,
    width: 1536,
    height: 1024,
    alt: "A stone pillar at the entrance of a Tamil wedding mandapam",
  },
  {
    title: "The couple",
    image: couple,
    width: 500,
    height: 1000,
    alt: "A couple in red silk and ivory beneath a carved mandapam",
  },
  {
    title: "The muhurtham",
    image: ceremony,
    width: 512,
    height: 512,
    alt: "A Tamil bridal ceremony surrounded by flowers",
  },
];

export function CinematicStory() {
  const stage = useRef<HTMLDivElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [audioError, setAudioError] = useState(false);

  useEffect(() => {
    const screen = stage.current;
    if (!screen) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) audio.current?.pause();
    });
    observer.observe(screen);
    return () => observer.disconnect();
  }, []);

  function toggleAudio() {
    const player = audio.current;
    if (!player) return;
    if (!player.paused) {
      player.pause();
      return;
    }
    setAudioError(false);
    void player.play().catch((error: unknown) => {
      if (!(error instanceof DOMException && error.name === "AbortError"))
        setAudioError(true);
    });
  }

  return (
    <section
      id="cinematic-story"
      className="cinematic-story"
      aria-labelledby="cinematic-title"
    >
      <div className="wrap cinematic-heading">
        <h2 id="cinematic-title">
          Inside the <em>mandapam.</em>
        </h2>
        <p>Illustrative wedding sequence</p>
      </div>
      <div className="cinematic-track">
        <div className="cinematic-stage" ref={stage}>
          {shots.map(({ title, image, width, height, alt }) => (
            <figure className="cinematic-shot" key={title}>
              <img
                src={image}
                width={width}
                height={height}
                alt={alt}
                loading="lazy"
                decoding="async"
              />
              <figcaption>{title}</figcaption>
            </figure>
          ))}
          <div className="cinematic-audio">
            <button
              type="button"
              className="button button-outline"
              onClick={toggleAudio}
            >
              {playing ? "Pause soundtrack" : "Play soundtrack"}
            </button>
            {audioError && (
              <span role="status">Soundtrack could not play.</span>
            )}
            <audio
              ref={audio}
              src={score}
              preload="none"
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onEnded={() => setPlaying(false)}
            />
          </div>
        </div>
      </div>
      <div className="wrap cinematic-end">
        <a className="text-link" href="#portfolio">
          Explore the wedding gallery
        </a>
      </div>
    </section>
  );
}
