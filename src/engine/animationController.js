// Drives a requestAnimationFrame loop and reports elapsed time and frame delta.
export class AnimationController {
  constructor(onFrame) {
    this.onFrame = onFrame;
    this.frameId = 0;
    this.last = 0;
    this.elapsed = 0;
    this.running = false;
    this.tick = this.tick.bind(this);
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.last = performance.now();
    this.frameId = requestAnimationFrame(this.tick);
  }

  tick(now) {
    // Clamp the delta so returning from a background tab does not jump the animation.
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    this.elapsed += dt;
    this.onFrame(this.elapsed, dt);
    if (this.running) this.frameId = requestAnimationFrame(this.tick);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.frameId);
  }
}
