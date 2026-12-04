import { useEffect, useRef } from "react";

interface HeroAmbienceCanvasProps {
  active: boolean;
}

export function HeroAmbienceCanvas({ active }: HeroAmbienceCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!active || !host) return;

    const coarse = matchMedia("(pointer: coarse)").matches;
    if (coarse) return;

    let disposed = false;
    let frameId = 0;
    let cleanup: (() => void) | undefined;

    void import("three")
      .then((THREE) => {
        if (disposed || !host) return;

        let renderer: InstanceType<typeof THREE.WebGLRenderer>;
        try {
          renderer = new THREE.WebGLRenderer({
            alpha: true,
            antialias: false,
            powerPreference: "high-performance",
          });
        } catch {
          return;
        }

        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
        renderer.setSize(host.clientWidth || window.innerWidth, host.clientHeight || window.innerHeight);
        renderer.domElement.className = "hero-3d-canvas";
        renderer.domElement.setAttribute("aria-hidden", "true");
        host.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(
          48,
          (host.clientWidth || 1) / (host.clientHeight || 1),
          0.1,
          50,
        );
        camera.position.z = 6;

        // Warm volumetric golden light veil reacting subtly to pointer
        const veilGeo = new THREE.PlaneGeometry(16, 10);
        const veilUniforms = {
          uTime: { value: 0 },
          uMouse: { value: new THREE.Vector2(0.58, 0.44) },
        };
        const veilMat = new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          uniforms: veilUniforms,
          vertexShader: /* glsl */ `
            varying vec2 vUv;
            void main() {
              vUv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `,
          fragmentShader: /* glsl */ `
            uniform float uTime;
            uniform vec2 uMouse;
            varying vec2 vUv;
            void main() {
              vec2 delta = vUv - uMouse;
              delta.x *= 1.35;
              float glow = exp(-dot(delta, delta) * 6.2);
              float ray = sin(vUv.x * 5.0 + vUv.y * 3.0 - uTime * 0.35) * 0.5 + 0.5;
              float sunbeam = smoothstep(0.15, 0.95, vUv.y) * ray * 0.045;
              vec3 gold = vec3(0.88, 0.68, 0.34);
              float alpha = glow * 0.2 + sunbeam;
              gl_FragColor = vec4(gold, alpha);
            }
          `,
        });
        const veil = new THREE.Mesh(veilGeo, veilMat);
        veil.position.z = -1.5;
        scene.add(veil);

        // Sacred temple lamp embers / golden dust motes
        const count = 88;
        const positions = new Float32Array(count * 3);
        const seeds = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
          positions[i * 3] = (Math.random() - 0.5) * 11;
          positions[i * 3 + 1] = (Math.random() - 0.5) * 6.5;
          positions[i * 3 + 2] = (Math.random() - 0.5) * 3.5;
          seeds[i * 3] = Math.random() * Math.PI * 2;
          seeds[i * 3 + 1] = 0.35 + Math.random() * 0.9;
          seeds[i * 3 + 2] = 16 + Math.random() * 28;
        }
        const dustGeo = new THREE.BufferGeometry();
        dustGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        dustGeo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 3));

        const dustUniforms = {
          uTime: { value: 0 },
          uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.75) },
          uParallax: { value: new THREE.Vector2(0, 0) },
        };

        const dustMat = new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          uniforms: dustUniforms,
          vertexShader: /* glsl */ `
            attribute vec3 aSeed;
            uniform float uTime;
            uniform float uPixelRatio;
            uniform vec2 uParallax;
            varying float vAlpha;
            varying float vWarmth;
            void main() {
              vec3 pos = position;
              float phase = aSeed.x;
              float speed = aSeed.y;
              pos.y = mod(pos.y + uTime * 0.16 * speed + 3.25, 6.5) - 3.25;
              pos.x += sin(uTime * 0.42 * speed + phase) * 0.28 + uParallax.x * (0.25 + pos.z * 0.08);
              pos.y += uParallax.y * (0.18 + pos.z * 0.06);
              vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
              gl_Position = projectionMatrix * mvPos;
              gl_PointSize = aSeed.z * uPixelRatio * (1.0 / max(1.0, -mvPos.z));
              float edgeFade = smoothstep(3.25, 2.2, abs(pos.y));
              float twinkle = 0.55 + 0.45 * sin(uTime * 1.4 * speed + phase);
              vAlpha = edgeFade * twinkle * 0.78;
              vWarmth = fract(phase);
            }
          `,
          fragmentShader: /* glsl */ `
            varying float vAlpha;
            varying float vWarmth;
            void main() {
              vec2 uv = gl_PointCoord - 0.5;
              float d = length(uv);
              if (d > 0.5) discard;
              float soft = smoothstep(0.5, 0.05, d);
              float core = smoothstep(0.24, 0.0, d);
              vec3 amber = mix(vec3(0.94, 0.78, 0.48), vec3(0.98, 0.62, 0.24), vWarmth);
              vec3 col = mix(amber, vec3(1.0, 0.96, 0.86), core * 0.5);
              gl_FragColor = vec4(col, soft * vAlpha);
            }
          `,
        });

        const particles = new THREE.Points(dustGeo, dustMat);
        scene.add(particles);

        const targetPointer = new THREE.Vector2(0, 0);
        const targetMouseUv = new THREE.Vector2(0.58, 0.44);
        let visible = true;
        const start = performance.now();

        const onPointerMove = (e: PointerEvent) => {
          if (e.pointerType !== "mouse") return;
          const rect = host.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const nx = (e.clientX - rect.left) / rect.width;
          const ny = (e.clientY - rect.top) / rect.height;
          targetPointer.set((nx - 0.5) * 1.1, -(ny - 0.5) * 0.8);
          targetMouseUv.set(nx, 1 - ny);
        };

        const onResize = () => {
          if (!host) return;
          const w = host.clientWidth || window.innerWidth;
          const h = host.clientHeight || window.innerHeight;
          const pr = Math.min(window.devicePixelRatio || 1, 1.75);
          camera.aspect = w / Math.max(1, h);
          camera.updateProjectionMatrix();
          renderer.setPixelRatio(pr);
          renderer.setSize(w, h);
          dustUniforms.uPixelRatio.value = pr;
        };

        const observer = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          if (visible && !frameId && !disposed) {
            frameId = requestAnimationFrame(render);
          }
        });
        observer.observe(host);

        const render = () => {
          frameId = 0;
          if (disposed || !visible) return;
          const t = (performance.now() - start) * 0.001;
          veilUniforms.uTime.value = t;
          dustUniforms.uTime.value = t;
          dustUniforms.uParallax.value.lerp(targetPointer, 0.05);
          veilUniforms.uMouse.value.lerp(targetMouseUv, 0.06);
          camera.position.x += (targetPointer.x * 0.18 - camera.position.x) * 0.04;
          camera.position.y += (targetPointer.y * 0.12 - camera.position.y) * 0.04;
          camera.lookAt(0, 0, 0);
          renderer.render(scene, camera);
          frameId = requestAnimationFrame(render);
        };

        window.addEventListener("pointermove", onPointerMove, { passive: true });
        window.addEventListener("resize", onResize, { passive: true });
        frameId = requestAnimationFrame(render);

        cleanup = () => {
          cancelAnimationFrame(frameId);
          observer.disconnect();
          window.removeEventListener("pointermove", onPointerMove);
          window.removeEventListener("resize", onResize);
          veilGeo.dispose();
          veilMat.dispose();
          dustGeo.dispose();
          dustMat.dispose();
          renderer.dispose();
          renderer.domElement.remove();
        };
      })
      .catch(() => {});

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      cleanup?.();
    };
  }, [active]);

  return <div ref={hostRef} className="hero-3d-host" aria-hidden="true" />;
}
