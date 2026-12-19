/**
 * Smoothed per-frame values computed once by HeroWorld (useFrame, priority -1)
 * and read by the 3D components, so every piece animates from the same numbers.
 */
export type Live = {
  /** 0 = mandala, 1 = neural net. */
  morph: number;
  /** 0 = logo centred, 1 = logo moved aside and small. */
  aside: number;
  intro: number;
  logoReveal: number;
  /** 0 = hero composition, 1 = contact composition (centred mandala, no logo). */
  contact: number;
};

export const createLive = (): Live => ({
  morph: 0,
  aside: 0,
  intro: 0,
  logoReveal: 0,
  contact: 0,
});
