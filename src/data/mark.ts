/**
 * Authoritative FormiqLab mark.
 *
 * Centers are the distance-transform peaks of references/incoming/formiqlab-logo.png,
 * measured in that file’s 98×97 mark (one pixel = one unit). The incoming files
 * are unchanged. Radius and display stroke match the same raster: node radius
 * about 8, arm thickness about 3. Standard and micro strokes are optical
 * corrections for small sizes only. Topology, order, and asymmetry are the
 * original graph.
 *
 * n3 is the structural junction the implosion folds toward.
 * n1 is the upper-right node used as the digital accent. It is not the fold focus.
 */
export type OpticalSize = "micro" | "standard" | "display";

export type MarkNode = {
  id: string;
  x: number;
  y: number;
};

export type MarkLink = {
  id: string;
  a: number;
  b: number;
};

export const markNodes: MarkNode[] = [
  { id: "n0", x: 58, y: 8 },
  { id: "n1", x: 88, y: 19 },
  { id: "n2", x: 8, y: 34 },
  { id: "n3", x: 49, y: 52 },
  { id: "n4", x: 8, y: 80 },
  { id: "n5", x: 62, y: 88 },
];

export const markLinks: MarkLink[] = [
  { id: "l01", a: 0, b: 1 },
  { id: "l02", a: 0, b: 2 },
  { id: "l03", a: 0, b: 3 },
  { id: "l23", a: 2, b: 3 },
  { id: "l24", a: 2, b: 4 },
  { id: "l34", a: 3, b: 4 },
  { id: "l35", a: 3, b: 5 },
  { id: "l45", a: 4, b: 5 },
  { id: "l15", a: 1, b: 5 },
];

/** Structural implosion focus. Not the accent. */
export const markHub = 3;

/** Upper-right node. Digital accent only; the fold still targets markHub. */
export const markAccent = 1;

export const markImplosionFocus = markHub;

export const markAccentNode = markAccent;

export const markRadius: Record<OpticalSize, number> = {
  micro: 8.4,
  standard: 8,
  display: 8,
};

export const markStroke: Record<OpticalSize, number> = {
  micro: 6.2,
  standard: 4,
  display: 3,
};

/** Frames the ink box (0…96) with even padding. Asymmetry stays in the graph. */
export const markViewBox = "-6 -6 108 108";

/** Extra canvas so the favicon does not touch the browser chrome. */
export const markFaviconViewBox = "-10 -10 116 116";
