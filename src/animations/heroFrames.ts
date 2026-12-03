import { ScrollTrigger } from "gsap/ScrollTrigger";

// Scroll-scrubbed camera move into the mandapam. The frames are re-projections
// of the hero photograph (see scripts/hero-frames), drawn on a canvas laid over
// the static <img>. The <img> stays underneath, so if frames are slow or fail
// the visitor still sees the photograph.
const FRAME_COUNT = 80;
const SMOOTHING = 8; // higher catches up with the scroll position faster
// The hero photograph's size, and where each frame set sits inside it, in
// source pixels. Must match scripts/hero-frames/render.py.
const SOURCE = { width: 1536, height: 1024 };
const SETS = {
  desktop: { x: 0, width: 1536 },
  mobile: { x: 664, width: 576 }, // MOBILE_CROP_X = 0.62
} as const;

export function enableHeroFrames(): () => void {
  const hero = document.querySelector<HTMLElement>(".hero");
  const scene = hero?.querySelector<HTMLElement>(".hero-scene");
  const shade = hero?.querySelector<HTMLElement>(".hero-shade");
  const photo = scene?.querySelector<HTMLImageElement>(".flashlight-photo");
  if (!hero || !scene || !shade || !photo) return () => {};

  // Place frames exactly where the <img> shows the photograph (object-fit:
  // cover plus its object-position), so frame 1 lands on it pixel for pixel.
  function placement() {
    const [px, py] = getComputedStyle(photo!)
      .objectPosition.split(" ")
      .map((value) => (value.endsWith("%") ? parseFloat(value) / 100 : 0.5));
    const width = scene!.clientWidth;
    const height = scene!.clientHeight;
    const scale = Math.max(width / SOURCE.width, height / SOURCE.height);
    const x = (width - SOURCE.width * scale) * px;
    const y = (height - SOURCE.height * scale) * py;
    return { width, height, scale, x, y };
  }
  // The sharper portrait crop is used only when it covers the whole screen.
  const start = placement();
  const left = -start.x / start.scale;
  const right = left + start.width / start.scale;
  const crop = SETS.mobile;
  const set =
    left >= crop.x && right <= crop.x + crop.width ? "mobile" : "desktop";
  const maxRatio = set === "mobile" ? 1.5 : 2;
  let view = start;
  const canvas = document.createElement("canvas");
  canvas.className = "hero-frames";
  canvas.setAttribute("aria-hidden", "true");
  scene.append(canvas);
  const context = canvas.getContext("2d");
  if (!context) {
    canvas.remove();
    return () => {};
  }

  const frames: (HTMLImageElement | undefined)[] = [];
  let disposed = false;
  let drawn = -1;
  let target = 0;
  let smoothed = 0;
  let last = 0;
  let loop = 0;
  let visible = true;

  function nearestLoaded(index: number) {
    for (let step = 0; step < FRAME_COUNT; step++) {
      const below = frames[index - step];
      if (below) return index - step;
      const above = frames[index + step];
      if (above) return index + step;
    }
    return -1;
  }

  function draw(force = false) {
    const index = nearestLoaded(Math.round(smoothed * (FRAME_COUNT - 1)));
    if (index < 0 || (index === drawn && !force)) return;
    const image = frames[index]!;
    const ratio = canvas.width / view.width;
    const { x, width } = SETS[set];
    context!.drawImage(
      image,
      (view.x + x * view.scale) * ratio,
      view.y * ratio,
      width * view.scale * ratio,
      SOURCE.height * view.scale * ratio,
    );
    drawn = index;
    canvas.dataset.frame = String(index + 1);
    if (!canvas.classList.contains("is-ready"))
      canvas.classList.add("is-ready");
  }

  function resize() {
    const ratio = Math.min(devicePixelRatio || 1, maxRatio);
    view = placement();
    canvas.width = Math.round(view.width * ratio);
    canvas.height = Math.round(view.height * ratio);
    draw(true);
  }

  function tick(now: number) {
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 1 / 60;
    last = now;
    smoothed += (target - smoothed) * (1 - Math.exp(-dt * SMOOTHING));
    if (Math.abs(target - smoothed) < 0.0005) smoothed = target;
    draw();
    loop = smoothed === target || !visible ? 0 : requestAnimationFrame(tick);
    if (!loop) last = 0;
  }

  function wake() {
    if (!loop && visible && !disposed) loop = requestAnimationFrame(tick);
  }

  // Load in an order that fills the timeline quickly (every 8th, then every
  // 4th, ...), so scrubbing early still has nearby frames to show.
  const order: number[] = [];
  for (const stride of [16, 8, 4, 2, 1])
    for (let i = 0; i < FRAME_COUNT; i += stride)
      if (!order.includes(i)) order.push(i);
  let next = 0;
  function loadNext() {
    if (disposed || next >= order.length) return;
    const index = order[next++];
    const image = new Image();
    image.decoding = "async";
    image.src = `/hero-frames/${set}/${String(index + 1).padStart(3, "0")}.webp`;
    image
      .decode()
      .then(() => {
        if (disposed) return;
        frames[index] = image;
        if (index === 0 || drawn < 0) draw(true);
        else wake();
      })
      .catch(() => {})
      .finally(loadNext);
  }
  // The frames are ~3–5 MB, so they wait for the first sign the visitor is
  // about to scroll instead of competing with the first paint. Coarse frames
  // arrive first, so the move works while the rest fill in.
  const intents = ["scroll", "wheel", "touchstart", "keydown"] as const;
  function begin() {
    intents.forEach((type) => removeEventListener(type, begin));
    // A few parallel requests; more only competes with the rest of the page.
    for (let i = 0; i < 3; i++) loadNext();
  }
  if (scrollY > 0) begin();
  else
    intents.forEach((type) => addEventListener(type, begin, { passive: true }));

  // Hold the hero with CSS sticky (see .hero-track.is-scrubbing) rather than a
  // GSAP pin: a pin wraps the hero in a new element, which repaints the
  // static hero and pushes back LCP.
  const track = hero.closest<HTMLElement>(".hero-track") ?? hero;
  track.classList.add("is-scrubbing");
  const trigger = ScrollTrigger.create({
    trigger: track,
    start: "top top",
    end: () => `+=${track.offsetHeight - hero.offsetHeight}`,
    invalidateOnRefresh: true,
    onUpdate(self) {
      target = self.progress;
      // Darken only at the end of the move, as the next section arrives.
      shade.style.setProperty(
        "--scroll-shade",
        String(Math.max(0, (self.progress - 0.55) / 0.45) * 0.7),
      );
      wake();
    },
    onRefresh: resize,
  });

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
  });
  observer.observe(hero);
  resize();

  return () => {
    disposed = true;
    intents.forEach((type) => removeEventListener(type, begin));
    cancelAnimationFrame(loop);
    observer.disconnect();
    trigger.kill();
    track.classList.remove("is-scrubbing");
    shade.style.removeProperty("--scroll-shade");
    canvas.remove();
  };
}
