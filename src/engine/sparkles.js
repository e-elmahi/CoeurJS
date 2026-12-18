import { randRange, TAU } from '../utils/math.js';
import { STAR_COLORS } from '../config/settings.js';

// Four-point sparkle: four quadratic curves meeting at the tips.
export function drawFourPointStar(ctx, x, y, r, alpha, color) {
  const c = r * 0.22;
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + c, y - c, x + r, y);
  ctx.quadraticCurveTo(x + c, y + c, x, y + r);
  ctx.quadraticCurveTo(x - c, y + c, x - r, y);
  ctx.quadraticCurveTo(x - c, y - c, x, y - r);
  ctx.fill();
}

function drawHalo(ctx, x, y, radius, alpha, color) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, TAU);
  ctx.fill();
}

export class SparkleField {
  constructor({ count, rng }) {
    this.rng = rng;
    this.stars = Array.from({ length: count }, () => ({
      x: rng(),
      y: rng(),
      size: 0.5 + rng() ** 2 * 2.6,
      brightness: randRange(rng, 0.25, 1),
      speed: randRange(rng, 0.6, 2.8),
      phase: rng() * TAU,
      color: STAR_COLORS[Math.floor(rng() * STAR_COLORS.length)],
    }));
    this.shooting = [];
    this.timeToNextShot = randRange(rng, 2.5, 6);
  }

  update(dt, width, height) {
    this.timeToNextShot -= dt;
    if (this.timeToNextShot <= 0) {
      this.spawnShootingSparkle(width, height);
      this.timeToNextShot = randRange(this.rng, 3, 7);
    }
    for (const s of this.shooting) {
      s.x += s.dirX * s.speed * dt;
      s.y += s.dirY * s.speed * dt;
      s.life -= dt;
    }
    this.shooting = this.shooting.filter((s) => s.life > 0);
  }

  spawnShootingSparkle(width, height) {
    const rng = this.rng;
    const angle = randRange(rng, 0.35, 0.6);
    this.shooting.push({
      x: randRange(rng, width * 0.1, width * 0.9),
      y: randRange(rng, 0, height * 0.35),
      dirX: Math.cos(angle),
      dirY: Math.sin(angle),
      speed: randRange(rng, 380, 620),
      length: randRange(rng, 60, 120),
      life: 0.9,
      maxLife: 0.9,
    });
  }

  draw(ctx, t, unit, width, height) {
    const scale = Math.max(0.6, unit / 170);

    for (const s of this.stars) {
      const x = s.x * width;
      const y = s.y * height;
      const twinkle = 0.5 + 0.5 * Math.sin(t * s.speed + s.phase);
      const alpha = s.brightness * (0.2 + 0.8 * twinkle);
      const r = s.size * scale * (0.6 + 0.8 * twinkle);
      drawHalo(ctx, x, y, r * 3, alpha * 0.1, s.color);
      drawFourPointStar(ctx, x, y, r, alpha, s.color);
    }

    for (const s of this.shooting) {
      const fade = s.life / s.maxLife;
      const tailX = s.x - s.dirX * s.length;
      const tailY = s.y - s.dirY * s.length;
      const gradient = ctx.createLinearGradient(tailX, tailY, s.x, s.y);
      gradient.addColorStop(0, 'rgba(255, 190, 225, 0)');
      gradient.addColorStop(1, `rgba(255, 233, 243, ${fade})`);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 1.4 * scale;
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(s.x, s.y);
      ctx.stroke();
      drawFourPointStar(ctx, s.x, s.y, 2.6 * scale, fade, '#ffffff');
    }

    ctx.globalAlpha = 1;
  }
}
