import {
  CanvasTexture,
  LinearFilter,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Vector2,
  WebGLRenderer,
} from "three";

export function mountSilk(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  onSlow: () => void,
  economy: boolean,
) {
  const context = canvas.getContext("webgl2", {
    antialias: false,
    alpha: false,
    preserveDrawingBuffer: true,
    powerPreference: "low-power",
  });
  if (!context) return;
  const photograph = document.createElement("canvas");
  photograph.width = image.naturalWidth;
  photograph.height = image.naturalHeight;
  const pixels = photograph.getContext("2d");
  if (!pixels || !photograph.width || !photograph.height) return;
  pixels.drawImage(image, 0, 0);
  const renderer = new WebGLRenderer({ canvas, context });
  renderer.setPixelRatio(Math.min(devicePixelRatio, economy ? 0.68 : 1));
  const texture = new CanvasTexture(photograph);
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;

  const cursor = new Vector2(0.5, 0.5);
  const target = cursor.clone();
  const drag = new Vector2();
  const lag = new Vector2();
  const uniforms = {
    photo: { value: texture },
    cursor: { value: cursor },
    drag: { value: drag },
    tension: { value: 0 },
    cover: { value: new Vector2(1, 1) },
    aspect: { value: 1 },
  };

  const material = new ShaderMaterial({
    uniforms,
    vertexShader: `
      varying vec2 pos;
      void main() {
        pos = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 pos;
      uniform sampler2D photo;
      uniform vec2 cursor;
      uniform vec2 drag;
      uniform vec2 cover;
      uniform float tension;
      uniform float aspect;
      void main() {
        vec2 delta = pos - cursor;
        float distanceToGrip = length(delta * vec2(aspect * 0.76, 1.0));
        float grip = exp(-6.5 * distanceToGrip * distanceToGrip);
        // UV y = 1 is the hanging rail. The cloth gains slack toward the hem.
        float slack = pow(1.0 - pos.y, 1.45);
        float side = smoothstep(0.0, 0.075, min(pos.x, 1.0 - pos.x));
        float reach = slack * side;
        float phase = delta.x * 25.0 + delta.y * 9.0 + drag.x * 12.0;
        float fold = sin(phase) * grip;
        vec2 pull = vec2((cursor.x - 0.5) * 0.17, -0.045 - (1.0 - cursor.y) * 0.09);
        vec2 displacement = grip * (pull + drag * vec2(0.72, 0.56));
        displacement += vec2(fold * 0.032, sin(phase * 0.75) * grip * 0.037);
        vec2 sampleAt = (pos - 0.5 - displacement * reach * tension) * cover + 0.5;
        sampleAt.y += (1.0 - cover.y) * 0.02;
        vec4 color = texture2D(photo, clamp(sampleAt, 0.0, 1.0));
        color.rgb *= 1.0 + cos(phase) * grip * reach * tension * 0.29;
        gl_FragColor = color;
        #include <colorspace_fragment>
      }
    `,
  });
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 2);
  camera.position.z = 1;
  const geometry = new PlaneGeometry(2, 2);
  scene.add(new Mesh(geometry, material));

  let frame = 0;
  let visible = true;
  let held = false;
  let slowFrames = 0;
  let last = 0;
  let speed = 0;

  function render(now: number) {
    frame = 0;
    if (document.hidden || !visible) {
      last = 0;
      return;
    }
    const elapsed = last ? now - last : 16.7;
    slowFrames = elapsed > 36 ? slowFrames + 1 : Math.max(0, slowFrames - 2);
    if (slowFrames >= 12) {
      onSlow();
      return;
    }
    last = now;

    const step = Math.min(elapsed / 16.7, 2);
    lag.copy(target).sub(cursor).clampLength(0, 0.14);
    drag.lerp(lag, 1 - Math.pow(0.83, step));
    cursor.lerp(target, 1 - Math.pow(0.82, step));

    const goal = held ? 1 : 0;
    speed =
      (speed + (goal - uniforms.tension.value) * 0.045 * step) *
      Math.pow(0.76, step);
    uniforms.tension.value += speed * step;

    if (
      !held &&
      Math.abs(uniforms.tension.value) < 0.004 &&
      Math.abs(speed) < 0.002
    ) {
      uniforms.tension.value = 0;
      speed = 0;
      delete canvas.dataset.ready;
      last = 0;
      return;
    }

    renderer.render(scene, camera);
    canvas.dataset.ready = "true";
    if (
      cursor.distanceToSquared(target) > 0.000005 ||
      drag.lengthSq() > 0.000004 ||
      Math.abs(uniforms.tension.value - goal) > 0.004 ||
      Math.abs(speed) > 0.002
    ) {
      frame = requestAnimationFrame(render);
    } else {
      last = 0;
    }
  }

  function schedule() {
    if (!frame && visible && !document.hidden)
      frame = requestAnimationFrame(render);
  }
  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    const imageRatio = image.naturalWidth / image.naturalHeight;
    const viewRatio = width / height;
    uniforms.aspect.value = viewRatio;
    uniforms.cover.value.set(
      Math.min(1, viewRatio / imageRatio),
      Math.min(1, imageRatio / viewRatio),
    );
    schedule();
  }
  function pull(event: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    target.set(
      Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)),
      Math.max(0, Math.min(1, 1 - (event.clientY - rect.top) / rect.height)),
    );
    held = true;
    schedule();
  }
  function release() {
    held = false;
    schedule();
  }
  function contextLost() {
    onSlow();
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    last = 0;
    if (visible) schedule();
  });
  const size = new ResizeObserver(resize);
  observer.observe(canvas);
  size.observe(canvas);
  canvas.addEventListener("webglcontextlost", contextLost);
  document.addEventListener("visibilitychange", schedule);

  return {
    pull,
    release,
    dispose() {
      cancelAnimationFrame(frame);
      delete canvas.dataset.ready;
      observer.disconnect();
      size.disconnect();
      canvas.removeEventListener("webglcontextlost", contextLost);
      document.removeEventListener("visibilitychange", schedule);
      texture.dispose();
      material.dispose();
      geometry.dispose();
      renderer.dispose();
    },
  };
}
