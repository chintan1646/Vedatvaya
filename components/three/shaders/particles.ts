/**
 * Particle morph shader.
 * position = mandala target, aTarget = neural-net target, aRand = 4 randoms.
 * uMorph 0→1 sends each particle along a curved path (quadratic Bézier via a
 * random "swirl" midpoint) with its own delay, so the change ripples through.
 * uIntro 0→1 flies the particles in from a scattered shell.
 */
export const particleVertex = /* glsl */ `
uniform float uTime;
uniform float uMorph;
uniform float uIntro;
uniform float uSize;
uniform float uPixelRatio;

attribute vec3 aTarget;
attribute vec4 aRand;

varying float vAlpha;
varying float vHeat;

float easeInOut(float t) {
  return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) * 0.5;
}

void main() {
  float m = easeInOut(clamp((uMorph - aRand.x * 0.35) / 0.65, 0.0, 1.0));

  vec3 swirl = normalize(vec3(aRand.y - 0.5, aRand.z - 0.5, aRand.w - 0.5) + 1e-4);
  vec3 a = position;
  vec3 b = aTarget;
  vec3 mid = mix(a, b, 0.5) + swirl * (0.25 + aRand.y * 0.75);
  vec3 pos = mix(mix(a, mid, m), mix(mid, b, m), m);

  float ip = easeInOut(clamp((uIntro - aRand.w * 0.45) / 0.55, 0.0, 1.0));
  vec3 scatter = swirl * (5.0 + aRand.x * 4.0);
  pos = mix(scatter, pos, ip);

  float t = uTime * 0.6 + aRand.z * 6.2831;
  // Idle drift: barely there in the mandala (keeps the line-work crisp), livelier in the network.
  float drift = mix(0.003, 0.014, m) * (1.0 + 2.0 * aRand.y);
  pos += vec3(sin(t), cos(t * 1.3), sin(t * 0.7)) * drift;

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;

  float size = uSize * (0.45 + aRand.y * aRand.y * 1.6);
  gl_PointSize = size * uPixelRatio / -mv.z;

  float twinkle = 0.65 + 0.35 * sin(uTime * (0.8 + aRand.x * 1.6) + aRand.w * 40.0);
  vAlpha = twinkle * ip;
  vHeat = aRand.y;
}
`;

export const particleFragment = /* glsl */ `
uniform vec3 uGold;
uniform vec3 uGlow;
uniform float uOpacity;

varying float vAlpha;
varying float vHeat;

void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float core = pow(smoothstep(0.5, 0.0, d), 1.6);
  vec3 col = mix(uGold, uGlow, core * (0.35 + vHeat * 0.65));
  gl_FragColor = vec4(col, core * vAlpha * uOpacity);
  #include <colorspace_fragment>
}
`;

/** Neural-net edges: faint gold lines with bright pulses travelling layer to layer. */
export const lineVertex = /* glsl */ `
attribute float aT;
attribute float aSeed;
varying float vT;
varying float vSeed;
void main() {
  vT = aT;
  vSeed = aSeed;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const lineFragment = /* glsl */ `
uniform float uTime;
uniform float uReveal;
uniform vec3 uGold;
uniform vec3 uGlow;
varying float vT;
varying float vSeed;
void main() {
  float speed = 0.22 + vSeed * 0.3;
  float head = fract(uTime * speed + vSeed * 7.0);
  float d = head - vT;
  float pulse = d >= 0.0 ? exp(-d * 12.0) : exp(d * 90.0);
  float alpha = (0.16 + pulse * 0.95) * uReveal;
  vec3 col = mix(uGold, uGlow, pulse) * (1.0 + pulse * 1.4);
  gl_FragColor = vec4(col, alpha);
  #include <colorspace_fragment>
}
`;

/** Full-screen radial navy backdrop with a soft gold glow behind the mandala. */
export const backdropVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.9999, 1.0);
}
`;

export const backdropFragment = /* glsl */ `
uniform vec2 uCenter;
uniform float uAspect;
uniform vec3 uInner;
uniform vec3 uOuter;
uniform vec3 uGlow;
uniform float uGlowAmount;
varying vec2 vUv;
void main() {
  vec2 p = vUv - uCenter;
  p.x *= uAspect;
  float d = length(p);
  vec3 col = mix(uInner, uOuter, smoothstep(0.0, 0.9, d));
  col += uGlow * uGlowAmount * exp(-d * d * 10.0);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}
`;
