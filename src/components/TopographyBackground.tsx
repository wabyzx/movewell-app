import { type RefObject, useEffect, useRef } from "react";
import { RING_SIZE, RING_TRACK, RING_WAVES } from "./ProgressRing";

/**
 * Topographic contour lines behind a screen that carry on the progress ring (Daily welcome): the
 * ring and the lines are one drawing, a hill with the ring's plateau on top.
 *
 * Use it with `<ProgressRing contours />`, which then draws only its plateau and the track line (the
 * contour its progress line rides). It is a height map: the ring is the steepest hill (lines 16px apart
 * right outside the track, in the ring's exact wobble shape, so the track reads as just one of them),
 * flattening out with distance; across the rest of the screen big slow noise makes its own hills and
 * hollows with closed loops, every 4th line a little stronger. Lines cover the whole screen, lighter
 * far from the ring. Without `anchorRef` (a screen with no ring, e.g. Quick check) it is the landscape
 * alone, at one even strength, spreading out from the middle on load.
 *
 * Decorative only: absolutely inside a `relative` parent, ignores taps (no touch interactions on
 * purpose), hidden from screen readers. Put the screen's content after it (also `relative`).
 *
 * Started from animate-ui's "Topography background", rebuilt for this project like AuroraBackground:
 * - no motion / animate-ui / cn dependencies: one WebGL fragment shader and requestAnimationFrame,
 * - the summit is the ring (`anchorRef`, its 280px box) instead of following the pointer; no ripples,
 * - no 2D canvas fallback: without WebGL (very rare) it draws nothing and the screen still works,
 * - line colour comes from the element's `color` (a palette primitive class, like the ring's washes),
 * - on load the lines spread out from the ring in step with the ring's own fill animation,
 * - reduced motion: one still frame, fully spread.
 */

/** Gap between the first contour lines outside the track (the steepest part of the hill). */
const SPACING = 16;
/** Height of the ring's hill, in lines: steep next to the ring, flattening out after about this many. */
const HILL_LEVELS = 6;
/** Height of the landscape's own hills and hollows, in lines. Enough for closed loops of their own. */
const NOISE_LEVELS = 7;
/** How far out (from the track) the lines reach the full landscape. Inside it they keep the ring's shape. */
const WARP_DISTANCE = 160;
/** Lines far from the ring keep this much of their strength: they cover the whole screen, just lighter. */
const FAR_STRENGTH = 0.75;
/** Spread-out on load, matched to ProgressRing's LOAD_MS / LOAD_DELAY_MS. */
const INTRO_MS = 1800;
const INTRO_DELAY_MS = 250;
/** Drift speed of the noise field. Slow on purpose: it should feel still at a glance. */
const DRIFT = 0.00004;

const PERMUTATION = (() => {
  const table = Array.from({ length: 256 }, (_, i) => i);
  let seed = 1013;
  for (let i = 255; i > 0; i--) {
    seed = (seed * 16807) % 2147483647;
    const j = seed % (i + 1);
    [table[i], table[j]] = [table[j], table[i]];
  }
  return Uint8Array.from(table);
})();

const VERTEX = `
attribute vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }
`;

const glFloat = (n: number) => (Number.isInteger(n) ? `${n}.0` : `${n}`);
// The ring's wobble, the same sum of sines as ProgressRing's ringPath (angle 0 = 3 o'clock, y down).
const WOBBLE = RING_WAVES.map(
  (w) => `f += ${glFloat(w.a)} * sin(${glFloat(w.k)} * th + ${glFloat(w.p)} + ${glFloat(w.w)} * t + lag);`,
).join("\n  ");

const FRAGMENT = `
#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform sampler2D permutation;
uniform vec2 size;
uniform float dpr;
uniform vec2 center;
uniform float t;
uniform float ringScale;
uniform float ring;
uniform float far;
uniform float reach;
uniform float z;
uniform vec3 color;

const float TRACK_R = ${glFloat(RING_TRACK.r)};
const float lag = ${glFloat(RING_TRACK.lag)};
const float SPACING = ${glFloat(SPACING)};
const float HILL_LEVELS = ${glFloat(HILL_LEVELS)};
const float NOISE_LEVELS = ${glFloat(NOISE_LEVELS)};
const float WARP_DISTANCE = ${glFloat(WARP_DISTANCE)};
const float FAR_STRENGTH = ${glFloat(FAR_STRENGTH)};

float perm(float i) {
  return floor(texture2D(permutation, vec2((mod(i, 256.0) + 0.5) / 256.0, 0.5)).r * 255.0 + 0.5);
}
float fade(float x) { return x * x * x * (x * (x * 6.0 - 15.0) + 10.0); }
float grad(float hash, float x, float y, float zz) {
  float h = mod(hash, 16.0);
  float u = h < 8.0 ? x : y;
  float v = h < 4.0 ? y : (h == 12.0 || h == 14.0 ? x : zz);
  return (mod(h, 2.0) == 0.0 ? u : -u) + (mod(floor(h / 2.0), 2.0) == 0.0 ? v : -v);
}
float noise(vec3 p) {
  vec3 cell = mod(floor(p), 256.0);
  vec3 f = p - floor(p);
  float u = fade(f.x);
  float v = fade(f.y);
  float w = fade(f.z);
  float A = perm(cell.x) + cell.y;
  float AA = perm(A) + cell.z;
  float AB = perm(A + 1.0) + cell.z;
  float B = perm(cell.x + 1.0) + cell.y;
  float BA = perm(B) + cell.z;
  float BB = perm(B + 1.0) + cell.z;
  return mix(
    mix(mix(grad(perm(AA), f.x, f.y, f.z), grad(perm(BA), f.x - 1.0, f.y, f.z), u),
        mix(grad(perm(AB), f.x, f.y - 1.0, f.z), grad(perm(BB), f.x - 1.0, f.y - 1.0, f.z), u), v),
    mix(mix(grad(perm(AA + 1.0), f.x, f.y, f.z - 1.0), grad(perm(BA + 1.0), f.x - 1.0, f.y, f.z - 1.0), u),
        mix(grad(perm(AB + 1.0), f.x, f.y - 1.0, f.z - 1.0), grad(perm(BB + 1.0), f.x - 1.0, f.y - 1.0, f.z - 1.0), u), v),
    w);
}

void main() {
  vec2 point = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) / dpr;
  vec2 d = point - center;
  float dist = length(d);
  float th = atan(d.y, d.x);
  float f = 1.0;
  ${WOBBLE}
  // Radius measured in the ring's own shape: near the ring every line is a copy of the track.
  float trackR = TRACK_R * ringScale;
  float rho = dist / f;
  float beyond = max(rho - trackR, 0.0);
  // The ring's hill: a line every SPACING px right outside the track, flattening out further away
  // (lines spread apart, like the reference's flat ground) so the landscape's own hills take over.
  // Without a ring (ring = 0) there is no main hill: only the landscape, at full bend everywhere.
  float hill = ring * HILL_LEVELS * (1.0 - exp(-beyond / (HILL_LEVELS * SPACING)));
  float warp = mix(1.0, smoothstep(0.0, WARP_DISTANCE, beyond), ring);
  // Big, slow noise: a few hills and hollows across the screen, each with its own closed loops.
  float n = noise(vec3(point / 230.0, z)) + noise(vec3(point / 110.0 + 7.3, z * 1.5)) * 0.35;
  float level = hill + n * warp * NOISE_LEVELS;

  float nearest = floor(level + 0.5);
  float slope = length(vec2(dFdx(level), dFdy(level)));
  float pixels = abs(level - nearest) / max(slope, 1e-6);
  bool major = mod(nearest, 4.0) == 0.0;
  float width = (major ? 1.4 : 1.0) * dpr;
  float alpha = clamp(width * 0.5 + 0.5 - pixels, 0.0, 1.0) * (major ? 0.9 : 0.6);

  // The track is drawn by the ring itself; nothing here until half a gap outside it.
  alpha *= mix(1.0, smoothstep(trackR + SPACING * 0.5 - 2.0, trackR + SPACING * 0.5 + 2.0, rho), ring);
  // With a ring: lighter far from it, never gone. Without: one even strength, the far one, all over.
  alpha *= mix(FAR_STRENGTH, 1.0 - (1.0 - FAR_STRENGTH) * smoothstep(trackR, far, dist), ring);
  alpha *= 1.0 - smoothstep(reach - 60.0, reach, dist); // load: spreads out from the ring (or the middle)
  gl_FragColor = vec4(color * alpha, alpha);
}
`;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.warn("TopographyBackground: shader did not compile", gl.getShaderInfoLog(shader));
    return null;
  }
  return shader;
}

type Frame = {
  width: number;
  height: number;
  dpr: number;
  center: [number, number];
  t: number;
  /** Ring box width / RING_SIZE: the ring scales, the lines follow. 0 = no ring, landscape only. */
  ringScale: number;
  /** Distance to the farthest corner. */
  far: number;
  reach: number;
  z: number;
  color: [number, number, number];
};

function createRenderer(gl: WebGLRenderingContext) {
  if (!gl.getExtension("OES_standard_derivatives")) return null;
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  const program = gl.createProgram();
  if (!vertex || !fragment || !program) return null;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  // One triangle that covers the whole canvas.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "position");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, 256, 1, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, PERMUTATION);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const u = (name: string) => gl.getUniformLocation(program, name);
  const uniforms = {
    size: u("size"),
    dpr: u("dpr"),
    center: u("center"),
    t: u("t"),
    ringScale: u("ringScale"),
    ring: u("ring"),
    far: u("far"),
    reach: u("reach"),
    z: u("z"),
    color: u("color"),
  };
  gl.uniform1i(u("permutation"), 0);

  return (f: Frame) => {
    const w = Math.max(1, Math.round(f.width * f.dpr));
    const h = Math.max(1, Math.round(f.height * f.dpr));
    gl.viewport(0, 0, w, h);
    gl.uniform2f(uniforms.size, w, h);
    gl.uniform1f(uniforms.dpr, f.dpr);
    gl.uniform2f(uniforms.center, f.center[0], f.center[1]);
    gl.uniform1f(uniforms.t, f.t);
    gl.uniform1f(uniforms.ringScale, f.ringScale);
    gl.uniform1f(uniforms.ring, f.ringScale > 0 ? 1 : 0);
    gl.uniform1f(uniforms.far, f.far);
    gl.uniform1f(uniforms.reach, f.reach);
    gl.uniform1f(uniforms.z, f.z);
    gl.uniform3f(uniforms.color, ...f.color);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

/** Any CSS colour (here the element's computed `color`) as 0..1 RGB. */
function toRgb(color: string): [number, number, number] {
  const probe = document.createElement("canvas").getContext("2d");
  if (!probe) return [0.5, 0.6, 0.55];
  probe.fillStyle = color;
  probe.fillRect(0, 0, 1, 1);
  const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
  return [r / 255, g / 255, b / 255];
}

const easeOutExpo = (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));

export function TopographyBackground({
  anchorRef,
  className = "",
}: {
  /**
   * The progress ring's box: its centre is the top of the hill, its width sets the ring's scale.
   * Leave out on a screen without the ring (Quick check): landscape only, spreading from the middle.
   */
  anchorRef?: RefObject<HTMLElement | null>;
  /** Position tweaks and the line colour, e.g. `text-deep-green-300` (match the ring's track line). */
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const gl = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false });
    const render = gl ? createRenderer(gl) : null;
    if (!render) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const color = toRgb(getComputedStyle(container).color);
    let width = 0;
    let height = 0;
    let dpr = 1;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2));
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
    };

    // Same clock start as ProgressRing (both start in their mount effect), so the wobble drifts in step.
    const born = performance.now();
    let last = "";
    const draw = (now: number) => {
      if (width === 0 || height === 0) return;
      const anchor = anchorRef?.current;
      if (anchorRef && !anchor) return; // ring not laid out yet
      const box = container.getBoundingClientRect();
      // No ring: a "box" of zero width in the middle of the screen (ringScale 0 = landscape only).
      const a = anchor
        ? anchor.getBoundingClientRect()
        : { left: box.left + width / 2, top: box.top + height / 2, width: 0, height: 0 };
      const cx = a.left + a.width / 2 - box.left;
      const cy = a.top + a.height / 2 - box.top;
      const far = Math.max(
        Math.hypot(cx, cy),
        Math.hypot(width - cx, cy),
        Math.hypot(cx, height - cy),
        Math.hypot(width - cx, height - cy),
      );
      const ringScale = a.width / RING_SIZE;
      const trackR = RING_TRACK.r * ringScale;
      const intro = reduce ? 1 : easeOutExpo(Math.max(0, now - born - INTRO_DELAY_MS) / INTRO_MS);
      const reach = trackR + (far + 60 - trackR) * intro;

      // Reduced motion: redraw only when something actually moved (resize, scroll).
      const key = `${cx}|${cy}|${width}|${height}|${a.width}`;
      if (reduce && key === last) return;
      last = key;
      render({
        width,
        height,
        dpr,
        center: [cx, cy],
        t: reduce ? 0 : (now - born) / 1000,
        ringScale,
        far,
        reach,
        z: reduce ? 0 : (now - born) * DRIFT,
        color,
      });
    };

    resize();
    const observer = new ResizeObserver(() => {
      resize();
      last = "";
    });
    observer.observe(container);

    let raf = 0;
    const loop = (now: number) => {
      draw(now);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [anchorRef]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`.trim()}
    >
      <canvas ref={canvasRef} className="absolute inset-0 size-full" />
    </div>
  );
}
