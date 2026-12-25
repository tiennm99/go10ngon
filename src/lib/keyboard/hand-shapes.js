/**
 * Outlines of a left hand resting on the home row, seen from above. Units are SVG units; one key
 * is 46 wide. The right hand is the same drawing mirrored.
 */

/** @typedef {[x: number, y: number, r: number]} Joint centre and half width of a finger there */

/**
 * From the knuckle to the centre of the fingertip.
 * @type {Record<'pinky' | 'ring' | 'middle' | 'index' | 'thumb', Joint[]>}
 */
const SPINES = {
  pinky: [[60, 182, 17], [51, 148, 15], [45, 118, 15.5], [42, 88, 13.5], [41, 62, 11.5]],
  ring: [[97, 166, 19], [92, 128, 17], [88, 97, 17.5], [86, 70, 15], [86, 49, 13]],
  middle: [[137, 160, 20], [134, 120, 18], [132, 88, 18.5], [131, 62, 16], [131, 43, 13.5]],
  index: [[176, 170, 19.5], [177, 132, 17.5], [178, 100, 18], [178, 73, 15.5], [178, 51, 13]],
  thumb: [[158, 288, 24], [189, 240, 22], [207, 204, 18.5], [217, 173, 18], [223, 147, 14.5]],
};

/**
 * Back of the hand, clockwise from the wrist.
 * @type {[number, number][]}
 */
const PALM = [
  [88, 372], [86, 335], [74, 300], [54, 262], [43, 222], [43, 184], [62, 166], [97, 150],
  [137, 142], [176, 152], [195, 168], [199, 190], [208, 214], [204, 246], [191, 278], [181, 304],
  [167, 334], [161, 372],
];

/**
 * Catmull-Rom interpolation of one coordinate.
 * @param {number} a value before the segment
 * @param {number} b value at its start
 * @param {number} c value at its end
 * @param {number} d value after it
 * @param {number} t position, 0 to 1
 * @returns {number} the value at t
 */
function spline(a, b, c, d, t) {
  return (
    b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))
  );
}

/**
 * Smooth curve through the points, sampled densely.
 * @param {number[][]} points points of any dimension
 * @param {number} [steps] samples per segment
 * @returns {number[][]} the samples, both ends included
 */
function smooth(points, steps = 8) {
  const at = (/** @type {number} */ i) => points[Math.min(Math.max(i, 0), points.length - 1)];
  const samples = [];
  for (let i = 0; i < points.length - 1; i += 1) {
    for (let step = 0; step < steps; step += 1) {
      samples.push(
        points[i].map((_, axis) =>
          spline(at(i - 1)[axis], at(i)[axis], at(i + 1)[axis], at(i + 2)[axis], step / steps),
        ),
      );
    }
  }
  return [...samples, points[points.length - 1]];
}

/**
 * @param {number[][]} points points to join
 * @returns {string} open SVG path
 */
function toPath(points) {
  return `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`;
}

/**
 * Unit direction of the spine at a sample.
 * @param {number[][]} spine sampled spine
 * @param {number} i sample index
 * @returns {[number, number]} direction towards the fingertip
 */
function directionAt(spine, i) {
  const [x0, y0] = spine[Math.max(i - 1, 0)];
  const [x1, y1] = spine[Math.min(i + 1, spine.length - 1)];
  const length = Math.hypot(x1 - x0, y1 - y0);
  return [(x1 - x0) / length, (y1 - y0) / length];
}

/**
 * Skin fold across the finger, bowed towards the tip.
 * @param {number[]} sample spine sample
 * @param {[number, number]} direction direction of the finger there
 * @param {number} reach half length of the fold as a share of the half width
 * @returns {string} SVG path
 */
function fold([x, y, r], [dx, dy], reach) {
  const [px, py] = [-dy * r * reach, dx * r * reach];
  const points = [
    [x - px, y - py],
    [x + dx * 3.5, y + dy * 3.5],
    [x + px, y + py],
  ];
  const [from, bend, to] = points.map((point) => point.map((value) => value.toFixed(1)).join(' '));
  return `M${from}Q${bend} ${to}`;
}

/**
 * @param {Joint[]} joints spine of the finger
 * @returns {{ outline: string, folds: string[], nail: { x: number, y: number, rx: number, ry: number,
 *   angle: number }, base: { x: number, y: number }, solid: { x: number, y: number } }} the shapes;
 *   a highlight fades in from `base` to `solid`, so the finger blends into the hand
 */
function drawFinger(joints) {
  const spine = smooth(joints);
  const sides = [1, -1].map((side) =>
    spine.map(([x, y, r], i) => {
      const [dx, dy] = directionAt(spine, i);
      return [x - dy * r * side, y + dx * r * side];
    }),
  );
  const last = spine.length - 1;
  const [tipX, tipY, tipR] = spine[last];
  const [dx, dy] = directionAt(spine, last);
  const cap = Array.from({ length: 11 }, (_, i) => {
    const angle = (Math.PI * (i + 1)) / 12;
    const across = Math.cos(angle) * tipR;
    const along = Math.sin(angle) * tipR * 1.12;
    return [tipX - dy * across + dx * along, tipY + dx * across + dy * along];
  });
  const at = (/** @type {number} */ joint) => joint * 8;
  const point = (/** @type {number} */ i) => ({ x: spine[i][0], y: spine[i][1] });
  return {
    outline: toPath([...sides[0], ...cap, ...sides[1].reverse()]),
    folds: [
      fold(spine[at(2) - 1], directionAt(spine, at(2) - 1), 0.62),
      fold(spine[at(2) + 1], directionAt(spine, at(2) + 1), 0.5),
      fold(spine[at(3)], directionAt(spine, at(3)), 0.5),
    ],
    nail: {
      x: tipX + dx * tipR * 0.1,
      y: tipY + dy * tipR * 0.1,
      rx: tipR * 0.64,
      ry: tipR * 0.84,
      angle: (Math.atan2(dy, dx) * 180) / Math.PI + 90,
    },
    base: point(2),
    solid: point(at(1) + 2),
  };
}

export const HAND = {
  palm: toPath(smooth(PALM)),
  fingers: {
    pinky: drawFinger(SPINES.pinky),
    ring: drawFinger(SPINES.ring),
    middle: drawFinger(SPINES.middle),
    index: drawFinger(SPINES.index),
    thumb: drawFinger(SPINES.thumb),
  },
  /** Tendons between the wrist and the knuckles. */
  tendons: ['M66 200Q76 236 92 268', 'M99 188Q104 226 110 260', 'M137 184Q134 222 129 258', 'M173 194Q162 228 148 260'],
};
