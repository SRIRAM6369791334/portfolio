import { useRef, useState } from "react";

export function AmbientSoundPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  function toggle() {
    const audio = audioRef.current;
    if (!audio) return;
    if (!audio.paused) {
      audio.pause();
      return;
    }
    void audio.play().catch(() => {});
  }

  return (
    <>
      <button
        type="button"
        className="sound-toggle"
        aria-label={
          playing
            ? "Playing ambient wedding music, pause"
            : "Sound: play ambient wedding music"
        }
        aria-pressed={playing}
        data-playing={playing}
        onClick={toggle}
      >
        <span className="eq-bars" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </span>
        <span className="sound-label">{playing ? "Playing" : "Sound"}</span>
      </button>
      <audio
        ref={audioRef}
        src="/cinematic/mandapam-soundtrack.m4a"
        loop
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
      />
    </>
  );
}
