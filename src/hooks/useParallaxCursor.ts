/**
 * Shared singleton cursor tracker with smooth rAF lerping.
 * Avoids React re-renders and attaching multiple window pointermove listeners.
 */

type CursorListener = (nx: number, ny: number) => void;

const listeners = new Set<CursorListener>();
let targetX = 0;
let targetY = 0;
let currentX = 0;
let currentY = 0;
let rafId = 0;
let attached = false;

function handlePointerMove(e: PointerEvent) {
  if (e.pointerType === 'touch') return;
  const w = window.innerWidth || 1;
  const h = window.innerHeight || 1;
  // Normalized -1..1 from viewport center
  targetX = (e.clientX / w) * 2 - 1;
  targetY = (e.clientY / h) * 2 - 1;
  ensureLoop();
}

function handlePointerLeave() {
  targetX = 0;
  targetY = 0;
  ensureLoop();
}

function step() {
  currentX += (targetX - currentX) * 0.085;
  currentY += (targetY - currentY) * 0.085;

  listeners.forEach((fn) => fn(currentX, currentY));

  const settled =
    Math.abs(targetX - currentX) < 0.0015 &&
    Math.abs(targetY - currentY) < 0.0015;

  if (settled) {
    currentX = targetX;
    currentY = targetY;
    listeners.forEach((fn) => fn(currentX, currentY));
    rafId = 0;
    return;
  }

  rafId = window.requestAnimationFrame(step);
}

function ensureLoop() {
  if (!rafId && listeners.size > 0) {
    rafId = window.requestAnimationFrame(step);
  }
}

function attach() {
  if (attached || typeof window === 'undefined') return;
  attached = true;
  window.addEventListener('pointermove', handlePointerMove, { passive: true });
  document.addEventListener('pointerleave', handlePointerLeave);
}

function detach() {
  if (!attached || listeners.size > 0 || typeof window === 'undefined') return;
  attached = false;
  window.removeEventListener('pointermove', handlePointerMove);
  document.removeEventListener('pointerleave', handlePointerLeave);
  if (rafId) {
    window.cancelAnimationFrame(rafId);
    rafId = 0;
  }
}

export function subscribeCursorParallax(fn: CursorListener): () => void {
  if (typeof window === 'undefined') return () => {};
  const prefersReduced = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;
  if (prefersReduced) return () => {};

  attach();
  listeners.add(fn);
  fn(currentX, currentY);

  return () => {
    listeners.delete(fn);
    detach();
  };
}
