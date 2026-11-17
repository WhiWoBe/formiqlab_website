export const MOTION = {
  instant: 220,
  fast: 400,
  standard: 950,
  deliberate: 1300,
  process: 1650,

  logo: {
    implode: 500,
    transfer: 160,
    expand: 540,
    settle: 210,
  },

  emitter: {
    arm: 300,
    pause: 130,
    deploy: 480,
    return: 450,
  },

  hero: {
    plaqueHold: 480,
    outlineReveal: 520,
    cnc: 2450,
    cncHold: 400,
    engravingMin: 2200,
    engraving: 2500,
    engravingMax: 3000,
    consolidate: 260,
    resolve: 420,
  },

  text: {
    fdm: 1650,
    cnc: 1700,
    assembly: 1550,
    replayFactor: 0.64,
  },
} as const;
