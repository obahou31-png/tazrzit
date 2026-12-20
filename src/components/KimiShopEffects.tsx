import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';

/* ============================================================================
   1. Shared Reference-Counted rAF Ticker & Damped Spring Solver (KIMI Engine)
   ============================================================================ */
type TickerSubscriber = {
  callback: (time: number) => void;
  getFramerate: () => number;
  last: number;
};

const tickerSubscribers = new Set<TickerSubscriber>();
let tickerRafId: number | null = null;

function runTicker(time: number) {
  if (tickerSubscribers.size === 0) {
    tickerRafId = null;
    return;
  }
  const snapshot = Array.from(tickerSubscribers);
  for (const sub of snapshot) {
    const interval = sub.getFramerate();
    if (interval <= 0 || time - sub.last >= interval) {
      sub.last = time;
      sub.callback(time);
    }
  }
  if (tickerSubscribers.size > 0) {
    tickerRafId = window.requestAnimationFrame(runTicker);
  } else {
    tickerRafId = null;
  }
}

export function subscribeKimiTicker(
  callback: (time: number) => void,
  getFramerate: () => number = () => 0
): () => void {
  const entry: TickerSubscriber = { callback, getFramerate, last: -Infinity };
  tickerSubscribers.add(entry);
  if (tickerRafId === null) {
    tickerRafId = window.requestAnimationFrame(runTicker);
  }
  return () => {
    tickerSubscribers.delete(entry);
    if (tickerSubscribers.size === 0 && tickerRafId !== null) {
      window.cancelAnimationFrame(tickerRafId);
      tickerRafId = null;
    }
  };
}

export interface SpringState {
  value: number;
  velocity: number;
}

export function stepSpring(
  state: SpringState,
  target: number,
  dtMs: number,
  tension = 170,
  friction = 24,
  precision = 0.005
): boolean {
  const clamped = Math.min(64, Math.max(0, dtMs));
  const steps = Math.max(1, Math.ceil(clamped));
  const h = clamped / steps / 1000;

  let x = state.value;
  let v = state.velocity;

  for (let i = 0; i < steps; i += 1) {
    const force = -tension * (x - target) - friction * v;
    v += force * h;
    x += v * h;
  }

  if (Math.abs(v) < precision && Math.abs(target - x) < precision) {
    state.value = target;
    state.velocity = 0;
    return true;
  }

  state.value = x;
  state.velocity = v;
  return false;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/* ============================================================================
   2. Spring-Animated Split Word / Letter Reveal (Zero Overflow Clip)
   ============================================================================ */
interface KimiSpringTextProps {
  text: string;
  mode?: 'words' | 'letters';
  staggerMs?: number;
  delayMs?: number;
  tension?: number;
  friction?: number;
  className?: string;
  columnGapEm?: number;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div';
}

export const KimiSpringText: React.FC<KimiSpringTextProps> = ({
  text,
  mode = 'words',
  staggerMs = 70,
  delayMs = 0,
  tension = 110,
  friction = 26,
  className = '',
  columnGapEm = 0.26,
  as: Tag = 'div',
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const unitRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const reduced = useMemo(() => prefersReducedMotion(), []);

  const units = useMemo(() => {
    if (mode === 'letters') {
      return Array.from(text);
    }
    return text.split(/\s+/).filter(Boolean);
  }, [text, mode]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    if (reduced) {
      for (const span of unitRefs.current) {
        if (span) {
          span.style.opacity = '1';
          span.style.transform = 'translateY(0em)';
        }
      }
      return;
    }

    let started = false;
    let startTime = 0;
    let lastTime = 0;
    let unsub: (() => void) | null = null;
    const states: SpringState[] = units.map(() => ({ value: 0, velocity: 0 }));

    const startAnim = () => {
      if (started) return;
      started = true;
      startTime = performance.now();
      lastTime = startTime;

      unsub = subscribeKimiTicker(
        (now) => {
          const dt = now - lastTime;
          lastTime = now;
          const elapsed = now - startTime;
          let allSettled = true;

          for (let i = 0; i < units.length; i += 1) {
            const span = unitRefs.current[i];
            if (!span) continue;
            const triggerAt = delayMs + i * staggerMs;
            if (elapsed < triggerAt) {
              allSettled = false;
              continue;
            }
            const settled = stepSpring(states[i], 1, dt, tension, friction, 0.002);
            if (!settled) allSettled = false;
            const p = states[i].value;
            const yOffset = (1 - p) * (mode === 'letters' ? 0.3 : 0.35);
            span.style.opacity = String(Math.min(1, Math.max(0, p)));
            span.style.transform = `translate3d(0, ${yOffset.toFixed(4)}em, 0)`;
          }

          if (allSettled && unsub) {
            unsub();
            unsub = null;
          }
        },
        () => 0
      );
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          startAnim();
          observer.disconnect();
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      if (unsub) unsub();
    };
  }, [units, mode, staggerMs, delayMs, tension, friction, reduced]);

  return (
    <Tag ref={rootRef as React.RefObject<never>} className={className}>
      <span className="sr-only">{text}</span>
      <span
        aria-hidden="true"
        className="flex flex-wrap"
        style={{ columnGap: `${mode === 'letters' ? 0 : columnGapEm}em` }}
      >
        {units.map((unit, idx) => (
          <span
            key={`${idx}-${unit}`}
            ref={(node) => {
              unitRefs.current[idx] = node;
            }}
            className="inline-block will-change-transform"
            style={{
              opacity: reduced ? 1 : 0,
              transform: reduced
                ? 'translate3d(0,0,0)'
                : `translate3d(0, ${mode === 'letters' ? '0.3em' : '0.35em'}, 0)`,
              whiteSpace: unit === ' ' ? 'pre' : undefined,
            }}
          >
            {unit}
          </span>
        ))}
      </span>
    </Tag>
  );
};

/* ============================================================================
   3. Marching-Squares Analytic 4-Sine Contour Backdrop (2D Canvas)
   ============================================================================ */
interface KimiContourCanvasProps {
  lineColor?: string;
  opacity?: number;
  className?: string;
}

const LINE_SCALE = 3.8;
const LINE_COUNT = 2.5;
const WAVE_AMOUNT = 0.37;
const WAVE_SPEED = 1.66;
const CELLS = 88;

function sampleField(x: number, y: number, t: number): number {
  let f = Math.sin(x * 1.0 + t * 0.6) * 0.5;
  f += Math.sin(y * 0.85 - t * 0.45) * 0.45;
  f += Math.sin((x + y) * 0.65 + t * 0.35) * 0.35;
  f += Math.sin((x - y) * 0.95 - t * 0.55) * 0.25;
  return f * 0.5 + 0.5;
}

export const KimiContourCanvas: React.FC<KimiContourCanvasProps> = ({
  lineColor = 'rgba(9, 10, 11, 0.085)',
  opacity = 0.85,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;

    const reduced = prefersReducedMotion();
    let inView = false;
    let graceFrames = 0;
    let start = performance.now();
    let width = 0;
    let height = 0;
    let values = new Float32Array(0);
    let cols = 0;
    let rows = 0;

    const resize = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      width = w;
      height = h;
      cols = width >= height ? CELLS : Math.max(12, Math.round((CELLS * width) / height));
      rows = Math.max(12, Math.round((cols * height) / width));
      values = new Float32Array((cols + 1) * (rows + 1));
    };

    const drawFrame = (now: number) => {
      if (!width || !height || !cols || !rows) return;
      const t = reduced ? 0 : ((now - start) / 1000) * WAVE_SPEED;
      const stepX = width / cols;
      const stepY = height / rows;
      const aspect = width / height;

      for (let j = 0; j <= rows; j += 1) {
        for (let i = 0; i <= cols; i += 1) {
          const nx = ((i / cols) * 2 - 1) * aspect * LINE_SCALE;
          const ny = ((j / rows) * 2 - 1) * LINE_SCALE;
          const qx = nx + Math.sin(ny * 0.8 + t * 0.7) * WAVE_AMOUNT;
          const qy = ny + Math.cos(nx * 0.7 - t * 0.6) * WAVE_AMOUNT;
          values[j * (cols + 1) + i] = sampleField(qx, qy, t) * LINE_COUNT;
        }
      }

      context.clearRect(0, 0, width, height);
      context.strokeStyle = lineColor;
      context.lineWidth = 1;
      context.globalAlpha = opacity;
      context.beginPath();

      for (let level = 0.5; level < LINE_COUNT; level += 1) {
        for (let j = 0; j < rows; j += 1) {
          for (let i = 0; i < cols; i += 1) {
            const a = values[j * (cols + 1) + i];
            const b = values[j * (cols + 1) + i + 1];
            const c = values[(j + 1) * (cols + 1) + i + 1];
            const d = values[(j + 1) * (cols + 1) + i];
            const index =
              (a > level ? 8 : 0) |
              (b > level ? 4 : 0) |
              (c > level ? 2 : 0) |
              (d > level ? 1 : 0);
            if (index === 0 || index === 15) continue;

            const x0 = i * stepX;
            const y0 = j * stepY;
            const topX = x0 + stepX * ((level - a) / (b - a || 1e-6));
            const rightY = y0 + stepY * ((level - b) / (c - b || 1e-6));
            const bottomX = x0 + stepX * ((level - d) / (c - d || 1e-6));
            const leftY = y0 + stepY * ((level - a) / (d - a || 1e-6));

            const segment = (x1: number, y1: number, x2: number, y2: number) => {
              context.moveTo(x1, y1);
              context.lineTo(x2, y2);
            };

            switch (index) {
              case 1:
              case 14:
                segment(x0, leftY, bottomX, y0 + stepY);
                break;
              case 2:
              case 13:
                segment(bottomX, y0 + stepY, x0 + stepX, rightY);
                break;
              case 3:
              case 12:
                segment(x0, leftY, x0 + stepX, rightY);
                break;
              case 4:
              case 11:
                segment(topX, y0, x0 + stepX, rightY);
                break;
              case 6:
              case 9:
                segment(topX, y0, bottomX, y0 + stepY);
                break;
              case 7:
              case 8:
                segment(x0, leftY, topX, y0);
                break;
              case 5:
                segment(x0, leftY, topX, y0);
                segment(bottomX, y0 + stepY, x0 + stepX, rightY);
                break;
              case 10:
                segment(x0, leftY, bottomX, y0 + stepY);
                segment(topX, y0, x0 + stepX, rightY);
                break;
            }
          }
        }
      }

      context.stroke();
      context.globalAlpha = 1;
    };

    resize();
    drawFrame(performance.now());

    const ro = new ResizeObserver(() => {
      resize();
      drawFrame(performance.now());
    });
    ro.observe(canvas);

    let unsub: (() => void) | null = null;
    const ensureLoop = () => {
      if (reduced || unsub) return;
      start = performance.now();
      unsub = subscribeKimiTicker(
        (now) => {
          if (document.hidden) return;
          if (!inView) {
            if (graceFrames <= 0) {
              if (unsub) {
                unsub();
                unsub = null;
              }
              return;
            }
            graceFrames -= 1;
          }
          drawFrame(now);
        },
        () => 24
      );
    };

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((e) => e.isIntersecting);
        if (visible) {
          inView = true;
          graceFrames = 10;
          ensureLoop();
        } else {
          inView = false;
        }
      },
      { threshold: 0.01 }
    );
    io.observe(canvas);

    return () => {
      ro.disconnect();
      io.disconnect();
      if (unsub) unsub();
    };
  }, [lineColor, opacity]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none h-full w-full ${className}`}
    />
  );
};

/* ============================================================================
   4. Scroll-Scrubbed Chequered Dissolve Seam (Exact KIMI Cell Hash)
   ============================================================================ */
interface KimiChequeredSeamProps {
  carry: 'light' | 'dark';
  accentColor?: string;
  className?: string;
}

const CELL = 24;
const SOLID_UNTIL = 0.16;
const LIFT = 1.15;
const ACCENT_SHARE = 0.06;

function hashCell(x: number, y: number): number {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

export const KimiChequeredSeam: React.FC<KimiChequeredSeamProps> = ({
  carry,
  accentColor = '#02d2e3',
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;

    const surface = carry === 'light' ? '#f7fafb' : '#090a0b';
    let inView = false;
    let rafPending = false;

    const render = () => {
      rafPending = false;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;

      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const bw = Math.round(w * ratio);
      const bh = Math.round(h * ratio);
      if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw;
        canvas.height = bh;
      }
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, w, h);

      const rect = canvas.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      // Progress 0 -> 1 as band's top rises from bottom fold to top ceiling
      const raw = 1 - rect.top / vh;
      const progress = Math.min(1, Math.max(0, raw)) * 0.55;

      const columns = Math.ceil(w / CELL);
      const rows = Math.ceil(h / CELL);
      const lift = progress * LIFT;

      for (let y = 0; y < rows; y += 1) {
        const depth = y / Math.max(1, rows - 1) + lift;
        if (depth > 1) break;
        const solid = depth <= SOLID_UNTIL;
        const fade = Math.min(1, Math.max(0, 1 - (depth - SOLID_UNTIL) / (1 - SOLID_UNTIL)));
        if (!solid && fade <= 0) break;

        for (let x = 0; x < columns; x += 1) {
          if (!solid) {
            if ((x + y) % 2 !== 0) continue;
            if (hashCell(x, y) > fade) continue;
          }
          context.fillStyle =
            !solid && hashCell(x + 101, y + 57) < ACCENT_SHARE ? accentColor : surface;
          context.fillRect(x * CELL, y * CELL, CELL, CELL);
        }
      }
    };

    const scheduleRender = () => {
      if (!inView || rafPending) return;
      rafPending = true;
      window.requestAnimationFrame(render);
    };

    render();

    const ro = new ResizeObserver(() => render());
    ro.observe(canvas);

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((e) => e.isIntersecting);
        if (inView) render();
      },
      { threshold: 0 }
    );
    io.observe(canvas);

    window.addEventListener('scroll', scheduleRender, { passive: true });
    return () => {
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('scroll', scheduleRender);
    };
  }, [carry, accentColor]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block h-24 w-full sm:h-28 ${className}`}
    />
  );
};

/* ============================================================================
   5. Interactive Halftone Dot Lattice & Chequered Cursor Reticle
   ============================================================================ */
interface KimiHalftoneCanvasProps {
  className?: string;
}

const PITCH = 18;
const DOT_R = 1.45;
const RETICLE_REACH = 190;
const RETICLE_CORE = 52;

const approach = (from: number, to: number, dt: number, tau: number) =>
  from + (to - from) * (1 - Math.exp(-dt / Math.max(0.001, tau)));

export const KimiHalftoneCanvas: React.FC<KimiHalftoneCanvasProps> = ({ className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;

    const reduced = prefersReducedMotion();
    const coarse = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
    let inView = false;
    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let bakedCanvas: HTMLCanvasElement | null = null;
    let lastTime = 0;
    let dirty = true;

    const target = { x: 0, y: 0, on: false };
    const pointer = { x: 0, y: 0, heat: 0, spread: 0 };

    const bake = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1 : 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      width = w;
      height = h;
      cols = Math.ceil(w / PITCH);
      rows = Math.ceil(h / PITCH);

      const off = bakedCanvas ?? document.createElement('canvas');
      bakedCanvas = off;
      off.width = canvas.width;
      off.height = canvas.height;
      const octx = off.getContext('2d');
      if (!octx) return;

      octx.setTransform(dpr, 0, 0, dpr, 0, 0);
      octx.clearRect(0, 0, w, h);
      octx.fillStyle = 'rgba(122, 122, 122, 0.24)';
      octx.beginPath();
      for (let j = 0; j < rows; j += 1) {
        const y = j * PITCH + PITCH * 0.5;
        for (let i = 0; i < cols; i += 1) {
          const x = i * PITCH + PITCH * 0.5;
          octx.moveTo(x + DOT_R, y);
          octx.arc(x, y, DOT_R, 0, Math.PI * 2);
        }
      }
      octx.fill();
      dirty = true;
    };

    const draw = () => {
      if (!bakedCanvas || !width || !height) return;
      const dpr = canvas.width / width;
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.drawImage(bakedCanvas, 0, 0);

      if (pointer.heat <= 0.02 || reduced || coarse) return;

      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      const ci = Math.round((pointer.x - PITCH * 0.5) / PITCH);
      const cj = Math.round((pointer.y - PITCH * 0.5) / PITCH);
      const armReach = RETICLE_REACH * pointer.spread;

      const litCells = new Map<number, number>();
      const pushCell = (i: number, j: number, val: number) => {
        if (i < 0 || i >= cols || j < 0 || j >= rows || val <= 0.28) return;
        const key = j * cols + i;
        const prev = litCells.get(key) ?? 0;
        if (val > prev) litCells.set(key, val);
      };

      // Crosshair row & column arms
      if (armReach > PITCH) {
        const span = Math.ceil(armReach / PITCH);
        for (let i = ci - span; i <= ci + span; i += 1) {
          const dx = Math.abs(i * PITCH + PITCH * 0.5 - pointer.x);
          pushCell(i, cj, Math.max(0, 1 - dx / armReach) * 0.72 * pointer.heat);
        }
        for (let j = cj - span; j <= cj + span; j += 1) {
          const dy = Math.abs(j * PITCH + PITCH * 0.5 - pointer.y);
          pushCell(ci, j, Math.max(0, 1 - dy / armReach) * 0.72 * pointer.heat);
        }
      }

      // Core quadratic bloom around cursor
      const coreSpan = Math.ceil(RETICLE_CORE / PITCH);
      for (let j = cj - coreSpan; j <= cj + coreSpan; j += 1) {
        for (let i = ci - coreSpan; i <= ci + coreSpan; i += 1) {
          const cx = i * PITCH + PITCH * 0.5;
          const cy = j * PITCH + PITCH * 0.5;
          const d = Math.hypot(cx - pointer.x, cy - pointer.y) / RETICLE_CORE;
          if (d < 1) {
            const u = 1 - d;
            pushCell(i, j, u * u * pointer.heat);
          }
        }
      }

      if (litCells.size === 0) return;

      // Clear lit dots then render parity chequer squares
      litCells.forEach((_, key) => {
        const i = key % cols;
        const j = Math.floor(key / cols);
        const cx = i * PITCH + PITCH * 0.5;
        const cy = j * PITCH + PITCH * 0.5;
        context.clearRect(cx - DOT_R - 1, cy - DOT_R - 1, DOT_R * 2 + 2, DOT_R * 2 + 2);
      });

      litCells.forEach((val, key) => {
        const i = key % cols;
        const j = Math.floor(key / cols);
        if ((i + j) & 1) return;
        const cx = i * PITCH + PITCH * 0.5;
        const cy = j * PITCH + PITCH * 0.5;
        const t = Math.min(1, (val - 0.28) / 0.72);
        const side = PITCH * (0.42 + 0.34 * t);
        context.fillStyle =
          val > 0.8
            ? 'rgba(247, 250, 251, 0.55)'
            : val > 0.5
              ? 'rgba(141, 243, 250, 0.42)'
              : 'rgba(2, 210, 227, 0.28)';
        context.fillRect(cx - side / 2, cy - side / 2, side, side);
      });
    };

    bake();
    draw();

    const ro = new ResizeObserver(() => {
      bake();
      draw();
    });
    ro.observe(canvas);

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const rect = canvas.getBoundingClientRect();
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      if (inside) {
        target.x = e.clientX - rect.left;
        target.y = e.clientY - rect.top;
        target.on = true;
      } else {
        target.on = false;
      }
    };

    const onLeave = () => {
      target.on = false;
    };

    if (!reduced && !coarse) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      document.addEventListener('pointerleave', onLeave);
      window.addEventListener('blur', onLeave);
    }

    let unsub: (() => void) | null = null;
    const ensureLoop = () => {
      if (reduced || coarse || unsub) return;
      lastTime = performance.now();
      unsub = subscribeKimiTicker(
        (now) => {
          if (!inView || document.hidden) return;
          const dt = Math.min(0.1, (now - lastTime) / 1000);
          lastTime = now;

          const wanted = target.on ? 0.95 : 0;
          if (pointer.heat <= 0.002 && wanted > 0) {
            pointer.x = target.x;
            pointer.y = target.y;
          } else if (dt > 0) {
            const px = pointer.x;
            const py = pointer.y;
            pointer.x = approach(px, target.x, dt, 0.07);
            pointer.y = approach(py, target.y, dt, 0.07);
            const speed = Math.hypot(pointer.x - px, pointer.y - py) / dt;
            const wantedSpread = Math.max(0, 1 - speed / 900);
            pointer.spread = approach(
              pointer.spread,
              wantedSpread,
              dt,
              wantedSpread > pointer.spread ? 0.38 : 0.09
            );
          }

          pointer.heat = approach(
            pointer.heat,
            wanted,
            dt,
            wanted > pointer.heat ? 0.14 : 0.3
          );

          if (pointer.heat < 0.005) {
            pointer.heat = 0;
            pointer.spread = 0;
          }

          if (pointer.heat === 0 && !dirty) return;
          dirty = pointer.heat > 0;
          draw();
        },
        () => 16
      );
    };

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((e) => e.isIntersecting);
        if (inView) ensureLoop();
      },
      { threshold: 0 }
    );
    io.observe(canvas);

    return () => {
      ro.disconnect();
      io.disconnect();
      if (unsub) unsub();
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('blur', onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none h-full w-full ${className}`}
    />
  );
};

/* ============================================================================
   6. Corner-Bracket Telemetry Frame (M0 0.5H10V10.5)
   ============================================================================ */
interface KimiBracketPanelProps {
  children: React.ReactNode;
  className?: string;
  bracketColorClass?: string;
}

export const KimiBracketPanel: React.FC<KimiBracketPanelProps> = ({
  children,
  className = '',
  bracketColorClass = 'text-[#090a0b]',
}) => {
  return (
    <div className={`kimi-bracket-panel group relative p-4 sm:p-5 ${className}`}>
      {/* Top-Right */}
      <svg
        aria-hidden="true"
        viewBox="0 0 10.5 10.5"
        className={`kimi-bracket-corner pointer-events-none absolute right-0 top-0 h-2.5 w-2.5 group-hover:translate-x-[3px] group-hover:-translate-y-[3px] ${bracketColorClass}`}
        fill="none"
      >
        <path d="M0 0.5H10V10.5" stroke="currentColor" strokeWidth="1" />
      </svg>
      {/* Top-Left */}
      <svg
        aria-hidden="true"
        viewBox="0 0 10.5 10.5"
        className={`kimi-bracket-corner pointer-events-none absolute left-0 top-0 h-2.5 w-2.5 -scale-x-100 group-hover:-translate-x-[3px] group-hover:-translate-y-[3px] ${bracketColorClass}`}
        fill="none"
      >
        <path d="M0 0.5H10V10.5" stroke="currentColor" strokeWidth="1" />
      </svg>
      {/* Bottom-Left */}
      <svg
        aria-hidden="true"
        viewBox="0 0 10.5 10.5"
        className={`kimi-bracket-corner pointer-events-none absolute bottom-0 left-0 h-2.5 w-2.5 -scale-100 group-hover:-translate-x-[3px] group-hover:translate-y-[3px] ${bracketColorClass}`}
        fill="none"
      >
        <path d="M0 0.5H10V10.5" stroke="currentColor" strokeWidth="1" />
      </svg>
      {/* Bottom-Right */}
      <svg
        aria-hidden="true"
        viewBox="0 0 10.5 10.5"
        className={`kimi-bracket-corner pointer-events-none absolute bottom-0 right-0 h-2.5 w-2.5 -scale-y-100 group-hover:translate-x-[3px] group-hover:translate-y-[3px] ${bracketColorClass}`}
        fill="none"
      >
        <path d="M0 0.5H10V10.5" stroke="currentColor" strokeWidth="1" />
      </svg>
      {children}
    </div>
  );
};

/* ============================================================================
   7. Chamfered Cut-Corner SVG Flood Button
   ============================================================================ */
interface KimiChamferButtonProps {
  label: string;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  accentHex?: string;
  fillHex?: string;
  compact?: boolean;
  icon?: React.ReactNode;
}

export const KimiChamferButton: React.FC<KimiChamferButtonProps> = ({
  label,
  onClick,
  disabled = false,
  className = '',
  accentHex = '#02d2e3',
  fillHex = '#0e0f14',
  compact = false,
  icon,
}) => {
  const clipId = useId();

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`kimi-chamfer-btn group relative inline-flex cursor-pointer items-center justify-center overflow-hidden uppercase tracking-[0.08em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#02d2e3] disabled:cursor-not-allowed disabled:opacity-45 ${
        compact ? 'h-10 px-4 text-[11px]' : 'h-12 px-6 text-xs sm:text-sm'
      } ${className}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 220 50"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <defs>
          <clipPath id={clipId}>
            <path d="M220 42L212.932 50H0V0H220V42Z" />
          </clipPath>
        </defs>
        {/* Dark Slab Body */}
        <path d="M220 42L212.932 50H0V0H220V42Z" fill={fillHex} />
        {/* Left-origin Accent Flood */}
        <g clipPath={`url(#${clipId})`}>
          <rect
            x="0"
            y="0"
            width="220"
            height="50"
            fill={accentHex}
            className="kimi-chamfer-flood"
          />
        </g>
        {/* Outer Hairline Ring */}
        <path
          d="M220 42L212.932 50H0V0H220V42Z"
          fill="none"
          stroke={accentHex}
          strokeOpacity="0.32"
          vectorEffect="non-scaling-stroke"
        />
        {/* Four Accent Corner Brackets */}
        <path
          d="M205 49.5H213L219.5 42V36M212 0.5H219.5V7M8 0.5H0.5V7M7.5 49.5H0.5V42.5"
          fill="none"
          stroke={accentHex}
          strokeWidth="1.2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      <span className="relative z-10 inline-flex items-center gap-2.5 font-semibold leading-none transition-colors duration-200 text-[#02d2e3] group-hover:text-[#090a0b]">
        {icon}
        <span className="whitespace-nowrap">{label}</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 14 11"
          className="kimi-chamfer-arrow h-2.5 w-3.5 shrink-0 rtl:rotate-180"
          fill="none"
        >
          <path
            d="M0 5.35355H13M8 10.3536L13 5.35355L8 0.353553"
            stroke="currentColor"
            strokeWidth="1.35"
          />
        </svg>
      </span>
    </button>
  );
};

/* ============================================================================
   8. Catalog Vertical Scroll Telemetry Rail (Rotating 5-Turn Square Marker)
   ============================================================================ */
interface KimiScrollRailProps {
  targetRef: React.RefObject<HTMLElement | null>;
}

export const KimiScrollRail: React.FC<KimiScrollRailProps> = ({ targetRef }) => {
  const [progress, setProgress] = useState(0);

  const update = useCallback(() => {
    const el = targetRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const vh = window.innerHeight || 1;
    const start = rect.top - vh * 0.5;
    const length = Math.max(1, rect.height - vh * 0.35);
    const p = Math.min(1, Math.max(0, -start / length));
    setProgress(p);
  }, [targetRef]);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        update();
      });
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [update]);

  const rotationDeg = progress * 1800; // Five full turns
  const topPercent = 4 + progress * 92;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none hidden xl:flex flex-col items-center w-6 shrink-0 relative py-2"
    >
      <div className="relative h-full w-4">
        {/* Solid top cap + dashed bottom track */}
        <div className="absolute left-1/2 top-0 h-20 w-px -translate-x-1/2 bg-white/25" />
        <div
          className="absolute left-1/2 top-22 bottom-0 w-px -translate-x-1/2"
          style={{
            backgroundImage:
              'repeating-linear-gradient(to bottom, rgba(255,255,255,0.22) 0 6px, transparent 6px 12px)',
          }}
        />
        {/* Active white telemetry progress thread */}
        <div
          className="absolute left-1/2 top-0 w-[1.5px] -translate-x-1/2 bg-white transition-none"
          style={{ height: `${topPercent}%` }}
        />
        {/* Rotating square marker */}
        <div
          className="absolute left-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 bg-[#02d2e3] shadow-[0_0_12px_rgba(2,210,227,0.75)]"
          style={{
            top: `${topPercent}%`,
            transform: `translate(-50%, -50%) rotate(${rotationDeg.toFixed(1)}deg)`,
          }}
        />
      </div>
    </div>
  );
};
