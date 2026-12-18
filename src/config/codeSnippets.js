// Real excerpts of the engine logic, shown in the terminal panel.
// Each snippet is an array of lines; they are typed out one character at a time.

export const CODE_SNIPPETS = [
  [
    '// Implicit heart: a point is inside when f(x, y) <= 0',
    'const heartField = (x, y) => {',
    '  const a = x * x + y * y - 1;',
    '  return a * a * a - x * x * y * y * y;',
    '};',
  ],
  [
    '// Heartbeat: a sharp "lub" followed by a softer "dub"',
    'const heartbeat = (t) => {',
    '  const phase = (t % BEAT_PERIOD) / BEAT_PERIOD;',
    '  return bump(phase, 0.08, 0.05) + 0.6 * bump(phase, 0.28, 0.07);',
    '};',
  ],
  [
    '// Each fragment eases from its scatter point into the heart',
    'function computeParticlePosition(p, t, out) {',
    '  const form = easeOutCubic(clamp((t - p.delay) / INTRO_DURATION));',
    '  const mix = easeInOutCubic(form);',
    '  const beat = 1 + HEART_BEAT_AMPLITUDE * heartbeat(t);',
    '  const scatterX = p.sx + 0.12 * Math.sin(TAU_LOOP * t + p.phase2);',
    '  out.x = lerp(scatterX, p.hx * beat, mix);',
    '  return out;',
    '}',
  ],
  [
    '// Four-point star: four quadratic curves meeting at the tips',
    'function drawFourPointStar(ctx, x, y, r, alpha) {',
    '  const c = r * 0.22;',
    '  ctx.globalAlpha = alpha;',
    '  ctx.beginPath();',
    '  ctx.moveTo(x, y - r);',
    '  ctx.quadraticCurveTo(x + c, y - c, x + r, y);',
    '  ctx.quadraticCurveTo(x + c, y + c, x, y + r);',
    '  ctx.quadraticCurveTo(x - c, y + c, x - r, y);',
    '  ctx.quadraticCurveTo(x - c, y - c, x, y - r);',
    '  ctx.fill();',
    '}',
  ],
  [
    '// Bloom: downscale the frame, then add it back additively',
    'bloomCtx.drawImage(canvas, 0, 0, bloomW, bloomH);',
    "ctx.globalCompositeOperation = 'lighter';",
    'ctx.globalAlpha = BLOOM_STRENGTH;',
    'ctx.drawImage(bloomCanvas, 0, 0, canvas.width, canvas.height);',
  ],
];
