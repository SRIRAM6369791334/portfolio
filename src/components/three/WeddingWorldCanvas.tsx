import { useEffect, useRef } from "react";

interface WeddingWorldCanvasProps {
  active: boolean;
}

function trackX(z: number) {
  return Math.sin(z * 0.048) * 2.2;
}

function trackY(z: number) {
  return Math.cos(z * 0.032) * 0.32;
}

export function WeddingWorldCanvas({ active }: WeddingWorldCanvasProps) {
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
            antialias: true,
            powerPreference: "high-performance",
          });
        } catch {
          return;
        }

        const initialWidth = host.clientWidth || window.innerWidth;
        const initialHeight = host.clientHeight || window.innerHeight;
        const initialPR = Math.min(window.devicePixelRatio || 1, 1.75);

        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.setPixelRatio(initialPR);
        renderer.setSize(initialWidth, initialHeight);
        renderer.domElement.className = "world-3d-canvas";
        renderer.domElement.setAttribute("aria-hidden", "true");
        host.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        scene.fog = new THREE.FogExp2(0x0b0908, 0.036);

        const camera = new THREE.PerspectiveCamera(
          50,
          initialWidth / Math.max(1, initialHeight),
          0.1,
          140,
        );
        camera.position.set(trackX(4), trackY(4), 4);

        const disposables: { dispose: () => void }[] = [];

        // Four biome accents along the track: Dawn Gold -> Cinema Crimson-Amber -> Champagne Brass -> Twilight Gold
        const zoneColors = [
          new THREE.Color(0xdfb97c),
          new THREE.Color(0xd27a54),
          new THREE.Color(0xf2d7a7),
          new THREE.Color(0xc99c62),
        ];
        const emberColors = [
          new THREE.Color(0xf4c77a),
          new THREE.Color(0xfa9e64),
          new THREE.Color(0xf7dfb4),
          new THREE.Color(0xdfb97c),
        ];
        const liveArchColor = new THREE.Color().copy(zoneColors[0]);
        const liveEmberColor = new THREE.Color().copy(emberColors[0]);

        // 1. 26 Mandapam portal arches curving along S-track from z = -2 to -126
        const archMat = new THREE.LineBasicMaterial({
          color: zoneColors[0],
          transparent: true,
          opacity: 0.22,
        });
        disposables.push(archMat);

        const archCount = 26;
        for (let i = 0; i < archCount; i++) {
          const z = -2 - i * 4.9;
          const cx = trackX(z);
          const cy = trackY(z);
          const archPoints: InstanceType<typeof THREE.Vector3>[] = [];
          const widthHalf = 3.4;
          const legBottom = -2.25;
          const shoulderY = 0.85;
          const crownY = 2.65;

          archPoints.push(new THREE.Vector3(cx - widthHalf, cy + legBottom, z));
          const steps = 14;
          for (let s = 0; s <= steps; s++) {
            const t = s / steps;
            const angle = Math.PI * (1 - t);
            const px = cx + Math.cos(angle) * widthHalf;
            const py =
              cy +
              shoulderY +
              Math.sin(angle) * (crownY - shoulderY) +
              (s === 0 || s === steps ? 0 : 0.12 * Math.sin(angle * 3));
            archPoints.push(new THREE.Vector3(px, py, z));
          }
          archPoints.push(new THREE.Vector3(cx + widthHalf, cy + legBottom, z));

          const archGeo = new THREE.BufferGeometry().setFromPoints(archPoints);
          disposables.push(archGeo);
          scene.add(new THREE.Line(archGeo, archMat));
        }

        // 2. Continuous perspective track rails (lower horizon rails + upper guide filaments)
        const lowerRailMat = new THREE.LineBasicMaterial({
          color: zoneColors[0],
          transparent: true,
          opacity: 0.3,
        });
        const upperRailMat = new THREE.LineBasicMaterial({
          color: zoneColors[0],
          transparent: true,
          opacity: 0.12,
        });
        disposables.push(lowerRailMat, upperRailMat);

        const railDefs = [
          { offsetX: -3.4, offsetY: -2.25, mat: lowerRailMat },
          { offsetX: 3.4, offsetY: -2.25, mat: lowerRailMat },
          { offsetX: -2.75, offsetY: 2.15, mat: upperRailMat },
          { offsetX: 2.75, offsetY: 2.15, mat: upperRailMat },
        ];

        for (const rail of railDefs) {
          const pts: InstanceType<typeof THREE.Vector3>[] = [];
          for (let z = 4; z >= -128; z -= 1.5) {
            pts.push(
              new THREE.Vector3(
                trackX(z) + rail.offsetX,
                trackY(z) + rail.offsetY,
                z,
              ),
            );
          }
          const railGeo = new THREE.BufferGeometry().setFromPoints(pts);
          disposables.push(railGeo);
          scene.add(new THREE.Line(railGeo, rail.mat));
        }

        // 3. 240 floating brass lamp embers distributed along the full track
        const emberCount = 240;
        const positions = new Float32Array(emberCount * 3);
        const seeds = new Float32Array(emberCount * 3);
        for (let i = 0; i < emberCount; i++) {
          const z = 4 - (i / emberCount) * 130 - Math.random() * 1.2;
          const spreadX = (Math.random() - 0.5) * 9.5;
          const spreadY = (Math.random() - 0.5) * 5.2;
          positions[i * 3] = trackX(z) + spreadX;
          positions[i * 3 + 1] = trackY(z) + spreadY;
          positions[i * 3 + 2] = z;

          seeds[i * 3] = Math.random() * Math.PI * 2;
          seeds[i * 3 + 1] = 0.45 + Math.random() * 0.9;
          seeds[i * 3 + 2] = 18 + Math.random() * 26;
        }

        const dustGeo = new THREE.BufferGeometry();
        dustGeo.setAttribute(
          "position",
          new THREE.BufferAttribute(positions, 3),
        );
        dustGeo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 3));
        disposables.push(dustGeo);

        const dustUniforms = {
          uTime: { value: 0 },
          uPixelRatio: { value: initialPR },
          uTint: { value: liveEmberColor },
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
            varying float vAlpha;
            varying float vWarmth;
            void main() {
              vec3 pos = position;
              float phase = aSeed.x;
              float speed = aSeed.y;
              pos.y += sin(uTime * 0.55 * speed + phase) * 0.24;
              pos.x += cos(uTime * 0.42 * speed + phase) * 0.18;
              vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
              gl_Position = projectionMatrix * mvPos;
              float dist = max(1.2, -mvPos.z);
              gl_PointSize = clamp(aSeed.z * uPixelRatio * (3.2 / dist), 1.5, 18.0);
              float nearFade = smoothstep(0.6, 3.0, -mvPos.z);
              float farFade = 1.0 - smoothstep(18.0, 42.0, -mvPos.z);
              float twinkle = 0.58 + 0.42 * sin(uTime * 1.5 * speed + phase);
              vAlpha = nearFade * farFade * twinkle * 0.85;
              vWarmth = fract(phase);
            }
          `,
          fragmentShader: /* glsl */ `
            uniform vec3 uTint;
            varying float vAlpha;
            varying float vWarmth;
            void main() {
              vec2 uv = gl_PointCoord - 0.5;
              float d = length(uv);
              if (d > 0.5) discard;
              float soft = smoothstep(0.5, 0.05, d);
              float core = smoothstep(0.24, 0.0, d);
              vec3 amber = mix(uTint, vec3(0.98, 0.68, 0.34), vWarmth * 0.45);
              vec3 col = mix(amber, vec3(1.0, 0.96, 0.88), core * 0.55);
              gl_FragColor = vec4(col, soft * vAlpha);
            }
          `,
        });
        disposables.push(dustMat);

        scene.add(new THREE.Points(dustGeo, dustMat));

        const targetPointer = new THREE.Vector2(0, 0);
        const smoothPointer = new THREE.Vector2(0, 0);
        let currentProgress = 0;
        let currentFov = 50;
        const start = performance.now();

        const onPointerMove = (e: PointerEvent) => {
          if (e.pointerType !== "mouse") return;
          const w = window.innerWidth || 1;
          const h = window.innerHeight || 1;
          const nx = e.clientX / w - 0.5;
          const ny = e.clientY / h - 0.5;
          targetPointer.set(nx * 0.85, -ny * 0.55);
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

        const updateBiomeColors = (progress: number) => {
          const scaled = Math.min(2.999, Math.max(0, progress * 3));
          const idx = Math.floor(scaled);
          const frac = scaled - idx;
          liveArchColor.lerpColors(
            zoneColors[idx],
            zoneColors[idx + 1] ?? zoneColors[idx],
            frac,
          );
          liveEmberColor.lerpColors(
            emberColors[idx],
            emberColors[idx + 1] ?? emberColors[idx],
            frac,
          );
          archMat.color.copy(liveArchColor);
          lowerRailMat.color.copy(liveArchColor);
          upperRailMat.color.copy(liveArchColor);
        };

        const render = () => {
          frameId = 0;
          if (disposed || document.hidden) return;

          const maxScroll = Math.max(
            1,
            document.documentElement.scrollHeight - window.innerHeight,
          );
          const targetProgress = Math.min(
            1,
            Math.max(0, window.scrollY / maxScroll),
          );
          const delta = targetProgress - currentProgress;
          currentProgress += delta * 0.085;

          const targetFov = 50 + Math.min(4.5, Math.abs(delta) * 140);
          currentFov += (targetFov - currentFov) * 0.1;
          if (Math.abs(camera.fov - currentFov) > 0.02) {
            camera.fov = currentFov;
            camera.updateProjectionMatrix();
          }

          smoothPointer.lerp(targetPointer, 0.05);
          updateBiomeColors(currentProgress);

          const camZ = 4 - currentProgress * 102;
          const lookZ = camZ - 14;
          camera.position.set(
            trackX(camZ) + smoothPointer.x,
            trackY(camZ) + smoothPointer.y,
            camZ,
          );
          camera.lookAt(trackX(lookZ), trackY(lookZ), lookZ);

          dustUniforms.uTime.value = (performance.now() - start) * 0.001;
          renderer.render(scene, camera);
          frameId = requestAnimationFrame(render);
        };

        const onVisibility = () => {
          if (!document.hidden && !frameId && !disposed) {
            frameId = requestAnimationFrame(render);
          }
        };

        window.addEventListener("pointermove", onPointerMove, {
          passive: true,
        });
        window.addEventListener("resize", onResize, { passive: true });
        document.addEventListener("visibilitychange", onVisibility);
        frameId = requestAnimationFrame(render);

        cleanup = () => {
          cancelAnimationFrame(frameId);
          window.removeEventListener("pointermove", onPointerMove);
          window.removeEventListener("resize", onResize);
          document.removeEventListener("visibilitychange", onVisibility);
          for (const item of disposables) {
            item.dispose();
          }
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

  return <div ref={hostRef} className="world-3d-host" aria-hidden="true" />;
}
