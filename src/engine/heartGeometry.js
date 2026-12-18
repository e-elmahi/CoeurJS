// Implicit heart curve: (x² + y² − 1)³ − x²y³ = 0. Points with f <= 0 are inside.

export function heartField(x, y) {
  const a = x * x + y * y - 1;
  return a * a * a - x * x * y * y * y;
}

export function isInsideHeart(x, y) {
  return heartField(x, y) <= 0;
}

// Finds the outline point along a ray from the origin (the heart is star-shaped from its centre).
// Scans outward for the sign change, then bisects to machine-friendly precision.
export function heartBoundaryPoint(theta) {
  const dx = Math.cos(theta);
  const dy = Math.sin(theta);
  const STEPS = 64;
  const MAX_R = 1.6;
  let prevR = 0;
  let prevF = heartField(0, 0);
  const startInside = prevF <= 0;

  for (let i = 1; i <= STEPS; i++) {
    const r = (i / STEPS) * MAX_R;
    const f = heartField(dx * r, dy * r);
    if ((f <= 0) !== startInside) {
      let lo = prevR;
      let hi = r;
      for (let k = 0; k < 30; k++) {
        const mid = (lo + hi) / 2;
        const fm = heartField(dx * mid, dy * mid);
        if ((fm <= 0) === startInside) lo = mid;
        else hi = mid;
      }
      const rr = (lo + hi) / 2;
      return { x: dx * rr, y: dy * rr };
    }
    prevR = r;
    prevF = f;
  }
  return null;
}
