import { isInsideHeart, heartBoundaryPoint } from './heartGeometry.js';
import {
  bump,
  clamp,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  pick,
  randRange,
  TAU,
} from '../utils/math.js';
import {
  BEAT_PERIOD,
  FRAGMENTS,
  HEART_BEAT_AMPLITUDE,
  INTRO_DURATION,
  MORPH_AMPLITUDE,
  PALETTE,
  SIZE_FACTORS,
  TAU_LOOP,
} from '../config/settings.js';

// Two-beat heartbeat: a sharp "lub" then a softer "dub". Periodic in BEAT_PERIOD.
export function heartbeat(t) {
  const phase = (t % BEAT_PERIOD) / BEAT_PERIOD;
  return bump(phase, 0.08, 0.05) + 0.6 * bump(phase, 0.28, 0.07);
}

function randomSequence(rng) {
  const chars = '0123456789ABCDEF';
  let s = rng() < 0.5 ? '0x' : '';
  const length = 3 + Math.floor(rng() * 4);
  for (let i = 0; i < length; i++) s += chars[Math.floor(rng() * chars.length)];
  return s;
}

function makeFragmentText(rng) {
  const roll = rng();
  if (roll < 0.55) return pick(rng, FRAGMENTS.words);
  if (roll < 0.75) return pick(rng, FRAGMENTS.phrases);
  return randomSequence(rng);
}

// Colour and size are chosen once, so particles can be drawn in batches.
function chooseBucket(rng) {
  const paleIndex = PALETTE.length - 1;
  const colorIndex = rng() < 0.1 ? paleIndex : Math.floor(rng() * paleIndex);
  const sizeIndex = Math.min(
    SIZE_FACTORS.length - 1,
    Math.floor(Math.pow(rng(), 1.6) * SIZE_FACTORS.length),
  );
  return colorIndex * SIZE_FACTORS.length + sizeIndex;
}

function createParticle(hx, hy, rng) {
  return {
    hx,
    hy,                                   // home position in heart units
    z: (rng() - 0.5) * 0.7,               // depth, gives the heart volume when it is rotated
    sx: randRange(rng, -3.2, 3.2),        // scatter position in heart units
    sy: randRange(rng, -2.4, 2.4),
    delay: rng() * 1.6,                   // seconds before this fragment starts gathering
    phase: rng() * TAU,
    phase2: rng() * TAU,
    amp: randRange(rng, 0.008, 0.02),     // floating amplitude
    kx: 1 + Math.floor(rng() * 3),        // integer multiples keep the motion loop-periodic
    ky: 1 + Math.floor(rng() * 3),
    ks: 3 + Math.floor(rng() * 4),        // shimmer frequency
    text: makeFragmentText(rng),
    bucket: chooseBucket(rng),
    brightness: randRange(rng, 0.55, 1),
    alpha: randRange(rng, 0.45, 1),
    rot: rng() < 0.25 ? randRange(rng, -0.45, 0.45) : 0,
  };
}

// Builds the particle cloud: ~22% on the outline for silhouette accuracy, the rest filling the shape.
export function createHeartParticles(count, rng) {
  const particles = [];
  const outlineTarget = Math.round(count * 0.22);

  for (let i = 0; i < outlineTarget; i++) {
    const edge = heartBoundaryPoint(rng() * TAU);
    if (!edge) continue;
    const shrink = 1 - Math.pow(rng(), 2) * 0.06;
    particles.push(createParticle(edge.x * shrink, edge.y * shrink, rng));
  }

  while (particles.length < count) {
    const x = randRange(rng, -1.2, 1.2);
    const y = randRange(rng, -1.2, 1.2);
    if (isInsideHeart(x, y)) particles.push(createParticle(x, y, rng));
  }

  return particles;
}

// Writes the particle's current heart-space position and alpha into `out`.
// Every term is periodic in LOOP_PERIOD, so the ambient motion repeats exactly.
export function computeParticlePosition(p, t, out) {
  const form = easeOutCubic(clamp((t - p.delay) / INTRO_DURATION));
  const mix = easeInOutCubic(form);

  const beat = 1 + HEART_BEAT_AMPLITUDE * heartbeat(t);
  const driftX = p.amp * Math.sin(TAU_LOOP * p.kx * t + p.phase);
  const driftY = p.amp * Math.cos(TAU_LOOP * p.ky * t + p.phase2);
  const morph = MORPH_AMPLITUDE * Math.sin(3 * p.hx + TAU_LOOP * t);

  const homeX = p.hx * beat + driftX;
  const homeY = p.hy * beat + driftY + morph;

  const scatterX = p.sx + 0.12 * Math.sin(TAU_LOOP * t + p.phase2);
  const scatterY = p.sy + 0.12 * Math.cos(TAU_LOOP * t + p.phase);

  out.x = lerp(scatterX, homeX, mix);
  out.y = lerp(scatterY, homeY, mix);

  const shimmer = 0.6 + 0.4 * Math.sin(TAU_LOOP * p.ks * t + p.phase);
  out.alpha = p.alpha * shimmer * (0.1 + 0.9 * form);
  return out;
}
