import {
  LinearFilter,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Texture,
  Vector2,
  WebGLRenderer,
} from "three";

export function mountSilk(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  onSlow: () => void,
) {
  const renderer = new WebGLRenderer({
    canvas,
    alpha: false,
    antialias: false,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.15));
  const texture = new Texture(image);
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  const pointer = new Vector2(0.68, 0.5);
  const target = pointer.clone();
  const material = new ShaderMaterial({
    uniforms: {
      photo: { value: texture },
      cursor: { value: pointer },
      strength: { value: 0 },
      cover: { value: new Vector2(1, 1) },
    },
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
      uniform vec2 cover;
      uniform float strength;
      void main() {
        vec2 delta = pos - cursor;
        float distanceToCursor = length(delta);
        float envelope = exp(-6.2 * distanceToCursor) * strength;
        float fold = sin(delta.x * 17.0 - delta.y * 9.0) * envelope;
        float edge = smoothstep(0.0, 0.12, min(min(pos.x, 1.0-pos.x), min(pos.y, 1.0-pos.y)));
        vec2 warped = (pos - 0.5 + vec2(fold * 0.025, fold * 0.034) * edge) * cover + 0.5;
        vec4 color = texture2D(photo, clamp(warped, 0.0, 1.0));
        color.rgb *= 1.0 + fold * edge * 0.1;
        gl_FragColor = color;
        #include <colorspace_fragment>
      }
    `,
  });
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 2);
  const geometry = new PlaneGeometry(2, 2);
  scene.add(new Mesh(geometry, material));
  const section = canvas.closest("section");
  if (!section) {
    renderer.dispose();
    texture.dispose();
    material.dispose();
    geometry.dispose();
    return;
  }
  let frame = 0;
  let visible = true;
  let interacting = false;
  let slowFrames = 0;
  let last = 0;

  function render(now: number) {
    frame = 0;
    if (document.hidden || !visible) return;
    if (last && now - last > 29) slowFrames++;
    else slowFrames = Math.max(0, slowFrames - 1);
    if (slowFrames >= 9) {
      onSlow();
      return;
    }
    last = now;
    pointer.lerp(target, 0.13);
    const strength = material.uniforms.strength;
    strength.value += ((interacting ? 1 : 0) - strength.value) * 0.125;
    renderer.render(scene, camera);
    if (interacting) canvas.dataset.ready = "true";
    if (
      pointer.distanceToSquared(target) > 0.00001 ||
      Math.abs(strength.value - (interacting ? 1 : 0)) > 0.003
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
    material.uniforms.cover.value.set(
      Math.min(1, viewRatio / imageRatio),
      Math.min(1, imageRatio / viewRatio),
    );
    schedule();
  }
  function move(event: PointerEvent) {
    if (event.pointerType !== "mouse") return;
    const rect = canvas.getBoundingClientRect();
    target.set(
      (event.clientX - rect.left) / rect.width,
      1 - (event.clientY - rect.top) / rect.height,
    );
    interacting = true;
    schedule();
  }
  function leave() {
    interacting = false;
    schedule();
  }
  function contextLost(event: Event) {
    event.preventDefault();
    onSlow();
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    last = 0;
    if (visible) schedule();
  });
  const size = new ResizeObserver(resize);
  observer.observe(section);
  size.observe(canvas);
  section.addEventListener("pointermove", move);
  section.addEventListener("pointerleave", leave);
  canvas.addEventListener("webglcontextlost", contextLost);
  document.addEventListener("visibilitychange", schedule);
  return () => {
    cancelAnimationFrame(frame);
    delete canvas.dataset.ready;
    observer.disconnect();
    size.disconnect();
    section.removeEventListener("pointermove", move);
    section.removeEventListener("pointerleave", leave);
    canvas.removeEventListener("webglcontextlost", contextLost);
    document.removeEventListener("visibilitychange", schedule);
    texture.dispose();
    material.dispose();
    geometry.dispose();
    renderer.dispose();
  };
}
