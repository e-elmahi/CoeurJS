// Central configuration for the heart experience.
// Every ambient motion is periodic in LOOP_PERIOD so the animation loops seamlessly.

export const LOOP_PERIOD = 12;                       // seconds
export const TAU_LOOP = (Math.PI * 2) / LOOP_PERIOD;
export const BEAT_PERIOD = 1.2;                     // 10 heartbeats per loop (divides LOOP_PERIOD)
export const INTRO_DURATION = 4.2;                  // seconds for particles to gather into the heart
export const HEART_BEAT_AMPLITUDE = 0.035;          // relative scale pulse
export const MORPH_AMPLITUDE = 0.018;               // soft wave that keeps the silhouette alive

export const HEART_AREA_UNITS = 2.1;                // approximate filled area of the heart in unit space
export const PARTICLE_DENSITY = {
  perPixel: 1 / 40,                                 // one text fragment per ~40 px² of heart
  desktop: { min: 1400, max: 2600 },
  mobile: { min: 700, max: 1400 },
};

export const MAX_DPR = 2;
export const MOBILE_MAX_DPR = 1.5;
export const BLOOM_DOWNSCALE = 4;
export const BLOOM_STRENGTH = 0.6;

export const FONT_STACK = '"Cormorant Garamond", Georgia, "Times New Roman", serif';
export const SIZE_FACTORS = [0.7, 1, 1.35, 1.8];    // multiplied by the responsive base font size
export const PALETTE = ['#ff4fa3', '#ff7eb6', '#e0399a', '#ff2f8e', '#ffe9f3']; // last entry = pale white
export const STAR_COLORS = ['#ffffff', '#ffd1e6', '#ff9fcf'];

export const FRAGMENTS = {
  words: [
    'amour', 'love', 'cœur', 'amor', 'amore', 'liebe', 'حب', 'عشق', 'beloved', 'forever',
    'soul', 'rose', 'bloom', 'dream', 'lumière', 'tender', 'âme', 'silence', 'heart', 'velvet',
  ],
  phrases: ['je t’aime', 'mon cœur', 'te quiero', 'for you', 'always', 'ti amo', 'stay', 'ever near'],
};
