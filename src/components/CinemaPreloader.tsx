import { useEffect, useState } from "react";
import { Aperture } from "lucide-react";

type Phase = "show" | "part" | "done";

function initialPhase(active: boolean): Phase {
  if (!active) return "done";
  try {
    if (sessionStorage.getItem("kav-intro-v1") === "1") return "done";
  } catch {
    return "done";
  }
  return "show";
}

export function CinemaPreloader({ active }: { active: boolean }) {
  const [phase, setPhase] = useState<Phase>(() => initialPhase(active));

  useEffect(() => {
    if (!active || phase === "done") return;
    const partTimer = window.setTimeout(() => setPhase("part"), 720);
    const doneTimer = window.setTimeout(() => {
      try {
        sessionStorage.setItem("kav-intro-v1", "1");
      } catch {
        // Ignore storage restrictions
      }
      setPhase("done");
    }, 1450);

    return () => {
      clearTimeout(partTimer);
      clearTimeout(doneTimer);
    };
  }, [active, phase]);

  if (!active || phase === "done") return null;

  return (
    <div className="cinema-preloader" data-phase={phase} aria-hidden="true">
      <div className="preloader-curtain preloader-curtain--left" />
      <div className="preloader-curtain preloader-curtain--right" />
      <div className="preloader-crest">
        <Aperture size={30} strokeWidth={1.35} />
        <span lang="ta">கவியரசு</span>
        <strong>KAVIARASU</strong>
        <small>Wedding Photography &amp; Cinema</small>
        <span className="preloader-line" />
      </div>
    </div>
  );
}
