import { useEffect, useRef } from 'react';

export interface BurnTransitionProps {
  /** Starts the outward fire-burn reveal when true. */
  active: boolean;
  /** Duration of the outward burn across the viewport in ms. Defaults to 1650. */
  durationMs?: number;
  /** Optional viewport-relative origin coordinates { x, y } in px. Defaults to screen center. */
  origin?: { x: number; y: number } | null;
  /** Fire ramp from coolest to hottest: [deep, flame, bright, core]. */
  colors?: [string, string, string, string];
  /** Warm glow colour trailing the burning edge. */
  glow?: string;
  /** Solid colour of the unburned veil matching the preloader surface. */
  veilColor?: string;
  /** Secondary subtle radial hearth tint baked into the unburned veil for seamless handoff. */
  hearthTint?: string;
  /** Fired right after the first frame is painted so the underlying solid preloader can hide with zero flicker. */
  onFirstFrame?: () => void;
  /** Fired once the fire has completely cleared the farthest corner of the screen. */
  onComplete?: () => void;
  className?: string;
}

function rgb(hex: string, fallback: [number, number, number]): [number, number, number] {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec((hex || '').trim());
  if (!m) return fallback;
  let h = m[1];
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  const n = parseInt(h, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

const rgba = (c: [number, number, number], a: number) =>
  `rgba(${Math.round(c[0] * 255)}, ${Math.round(c[1] * 255)}, ${Math.round(c[2] * 255)}, ${a})`;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const sstep = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

const VERT = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }';

/**
 * Adapted WebGL fire-burn page reveal shader (derived from BurnConfirm):
 * - Exterior (e >= 0.0): opaque dark preloader veil (#140705) with scorched edge, heat flare, and rising ash.
 * - Interior (e < 0.0): transparent opening revealing the live page underneath, framed by climbing flames,
 *   luminous saffron/gold rim, and drifting sparks/embers (premultiplied alpha output for clean compositing).
 */
const FRAG = `
precision highp float;
uniform vec2 u_res;
uniform vec2 u_org;
uniform float u_s;
uniform float u_t;
uniform float u_r;
uniform float u_heat;
uniform float u_fl;
uniform float u_seed;
uniform vec3 u_c0;
uniform vec3 u_c1;
uniform vec3 u_c2;
uniform vec3 u_c3;
uniform vec3 u_glow;
uniform vec3 u_veil;
uniform vec3 u_hearth;

float hash(vec2 p){
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

float fbm(vec2 p){
  float a = 0.5, s = 0.0;
  for (int i = 0; i < 4; i++) {
    s += a * noise(p);
    p = p * 2.03 + vec2(17.1, 9.2);
    a *= 0.5;
  }
  return s / 0.9375;
}

float speck(vec2 q, float sc, float sp, float sd, float dens, out float r2){
  vec2 g = q * sc + vec2(sin(u_t * 0.6 + sd) * 0.2, u_t * sp) + sd * 13.7;
  vec2 c = floor(g);
  vec2 f = fract(g) - 0.5;
  float r = hash(c + sd);
  r2 = hash(c * 1.7 + sd + 5.3);
  vec2 o = (vec2(hash(c + 1.3), hash(c + 7.9)) - 0.5) * 0.6;
  float sz = mix(0.045, 0.21, r2 * r2);
  float an = r * 6.2832 + u_t * (r2 - 0.5) * 2.0;
  vec2 v = f - o;
  v = mat2(cos(an), -sin(an), sin(an), cos(an)) * v;
  float chip = length(v * vec2(1.0, 1.0 + 0.7 * r)) +
    0.16 * sz * sin(atan(v.y, v.x) * (2.0 + floor(r2 * 3.0)) + r * 21.0);
  float m = 1.0 - smoothstep(sz * 0.35, sz, chip);
  return m * step(r, dens);
}

void main(){
  vec2 px = vec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y);
  vec2 q = (px - u_org) / u_s;
  vec2 qs = q * vec2(0.86, 1.0);
  float d = length(qs);
  vec2 dir = qs / max(d, 1e-4);
  float pxs = 1.0 / u_s;

  float lob = fbm(dir * 1.75 + u_seed + vec2(u_r * 0.85, -u_r * 0.48));
  float det = fbm(q * 7.2 + u_seed * 1.7 + vec2(0.0, u_t * 0.04));
  float fine = noise(q * 46.0 + 3.1 + u_t * 0.45);
  float grow = smoothstep(0.0, 0.09, u_r);
  float edge = u_r * (1.0 + 0.32 * (lob - 0.47)) + grow * (0.08 * (det - 0.47) + 0.013 * (fine - 0.5));
  float e = d - edge;
  float down = smoothstep(-0.3, 0.65, dir.y);
  vec3 hot = u_c3;
  vec3 amber = mix(u_c1, u_c2, 0.58);

  if (e < 0.0) {
    // Burned interior: transparent so the live page shows through, with glowing rim, flames & embers
    float t = -e;
    float wob = fbm(q * 5.2 + vec2(u_seed, u_t * 0.38));
    float wh = (0.008 + 0.026 * wob) * (0.55 + 1.05 * down) * grow;
    float f = t < wh ? 1.0 : exp(-(t - wh) / (0.016 + 0.022 * lob));

    vec3 rimCol = mix(u_glow * 0.65, u_c0, smoothstep(0.05, 0.32, f));
    rimCol = mix(rimCol, u_c1, smoothstep(0.30, 0.58, f));
    rimCol = mix(rimCol, amber, smoothstep(0.56, 0.80, f));
    rimCol = mix(rimCol, mix(hot, vec3(1.0), 0.5), smoothstep(0.80, 0.97, f));
    float rimA = smoothstep(0.04, 0.72, f) * grow;

    // Climbing flames licking inward along the lower burning rim
    float cn = fbm(vec2(q.x * 6.2 + u_seed, u_t * 0.52));
    float hF = (0.04 + 0.36 * u_r) * (0.05 + 2.2 * cn * cn);
    float lick = fbm(vec2(q.x * 7.5 + u_seed, q.y * 4.2 + u_t * 1.45));
    float lick2 = fbm(vec2(q.x * 15.0, q.y * 7.0 + u_t * 2.3));
    float fl = (1.0 - t / max(hF, 1e-3)) * 0.92 + (lick - 0.5) * 1.25 + (lick2 - 0.5) * 0.25;
    fl = clamp(fl, 0.0, 1.0) * down * u_fl;

    vec3 flameCol = mix(u_c0, u_c1, smoothstep(0.04, 0.28, fl));
    flameCol = mix(flameCol, amber, smoothstep(0.22, 0.44, fl));
    flameCol = mix(flameCol, mix(hot, vec3(1.0), 0.55), smoothstep(0.38, 0.58, fl));
    float flameA = smoothstep(0.05, 0.34, fl);

    vec3 col = mix(rimCol, flameCol, flameA * (1.0 - smoothstep(0.88, 1.0, f) * 0.5));
    float a = clamp(max(rimA, flameA * 0.92), 0.0, 1.0);

    // Floating golden embers trailing behind the firefront over the revealed Hero
    float up = 1.0 - down;
    float dens = u_fl * exp(-t / 0.11) * (0.14 + 1.15 * up * up);
    float r2;
    float m1 = speck(q, 28.0, 0.28, 1.0, dens * 1.25, r2);
    vec3 emb1 = mix(u_c2, hot, r2);
    float ea1 = m1 * (0.65 + 0.35 * sin(u_t * 3.5 + r2 * 40.0));
    col = mix(col, emb1, ea1);
    a = max(a, ea1 * 0.95);

    float m2 = speck(q, 52.0, 0.42, 2.0, dens * 0.95, r2);
    vec3 emb2 = mix(u_c1, u_c2, r2);
    col = mix(col, emb2, m2 * 0.85);
    a = max(a, m2 * 0.85);

    // Output premultiplied alpha so bright flames & sparks glow cleanly over light/pastel surfaces
    gl_FragColor = vec4(col * a, a);
  } else {
    // Unburned exterior: opaque royal espresso veil with soft hearth radial tint
    vec2 npos = (px / u_res) - vec2(0.5, 0.48);
    float hd = length(npos * vec2(1.15, 1.0));
    vec3 base = mix(u_hearth, u_veil, smoothstep(0.0, 0.62, hd));

    vec3 col = base;

    // Warm smoke plume drifting above the fire
    float pl = fbm(vec2(q.x * 3.2 + u_seed, q.y * 2.2 + u_t * 0.6));
    float pla = grow * u_fl * smoothstep(0.38, 0.76, pl) * exp(-e / 0.13) * (1.0 - down) * 0.38;
    vec3 plc = mix(u_c0, u_glow, 0.35 + 0.4 * noise(q * 4.0 + u_t * 0.25));
    col = mix(col, plc, pla);

    // Scorched gold-charred band just ahead of the burn line
    float sc = grow * 0.85 * smoothstep(0.0, 0.006, e) * exp(-e / (0.055 + 0.04 * lob)) * (0.55 + 0.65 * det);
    sc = clamp(sc, 0.0, 0.95);
    vec3 scc = mix(vec3(0.04, 0.015, 0.008), mix(u_c0, u_c2, 0.42), smoothstep(0.0, 0.08, e) * det);
    col = mix(col, scc, sc);

    // Golden-white heat wash right ahead of the fire
    float bw = 0.018 + 0.013 * det;
    float bl = exp(-e / bw) * grow;

    // Initial ignition flare over the brass handi crest before the hole opens
    float ang = atan(q.x, q.y);
    float dp = length(vec2(qs.x + 0.02 * sin(q.y * 26.0 - u_t * 7.0) * u_heat, qs.y * (qs.y < 0.0 ? 0.55 : 1.1)));
    float pw = 0.014 + 0.13 * u_heat * (0.75 + 0.5 * fbm(vec2(q.x * 6.0, q.y * 5.0 + u_t * 1.8)));
    float pre = u_heat * (1.0 - grow) * (1.0 - smoothstep(pw * 0.35, pw, dp));
    float tint = u_heat * (1.0 - grow) * (1.0 - smoothstep(pw * 0.75, pw * 1.5, dp)) * 0.55;
    vec3 tc = mix(u_c1, u_c2, 0.5 + 0.45 * sin(ang * 3.0 + u_t));
    col = mix(col, tc, tint);

    float w = clamp(max(bl * 0.92, pre), 0.0, 1.0);
    col = mix(col, mix(u_c2, hot, 0.68), w);

    // Warm copper halo & crisp glowing char edge
    float halo = exp(-e / 0.013) * 0.55 * grow;
    col = mix(col, mix(u_c1, hot, 0.45 * det), halo);
    float line = (1.0 - smoothstep(0.0, 2.0 * pxs, abs(e - 1.2 * pxs))) * grow * 0.92;
    vec3 lc = mix(u_c2, hot, step(0.45, noise(q * 26.0 + u_seed)));
    col = mix(col, lc, line);

    // Glowing ash flecks thrown upward onto the unburned veil
    float up = 1.0 - down;
    float dens = clamp(grow * u_fl * exp(-e / (0.04 + 0.07 * u_r)) * up * up * 2.1, 0.0, 0.85);
    float r2;
    float m1 = speck(q, 24.0, 0.32, 4.0, dens, r2);
    vec3 ac1 = mix(vec3(0.24, 0.12, 0.04), mix(u_c2, hot, 0.55), r2 * r2);
    col = mix(col, ac1, m1);

    float m2 = speck(q, 40.0, 0.44, 5.0, dens * 0.9, r2);
    vec3 ac2 = mix(u_c1 * 0.6, u_c2, r2 * r2);
    col = mix(col, ac2, m2);

    gl_FragColor = vec4(col, 1.0);
  }
}
`;

const DEFAULT_COLORS: [string, string, string, string] = [
  '#5A0B10',
  '#DF551B',
  '#F4B942',
  '#FFF7DF',
];

export function BurnTransition({
  active,
  durationMs = 1650,
  origin,
  colors = DEFAULT_COLORS,
  glow = '#B84214',
  veilColor = '#140705',
  hearthTint = '#2A0F0A',
  onFirstFrame,
  onComplete,
  className = '',
}: BurnTransitionProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const configRef = useRef({
    origin,
    colors,
    glow,
    veilColor,
    hearthTint,
    onFirstFrame,
    onComplete,
  });
  configRef.current = {
    origin,
    colors,
    glow,
    veilColor,
    hearthTint,
    onFirstFrame,
    onComplete,
  };

  useEffect(() => {
    if (!active) return;
    const cfg = configRef.current;
    const canvas = canvasRef.current;
    if (!canvas) {
      cfg.onComplete?.();
      return;
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      cfg.onFirstFrame?.();
      cfg.onComplete?.();
      return;
    }

    let dead = false;
    let rafId = 0;
    let firstFrameSent = false;
    let gl: WebGLRenderingContext | null = null;
    let ctx2d: CanvasRenderingContext2D | null = null;
    let program: WebGLProgram | null = null;
    let buffer: WebGLBuffer | null = null;
    const uni: Record<string, WebGLUniformLocation | null> = {};

    const c0 = rgb(cfg.colors[0], [0.35, 0.04, 0.06]);
    const c1 = rgb(cfg.colors[1], [0.87, 0.33, 0.11]);
    const c2 = rgb(cfg.colors[2], [0.96, 0.73, 0.26]);
    const c3 = rgb(cfg.colors[3], [1.0, 0.97, 0.87]);
    const gw = rgb(cfg.glow, [0.72, 0.26, 0.08]);
    const veil = rgb(cfg.veilColor, [0.08, 0.03, 0.02]);
    const hearth = rgb(cfg.hearthTint, [0.16, 0.06, 0.04]);
    const veilHex = cfg.veilColor;
    const initOrigin = cfg.origin;
    const seed = 3.7;

    try {
      gl = canvas.getContext('webgl', {
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        powerPreference: 'low-power',
      });
      if (gl) {
        const compile = (type: number, src: string) => {
          const s = gl!.createShader(type);
          if (!s) return null;
          gl!.shaderSource(s, src);
          gl!.compileShader(s);
          if (!gl!.getShaderParameter(s, gl!.COMPILE_STATUS)) {
            gl!.deleteShader(s);
            return null;
          }
          return s;
        };
        const vs = compile(gl.VERTEX_SHADER, VERT);
        const fs = compile(gl.FRAGMENT_SHADER, FRAG);
        if (vs && fs) {
          program = gl.createProgram();
          if (program) {
            gl.attachShader(program, vs);
            gl.attachShader(program, fs);
            gl.linkProgram(program);
            if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
              gl.deleteProgram(program);
              program = null;
              gl = null;
            } else {
              gl.useProgram(program);
              buffer = gl.createBuffer();
              gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
              gl.bufferData(
                gl.ARRAY_BUFFER,
                new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
                gl.STATIC_DRAW
              );
              const loc = gl.getAttribLocation(program, 'p');
              gl.enableVertexAttribArray(loc);
              gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
              for (const n of [
                'u_res',
                'u_org',
                'u_s',
                'u_t',
                'u_r',
                'u_heat',
                'u_fl',
                'u_seed',
                'u_c0',
                'u_c1',
                'u_c2',
                'u_c3',
                'u_glow',
                'u_veil',
                'u_hearth',
              ]) {
                uni[n] = gl.getUniformLocation(program, n);
              }
            }
          }
          gl?.deleteShader(vs);
          gl?.deleteShader(fs);
        } else {
          gl = null;
        }
      }
    } catch {
      gl = null;
    }

    if (!gl) {
      try {
        ctx2d = canvas.getContext('2d');
      } catch {
        ctx2d = null;
      }
    }

    if (!gl && !ctx2d) {
      configRef.current.onFirstFrame?.();
      configRef.current.onComplete?.();
      return;
    }

    let w = window.innerWidth;
    let h = window.innerHeight;
    let dpr = 1;
    let ox = initOrigin?.x ?? w * 0.5;
    let oy = initOrigin?.y ?? h * 0.44;

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      if (!initOrigin) {
        ox = w * 0.5;
        oy = h * 0.44;
      }
      const rawDpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const budgetCap = Math.sqrt(1.8e6 / Math.max(1, w * h));
      dpr = Math.max(0.75, Math.min(rawDpr, budgetCap));
      const cw = Math.max(1, Math.round(w * dpr));
      const ch = Math.max(1, Math.round(h * dpr));
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const startTime = performance.now();
    // Brief initial ignition bloom before the hole tears open
    const flarePhase = 0.12;

    const calcRadius = (S: number, burnP: number) => {
      let maxDist = 0;
      for (const [cx, cy] of [
        [0, 0],
        [w, 0],
        [0, h],
        [w, h],
      ]) {
        maxDist = Math.max(
          maxDist,
          Math.hypot(((cx - ox) / S) * 0.86, (cy - oy) / S)
        );
      }
      const rmax = maxDist * 1.24 + 0.12;
      return (
        rmax *
        (0.11 * (1 - Math.pow(1 - Math.min(1, burnP / 0.14), 2)) +
          0.59 * burnP +
          0.3 * Math.pow(burnP, 5))
      );
    };

    const drawFrame = (now: number) => {
      if (dead) return;
      const elapsed = now - startTime;
      const totalP = clamp(elapsed / durationMs, 0, 1);
      const S = Math.max(1, Math.min(w, h));

      const heat =
        totalP < flarePhase
          ? sstep(0, flarePhase, totalP)
          : 1 - sstep(flarePhase, flarePhase + 0.18, totalP);
      const burnP =
        totalP <= flarePhase
          ? 0
          : clamp((totalP - flarePhase) / (1 - flarePhase), 0, 1);
      const R = burnP > 0 ? calcRadius(S, burnP) : 0;
      const fl = burnP > 0 ? 1 - sstep(0.82, 1, burnP) : 0;

      if (gl) {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(uni.u_res, canvas.width, canvas.height);
        gl.uniform2f(uni.u_org, ox * dpr, oy * dpr);
        gl.uniform1f(uni.u_s, S * dpr);
        gl.uniform1f(uni.u_t, elapsed / 1000 + 4.0);
        gl.uniform1f(uni.u_r, R);
        gl.uniform1f(uni.u_heat, heat);
        gl.uniform1f(uni.u_fl, fl);
        gl.uniform1f(uni.u_seed, seed);
        gl.uniform3f(uni.u_c0, c0[0], c0[1], c0[2]);
        gl.uniform3f(uni.u_c1, c1[0], c1[1], c1[2]);
        gl.uniform3f(uni.u_c2, c2[0], c2[1], c2[2]);
        gl.uniform3f(uni.u_c3, c3[0], c3[1], c3[2]);
        gl.uniform3f(uni.u_glow, gw[0], gw[1], gw[2]);
        gl.uniform3f(uni.u_veil, veil[0], veil[1], veil[2]);
        gl.uniform3f(uni.u_hearth, hearth[0], hearth[1], hearth[2]);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      } else if (ctx2d) {
        // Canvas 2D fallback: punches a ragged glowing hole out of the dark veil
        const g = ctx2d;
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        g.globalCompositeOperation = 'source-over';
        g.fillStyle = veilHex;
        g.fillRect(0, 0, w, h);

        const Rp = R * S;
        if (Rp < 2) {
          const hr = 24 + 90 * heat;
          const gr = g.createRadialGradient(ox, oy, 0, ox, oy, hr);
          gr.addColorStop(0, rgba(c3, heat));
          gr.addColorStop(0.55, rgba(c2, 0.55 * heat));
          gr.addColorStop(1, rgba(c1, 0));
          g.fillStyle = gr;
          g.fillRect(ox - hr, oy - hr, hr * 2, hr * 2);
        } else {
          const tracePath = (k: number) => {
            g.beginPath();
            for (let i = 0; i <= 160; i++) {
              const a = (i / 160) * Math.PI * 2;
              const wob =
                1 +
                0.09 * Math.sin(a * 3 + seed) +
                0.05 * Math.sin(a * 5 + 1.3 + now * 0.001) +
                0.025 * Math.sin(a * 9 + 2.1 - now * 0.0015);
              const rr = Rp * wob * k;
              const x = ox + (Math.cos(a) * rr) / 0.86;
              const y = oy + Math.sin(a) * rr;
              if (i === 0) g.moveTo(x, y);
              else g.lineTo(x, y);
            }
            g.closePath();
          };

          g.globalCompositeOperation = 'destination-out';
          tracePath(0.985);
          g.fillStyle = '#000';
          g.fill();

          g.globalCompositeOperation = 'source-over';
          g.lineJoin = 'round';
          tracePath(1);
          g.shadowColor = rgba(c1, 0.95 * (1 - burnP * 0.4));
          g.shadowBlur = 32;
          g.strokeStyle = rgba(c2, 0.95);
          g.lineWidth = 10;
          g.stroke();

          g.shadowColor = rgba(c3, 1);
          g.shadowBlur = 12;
          g.strokeStyle = rgba(c3, 1);
          g.lineWidth = 3.5;
          g.stroke();
          g.shadowBlur = 0;
        }
      }

      if (!firstFrameSent) {
        firstFrameSent = true;
        configRef.current.onFirstFrame?.();
      }

      if (totalP >= 1) {
        configRef.current.onComplete?.();
        return;
      }

      rafId = window.requestAnimationFrame(drawFrame);
    };

    rafId = window.requestAnimationFrame(drawFrame);

    return () => {
      dead = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      if (gl) {
        if (buffer) gl.deleteBuffer(buffer);
        if (program) gl.deleteProgram(program);
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      }
    };
  }, [active, durationMs]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`fixed inset-0 w-full h-full pointer-events-none ${className}`}
    />
  );
}

export default BurnTransition;
