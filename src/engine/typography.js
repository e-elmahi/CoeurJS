import { FONT_STACK, PALETTE, SIZE_FACTORS } from '../config/settings.js';
import { computeParticlePosition } from './heartParticles.js';

// Distance from the eye to the heart plane, in heart units. Smaller = stronger perspective.
const VIEW_FOCAL = 3.2;

// Groups particles by (colour × size) so the canvas font and fill style change only once per group.
export function buildBuckets(particles) {
  const buckets = Array.from({ length: PALETTE.length * SIZE_FACTORS.length }, () => []);
  for (const particle of particles) buckets[particle.bucket].push(particle);
  return buckets;
}

export function drawTypography(ctx, buckets, t, view, pos) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let b = 0; b < buckets.length; b++) {
    const list = buckets[b];
    if (list.length === 0) continue;

    const colorIndex = Math.floor(b / SIZE_FACTORS.length);
    const sizeIndex = b % SIZE_FACTORS.length;
    ctx.fillStyle = PALETTE[colorIndex];
    ctx.font = `${(SIZE_FACTORS[sizeIndex] * view.baseFont * view.zoom).toFixed(2)}px ${FONT_STACK}`;

    for (let i = 0; i < list.length; i++) {
      const particle = list[i];
      computeParticlePosition(particle, t, pos);
      if (pos.alpha < 0.02) continue;

      // Turn around the vertical axis (spin), then around the horizontal axis (tilt),
      // then apply a gentle perspective projection and the zoom.
      const x1 = pos.x * view.cos + particle.z * view.sin;
      const z1 = -pos.x * view.sin + particle.z * view.cos;
      const y2 = pos.y * view.cosT - z1 * view.sinT;
      const z2 = pos.y * view.sinT + z1 * view.cosT;
      const perspective = VIEW_FOCAL / (VIEW_FOCAL - z2);
      const unit = view.unit * view.zoom;
      const px = view.cx + x1 * perspective * unit;
      const py = view.cy - y2 * perspective * unit;

      // Particles turned away from the viewer fade slightly.
      const depthFade = Math.min(1, 0.55 + 0.45 * perspective);
      ctx.globalAlpha = Math.min(1, pos.alpha * particle.brightness * depthFade);

      if (particle.rot) {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(particle.rot);
        ctx.fillText(particle.text, 0, 0);
        ctx.restore();
      } else {
        ctx.fillText(particle.text, px, py);
      }
    }
  }

  ctx.globalAlpha = 1;
}
