/**
 * Geometry of the Vedatvaya "V" mark, in a 100×100 box (y grows downward,
 * like SVG). Shared by the inline SVG (components/ui/LogoMark) and the
 * extruded 3D mark (components/three/LogoMark3D), so both always match.
 *
 * TODO: this is a recreation from the brand description (three gold strokes
 * with round caps + a diamond on top). Re-trace it from /public/brand/logo.svg
 * once the original file is available.
 */

export type Point = [number, number];

export const LOGO_VIEWBOX = 100;
export const LOGO_STROKE_WIDTH = 7;

/** Three strokes with round end caps: left arm, right arm, centre stem. */
export const LOGO_STROKES: { from: Point; to: Point }[] = [
  { from: [20, 30], to: [47, 84] },
  { from: [80, 30], to: [53, 84] },
  { from: [50, 42], to: [50, 66] },
];

/** Diamond above the centre stem (top, right, bottom, left). */
export const LOGO_DIAMOND: Point[] = [
  [50, 11],
  [57.5, 20],
  [50, 29],
  [42.5, 20],
];

export const strokePath = ({ from, to }: { from: Point; to: Point }) =>
  `M${from[0]} ${from[1]} L${to[0]} ${to[1]}`;

export const diamondPath = () => `M${LOGO_DIAMOND.map((p) => p.join(" ")).join(" L")} Z`;
