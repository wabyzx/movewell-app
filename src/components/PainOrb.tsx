import { useEffect, useRef, useState } from "react";

/*
 * PainOrb: the live 3D pain orb from pain-scale/pain-orb.html (Orb study).
 * The shader, the colours and the motion below are copied as they are from that file;
 * only the DOM wiring is new. The colours are the orb's own artwork (a sage → amber → red ramp
 * for 0 to 10), not UI colours, so they live here and not in tokens.json.
 *
 * - value 0 to 10 sets the shape and colour; null means "not chosen yet" (a grey, calm orb).
 * - Changes ease in over a few frames. With prefers-reduced-motion the orb stops spinning
 *   and jumps straight to the new level, as in the original.
 * - Without WebGL it shows a still image of the same level (src/assets/pain-orb/,
 *   made with scripts/pain-orb-still.html: the reduced-motion frame at each level).
 * - Fills its parent: give it a height (e.g. flex-1). The canvas is 1.3x the stage's short side
 *   and spills over its edges, so the glow can sit behind the text above and below.
 */

const TAU = Math.PI * 2;
const C = ["#8FB8A0", "#9DBF95", "#B4C689", "#CDC97B", "#E2C46A", "#EBB159", "#EC984F", "#E57F49", "#D86544", "#C84C3F", "#B3363A"];

function clamp(x: number, a: number, b: number) { return Math.min(b, Math.max(a, x)); }
function hex2rgb(h: string) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
function rgb2hex(c: number[]) { return "#" + c.map((v) => { const s = Math.round(clamp(v, 0, 255)).toString(16); return s.length < 2 ? "0" + s : s; }).join(""); }
function mix(a: string, b: string, f: number) { const A = hex2rgb(a), B = hex2rgb(b); return rgb2hex([A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, A[2] + (B[2] - A[2]) * f]); }
function painColor(p: number) { p = clamp(p, 0, 10); const i = Math.min(9, Math.floor(p)); return mix(C[i], C[i + 1], p - i); }
function rgba(hex: string, a: number) { const c = hex2rgb(hex); return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }
function vec(h: string) { const c = hex2rgb(h); return [c[0] / 255, c[1] / 255, c[2] / 255]; }

/* ───────── The orb: a raymarched, displaced sphere ───────── */
const VS = "attribute vec2 a;void main(){gl_Position=vec4(a,0.0,1.0);}";
const FS = [
  "precision highp float;",
  "uniform vec2 u_res; uniform float u_p; uniform float u_k; uniform float u_rot; uniform float u_time; uniform float u_breath; uniform int u_steps;",
  "uniform vec3 u_deep; uniform vec3 u_mid; uniform vec3 u_alt; uniform vec3 u_rim;",
  "float h3(vec3 p){ p = fract(p*0.3183099 + 0.1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x + p.y + p.z)); }",
  "float h2(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }",
  "float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.0 - 2.0*f);",
  "  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),",
  "             mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }",
  "float spk(vec3 q, float k){ float a = 0.0;",
  "  a += pow(abs(dot(q, vec3(0.0, 0.5257, 0.8507))), k);",
  "  a += pow(abs(dot(q, vec3(0.0, 0.5257, -0.8507))), k);",
  "  a += pow(abs(dot(q, vec3(0.5257, 0.8507, 0.0))), k);",
  "  a += pow(abs(dot(q, vec3(-0.5257, 0.8507, 0.0))), k);",
  "  a += pow(abs(dot(q, vec3(0.8507, 0.0, 0.5257))), k);",
  "  a += pow(abs(dot(q, vec3(-0.8507, 0.0, 0.5257))), k);",
  "  return a; }",
  "vec3 toObj(vec3 p){",
  "  float c = cos(u_rot), s = sin(u_rot);",
  "  p = vec3(c*p.x + s*p.z, p.y, -s*p.x + c*p.z);",
  "  float tx = 0.38 + 0.06*sin(u_time*0.5); float cx = cos(tx), sx = sin(tx);",
  "  return vec3(p.x, cx*p.y - sx*p.z, sx*p.y + cx*p.z); }",
  /* sphere, wobble, twelve lumps, spikes */
  "float sdf(vec3 p){",
  "  float L = length(p); vec3 q = p/max(L, 1e-4);",
  "  float f = u_p/10.0;",
  "  float wob = sin(3.0*q.x + u_time*1.3)*sin(3.0*q.y + u_time*0.9)*sin(3.0*q.z + u_time*1.1);",
  "  float wA = 0.12*smoothstep(0.5, 3.5, u_p)*(1.0 - 0.6*smoothstep(6.0, 9.0, u_p));",
  "  float k = mix(4.0, 28.0, smoothstep(4.0, 10.0, u_p));",
  "  float sA = 0.62*smoothstep(3.5, 10.0, u_p);",
  "  float calm = 1.0 - smoothstep(2.5, 5.0, u_p);",
  "  float R = (0.95 - 0.12*f)*(1.0 + 0.05*calm*sin(u_breath));",
  "  float fA = 0.2*smoothstep(1.0, 6.0, u_p);",
  "  float flow = (n3(q*2.2 + vec3(0.0, u_time*0.35, u_time*0.2)) - 0.5)*fA;",
  "  return L - (R + wA*wob + sA*spk(q, k) + flow);",
  "}",
  /* march through the volume, adding glow where the haze is dense */
  "void main(){",
  "  vec2 uv = (gl_FragCoord.xy*2.0 - u_res)/min(u_res.x, u_res.y);",
  "  vec3 ro = vec3(0.0, 0.0, 4.2), rd = normalize(vec3(uv*0.52, -1.0));",
  "  float RB = (0.95 - 0.12*u_p/10.0)*1.06 + 0.12*smoothstep(0.5, 3.5, u_p) + 0.62*smoothstep(3.5, 10.0, u_p) + 0.18;",
  "  float b = dot(ro, rd), c = dot(ro, ro) - RB*RB, h = b*b - c;",
  "  if (h < 0.0){ gl_FragColor = vec4(0.0); return; }",
  "  h = sqrt(h); float t0 = -b - h, t1 = -b + h;",
  "  float dt = (t1 - t0)/float(u_steps);",
  "  float jit = h2(gl_FragCoord.xy + fract(u_time*7.0)*31.0);",
  "  float t = t0 + dt*jit;",
  "  vec3 col = vec3(0.0); float T = 1.0;",
  "  for (int i = 0; i < 64; i++){",
  "    if (i >= u_steps || T < 0.02) break;",
  "    vec3 op = toObj(ro + rd*t);",
  "    float sd = sdf(op);",
  "    float inside = smoothstep(0.05, -0.16, sd);",
  "    float rim = exp(-abs(sd)*14.0)*smoothstep(0.16, -0.02, sd);",
  "    if (inside + rim > 0.002){",
  "      vec3 w = op*1.7 + vec3(0.0, u_time*0.18, 0.0) + 0.9*vec3(sin(op.y*2.3 + u_time*0.4), sin(op.z*2.1 - u_time*0.3), sin(op.x*2.6 + u_time*0.35));",
  "      float n = 0.65*n3(w) + 0.35*n3(w*2.3 + 7.1);",
  "      float dens = inside*(0.12 + 1.7*n*n) + rim*0.8;",
  "      vec3 e = mix(u_deep, u_mid, smoothstep(0.32, 0.62, n));",
  "      e = mix(e, u_alt, smoothstep(0.56, 0.8, n));",
  "      e = mix(e, u_rim, clamp(rim, 0.0, 1.0)*0.8);",
  "      e += u_alt*exp(-dot(op, op)*5.0)*0.9;",
  "      vec3 sq = op*22.0; vec3 sf = fract(sq) - 0.5;",
  "      float star = step(0.996, h3(floor(sq)))*exp(-dot(sf, sf)*16.0)*inside;",
  "      e += mix(vec3(1.0), u_alt, 0.3)*star*1.6; dens += star*0.6;",
  "      float a = 1.0 - exp(-dens*dt*4.4);",
  "      col += T*a*e; T *= 1.0 - a;",
  "    }",
  "    t += dt;",
  "  }",
  "  float alpha = 1.0 - T;",
  /* a faint clear glass shell with a highlight; it fades out as the spikes grow (3 to 6), because
     the shell's radius grows with them and at high levels it read as a separate circle around the orb */
  "  float shell = 1.0 - smoothstep(3.0, 6.0, u_p);",
  "  vec3 nb = normalize(ro + rd*t0);",
  "  vec3 l = normalize(vec3(-0.5, 0.75, 0.6));",
  "  float fr = pow(1.0 - abs(dot(rd, nb)), 3.0);",
  "  float shA = fr*0.32*(0.5 + 0.5*u_k)*shell;",
  "  vec3 sc = mix(u_rim, vec3(1.0), 0.4);",
  "  col = sc*shA + col*(1.0 - shA); alpha = shA + alpha*(1.0 - shA);",
  "  float sp = (pow(max(dot(reflect(rd, nb), l), 0.0), 36.0)*0.75 + pow(max(dot(reflect(rd, nb), l), 0.0), 5.0)*0.06)*shell;",
  "  col += vec3(sp); alpha = min(1.0, alpha + sp);",
  "  col += (h2(gl_FragCoord.xy*1.37) - 0.5)*0.07*alpha;",
  "  gl_FragColor = vec4(max(col, 0.0), alpha);",
  "}",
].join("\n");

function orbColors(p: number, k: number) {
  const grey = ["#5E6461", "#A9AEAA", "#C9CDC9", "#EEF0EC"];
  const hot = [mix(painColor(p), "#101820", 0.45), painColor(p), mix(painColor(clamp(p + 2.5, 0, 10)), "#ffffff", 0.2), mix(painColor(Math.max(0, p - 1.5)), "#ffffff", 0.45)];
  return hot.map((c, i) => mix(grey[i], c, k));
}

type Clock = { rot: number; time: number; breath: number };
function clock(): Clock { return { rot: 0.6, time: 0, breath: 1.57 }; }
/* Motion speeds up to level 6, then slows from 7 to 10 so the top feels heavy, not frantic. */
function speed(p: number) { return p <= 6 ? p / 10 : 0.6 - (0.45 * (p - 6)) / 4; }
function advance(S: Clock, p: number, dt: number) {
  const f = speed(p), heavy = p > 6 ? 1 - (0.35 * (p - 6)) / 4 : 1;
  S.rot += dt * (0.25 + 0.95 * f) * heavy;
  S.time += dt * (0.6 + 0.9 * f) * heavy;
  S.breath += (dt * TAU) / 5.5;
}

type Renderer = { canvas: HTMLCanvasElement; size(w: number, h: number): void; render(p: number, k: number, S: Clock): void };

function makeRenderer(canvas: HTMLCanvasElement, opts: { dpr?: number; steps?: number; preserve?: boolean } = {}): Renderer | null {
  const dpr = opts.dpr || Math.min(2, window.devicePixelRatio || 1);
  const steps = opts.steps || 44;
  let gl: WebGLRenderingContext | null = null;
  try { gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: true, alpha: true, preserveDrawingBuffer: !!opts.preserve }); } catch { /* no WebGL */ }
  if (!gl) return null;
  const g = gl;
  const sh = (type: number, src: string) => { const s = g.createShader(type)!; g.shaderSource(s, src); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) { console.warn(g.getShaderInfoLog(s)); return null; } return s; };
  const vs = sh(g.VERTEX_SHADER, VS), fs = sh(g.FRAGMENT_SHADER, FS);
  if (!vs || !fs) return null;
  const pr = g.createProgram()!; g.attachShader(pr, vs); g.attachShader(pr, fs); g.linkProgram(pr);
  if (!g.getProgramParameter(pr, g.LINK_STATUS)) return null;
  g.useProgram(pr);
  const buf = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, buf);
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  const loc = g.getAttribLocation(pr, "a"); g.enableVertexAttribArray(loc); g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0);
  const u: Record<string, WebGLUniformLocation | null> = {};
  ["u_res", "u_p", "u_k", "u_rot", "u_time", "u_breath", "u_steps", "u_deep", "u_mid", "u_alt", "u_rim"].forEach((n) => { u[n] = g.getUniformLocation(pr, n); });
  return {
    canvas,
    size(w, h) {
      const W = Math.max(1, Math.round(w * dpr)), H = Math.max(1, Math.round(h * dpr));
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    },
    render(p, k, S) {
      g.viewport(0, 0, canvas.width, canvas.height);
      g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
      g.uniform2f(u.u_res, canvas.width, canvas.height);
      g.uniform1f(u.u_p, p); g.uniform1f(u.u_k, k);
      g.uniform1f(u.u_rot, S.rot); g.uniform1f(u.u_time, S.time); g.uniform1f(u.u_breath, S.breath); g.uniform1i(u.u_steps, steps);
      const c = orbColors(p, k);
      ["u_deep", "u_mid", "u_alt", "u_rim"].forEach((n, i) => { const v = vec(c[i]); g.uniform3f(u[n], v[0], v[1], v[2]); });
      g.drawArrays(g.TRIANGLES, 0, 3);
    },
  };
}

/** Draws one still frame (the reduced-motion frame) into a canvas. Used by scripts/pain-orb-still.html. */
export function drawPainOrbStill(canvas: HTMLCanvasElement, value: number | null, sizePx: number) {
  const r = makeRenderer(canvas, { dpr: 1, steps: 52, preserve: true });
  if (!r) return false;
  r.size(sizePx, sizePx);
  r.render(value ?? 0, value == null ? 0 : 1, clock());
  return true;
}

/* Still images for browsers without WebGL: unset.png and 0.png to 10.png */
const STILLS = import.meta.glob("../assets/pain-orb/*.png", { eager: true, import: "default" }) as Record<string, string>;
function stillFor(value: number | null) {
  return STILLS[`../assets/pain-orb/${value == null ? "unset" : Math.round(clamp(value, 0, 10))}.png`];
}

/* One renderer per canvas, so React's dev double-mount reuses the same WebGL context */
const renderers = new WeakMap<HTMLCanvasElement, Renderer | null>();

export function PainOrb({ value, className = "" }: { value: number | null; className?: string }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const shadowRef = useRef<HTMLSpanElement>(null);
  const valueRef = useRef(value);
  const [hasWebGL, setHasWebGL] = useState(true);

  useEffect(() => { valueRef.current = value; }, [value]);

  useEffect(() => {
    const stage = stageRef.current!, cv = canvasRef.current!, shadow = shadowRef.current!;
    if (!renderers.has(cv)) renderers.set(cv, makeRenderer(cv, { dpr: Math.min(1.25, window.devicePixelRatio || 1), steps: 52 }));
    const orb = renderers.get(cv) ?? null;
    if (!orb) setHasWebGL(false);

    const motion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    let reduce = !!motion?.matches;
    const onMotion = () => { reduce = !!motion?.matches; dirty = true; };
    motion?.addEventListener?.("change", onMotion);

    const v0 = valueRef.current;
    const state = { p: v0 ?? 0, k: v0 == null ? 0 : 1, S: clock(), last: null as number | null };
    let dirty = true;

    function fitStage() {
      const r = stage.getBoundingClientRect(), base = Math.min(r.width, r.height), side = base * 1.3;
      cv.style.width = side + "px"; cv.style.height = side + "px";
      cv.style.left = (r.width - side) / 2 + "px"; cv.style.top = (r.height - side) / 2 + "px";
      shadow.style.top = r.height / 2 + base * 0.36 + "px";
      if (orb) orb.size(side, side);
      dirty = true;
    }
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(fitStage) : null;
    ro?.observe(stage);
    fitStage();

    let raf = 0;
    function frame(now: number) {
      const t = now / 1000;
      let dt = state.last == null ? 0 : Math.min(0.05, t - state.last);
      state.last = t;
      if (reduce) dt = 0;
      const v = valueRef.current;
      const target = v == null ? 0 : clamp(v, 0, 10), kt = v == null ? 0 : 1;
      const pb = state.p, kb = state.k;
      if (reduce || !orb) { state.p = target; state.k = kt; }
      else {
        state.p += (target - state.p) * 0.12; if (Math.abs(target - state.p) < 0.002) state.p = target;
        state.k += (kt - state.k) * 0.12; if (Math.abs(kt - state.k) < 0.002) state.k = kt;
      }
      if (state.p !== pb || state.k !== kb) dirty = true;
      const col = mix("#B9BEBA", painColor(state.p), state.k);
      shadow.style.background = rgba(mix(col, "#1F2321", 0.4), 0.55);
      advance(state.S, state.p, dt);
      // When still (reduced motion), the frame only changes with the level or size: skip identical redraws.
      if (orb && (dt > 0 || dirty)) orb.render(state.p, state.k, state.S);
      dirty = false;
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      motion?.removeEventListener?.("change", onMotion);
    };
  }, []);

  return (
    <div ref={stageRef} aria-hidden="true" className={`pointer-events-none relative [container-type:size] ${className}`}>
      <span
        ref={shadowRef}
        className="absolute left-1/2 h-[22px] w-[56%] -translate-x-1/2 rounded-full opacity-50 blur-[10px]"
      />
      <canvas ref={canvasRef} className={`absolute block ${hasWebGL ? "" : "hidden"}`} />
      {!hasWebGL && (
        <img
          src={stillFor(value)}
          alt=""
          className="absolute top-1/2 left-1/2 block size-[calc(min(100cqw,100cqh)*1.3)] max-w-none -translate-1/2"
        />
      )}
    </div>
  );
}
