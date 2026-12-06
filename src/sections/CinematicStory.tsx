import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

import "./cinematic-story.css";

const shots = [
  {
    title: "Into the mandapam",
    image: "/cinematic/scene01_mandapam_clean_plate.webp",
    width: 1344,
    height: 756,
    alt: "A stone pillar at the entrance of a Tamil wedding mandapam",
  },
  {
    title: "The couple",
    image: "/cinematic/mandapam-couple.webp",
    width: 960,
    height: 540,
    alt: "A couple in red silk and ivory beneath a carved mandapam",
  },
  {
    title: "The muhurtham",
    image: "/cinematic/scene02_muhurtham_wide_ceremony.webp",
    width: 1344,
    height: 756,
    alt: "The sacred fire beneath a flower-draped wedding canopy",
  },
];

export function CinematicStory({
  simplePlayback,
}: {
  simplePlayback: boolean;
}) {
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
        <p>Four movements of a Tamil wedding — from first light to twilight</p>
      </div>
      <div className="cinematic-track">
        <div className="cinematic-stage" ref={stage}>
          {shots.map(({ title, image, width, height, alt }, index) => (
            <figure className="cinematic-shot" key={title}>
              {simplePlayback && index === 0 ? (
                <video
                  className="ceremony-replay"
                  controls
                  playsInline
                  muted
                  preload="none"
                  poster={image}
                  aria-label="Watch the mandapam entrance"
                  src="/cinematic/mandapam-reveal.mp4"
                />
              ) : (
                <img
                  src={image}
                  width={width}
                  height={height}
                  alt={alt}
                  loading="lazy"
                  decoding="async"
                />
              )}
              <figcaption>{title}</figcaption>
            </figure>
          ))}
          <video
            className="cinematic-reveal-clip"
            data-src="/cinematic/mandapam-reveal.mp4"
            muted
            playsInline
            preload="none"
            aria-hidden="true"
          />
          <div className="cinematic-audio">
            <button
              type="button"
              className="button button-outline"
              onClick={toggleAudio}
            >
              {playing ? (
                <Volume2 size={15} aria-hidden="true" />
              ) : (
                <VolumeX size={15} aria-hidden="true" />
              )}
              {playing ? "Pause soundtrack" : "Play soundtrack"}
            </button>
            {audioError && (
              <span role="status">Soundtrack could not play.</span>
            )}
            <audio
              ref={audio}
              src="/cinematic/mandapam-soundtrack.m4a"
              preload="none"
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onEnded={() => setPlaying(false)}
            />
          </div>
        </div>
      </div>
      <div className="wrap evening-sequence" id="featured-story">
        <figure>
          <img
            src="/cinematic/scene03_ponmaalai_golden_hour.webp"
            width="1344"
            height="756"
            loading="lazy"
            alt="Late sunlight crosses the empty courtyard and a brass bowl of blossoms"
          />
          <figcaption>
            <span lang="ta">பொன்மாலை</span>
            <h3>The courtyard at dusk.</h3>
          </figcaption>
        </figure>
        <figure>
          <img
            src="/cinematic/scene04_reception_twilight_lit.webp"
            width="1344"
            height="756"
            loading="lazy"
            alt="Families gather beneath lanterns in the twilight courtyard"
          />
          <figcaption>
            <span lang="ta">இரவு</span>
            <h3>As evening falls.</h3>
          </figcaption>
        </figure>
      </div>
      <div className="wrap cinematic-end">
        <a className="text-link" href="#portfolio">
          Explore the wedding gallery
        </a>
      </div>
    </section>
  );
}
