import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';

interface LiquidTypographyCanvasProps {
  reducedMotion: boolean;
  phase?: 'intro' | 'transitioning' | 'done';
}

// Power-of-two dimensions enable native WebGL 1 & 2 mipmapping (LINEAR_MIPMAP_LINEAR)
// and tightly frame the typography for crisp SDF resolution without unnecessary fill cost.
const MASK_W = 1024;
const MASK_H = 512;
const INF = 1e9;

const cachedMaps = new Map<string, Uint8Array>();
let scratchDistIn: Float32Array | null = null;
let scratchDistOut: Float32Array | null = null;
let scratchHeight: Float32Array | null = null;
let scratchBlurTmp: Float32Array | null = null;
let scratchCanvas: HTMLCanvasElement | null = null;

/**
 * Exact O(n) 1D Felzenszwalb-Huttenlocher squared Euclidean distance transform.
 */
function edt1d(
  f: Float32Array,
  n: number,
  v: Int32Array,
  z: Float32Array,
  out: Float32Array,
) {
  let k = 0;
  v[0] = 0;
  z[0] = -INF;
  z[1] = INF;

  for (let q = 1; q < n; q++) {
    let s =
      (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    while (s <= z[k]) {
      k--;
      s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    }
    k++;
    v[k] = q;
    z[k] = s;
    z[k + 1] = INF;
  }

  k = 0;
  for (let q = 0; q < n; q++) {
    while (z[k + 1] < q) k++;
    const dx = q - v[k];
    out[q] = dx * dx + f[v[k]];
  }
}

function edt2d(grid: Float32Array, w: number, h: number) {
  const maxDim = Math.max(w, h);
  const f = new Float32Array(maxDim);
  const out = new Float32Array(maxDim);
  const v = new Int32Array(maxDim);
  const z = new Float32Array(maxDim + 1);

  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) f[y] = grid[y * w + x];
    edt1d(f, h, v, z, out);
    for (let y = 0; y < h; y++) grid[y * w + x] = out[y];
  }

  for (let y = 0; y < h; y++) {
    const row = y * w;
    for (let x = 0; x < w; x++) f[x] = grid[row + x];
    edt1d(f, w, v, z, out);
    for (let x = 0; x < w; x++) grid[row + x] = out[x];
  }
}

/**
 * Separable 5-tap Gaussian [1, 4, 6, 4, 1] / 16 smoothing on the float height field.
 * Rounds sharp medial-axis creases down letter spines into C2-smooth liquid domes
 * so specular reflections glide seamlessly without seam flickering.
 */
function smoothHeightField(src: Float32Array, tmp: Float32Array, w: number, h: number) {
  for (let y = 0; y < h; y++) {
    const row = y * w;
    for (let x = 0; x < w; x++) {
      const xm2 = x >= 2 ? x - 2 : 0;
      const xm1 = x >= 1 ? x - 1 : 0;
      const xp1 = x + 1 < w ? x + 1 : w - 1;
      const xp2 = x + 2 < w ? x + 2 : w - 1;
      tmp[row + x] =
        (src[row + xm2] +
          4 * src[row + xm1] +
          6 * src[row + x] +
          4 * src[row + xp1] +
          src[row + xp2]) *
        0.0625;
    }
  }

  for (let y = 0; y < h; y++) {
    const ym2 = (y >= 2 ? y - 2 : 0) * w;
    const ym1 = (y >= 1 ? y - 1 : 0) * w;
    const y0 = y * w;
    const yp1 = (y + 1 < h ? y + 1 : h - 1) * w;
    const yp2 = (y + 2 < h ? y + 2 : h - 1) * w;
    for (let x = 0; x < w; x++) {
      src[y0 + x] =
        (tmp[ym2 + x] +
          4 * tmp[ym1 + x] +
          6 * tmp[y0 + x] +
          4 * tmp[yp1 + x] +
          tmp[yp2 + x]) *
        0.0625;
    }
  }
}

/**
 * Generates an RGBA8 inflated 3D liquid-pearl SDF heightmap:
 *  R: C2-smoothed rounded pillow dome height [0..255]
 *  G: signed distance field centered at 0.5 [0..255] for crisp anti-aliased contours
 *  B: grounded ambient-occlusion shadow halo [0..255]
 */
function buildTypographyMap(compact: boolean, fontReady: boolean): Uint8Array {
  const cacheKey = `${compact ? 'compact' : 'wide'}:${fontReady ? 'webfont' : 'fallback'}`;
  const cached = cachedMaps.get(cacheKey);
  if (cached) return cached;

  if (!scratchCanvas) {
    scratchCanvas = document.createElement('canvas');
    scratchCanvas.width = MASK_W;
    scratchCanvas.height = MASK_H;
  }
  const ctx = scratchCanvas.getContext('2d', { willReadFrequently: true });
  const rgba = new Uint8Array(MASK_W * MASK_H * 4);
  if (!ctx) return rgba;

  ctx.clearRect(0, 0, MASK_W, MASK_H);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Larger glyph framing inside 1024x512 boosts SDF stroke resolution (~20% more detail)
  // while fitTextUv scales consistently back to the exact original on-screen size.
  if (compact) {
    ctx.font = '800 82px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('CHRISTINE SP.', MASK_W / 2, MASK_H * 0.37);
    ctx.font = '800 126px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('BALBUENA', MASK_W / 2, MASK_H * 0.62);
  } else {
    ctx.font = '800 74px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('CHRISTINE SP.', MASK_W / 2, MASK_H * 0.36);
    ctx.font = '800 132px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('BALBUENA', MASK_W / 2, MASK_H * 0.62);
  }

  const pixels = ctx.getImageData(0, 0, MASK_W, MASK_H).data;
  const total = MASK_W * MASK_H;
  if (!scratchDistIn) scratchDistIn = new Float32Array(total);
  if (!scratchDistOut) scratchDistOut = new Float32Array(total);
  if (!scratchHeight) scratchHeight = new Float32Array(total);
  if (!scratchBlurTmp) scratchBlurTmp = new Float32Array(total);

  const distIn = scratchDistIn;
  const distOut = scratchDistOut;
  const heightBuf = scratchHeight;

  for (let i = 0; i < total; i++) {
    const a = pixels[i * 4 + 3];
    if (a >= 128) {
      distIn[i] = INF;
      distOut[i] = 0;
    } else {
      distIn[i] = 0;
      distOut[i] = INF;
    }
  }

  edt2d(distIn, MASK_W, MASK_H);
  edt2d(distOut, MASK_W, MASK_H);

  const domeRadius = compact ? 20 : 22;
  const sdfSpread = 15;

  for (let i = 0; i < total; i++) {
    const dIn = Math.sqrt(distIn[i]);
    const t = Math.min(1, Math.max(0, dIn / domeRadius));
    const parabolicProfile = 1 - (1 - t) * (1 - t);
    const smoothProfile = t * t * (3 - 2 * t);
    heightBuf[i] = 0.72 * parabolicProfile + 0.28 * smoothProfile;
  }

  // Smooth out medial-axis spine creases before 8-bit quantization
  smoothHeightField(heightBuf, scratchBlurTmp, MASK_W, MASK_H);

  for (let i = 0; i < total; i++) {
    const aNorm = pixels[i * 4 + 3] / 255;
    const dIn = Math.sqrt(distIn[i]);
    const dOut = Math.sqrt(distOut[i]);

    const signedDist = dIn > 0 ? dIn - 0.5 + aNorm : -(dOut - aNorm);
    const sdfNorm = Math.max(0, Math.min(1, 0.5 + signedDist / (2 * sdfSpread)));
    const halo = Math.exp(-dOut / 20);

    const o = i * 4;
    rgba[o] = Math.round(Math.max(0, Math.min(1, heightBuf[i])) * 255);
    rgba[o + 1] = Math.round(sdfNorm * 255);
    rgba[o + 2] = Math.round(halo * 255);
    rgba[o + 3] = 255;
  }

  cachedMaps.set(cacheKey, rgba);
  return rgba;
}

const VERT_SRC = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision highp float;

varying vec2 vUv;

uniform sampler2D uTextMap;
uniform vec2 uResolution;
uniform float uTime;
uniform float uReveal;
uniform float uClose;
uniform float uTextReady;
uniform float uMotionScale;
uniform float uTexAspect;

vec2 fitTextUv(vec2 uv, float scaleMult) {
  float viewAspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 centered = uv - 0.5;
  if (viewAspect > uTexAspect) {
    centered.x *= viewAspect / uTexAspect;
  } else {
    centered.y *= uTexAspect / viewAspect;
  }
  // Compensate for larger internal glyph framing so visual name size matches original proportions
  centered *= 1.15 * scaleMult;
  return centered + 0.5;
}

vec4 sampleGlyph(vec2 uv) {
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
    return vec4(0.0, 0.0, 0.0, 1.0);
  }
  return texture2D(uTextMap, vec2(uv.x, 1.0 - uv.y));
}

// High-gloss milky-pearl & liquid-metal studio environment
vec3 samplePearlStudioEnv(vec3 refl, float surfaceHeight, float sweepPhase) {
  float y = clamp(refl.y * 0.5 + 0.5, 0.0, 1.0);
  float x = refl.x;

  vec3 pureGloss = vec3(1.00, 0.996, 0.990);
  vec3 pearlIvory = vec3(0.958, 0.950, 0.966);
  vec3 silverMid = vec3(0.750, 0.738, 0.794);
  vec3 slateShadow = vec3(0.390, 0.374, 0.436);
  vec3 lavenderSilk = vec3(0.810, 0.745, 0.955);

  float upperDome = smoothstep(0.30, 0.85, y);
  float horizonCrease = smoothstep(0.24, 0.40, y) * (1.0 - smoothstep(0.42, 0.62, y));
  float lowerBounce = 1.0 - smoothstep(0.10, 0.36, y);

  vec3 col = mix(silverMid, pearlIvory, upperDome);
  col = mix(col, slateShadow, horizonCrease * 0.70);
  col = mix(col, lavenderSilk, lowerBounce * 0.38);

  // Smooth drifting softbox sheen gliding across curved liquid surfaces
  float softbox = smoothstep(0.70, 0.94, refl.y + 0.16 * sin(x * 2.0 + sweepPhase));
  col = mix(col, pureGloss, softbox * 0.90);

  // Pillowy luminance toward the inflated center spine
  col = mix(col, pearlIvory, smoothstep(0.32, 0.94, surfaceHeight) * 0.32);

  return col;
}

void main() {
  vec2 uv = vUv;
  float aspect = uResolution.x / max(uResolution.y, 1.0);

  // Smooth cubic opening unfold & liquid coalesce
  float openLinear = clamp(uReveal, 0.0, 1.0);
  float openEase = 1.0 - pow(1.0 - openLinear, 3.0);

  // Smooth closing liquid dissolve & flowing curtain reveal
  float closeLinear = clamp(uClose, 0.0, 1.0);
  float textClose = smoothstep(0.0, 0.76, closeLinear);
  float bgClose = smoothstep(0.14, 1.0, closeLinear);

  // Compute isotropic text-space coordinates first so liquid ripples never stretch disproportionately across viewports
  float scaleMult = mix(1.065, 1.0, openEase) * mix(1.0, 0.976, textClose);
  vec2 baseTextUv = fitTextUv(uv, scaleMult);

  // Single-velocity continuous traveling liquid wave across the full 2s timeline (zero abrupt start/stop clamps)
  float waveCenter = mix(-0.08, 1.08, clamp(uTime / 2.0, 0.0, 1.0));
  float waveBand = exp(-pow((baseTextUv.x - waveCenter) * 3.6, 2.0)) * uMotionScale;

  // Low-frequency organic harmonic flow in isotropic text space
  float p1 = baseTextUv.x * 5.6 - uTime * 2.5 + baseTextUv.y * 2.4;
  float p2 = baseTextUv.y * 5.0 + uTime * 2.1 - baseTextUv.x * 2.2;
  float pWave = (baseTextUv.x - waveCenter) * 8.5;

  float harmonicX = sin(p1) * 0.0026 * uMotionScale;
  float harmonicY = cos(p2) * 0.0026 * uMotionScale;
  float crestRipple = sin(pWave) * waveBand * 0.0024;

  // Smooth C1 modulation during entrance settle & closing melt
  float entranceAmp = (1.0 - openEase) * 0.0038 * uMotionScale;
  float closingAmp = textClose * 0.0085 * uMotionScale;
  vec2 transitionFlow = vec2(
    sin(baseTextUv.y * 6.0 - uTime * 3.2 + baseTextUv.x * 1.8),
    cos(baseTextUv.x * 5.5 + uTime * 2.9 - baseTextUv.y * 1.8)
  ) * (entranceAmp + closingAmp);

  float verticalDrift = (-(1.0 - openEase) * 0.014 + textClose * 0.022) * uMotionScale;

  vec2 isotropicWarp = vec2(
    harmonicX + crestRipple + transitionFlow.x,
    harmonicY + crestRipple * 0.70 + transitionFlow.y + verticalDrift
  );

  vec2 textUv = baseTextUv - isotropicWarp;
  vec4 glyph = sampleGlyph(textUv);

  float openThreshold = mix(0.55, 0.50, openEase);
  float closeThreshold = mix(0.0, 0.11, textClose);
  float threshold = openThreshold + closeThreshold;

  float edgeWidth = mix(0.065, 0.015, openEase) + mix(0.0, 0.085, textClose);
  float openAlpha = smoothstep(0.03, 0.50, openLinear);
  float closeAlpha = 1.0 - smoothstep(0.08, 0.88, textClose);
  float mask = smoothstep(threshold - edgeWidth, threshold + edgeWidth, glyph.g) * openAlpha * closeAlpha * uTextReady;

  // Rotated 4-diagonal Sobel gradient across the C2-smoothed heightmap eliminates stair-step shimmer and spine flicker
  vec2 eps = vec2(2.0 / 1024.0, 2.0 / 512.0);
  float hNW = sampleGlyph(textUv + vec2(-eps.x,  eps.y)).r;
  float hNE = sampleGlyph(textUv + vec2( eps.x,  eps.y)).r;
  float hSW = sampleGlyph(textUv + vec2(-eps.x, -eps.y)).r;
  float hSE = sampleGlyph(textUv + vec2( eps.x, -eps.y)).r;

  float gradX = ((hNW + hSW) - (hNE + hSE)) * 0.5;
  float gradY = ((hSW + hSE) - (hNW + hNE)) * 0.5;

  // Surface normal ripple slopes locked in phase with the isotropic wave field so highlights glide smoothly across strokes
  float rippleSlopeX = (cos(p1) * 0.15 + waveBand * 0.22 * cos(pWave)) * uMotionScale;
  float rippleSlopeY = (-sin(p2) * 0.13 + waveBand * 0.11 * sin(baseTextUv.y * 6.5)) * uMotionScale;

  float nx = gradX * 2.50 + rippleSlopeX;
  float ny = gradY * 2.50 + rippleSlopeY;
  vec3 N = normalize(vec3(nx, ny, 0.54 + 0.26 * glyph.r));

  vec3 V = vec3(0.0, 0.0, 1.0);
  vec3 R = reflect(-V, N);

  float sweepPhase = uTime * 1.40 * uMotionScale;
  vec3 baseLiquid = samplePearlStudioEnv(R, glyph.r, sweepPhase);

  // Dual studio highlights: sweeping overhead gloss + lavender silk rim reflection
  vec3 LKey = normalize(vec3(-0.46 + 0.24 * sin(sweepPhase * 0.85), 0.72 + 0.07 * cos(sweepPhase), 0.74));
  vec3 LRim = normalize(vec3(0.60, -0.44, 0.62));
  vec3 HKey = normalize(LKey + V);
  vec3 HRim = normalize(LRim + V);

  float diffuseKey = max(dot(N, LKey), 0.0);
  float specTight = pow(max(dot(N, HKey), 0.0), 44.0);
  float specBroad = pow(max(dot(N, HKey), 0.0), 13.0);
  float specRim = pow(max(dot(N, HRim), 0.0), 18.0);
  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.6);

  vec3 shadedLiquid = baseLiquid * (0.76 + 0.28 * diffuseKey);
  shadedLiquid += vec3(1.0, 0.996, 0.992) * (specTight * 0.88 + specBroad * 0.24);
  shadedLiquid += vec3(0.79, 0.72, 0.94) * (specRim * 0.28 + fresnel * 0.18);

  // Subtle passing specular glaze synced with the traveling liquid wave
  shadedLiquid += vec3(0.96, 0.93, 1.0) * waveBand * 0.12 * glyph.r;

  // Editorial charcoal rim meniscus anchored cleanly and melting softly during opening/closing
  float rimShift = glyph.g - (threshold - 0.50);
  float outerMeniscus = smoothstep(0.46, 0.56, rimShift) * (1.0 - smoothstep(0.56, 0.76, rimShift));
  shadedLiquid = mix(shadedLiquid, vec3(0.22, 0.20, 0.25), outerMeniscus * 0.52 * openEase * (1.0 - textClose));

  // Warm cream editorial canvas matching portfolio identity (#FAF8F3 -> #F1EEE7), unfolding radially from center
  vec2 bgDelta = (uv - 0.5) * vec2(aspect, 1.0);
  float radialDist = length(bgDelta);
  float bgOpen = clamp(uTime / 0.48, 0.0, 1.0);
  float bgOpenEase = 1.0 - pow(1.0 - bgOpen, 3.0);
  float bloomEdge = bgOpenEase * 1.60;
  float bgBloom = 1.0 - smoothstep(bloomEdge - 0.60, bloomEdge, radialDist);

  vec3 baseCream = vec3(0.980, 0.973, 0.953);
  vec3 bgVignette = mix(baseCream, vec3(0.949, 0.937, 0.910), smoothstep(0.18, 0.98, radialDist));
  vec3 bgCream = mix(baseCream, bgVignette, bgBloom);

  // Delicate center-outward lavender atmospheric sheen during the opening reveal
  float introAtmosphere = bgOpenEase * (1.0 - bgOpenEase) * 4.0 * exp(-radialDist * 2.2);
  bgCream = mix(bgCream, vec3(0.925, 0.898, 0.972), introAtmosphere * 0.30);

  // Soft grounded contact shadow beneath the inflated 3D typography
  vec4 shadowSample = sampleGlyph(textUv + vec2(-0.0045, 0.011));
  float contactShadow = shadowSample.b * 0.22 * openEase * (1.0 - textClose) * uTextReady;
  vec3 stageCol = bgCream * (1.0 - contactShadow);

  // Flowing liquid curtain dissolve for the background during closing
  float waveNoise = (
    0.040 * sin(uv.x * 6.0 - uTime * 3.0 + uv.y * 2.4) +
    0.020 * cos(uv.x * 10.0 + uTime * 2.4)
  ) * uMotionScale;
  float flowCoord = uv.y * 0.72 + (1.0 - smoothstep(0.0, 0.85, radialDist)) * 0.28 + waveNoise;
  float waveLow = mix(-0.65, 1.15, bgClose);
  float bgDissolveWave = smoothstep(waveLow, waveLow + 0.48, flowCoord);
  float bgAlpha = mix(bgDissolveWave, 1.0 - bgClose, 0.35) * (1.0 - smoothstep(0.84, 1.0, bgClose));

  float curtainRim = bgAlpha * (1.0 - bgAlpha) * 4.0 * bgClose;
  stageCol = mix(stageCol, vec3(0.86, 0.81, 0.96), curtainRim * 0.20);

  // Smooth premultiplied Porter-Duff Over composition (liquid text over dissolving stage)
  vec3 premulRgb = shadedLiquid * mask + stageCol * bgAlpha * (1.0 - mask);
  float outAlpha = clamp(mask + bgAlpha * (1.0 - mask), 0.0, 1.0);

  gl_FragColor = vec4(premulRgb, outAlpha);
}
`;

export function LiquidTypographyCanvas({
  reducedMotion,
  phase = 'intro',
}: LiquidTypographyCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const closeStartRef = useRef<number | null>(null);
  const [webglReady, setWebglReady] = useState(true);

  useEffect(() => {
    if (phase === 'transitioning' && closeStartRef.current === null) {
      closeStartRef.current = performance.now();
    } else if (phase === 'intro') {
      closeStartRef.current = null;
    }
  }, [phase]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const canvas = document.createElement('canvas');
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.innerHTML = '';
    container.appendChild(canvas);

    const gl =
      canvas.getContext('webgl2', {
        alpha: true,
        premultipliedAlpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      }) ||
      canvas.getContext('webgl', {
        alpha: true,
        premultipliedAlpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });

    if (!gl) {
      setWebglReady(false);
      return;
    }

    const compileShader = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = compileShader(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) {
      setWebglReady(false);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      setWebglReady(false);
      return;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      setWebglReady(false);
      return;
    }

    gl.useProgram(program);

    const quadBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const aPos = gl.getAttribLocation(program, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const textTex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, textTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    let lastCompact = window.innerWidth < 640;
    const isFontLoaded = () => {
      try {
        return document.fonts?.check('800 74px "Plus Jakarta Sans"') ?? true;
      } catch {
        return true;
      }
    };

    const uploadTypography = (compact: boolean, fontLoaded: boolean) => {
      const data = buildTypographyMap(compact, fontLoaded);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, textTex);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        MASK_W,
        MASK_H,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        data,
      );
      gl.generateMipmap(gl.TEXTURE_2D);
    };

    let disposed = false;
    let textReady = isFontLoaded();
    let textRevealStart = 0;

    if (textReady) {
      uploadTypography(lastCompact, true);
    } else if (document.fonts?.load) {
      // Wait briefly before first text upload so letters never flash as Arial and jump mid-animation
      Promise.race([
        document.fonts.load('800 74px "Plus Jakarta Sans"'),
        new Promise((r) => window.setTimeout(r, 180)),
      ]).then(() => {
        if (disposed) return;
        const loaded = isFontLoaded();
        uploadTypography(window.innerWidth < 640, loaded);
        textReady = true;
        textRevealStart = performance.now();
        if (reducedMotion) renderCurrentFrame(textRevealStart);
      });
    } else {
      textReady = true;
      uploadTypography(lastCompact, true);
    }

    const uTextMap = gl.getUniformLocation(program, 'uTextMap');
    const uResolution = gl.getUniformLocation(program, 'uResolution');
    const uTime = gl.getUniformLocation(program, 'uTime');
    const uReveal = gl.getUniformLocation(program, 'uReveal');
    const uClose = gl.getUniformLocation(program, 'uClose');
    const uTextReady = gl.getUniformLocation(program, 'uTextReady');
    const uMotionScale = gl.getUniformLocation(program, 'uMotionScale');
    const uTexAspect = gl.getUniformLocation(program, 'uTexAspect');

    gl.uniform1i(uTextMap, 0);
    gl.uniform1f(uTexAspect, MASK_W / MASK_H);
    gl.clearColor(0, 0, 0, 0);

    let startTime = 0;
    let lastNow = performance.now();

    const renderCurrentFrame = (now: number) => {
      if (startTime === 0) startTime = now;
      if (textReady && textRevealStart === 0) textRevealStart = now;
      lastNow = now;

      const elapsed = Math.max(0, (now - startTime) / 1000);
      const revealElapsed = textReady ? Math.max(0, (now - textRevealStart) / 1000) : 0;
      const reveal = reducedMotion ? 1.0 : textReady ? Math.min(1.0, revealElapsed / 0.44) : 0.0;

      const closeElapsed =
        closeStartRef.current !== null ? Math.max(0, (now - closeStartRef.current) / 1000) : 0.0;
      const close =
        !reducedMotion && closeStartRef.current !== null
          ? Math.min(1.0, closeElapsed / 0.53)
          : 0.0;

      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uTime, reducedMotion ? 0.0 : elapsed);
      gl.uniform1f(uReveal, reveal);
      gl.uniform1f(uClose, close);
      gl.uniform1f(uTextReady, textReady ? 1.0 : 0.0);
      gl.uniform1f(uMotionScale, reducedMotion ? 0.0 : 1.0);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(container.clientWidth * dpr));
      const h = Math.max(1, Math.round(container.clientHeight * dpr));
      const sizeChanged = canvas.width !== w || canvas.height !== h;
      if (sizeChanged) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uResolution, w, h);

      const compact = window.innerWidth < 640;
      if (compact !== lastCompact) {
        lastCompact = compact;
        if (textReady) uploadTypography(compact, isFontLoaded());
      }

      // Immediately re-render after canvas resize because resizing clears the WebGL backbuffer
      if (sizeChanged || reducedMotion) {
        renderCurrentFrame(lastNow);
      }
    };

    const ro = new ResizeObserver(resize);
    ro.observe(container);
    resize();

    let rafId = 0;

    const tick = (now: number) => {
      if (disposed) return;
      renderCurrentFrame(now);
      if (!reducedMotion) {
        rafId = requestAnimationFrame(tick);
      }
    };

    if (reducedMotion) {
      renderCurrentFrame(performance.now());
    } else {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      gl.deleteTexture(textTex);
      gl.deleteBuffer(quadBuf);
      gl.deleteProgram(program);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, [reducedMotion]);

  if (!webglReady) {
    const isClosing = phase === 'transitioning';
    return (
      <motion.div
        initial={reducedMotion ? { opacity: 0.85 } : { opacity: 0 }}
        animate={{
          opacity: isClosing ? 0 : 1,
        }}
        transition={{
          duration: isClosing ? (reducedMotion ? 0.32 : 0.52) : reducedMotion ? 0.25 : 0.46,
          ease: [0.16, 1, 0.3, 1],
        }}
        className="relative flex size-full items-center justify-center bg-[#FAF8F3] px-6 select-none"
      >
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, scale: 0.94, y: 10 }}
          animate={
            reducedMotion
              ? { opacity: 1 }
              : isClosing
                ? { opacity: 0, scale: 1.03, y: -12 }
                : { opacity: 1, scale: 1, y: 0 }
          }
          transition={{
            duration: isClosing ? 0.45 : 0.46,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="text-center"
        >
          <p className="font-sans-display font-extrabold tracking-tight text-[clamp(1.75rem,5.5vw,4.25rem)] leading-[0.95] text-[#29272C]">
            CHRISTINE SP.
          </p>
          <p
            className="font-sans-display font-extrabold tracking-tight text-[clamp(2.5rem,9vw,7rem)] leading-[0.94] mt-1 bg-clip-text text-transparent"
            style={{
              backgroundImage:
                'linear-gradient(135deg, #29272C 0%, #9E97AE 28%, #FFFFFF 52%, #C9B8F0 72%, #484452 100%)',
            }}
          >
            BALBUENA
          </p>
        </motion.div>
      </motion.div>
    );
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="absolute inset-0 size-full select-none pointer-events-none"
    />
  );
}
