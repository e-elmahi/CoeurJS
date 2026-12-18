import {
  BLOOM_DOWNSCALE,
  BLOOM_STRENGTH,
  HEART_AREA_UNITS,
  MAX_DPR,
  MOBILE_MAX_DPR,
  PALETTE,
  PARTICLE_DENSITY,
} from '../config/settings.js';
import { clamp, mulberry32, TAU } from '../utils/math.js';
import { createHeartParticles, heartbeat } from './heartParticles.js';
import { buildBuckets, drawTypography } from './typography.js';
import { SparkleField } from './sparkles.js';

const MIN_ZOOM = 0.4;
const MAX_ZOOM = 2.2;

// Shortest signed angle from 0 to a, in [-PI, PI).
const wrapPi = (a) => ((((a + Math.PI) % TAU) + TAU) % TAU) - Math.PI;

// Owns the canvases and everything drawn on them. Knows nothing about React.
export class HeartScene {
  constructor(canvas, { isMobile = false, seed = 20240214 } = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.bloomCanvas = document.createElement('canvas');
    this.bloomCtx = this.bloomCanvas.getContext('2d');

    this.isMobile = isMobile;
    this.rng = mulberry32(seed);
    this.width = 0;
    this.height = 0;
    this.dpr = 1;
    this.view = { cx: 0, cy: 0, unit: 1, baseFont: 8, cos: 1, sin: 0, cosT: 1, sinT: 0, zoom: 1 };
    this.particles = null;
    this.buckets = null;
    this.sparkles = null;
    this.pos = { x: 0, y: 0, alpha: 0 };

    // User-controlled spin around the vertical axis, with inertia after a flick.
    this.spinAngle = 0;
    this.spinVelocity = 0;
    this.easingSpin = false;

    // Tilt around the horizontal axis (flip toward the top) and zoom, eased towards their targets.
    this.tilt = 0;
    this.tiltTarget = 0;
    this.zoom = 1;
    this.zoomTarget = 1;
  }

  // Zoom by a factor, eased (used by the wheel and the buttons).
  zoomBy(factor) {
    this.zoomTarget = clamp(this.zoomTarget * factor, MIN_ZOOM, MAX_ZOOM);
  }

  // Zoom immediately to an absolute value (used by pinch gestures).
  zoomTo(value) {
    this.zoomTarget = clamp(value, MIN_ZOOM, MAX_ZOOM);
    this.zoom = this.zoomTarget;
  }

  // Tilt around the horizontal axis. Positive delta leans the top away from the viewer.
  tiltBy(delta, immediate = false) {
    this.tiltTarget += delta;
    if (immediate) this.tilt = this.tiltTarget;
  }

  // Half turn over the horizontal axis: the heart flips upside down, eased.
  flip() {
    this.tiltTarget += Math.PI;
  }

  // Back to the front view, unzoomed.
  reset() {
    this.spinVelocity = 0;
    this.easingSpin = true;
    this.tiltTarget = 0;
    this.zoomTarget = 1;
  }

  // delta is in radians. `inertial` = true when it comes from a drag, so the heart keeps
  // turning briefly after the finger or mouse is released.
  spinBy(delta, inertial = false) {
    this.easingSpin = false;
    this.spinAngle = (this.spinAngle + delta) % TAU;
    if (inertial) {
      this.spinVelocity = this.spinVelocity * 0.4 + delta * 60 * 0.6;
    } else {
      this.spinVelocity += delta * 8;
    }
  }

  resize(width, height) {
    if (width < 2 || height < 2) return;

    this.width = width;
    this.height = height;
    this.dpr = Math.min(window.devicePixelRatio || 1, this.isMobile ? MOBILE_MAX_DPR : MAX_DPR);

    this.canvas.width = Math.round(width * this.dpr);
    this.canvas.height = Math.round(height * this.dpr);
    this.bloomCanvas.width = Math.max(1, Math.round(this.canvas.width / BLOOM_DOWNSCALE));
    this.bloomCanvas.height = Math.max(1, Math.round(this.canvas.height / BLOOM_DOWNSCALE));

    // The heart keeps its proportions: its size depends only on the stage's shorter constraint.
    const unit = Math.min(width * 0.3, height * 0.26);
    this.view = {
      cx: width / 2,
      cy: height * 0.52,
      unit,
      baseFont: Math.max(6, unit * 0.055),
      cos: this.view.cos,
      sin: this.view.sin,
      cosT: this.view.cosT,
      sinT: this.view.sinT,
      zoom: this.view.zoom,
    };

    if (!this.particles) this.createScene(unit, width, height);
  }

  createScene(unit, width, height) {
    const limits = this.isMobile ? PARTICLE_DENSITY.mobile : PARTICLE_DENSITY.desktop;
    const estimated = unit * unit * HEART_AREA_UNITS * PARTICLE_DENSITY.perPixel;
    const count = clamp(Math.round(estimated), limits.min, limits.max);

    this.particles = createHeartParticles(count, this.rng);
    this.buckets = buildBuckets(this.particles);

    const starBase = clamp(Math.round((width * height) / 9000), 60, 160);
    this.sparkles = new SparkleField({
      count: this.isMobile ? Math.round(starBase * 0.5) : starBase,
      rng: this.rng,
    });
  }

  render(t, dt) {
    if (!this.particles) return;
    const { ctx, canvas, width, height, dpr } = this;

    // Inertia: keep spinning, slowing down smoothly.
    this.spinAngle = (this.spinAngle + this.spinVelocity * dt) % TAU;
    this.spinVelocity *= Math.exp(-dt * 3);
    if (this.easingSpin) {
      const diff = wrapPi(-this.spinAngle);
      this.spinAngle = (this.spinAngle + diff * Math.min(1, dt * 6)) % TAU;
      if (Math.abs(diff) < 0.001) this.easingSpin = false;
    }

    this.tilt += wrapPi(this.tiltTarget - this.tilt) * Math.min(1, dt * 6);
    this.zoom += (this.zoomTarget - this.zoom) * Math.min(1, dt * 8);

    this.view.cos = Math.cos(this.spinAngle);
    this.view.sin = Math.sin(this.spinAngle);
    this.view.cosT = Math.cos(this.tilt);
    this.view.sinT = Math.sin(this.tilt);
    this.view.zoom = this.zoom;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, width, height);

    this.drawAura(t);

    ctx.globalCompositeOperation = 'lighter';
    drawTypography(ctx, this.buckets, t, this.view, this.pos);

    this.sparkles.update(dt, width, height);
    this.sparkles.draw(ctx, t, this.view.unit, width, height);

    this.applyBloom();
    canvas.dataset.frameTime = t.toFixed(2);
  }

  // Soft pink aura that breathes with the heartbeat.
  drawAura(t) {
    const { ctx, view, width, height } = this;
    const pulse = 1 + 0.05 * heartbeat(t);
    const radius = view.unit * 2.1 * pulse;
    const gradient = ctx.createRadialGradient(view.cx, view.cy, 0, view.cx, view.cy, radius);
    gradient.addColorStop(0, 'rgba(255, 46, 140, 0.2)');
    gradient.addColorStop(0.45, 'rgba(160, 20, 90, 0.07)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  }

  // Cheap bloom: shrink the frame, then add it back with additive blending.
  // Bilinear upscaling blurs the bright glyphs into a soft halo.
  applyBloom() {
    const { ctx, canvas, bloomCtx, bloomCanvas } = this;

    bloomCtx.globalCompositeOperation = 'source-over';
    bloomCtx.drawImage(canvas, 0, 0, bloomCanvas.width, bloomCanvas.height);

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = BLOOM_STRENGTH;
    ctx.drawImage(bloomCanvas, 0, 0, canvas.width, canvas.height);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  destroy() {
    this.particles = null;
    this.buckets = null;
    this.sparkles = null;
  }
}

export { PALETTE };
