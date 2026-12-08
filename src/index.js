/**
 * crochet-pattern-math
 *
 * Deterministic crochet, yarn & maker math engine powering AeternaCraft
 * (https://aeternacraft.com). Calibrated to Craft Yarn Council (CYC) #0–#7
 * yarn weight standards, Bresenham discrete error diffusion for stitch spacing,
 * Euclidean linear/cubic amigurumi scaling, granny square seam geometry,
 * gauge deviation analysis, and chandler wax/fragrance formulation.
 */

import { readFileSync } from 'node:fs';

export const GRAMS_PER_OZ = 28.349523125;
export const METERS_PER_YARD = 0.9144;
const EPS = 1e-6;

/**
 * 26 Manufacturer-Verified Commercial Yarns (#2 Fine cotton through #6 Super Bulky chenille).
 * Synchronized with https://aeternacraft.com/yarn-substitutes/.
 */
export const VERIFIED_YARNS_26 = Object.freeze(
  JSON.parse(
    readFileSync(new URL('../data/verified-yarns-26.json', import.meta.url), 'utf8')
  ).map((yarn) => Object.freeze(yarn))
);

/**
 * Craft Yarn Council (CYC) Weight Standards #0 Lace through #7 Jumbo
 * with fiber-specific typical yardage per 100 g.
 */
export const CYC_WEIGHT_STANDARDS = Object.freeze([
  {
    cyc: 0,
    code: 'lace-0',
    label: '#0 Lace / Thread',
    hookRangeMm: '1.5–2.25 mm',
    defaultBallGrams: 50,
    yardsPer100g: { acrylic: 500, wool: 550, cotton: 440, chenille: 380 },
  },
  {
    cyc: 1,
    code: 'fingering-1',
    label: '#1 Super Fine / Fingering',
    hookRangeMm: '2.25–3.5 mm',
    defaultBallGrams: 50,
    yardsPer100g: { acrylic: 400, wool: 420, cotton: 340, chenille: 300 },
  },
  {
    cyc: 2,
    code: 'sport-2',
    label: '#2 Fine / Sport',
    hookRangeMm: '3.5–4.5 mm',
    defaultBallGrams: 50,
    yardsPer100g: { acrylic: 320, wool: 350, cotton: 280, chenille: 240 },
  },
  {
    cyc: 3,
    code: 'dk-3',
    label: '#3 Light / DK',
    hookRangeMm: '4.5–5.5 mm',
    defaultBallGrams: 100,
    yardsPer100g: { acrylic: 270, wool: 280, cotton: 230, chenille: 195 },
  },
  {
    cyc: 4,
    code: 'worsted-4',
    label: '#4 Medium / Worsted (Aran)',
    hookRangeMm: '5.5–6.5 mm',
    defaultBallGrams: 100,
    yardsPer100g: { acrylic: 210, wool: 220, cotton: 180, chenille: 155 },
  },
  {
    cyc: 5,
    code: 'bulky-5',
    label: '#5 Bulky / Chunky',
    hookRangeMm: '6.5–9.0 mm',
    defaultBallGrams: 100,
    yardsPer100g: { acrylic: 140, wool: 150, cotton: 125, chenille: 118 },
  },
  {
    cyc: 6,
    code: 'super-bulky-6',
    label: '#6 Super Bulky (Blanket)',
    hookRangeMm: '9.0–15.0 mm',
    defaultBallGrams: 100,
    yardsPer100g: { acrylic: 95, wool: 106, cotton: 85, chenille: 74 },
  },
  {
    cyc: 7,
    code: 'jumbo-7',
    label: '#7 Jumbo / Roving',
    hookRangeMm: '15.0–25.0 mm+',
    defaultBallGrams: 200,
    yardsPer100g: { acrylic: 44, wool: 50, cotton: 38, chenille: 32 },
  },
]);

/** Standard crochet hook metric and US letter reference table. */
export const HOOK_SIZES = Object.freeze([
  { mm: 2.0, us: 'B-1' },
  { mm: 2.25, us: 'B-1' },
  { mm: 2.5, us: 'C-2' },
  { mm: 2.75, us: 'C-2' },
  { mm: 3.0, us: 'D-3' },
  { mm: 3.25, us: 'D-3' },
  { mm: 3.5, us: 'E-4' },
  { mm: 3.75, us: 'F-5' },
  { mm: 4.0, us: 'G-6' },
  { mm: 4.5, us: '7' },
  { mm: 5.0, us: 'H-8' },
  { mm: 5.5, us: 'I-9' },
  { mm: 6.0, us: 'J-10' },
  { mm: 6.5, us: 'K-10½' },
  { mm: 7.0, us: 'L-11' },
  { mm: 8.0, us: 'M-13' },
  { mm: 9.0, us: 'N-15' },
  { mm: 10.0, us: 'P/Q' },
  { mm: 15.0, us: 'Q' },
]);

/** Round a number to N decimal places. */
export function roundNum(value, decimals = 1) {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function assertPositive(n, name) {
  if (!Number.isFinite(n)) throw new Error(`${name} must be a finite number`);
  if (n <= EPS) throw new Error(`${name} must be positive`);
}

/**
 * Resolve default ball-band weight & yardage for a CYC code (`lace-0`..`jumbo-7` or numeric 0–7)
 * and fiber (`acrylic`, `wool`, `cotton`, `chenille`).
 *
 * @param {string | number} cycCode
 * @param {'acrylic' | 'wool' | 'cotton' | 'chenille'} [fiber='acrylic']
 */
export function getPresetBallBand(cycCode = 'worsted-4', fiber = 'acrylic') {
  const found =
    CYC_WEIGHT_STANDARDS.find((item) => item.code === cycCode || item.cyc === cycCode) ??
    CYC_WEIGHT_STANDARDS[4];
  const ydPer100 = found.yardsPer100g[fiber] ?? found.yardsPer100g.acrylic;
  const grams = found.defaultBallGrams;
  const yards = Math.round((ydPer100 * grams) / 100);
  const meters = Math.round(yards * METERS_PER_YARD);
  return { cyc: found.cyc, code: found.code, label: found.label, grams, yards, meters };
}

/**
 * Core bidirectional yarn weight <-> length solver matching aeternacraft.com live math.
 * Returns null for zero, negative, or non-finite inputs.
 *
 * @param {object} input
 */
export function calculateYarnGramsAndYards(input) {
  if (
    !input ||
    !Number.isFinite(input.amount) ||
    input.amount <= EPS ||
    !Number.isFinite(input.labelWeight) ||
    input.labelWeight <= EPS ||
    !Number.isFinite(input.labelLength) ||
    input.labelLength <= EPS
  ) {
    return null;
  }

  const ballGrams = input.labelWeightUnit === 'oz' ? input.labelWeight * GRAMS_PER_OZ : input.labelWeight;
  const ballOz = ballGrams / GRAMS_PER_OZ;
  const ballYards = input.labelLengthUnit === 'm' ? input.labelLength / METERS_PER_YARD : input.labelLength;
  const ballMeters = ballYards * METERS_PER_YARD;

  const yardsPerGram = ballYards / ballGrams;
  const metersPerGram = ballMeters / ballGrams;
  const gramsPer100Yards = 100 / yardsPerGram;

  if (input.direction === 'weight-to-length') {
    const rawGrams = input.weightUnit === 'oz' ? input.amount * GRAMS_PER_OZ : input.amount;
    const totalOz = rawGrams / GRAMS_PER_OZ;
    const rawYards = rawGrams * yardsPerGram;
    const rawMeters = rawYards * METERS_PER_YARD;
    const safePatternYards = input.includeSafetyBuffer ? rawYards * 0.9 : rawYards;
    const safePatternMeters = safePatternYards * METERS_PER_YARD;
    const exactSkeins = rawGrams / ballGrams;
    const skeinsToBuy = Math.max(1, Math.ceil(exactSkeins - EPS));
    const purchasedYards = skeinsToBuy * ballYards;
    const purchasedMeters = skeinsToBuy * ballMeters;
    const purchasedGrams = skeinsToBuy * ballGrams;

    return {
      direction: input.direction,
      ballGrams: roundNum(ballGrams, 1),
      ballOz: roundNum(ballOz, 2),
      ballYards: roundNum(ballYards, 1),
      ballMeters: roundNum(ballMeters, 1),
      yardsPerGram: roundNum(yardsPerGram, 2),
      metersPerGram: roundNum(metersPerGram, 2),
      gramsPer100Yards: roundNum(gramsPer100Yards, 1),
      totalGrams: roundNum(rawGrams, 1),
      totalOz: roundNum(totalOz, 2),
      totalYards: roundNum(rawYards, 1),
      totalMeters: roundNum(rawMeters, 1),
      rawYards: roundNum(rawYards, 1),
      rawMeters: roundNum(rawMeters, 1),
      rawGrams: roundNum(rawGrams, 1),
      safePatternYards: roundNum(safePatternYards, 1),
      safePatternMeters: roundNum(safePatternMeters, 1),
      exactSkeins: roundNum(exactSkeins, 2),
      skeinsToBuy,
      purchasedYards: roundNum(purchasedYards, 1),
      purchasedMeters: roundNum(purchasedMeters, 1),
      purchasedGrams: roundNum(purchasedGrams, 1),
      leftoverYards: roundNum(Math.max(0, purchasedYards - rawYards), 1),
      estimatedCost:
        input.pricePerSkein != null && Number.isFinite(input.pricePerSkein) && input.pricePerSkein > 0
          ? roundNum(skeinsToBuy * input.pricePerSkein, 2)
          : undefined,
    };
  }

  const rawYards = input.lengthUnit === 'm' ? input.amount / METERS_PER_YARD : input.amount;
  const rawMeters = rawYards * METERS_PER_YARD;
  const rawGrams = rawYards / yardsPerGram;

  const totalYards = input.includeSafetyBuffer ? rawYards * 1.1 : rawYards;
  const totalMeters = totalYards * METERS_PER_YARD;
  const totalGrams = totalYards / yardsPerGram;
  const totalOz = totalGrams / GRAMS_PER_OZ;

  const exactSkeins = totalYards / ballYards;
  const skeinsToBuy = Math.max(1, Math.ceil(exactSkeins - EPS));
  const purchasedYards = skeinsToBuy * ballYards;
  const purchasedMeters = skeinsToBuy * ballMeters;
  const purchasedGrams = skeinsToBuy * ballGrams;
  const leftoverYards = Math.max(0, purchasedYards - totalYards);

  return {
    direction: 'length-to-weight',
    ballGrams: roundNum(ballGrams, 1),
    ballOz: roundNum(ballOz, 2),
    ballYards: roundNum(ballYards, 1),
    ballMeters: roundNum(ballMeters, 1),
    yardsPerGram: roundNum(yardsPerGram, 2),
    metersPerGram: roundNum(metersPerGram, 2),
    gramsPer100Yards: roundNum(gramsPer100Yards, 1),
    totalGrams: roundNum(totalGrams, 1),
    totalOz: roundNum(totalOz, 2),
    totalYards: roundNum(totalYards, 1),
    totalMeters: roundNum(totalMeters, 1),
    rawYards: roundNum(rawYards, 1),
    rawMeters: roundNum(rawMeters, 1),
    rawGrams: roundNum(rawGrams, 1),
    safePatternYards: roundNum(rawYards, 1),
    safePatternMeters: roundNum(rawMeters, 1),
    exactSkeins: roundNum(exactSkeins, 2),
    skeinsToBuy,
    purchasedYards: roundNum(purchasedYards, 1),
    purchasedMeters: roundNum(purchasedMeters, 1),
    purchasedGrams: roundNum(purchasedGrams, 1),
    leftoverYards: roundNum(leftoverYards, 1),
    estimatedCost:
      input.pricePerSkein != null && Number.isFinite(input.pricePerSkein) && input.pricePerSkein > 0
        ? roundNum(skeinsToBuy * input.pricePerSkein, 2)
        : undefined,
  };
}

/**
 * 1. Convert yarn weight (grams or ounces) into yards, meters & whole skeins
 * using either a CYC #0–#7 fiber preset or an exact custom skein ball band.
 *
 * @param {object} opts
 */
export function yarnGramsToYards(opts = {}) {
  const preset = getPresetBallBand(opts.cycCode ?? 'worsted-4', opts.fiber ?? 'acrylic');
  return calculateYarnGramsAndYards({
    direction: 'weight-to-length',
    amount: opts.amount ?? opts.grams ?? 0,
    weightUnit: opts.weightUnit ?? 'g',
    lengthUnit: opts.lengthUnit ?? 'yd',
    labelWeight: opts.labelWeight ?? preset.grams,
    labelWeightUnit: opts.labelWeightUnit ?? 'g',
    labelLength: opts.labelLength ?? preset.yards,
    labelLengthUnit: opts.labelLengthUnit ?? 'yd',
    includeSafetyBuffer: Boolean(opts.includeSafetyBuffer),
    pricePerSkein: opts.pricePerSkein,
  });
}

/**
 * 2. Convert pattern yardage/meters into required grams, ounces & whole skeins
 * (with optional +10% safety buffer for swatching and tails).
 *
 * @param {object} opts
 */
export function yarnYardsToGrams(opts = {}) {
  const preset = getPresetBallBand(opts.cycCode ?? 'worsted-4', opts.fiber ?? 'acrylic');
  return calculateYarnGramsAndYards({
    direction: 'length-to-weight',
    amount: opts.amount ?? opts.yards ?? 0,
    weightUnit: opts.weightUnit ?? 'g',
    lengthUnit: opts.lengthUnit ?? 'yd',
    labelWeight: opts.labelWeight ?? preset.grams,
    labelWeightUnit: opts.labelWeightUnit ?? 'g',
    labelLength: opts.labelLength ?? preset.yards,
    labelLengthUnit: opts.labelLengthUnit ?? 'yd',
    includeSafetyBuffer: Boolean(opts.includeSafetyBuffer),
    pricePerSkein: opts.pricePerSkein,
  });
}

/**
 * 3. Scale an amigurumi plushie by hook diameter ratio, gauge ratio, or direct cubic scale.
 *
 * - Scenario A (`mode: 'linear'`, same pattern with new hook/yarn):
 *     Stitch count N is fixed; each stitch scales linearly by s.
 *     Yarn mass scales by s (proportional length), finished height scales by s,
 *     and polyfill stuffing volume scales by s³.
 * - Scenario B (`mode: 'cubic'`, same hook/yarn, resizing stitch counts in the pattern):
 *     All three dimensions scale by s, so yarn mass and stuffing volume scale by s³.
 *
 * @param {object} opts
 */
export function scaleAmigurumiByHookRatio(opts = {}) {
  const mode = opts.mode === 'cubic' ? 'cubic' : 'linear';
  assertPositive(opts.originalYarnG, 'originalYarnG');

  let s;
  if (mode === 'cubic' && opts.scale != null) {
    assertPositive(opts.scale, 'scale');
    s = opts.scale;
  } else if (opts.originalGauge != null && opts.targetGauge != null) {
    assertPositive(opts.originalGauge, 'originalGauge');
    assertPositive(opts.targetGauge, 'targetGauge');
    s = opts.originalGauge / opts.targetGauge;
  } else if (opts.originalHookMm != null && opts.targetHookMm != null) {
    assertPositive(opts.originalHookMm, 'originalHookMm');
    assertPositive(opts.targetHookMm, 'targetHookMm');
    s = opts.targetHookMm / opts.originalHookMm;
  } else if (opts.scale != null) {
    assertPositive(opts.scale, 'scale');
    s = opts.scale;
  } else {
    throw new Error('Provide (originalHookMm, targetHookMm), (originalGauge, targetGauge), or scale');
  }

  const volumeFactor = s ** 3;
  const newYarnG = mode === 'cubic' ? opts.originalYarnG * volumeFactor : opts.originalYarnG * s;
  const warnings = [];

  if (mode === 'linear') {
    if (s > 2 + EPS) {
      warnings.push(
        'Target scale is more than 2× the original — verify yarn weight matches the larger hook so stitches do not become loose and holey.'
      );
    } else if (s < 0.3 - EPS) {
      warnings.push(
        'Target scale is below 0.3× the original — fabric may become overly stiff and dense. Consider thinner yarn or resizing the pattern.'
      );
    }
  } else {
    if (s > 2 + EPS) {
      warnings.push(
        'Upscaling beyond 2× produces a very large piece — verify your stitch count scaling is correct and that you have enough yarn.'
      );
    } else if (s < 0.3 - EPS) {
      warnings.push(
        'Downscaling below 0.3× produces a tiny piece that may lose detail — consider using thinner yarn and a smaller hook instead.'
      );
    }
  }

  const newHeight =
    opts.originalHeight != null && Number.isFinite(opts.originalHeight) && opts.originalHeight > 0
      ? roundNum(opts.originalHeight * s, 2)
      : undefined;

  return {
    mode,
    scale: roundNum(s, 4),
    sizeFactor: roundNum(s, 4),
    volumeFactor: roundNum(volumeFactor, 4),
    stuffingMultiplier: roundNum(volumeFactor, 2),
    newYarnG: roundNum(newYarnG, 2),
    newHeight,
    warnings,
  };
}

/**
 * 4. Bresenham Even Increase & Decrease Distributor.
 * Distributes non-divisible increases or decreases across any round or row
 * using Bresenham integer error accumulation so intervals stay balanced with
 * zero awkward clustering.
 *
 * @param {object} opts
 * @param {'increase' | 'decrease'} [opts.operation='increase']
 * @param {number} opts.startStitches - Existing base stitch count (>= 2).
 * @param {number} opts.changeCount - Number of stitches to add or subtract (>= 1).
 * @param {string} [opts.stitchName='sc'] - Stitch abbreviation (e.g. 'sc', 'hdc', 'dc').
 */
export function bresenhamEvenIncreaseDecrease(opts = {}) {
  const operation = opts.operation === 'decrease' ? 'decrease' : 'increase';
  const s = Math.max(2, Math.floor(Number(opts.startStitches) || 0));
  const n = Math.max(1, Math.floor(Number(opts.changeCount) || 0));
  const stitchName = opts.stitchName || 'sc';

  if (operation === 'increase') {
    if (n > s) {
      return {
        valid: false,
        operation,
        startStitches: s,
        changeCount: n,
        error: `Cannot increase ${n} stitches evenly across only ${s} stitches with single increases! Maximum single increases possible is ${s} (1 increase per base stitch).`,
      };
    }

    const endStitches = s + n;
    const q = Math.floor(s / n);
    const r = s % n;
    const largerGroupsCount = r;
    const smallerGroupsCount = n - r;

    const patternSequence = [];
    let accumulator = 0;
    for (let i = 0; i < n; i++) {
      accumulator += r;
      if (accumulator >= n) {
        patternSequence.push({ normal: q, isInc: true });
        accumulator -= n;
      } else {
        patternSequence.push({ normal: q - 1, isInc: true });
      }
    }

    const compressed = [];
    for (const item of patternSequence) {
      if (compressed.length > 0 && compressed[compressed.length - 1].normalCount === item.normal) {
        compressed[compressed.length - 1].repeat++;
      } else {
        compressed.push({ normalCount: item.normal, repeat: 1 });
      }
    }

    const parts = compressed.map((c) => {
      if (c.normalCount > 0) {
        const inner = `${stitchName} ${c.normalCount}, 2 ${stitchName} in next st`;
        return c.repeat > 1 ? `[${inner}] × ${c.repeat}` : inner;
      }
      return c.repeat > 1 ? `[2 ${stitchName} in next st] × ${c.repeat}` : `2 ${stitchName} in next st`;
    });

    return {
      valid: true,
      operation,
      startStitches: s,
      changeCount: n,
      endStitches,
      instruction: parts.join(', '),
      q,
      r,
      largerGroupsCount,
      smallerGroupsCount,
      compressed,
      patternSequence,
    };
  }

  // Decrease operation: each decrease consumes 2 base stitches.
  if (n * 2 > s) {
    return {
      valid: false,
      operation,
      startStitches: s,
      changeCount: n,
      error: `Cannot decrease ${n} stitches from ${s} stitches without overlapping! Maximum decreases possible is ${Math.floor(s / 2)}.`,
    };
  }

  const endStitches = s - n;
  const normalStitches = s - 2 * n;
  const q = Math.floor(normalStitches / n);
  const r = normalStitches % n;

  const patternSequence = [];
  let accumulator = 0;
  for (let i = 0; i < n; i++) {
    accumulator += r;
    if (accumulator >= n) {
      patternSequence.push({ normal: q + 1, isDec: true });
      accumulator -= n;
    } else {
      patternSequence.push({ normal: q, isDec: true });
    }
  }

  const compressed = [];
  for (const item of patternSequence) {
    if (compressed.length > 0 && compressed[compressed.length - 1].normalCount === item.normal) {
      compressed[compressed.length - 1].repeat++;
    } else {
      compressed.push({ normalCount: item.normal, repeat: 1 });
    }
  }

  const decName = `${stitchName}2tog`;
  const parts = compressed.map((c) => {
    if (c.normalCount > 0) {
      const inner = `${stitchName} ${c.normalCount}, ${decName}`;
      return c.repeat > 1 ? `[${inner}] × ${c.repeat}` : inner;
    }
    return c.repeat > 1 ? `[${decName}] × ${c.repeat}` : decName;
  });

  return {
    valid: true,
    operation,
    startStitches: s,
    changeCount: n,
    endStitches,
    instruction: parts.join(', '),
    q,
    r,
    largerGroupsCount: r,
    smallerGroupsCount: n - r,
    compressed,
    patternSequence,
  };
}

/** Standard granny square blanket dimension presets (inches). */
export const GRANNY_BLANKET_PRESETS = Object.freeze([
  { id: 'Baby / Stroller', widthInches: 30, lengthInches: 36 },
  { id: 'Receiving Blanket', widthInches: 36, lengthInches: 36 },
  { id: 'Lapghan', widthInches: 36, lengthInches: 48 },
  { id: 'Throw Blanket (Standard)', widthInches: 50, lengthInches: 60 },
  { id: 'Twin Bed', widthInches: 66, lengthInches: 90 },
  { id: 'Full / Double', widthInches: 80, lengthInches: 90 },
  { id: 'Queen Bed', widthInches: 90, lengthInches: 108 },
  { id: 'King Bed', widthInches: 108, lengthInches: 108 },
]);

/** Joining yarn multipliers per yard of seam before +15% tail buffer. */
export const JOINING_MULTIPLIERS = Object.freeze({
  invisible: 1.3,
  slip: 2.5,
  sc: 3.6,
  flat_braid: 4.8,
});

/**
 * 5. Granny Square Blanket Grid, Joining Seam & Border Yarn Calculator.
 * Matches aeternacraft.com GrannySquareBlanketCalculator.tsx 100%.
 *
 * @param {object} opts
 */
export function calcGrannySquareBlanketGrid(opts = {}) {
  const unit = opts.unit === 'cm' ? 'cm' : 'inches';
  const rawSquareSize = Number(opts.squareSize) > 0 ? Number(opts.squareSize) : unit === 'cm' ? 10 : 4;
  const squareSizeInches = unit === 'cm' ? rawSquareSize / 2.54 : rawSquareSize;

  let targetWidth;
  let targetLength;
  if (opts.targetWidth > 0 && opts.targetLength > 0) {
    targetWidth = unit === 'cm' ? opts.targetWidth / 2.54 : opts.targetWidth;
    targetLength = unit === 'cm' ? opts.targetLength / 2.54 : opts.targetLength;
  } else {
    const found =
      GRANNY_BLANKET_PRESETS.find((p) => p.id === opts.preset) || GRANNY_BLANKET_PRESETS[3];
    targetWidth = found.widthInches;
    targetLength = found.lengthInches;
  }

  const completedSquares = Math.max(0, Math.floor(Number(opts.completedSquares) || 0));
  const joiningMethod = JOINING_MULTIPLIERS[opts.joiningMethod] ? opts.joiningMethod : 'slip';
  const borderRounds = Math.max(0, Math.floor(Number(opts.borderRounds ?? 3)));
  const skeinYardage = Math.max(1, Number(opts.skeinYardage) || 200);

  const s = Math.max(1, squareSizeInches);
  const cols = Math.max(1, Math.round(targetWidth / s));
  const rows = Math.max(1, Math.round(targetLength / s));
  const totalSquares = cols * rows;

  const actualWidthInches = cols * s;
  const actualLengthInches = rows * s;

  const remainingSquares = Math.max(0, totalSquares - completedSquares);
  const progressPercent =
    totalSquares > 0 ? Math.min(100, Math.round((completedSquares / totalSquares) * 100)) : 0;

  const totalHorizontalSeamInches = (rows - 1) * actualWidthInches;
  const totalVerticalSeamInches = (cols - 1) * actualLengthInches;
  const totalSeamInches = totalHorizontalSeamInches + totalVerticalSeamInches;
  const totalSeamYards = totalSeamInches / 36;

  const seamMultiplier = JOINING_MULTIPLIERS[joiningMethod];
  const joiningYards = Math.round(totalSeamYards * seamMultiplier * 1.15);
  const joiningMeters = Math.round(joiningYards * METERS_PER_YARD);

  const perimeterInches = 2 * (actualWidthInches + actualLengthInches);
  const perimeterYards = perimeterInches / 36;
  const borderYards = Math.round(perimeterYards * borderRounds * 2.8 * 1.15);
  const borderMeters = Math.round(borderYards * METERS_PER_YARD);

  const totalAssemblyYards = joiningYards + borderYards;
  const totalAssemblyMeters = joiningMeters + borderMeters;
  const ballsToBuy = Math.ceil(totalAssemblyYards / skeinYardage);

  return {
    cols,
    rows,
    totalSquares,
    remainingSquares,
    progressPercent,
    actualWidthInches: Math.round(actualWidthInches),
    actualLengthInches: Math.round(actualLengthInches),
    actualWidthCm: Math.round(actualWidthInches * 2.54),
    actualLengthCm: Math.round(actualLengthInches * 2.54),
    joiningMethod,
    joiningYards,
    joiningMeters,
    borderRounds,
    borderYards,
    borderMeters,
    totalAssemblyYards,
    totalAssemblyMeters,
    ballsToBuy,
  };
}

/**
 * 6. Crochet Gauge Swatch Deviation & Cast-On Adjustment Calculator.
 * Matches aeternacraft.com CrochetGaugeCalculator.tsx 100%, with optional
 * stitch-multiple auto-snap (e.g. `{ base: 6, plus: 2 }` for "multiple of 6 + 2").
 *
 * @param {object} opts
 */
export function calcGaugeRatio(opts = {}) {
  const unit = opts.unit === 'cm' ? 'cm' : 'inches';
  const standardSpan = Number(opts.swatchSpan) > 0 ? Number(opts.swatchSpan) : unit === 'inches' ? 4 : 10;
  const patternSts = Number(opts.patternSts);
  const patternRows = Number(opts.patternRows);
  const actualSts = Number(opts.actualSts);
  const actualRows = Number(opts.actualRows);
  const targetMeasurement = Number(opts.targetMeasurement);

  assertPositive(patternSts, 'patternSts');
  assertPositive(patternRows, 'patternRows');
  assertPositive(actualSts, 'actualSts');
  assertPositive(actualRows, 'actualRows');
  assertPositive(targetMeasurement, 'targetMeasurement');

  const pStsPerUnit = patternSts / standardSpan;
  const aStsPerUnit = actualSts / standardSpan;

  const widthScaleRatio = patternSts / Math.max(0.1, actualSts);
  const heightScaleRatio = patternRows / Math.max(0.1, actualRows);

  const projectedMeasurement = targetMeasurement * widthScaleRatio;
  const measurementDifference = projectedMeasurement - targetMeasurement;
  const percentDeviation = (widthScaleRatio - 1) * 100;

  const adjustedStitchesNeeded = Math.round(targetMeasurement * aStsPerUnit);

  let snappedStitches = adjustedStitchesNeeded;
  let repeatsCount = null;
  if (opts.stitchMultiple && opts.stitchMultiple.base > 1) {
    const base = opts.stitchMultiple.base;
    const plus = opts.stitchMultiple.plus || 0;
    repeatsCount = Math.max(1, Math.round((adjustedStitchesNeeded - plus) / base));
    snappedStitches = repeatsCount * base + plus;
  }

  let status = 'MATCH';
  if (Math.abs(percentDeviation) <= 2.5) {
    status = 'MATCH';
  } else if (actualSts < patternSts) {
    status = 'LOOSE';
  } else {
    status = 'TIGHT';
  }

  let hookRecommendation;
  if (status === 'LOOSE') {
    const diffSts = patternSts - actualSts;
    const sizeShift = diffSts >= 3 ? '1.0 mm' : '0.5 mm';
    hookRecommendation = `Drop down ${sizeShift} in hook size (e.g. if using 5.0mm H, try ${diffSts >= 3 ? '4.0mm G' : '4.5mm 7'}).`;
  } else if (status === 'TIGHT') {
    const diffSts = actualSts - patternSts;
    const sizeShift = diffSts >= 3 ? '1.0 mm' : '0.5 mm';
    hookRecommendation = `Go up ${sizeShift} in hook size (e.g. if using 5.0mm H, try ${diffSts >= 3 ? '6.0mm J' : '5.5mm I'}).`;
  } else {
    hookRecommendation = 'Your hook size and tension match the designer perfectly! No adjustments needed.';
  }

  return {
    unit,
    standardSpan,
    status,
    widthScaleRatio: roundNum(widthScaleRatio, 4),
    heightScaleRatio: roundNum(heightScaleRatio, 4),
    projectedMeasurement: roundNum(projectedMeasurement, 1),
    measurementDifference: roundNum(measurementDifference, 1),
    percentDeviation: roundNum(percentDeviation, 1),
    adjustedStitchesNeeded,
    snappedStitches,
    repeatsCount,
    hookRecommendation,
    aStsPerUnit: roundNum(aStsPerUnit, 2),
    pStsPerUnit: roundNum(pStsPerUnit, 2),
  };
}

/** Chandler wax density, max fragrance oil load, and temperature presets. */
export const WAX_PRESETS = Object.freeze({
  soy_464: {
    name: 'Soy Wax (Golden Wax 464)',
    density: 0.86,
    maxFo: 10,
    meltTempF: 185,
    addFoTempF: 185,
    pourTempF: 135,
  },
  coconut_soy: {
    name: 'Coconut Soy Blend',
    density: 0.88,
    maxFo: 11,
    meltTempF: 180,
    addFoTempF: 180,
    pourTempF: 145,
  },
  beeswax: {
    name: 'Pure Beeswax',
    density: 0.95,
    maxFo: 6,
    meltTempF: 160,
    addFoTempF: 160,
    pourTempF: 155,
  },
  paraffin: {
    name: 'Paraffin Wax',
    density: 0.90,
    maxFo: 12,
    meltTempF: 185,
    addFoTempF: 185,
    pourTempF: 170,
  },
});

/**
 * 7. Candle Making Wax & Fragrance Oil Load Formulation Calculator.
 * Matches aeternacraft.com CandleMakingCalculator.tsx 100%:
 *   Net Weight per Jar = Effective Water Weight × Wax Density
 *   Wax Base = Net Weight ÷ (1 + FO% / 100)
 *   Fragrance Oil = Wax Base × (FO% / 100)
 *
 * @param {object} opts
 */
export function calcCandleWaxAndFragrance(opts = {}) {
  const unit = opts.unit === 'grams' ? 'grams' : 'oz';
  const batchCount = Math.max(1, Math.floor(Number(opts.batchCount) || 4));
  const jarCapacity = Number(opts.jarCapacity ?? 8);
  const fillPercentage = Math.max(10, Math.min(100, Number(opts.fillPercentage ?? 88)));
  const waxSpec = WAX_PRESETS[opts.waxKey] || WAX_PRESETS.soy_464;
  const fragranceLoad = Math.max(0, Number(opts.fragranceLoad ?? 8));
  const jarDiameter = Math.max(0.5, Number(opts.jarDiameter ?? 2.75));

  assertPositive(jarCapacity, 'jarCapacity');

  const waterOzPerJar = unit === 'grams' ? jarCapacity / 28.3495 : jarCapacity;
  const effectiveWaterOz = waterOzPerJar * (fillPercentage / 100);

  const netWeightPerJarOz = effectiveWaterOz * waxSpec.density;
  const waxPerJarOz = netWeightPerJarOz / (1 + fragranceLoad / 100);
  const foPerJarOz = waxPerJarOz * (fragranceLoad / 100);

  const totalWaxOz = waxPerJarOz * batchCount;
  const totalFoOz = foPerJarOz * batchCount;
  const totalBatchOz = netWeightPerJarOz * batchCount;

  const totalWaxGrams = Math.round(totalWaxOz * 28.3495);
  const totalFoGrams = Math.round(totalFoOz * 28.3495);
  const totalBatchGrams = Math.round(totalBatchOz * 28.3495);

  const waxPerJarGrams = Math.round(waxPerJarOz * 28.3495);
  const foPerJarGrams = Math.round(foPerJarOz * 28.3495);

  const totalWaxLbs = roundNum(totalWaxOz / 16, 2);

  let wickRecommendation = '';
  let isDoubleWick = false;
  if (jarDiameter < 2.0) {
    wickRecommendation = 'CD 4 / ECO 2 / Cotton #1 (Votive / Tealight)';
  } else if (jarDiameter <= 2.5) {
    wickRecommendation = 'CD 6 - CD 8 / ECO 4 (Small Jelly Jar)';
  } else if (jarDiameter <= 3.0) {
    wickRecommendation = 'CD 10 - CD 12 / ECO 8 (Standard 8 oz Mason Jar)';
  } else if (jarDiameter <= 3.5) {
    wickRecommendation = 'CD 18 - CD 20 / ECO 12 (Wide Tumbler / 3-inch Jar)';
  } else {
    isDoubleWick = true;
    wickRecommendation = 'Double-Wick Required: 2× CD 6 or 2× ECO 4 spaced 1" apart';
  }

  return {
    batchCount,
    unit,
    waxName: waxSpec.name,
    waxSpec,
    fragranceLoad,
    exceedsMaxFo: fragranceLoad > waxSpec.maxFo,
    totalWaxOz: roundNum(totalWaxOz, 1),
    totalFoOz: roundNum(totalFoOz, 2),
    totalBatchOz: roundNum(totalBatchOz, 1),
    totalWaxGrams,
    totalFoGrams,
    totalBatchGrams,
    totalWaxLbs,
    waxPerJarOz: roundNum(waxPerJarOz, 1),
    foPerJarOz: roundNum(foPerJarOz, 2),
    waxPerJarGrams,
    foPerJarGrams,
    wickRecommendation,
    isDoubleWick,
  };
}

/**
 * 8. Yarn Substitution & Linear Density (yd/g) Matcher.
 * Matches aeternacraft.com yarn-substitution-math.ts 100%:
 *   Total Yards Needed = originalYardsPerBall × originalBalls
 *   Whole Balls To Buy = max(1, ceil(Total Yards Needed ÷ targetYardsPerBall))
 *   Density Ratio = (targetYardsPerBall / targetGramsPerBall) ÷ (originalYardsPerBall / originalGramsPerBall)
 *   Flags density_thick (< 0.85) and density_thin (> 1.18), plus safety_low (< 5%) and overbuy (> 60%).
 *
 * @param {object} input
 */
export function calcYarnSubstitution(input) {
  if (!input || typeof input !== 'object') {
    throw new Error('input must be an object');
  }
  assertPositive(input.originalYardsPerBall, 'originalYardsPerBall');
  assertPositive(input.originalBalls, 'originalBalls');
  assertPositive(input.targetYardsPerBall, 'targetYardsPerBall');

  const totalYardsNeeded = input.originalYardsPerBall * input.originalBalls;
  const targetBallsExact = totalYardsNeeded / input.targetYardsPerBall;
  const targetBallsToBuy = Math.max(Math.ceil(targetBallsExact - EPS), 1);
  const purchasedYards = targetBallsToBuy * input.targetYardsPerBall;
  const extraYards = purchasedYards - totalYardsNeeded;
  const extraPercent = (extraYards / totalYardsNeeded) * 100;

  const warnings = [];

  if (extraPercent < 5) {
    warnings.push({ code: 'safety_low', percent: extraPercent.toFixed(1) });
  }

  if (extraPercent > 60) {
    warnings.push({ code: 'overbuy', percent: extraPercent.toFixed(0) });
  }

  let originalYardsPerGram;
  let targetYardsPerGram;
  let densityRatio;

  if (input.originalGramsPerBall && input.targetGramsPerBall) {
    assertPositive(input.originalGramsPerBall, 'originalGramsPerBall');
    assertPositive(input.targetGramsPerBall, 'targetGramsPerBall');
    originalYardsPerGram = input.originalYardsPerBall / input.originalGramsPerBall;
    targetYardsPerGram = input.targetYardsPerBall / input.targetGramsPerBall;
    densityRatio = targetYardsPerGram / originalYardsPerGram;
    if (densityRatio < 0.85) {
      warnings.push({
        code: 'density_thick',
        target: targetYardsPerGram.toFixed(1),
        orig: originalYardsPerGram.toFixed(1),
      });
    } else if (densityRatio > 1.18) {
      warnings.push({
        code: 'density_thin',
        target: targetYardsPerGram.toFixed(1),
        orig: originalYardsPerGram.toFixed(1),
      });
    }
  }

  const result = {
    totalYardsNeeded,
    targetBallsExact,
    targetBallsToBuy,
    purchasedYards,
    extraYards,
    extraPercent,
    warnings,
  };

  if (input.originalGramsPerBall) {
    result.originalYardsPerGram = input.originalYardsPerBall / input.originalGramsPerBall;
  }

  if (input.targetGramsPerBall) {
    result.targetTotalGrams = targetBallsToBuy * input.targetGramsPerBall;
    result.targetYardsPerGram = input.targetYardsPerBall / input.targetGramsPerBall;
  }

  if (densityRatio != null) {
    result.densityRatio = densityRatio;
  }

  if (input.targetPricePerBall != null && Number.isFinite(input.targetPricePerBall)) {
    result.targetTotalCost = targetBallsToBuy * input.targetPricePerBall;
  }

  return result;
}
