import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  CYC_WEIGHT_STANDARDS,
  getPresetBallBand,
  yarnGramsToYards,
  yarnYardsToGrams,
  scaleAmigurumiByHookRatio,
  bresenhamEvenIncreaseDecrease,
  calcGrannySquareBlanketGrid,
  calcGaugeRatio,
  calcCandleWaxAndFragrance,
  calcYarnSubstitution,
  VERIFIED_YARNS_26,
  WAX_PRESETS,
} from '../src/index.js';

describe('yarnGramsToYards & yarnYardsToGrams (CYC #0–#7)', () => {
  it('covers all 8 CYC weight categories #0 Lace through #7 Jumbo', () => {
    assert.deepEqual(
      CYC_WEIGHT_STANDARDS.map((c) => c.cyc),
      [0, 1, 2, 3, 4, 5, 6, 7]
    );
    const jumbo = getPresetBallBand('jumbo-7', 'chenille');
    assert.equal(jumbo.grams, 200);
    assert.equal(jumbo.yards, 64);
  });

  it('converts 100g and 250g of #4 Worsted Acrylic (100g = 210 yd) with optional safety reserve', () => {
    const r100 = yarnGramsToYards({
      amount: 100,
      cycCode: 'worsted-4',
      fiber: 'acrylic',
      includeSafetyBuffer: true,
    });
    assert.ok(r100);
    assert.equal(r100.totalYards, 210);
    assert.equal(r100.totalMeters, 192);
    assert.equal(r100.safePatternYards, 189);
    assert.equal(r100.yardsPerGram, 2.1);

    const r250 = yarnGramsToYards({
      amount: 250,
      cycCode: 'worsted-4',
      fiber: 'acrylic',
      includeSafetyBuffer: false,
    });
    assert.equal(r250.totalYards, 525);
    assert.equal(r250.exactSkeins, 2.5);
  });

  it('converts 600 yards of #4 Worsted Wool to grams and whole skeins with +10% buffer', () => {
    const res = yarnYardsToGrams({
      amount: 600,
      cycCode: 'worsted-4',
      fiber: 'wool',
      includeSafetyBuffer: true,
      pricePerSkein: 4.5,
    });
    assert.ok(res);
    // 600 * 1.1 = 660 yds -> 660 / 2.2 = 300g -> exactly 3 skeins
    assert.equal(res.totalYards, 660);
    assert.equal(res.totalGrams, 300);
    assert.equal(res.skeinsToBuy, 3);
    assert.equal(res.estimatedCost, 13.5);
  });

  it('supports imperial ounces and metric meter custom ball bands accurately', () => {
    const res = yarnGramsToYards({
      amount: 3.5,
      weightUnit: 'oz',
      labelWeight: 50,
      labelWeightUnit: 'g',
      labelLength: 160,
      labelLengthUnit: 'm',
      includeSafetyBuffer: false,
    });
    assert.ok(res);
    assert.equal(res.totalGrams, 99.2);
    assert.equal(res.totalMeters, 317.5);
    assert.equal(res.totalYards, 347.2);
  });

  it('returns null for zero or negative inputs', () => {
    assert.equal(yarnGramsToYards({ amount: 0 }), null);
    assert.equal(yarnYardsToGrams({ amount: -10 }), null);
  });
});

describe('scaleAmigurumiByHookRatio (Linear Hook/Gauge vs Cubic Pattern Scaling)', () => {
  it('scales linear height by hook ratio (2.5mm -> 5.5mm = 2.2x) and stuffing volume by s³ (~10.65x)', () => {
    const res = scaleAmigurumiByHookRatio({
      mode: 'linear',
      originalYarnG: 50,
      originalHookMm: 2.5,
      targetHookMm: 5.5,
      originalHeight: 10,
    });
    assert.equal(res.scale, 2.2);
    assert.equal(res.newYarnG, 110);
    assert.equal(res.stuffingMultiplier, 10.65);
    assert.equal(res.newHeight, 22);
    assert.equal(res.warnings.length, 1);
  });

  it('scales yarn linearly via gauge ratio (20 st/10cm -> 40 st/10cm halves yarn)', () => {
    const res = scaleAmigurumiByHookRatio({
      mode: 'linear',
      originalYarnG: 100,
      originalGauge: 20,
      targetGauge: 40,
    });
    assert.equal(res.scale, 0.5);
    assert.equal(res.newYarnG, 50);
    assert.equal(res.volumeFactor, 0.125);
    assert.equal(res.warnings.length, 0);
  });

  it('scales yarn cubically (s³) when resizing the pattern itself', () => {
    const res = scaleAmigurumiByHookRatio({
      mode: 'cubic',
      originalYarnG: 100,
      scale: 2,
    });
    assert.equal(res.newYarnG, 800);
    assert.equal(res.volumeFactor, 8);
  });

  it('throws on zero or non-finite parameters', () => {
    assert.throws(() =>
      scaleAmigurumiByHookRatio({ originalYarnG: 100, originalHookMm: 0, targetHookMm: 4 })
    );
  });
});

describe('bresenhamEvenIncreaseDecrease (Discrete Stitch Spacing)', () => {
  it('evenly distributes 6 increases across 47 base stitches with exact stitch conservation', () => {
    const res = bresenhamEvenIncreaseDecrease({
      operation: 'increase',
      startStitches: 47,
      changeCount: 6,
      stitchName: 'sc',
    });
    assert.equal(res.valid, true);
    assert.equal(res.endStitches, 53);
    assert.equal(res.largerGroupsCount, 5);
    assert.equal(res.smallerGroupsCount, 1);

    // Every increase group consumes (normal + 1) base stitches and produces (normal + 2) stitches
    const consumed = res.patternSequence.reduce((acc, g) => acc + g.normal + 1, 0);
    const produced = res.patternSequence.reduce((acc, g) => acc + g.normal + 2, 0);
    assert.equal(consumed, 47);
    assert.equal(produced, 53);
  });

  it('evenly distributes 6 decreases across 47 base stitches with exact stitch conservation', () => {
    const res = bresenhamEvenIncreaseDecrease({
      operation: 'decrease',
      startStitches: 47,
      changeCount: 6,
      stitchName: 'sc',
    });
    assert.equal(res.valid, true);
    assert.equal(res.endStitches, 41);
    const consumed = res.patternSequence.reduce((acc, g) => acc + g.normal + 2, 0);
    const produced = res.patternSequence.reduce((acc, g) => acc + g.normal + 1, 0);
    assert.equal(consumed, 47);
    assert.equal(produced, 41);
    assert.match(res.instruction, /sc2tog/);
  });

  it('rejects impossible single-increase or overlapping-decrease counts', () => {
    const badInc = bresenhamEvenIncreaseDecrease({ operation: 'increase', startStitches: 10, changeCount: 12 });
    assert.equal(badInc.valid, false);

    const badDec = bresenhamEvenIncreaseDecrease({ operation: 'decrease', startStitches: 10, changeCount: 6 });
    assert.equal(badDec.valid, false);
  });
});

describe('calcGrannySquareBlanketGrid (Layout, Joining Seams & Border)', () => {
  it('computes grid, joining yardage, border yardage, and balls to buy for a Throw blanket', () => {
    const res = calcGrannySquareBlanketGrid({
      preset: 'Throw Blanket (Standard)',
      squareSize: 4,
      unit: 'inches',
      completedSquares: 18,
      joiningMethod: 'slip',
      borderRounds: 3,
      skeinYardage: 200,
    });
    // 50/4 = 12.5 -> 13 cols; 60/4 = 15 rows -> 195 squares (52" x 60")
    assert.equal(res.cols, 13);
    assert.equal(res.rows, 15);
    assert.equal(res.totalSquares, 195);
    assert.equal(res.remainingSquares, 177);
    assert.equal(res.actualWidthInches, 52);
    assert.equal(res.actualLengthInches, 60);
    assert.ok(res.joiningYards > 0 && res.borderYards > 0);
    assert.equal(res.totalAssemblyYards, res.joiningYards + res.borderYards);
    assert.equal(res.ballsToBuy, Math.ceil(res.totalAssemblyYards / 200));
  });

  it('orders joining yardage monotonically: invisible < slip < sc < flat_braid', () => {
    const inv = calcGrannySquareBlanketGrid({ joiningMethod: 'invisible' }).joiningYards;
    const slip = calcGrannySquareBlanketGrid({ joiningMethod: 'slip' }).joiningYards;
    const sc = calcGrannySquareBlanketGrid({ joiningMethod: 'sc' }).joiningYards;
    const braid = calcGrannySquareBlanketGrid({ joiningMethod: 'flat_braid' }).joiningYards;
    assert.ok(inv < slip && slip < sc && sc < braid);
  });
});

describe('calcGaugeRatio (Swatch Tension Diagnostic & Multiple Snap)', () => {
  it('diagnoses loose gauge (14 vs 16 sts/4") and calculates projected garment expansion', () => {
    const res = calcGaugeRatio({
      unit: 'inches',
      patternSts: 16,
      patternRows: 12,
      actualSts: 14,
      actualRows: 11,
      targetMeasurement: 40,
      stitchMultiple: { base: 6, plus: 2 },
    });
    assert.equal(res.status, 'LOOSE');
    assert.equal(res.projectedMeasurement, 45.7);
    assert.equal(res.measurementDifference, 5.7);
    assert.equal(res.percentDeviation, 14.3);
    assert.equal(res.adjustedStitchesNeeded, 140);
    assert.equal(res.snappedStitches, 140); // 23 * 6 + 2 = 140
    assert.equal(res.repeatsCount, 23);
    assert.match(res.hookRecommendation, /Drop down 0\.5 mm/);
  });

  it('marks gauge within ±2.5% as MATCH', () => {
    const res = calcGaugeRatio({
      unit: 'cm',
      patternSts: 20,
      patternRows: 24,
      actualSts: 20,
      actualRows: 24,
      targetMeasurement: 100,
    });
    assert.equal(res.status, 'MATCH');
    assert.equal(res.percentDeviation, 0);
  });
});

describe('calcCandleWaxAndFragrance (Wax Density & Fragrance Oil Formulation)', () => {
  it('computes 4 × 8 oz Soy 464 candles at 88% fill and 8% fragrance load', () => {
    const res = calcCandleWaxAndFragrance({
      unit: 'oz',
      batchCount: 4,
      jarCapacity: 8,
      fillPercentage: 88,
      waxKey: 'soy_464',
      fragranceLoad: 8,
      jarDiameter: 2.75,
    });
    // Effective water = 8 * 0.88 = 7.04 oz; net wax+FO = 7.04 * 0.86 = 6.0544 oz/jar
    // Wax/jar = 6.0544 / 1.08 = 5.6059 oz; FO/jar = 0.4485 oz
    assert.equal(res.waxPerJarOz, 5.6);
    assert.equal(res.foPerJarOz, 0.45);
    assert.equal(res.totalWaxOz, 22.4);
    assert.equal(res.totalFoOz, 1.79);
    assert.equal(res.exceedsMaxFo, false);
    assert.equal(res.isDoubleWick, false);
    assert.match(res.wickRecommendation, /CD 10 - CD 12/);
  });

  it('flags exceedsMaxFo for beeswax above 6% and recommends double-wick above 3.5"', () => {
    assert.equal(WAX_PRESETS.beeswax.maxFo, 6);
    const res = calcCandleWaxAndFragrance({
      waxKey: 'beeswax',
      fragranceLoad: 9,
      jarDiameter: 4.0,
    });
    assert.equal(res.exceedsMaxFo, true);
    assert.equal(res.isDoubleWick, true);
    assert.match(res.wickRecommendation, /Double-Wick Required/);
  });
});

describe('calcYarnSubstitution & VERIFIED_YARNS_26 (Yardage Matching & yd/g Density Checks)', () => {
  it('loads all 26 verified yarns with unique slugs and valid cross-references', () => {
    assert.equal(VERIFIED_YARNS_26.length, 26);
    const bySlug = new Map(VERIFIED_YARNS_26.map((y) => [y.slug, y]));
    assert.equal(bySlug.size, 26);
    for (const yarn of VERIFIED_YARNS_26) {
      assert.ok(yarn.grams > 0 && yarn.yards > 0 && yarn.meters > 0);
      assert.ok(yarn.substitutes.length >= 4 && yarn.substitutes.length <= 5);
      const calcYpg = Math.round((yarn.yards / yarn.grams) * 100) / 100;
      assert.equal(yarn.yardsPerGram, calcYpg);
      for (const subSlug of yarn.substitutes) {
        assert.notEqual(subSlug, yarn.slug);
        assert.ok(bySlug.has(subSlug), `Missing substitute slug ${subSlug}`);
      }
    }
  });

  it('matches Paintbox Yarns Cotton DK -> Scheepjes Catona with exact 1.00 density ratio', () => {
    const bySlug = new Map(VERIFIED_YARNS_26.map((y) => [y.slug, y]));
    const paintbox = bySlug.get('paintbox-yarns-cotton-dk');
    const catona = bySlug.get('scheepjes-catona');
    const res = calcYarnSubstitution({
      originalYardsPerBall: paintbox.yards,
      originalBalls: 5,
      originalGramsPerBall: paintbox.grams,
      targetYardsPerBall: catona.yards,
      targetGramsPerBall: catona.grams,
    });
    assert.equal(res.totalYardsNeeded, 685);
    assert.equal(res.targetBallsToBuy, 5);
    assert.equal(res.densityRatio, 1);
    assert.ok(res.warnings.some((w) => w.code === 'safety_low'));
  });

  it('matches Premier Parfait Chunky -> Hobbii Honey Bunny 5 balls = 5 balls', () => {
    const res = calcYarnSubstitution({
      originalYardsPerBall: 131,
      originalBalls: 5,
      originalGramsPerBall: 100,
      targetYardsPerBall: 131,
      targetGramsPerBall: 100,
    });
    assert.equal(res.targetBallsToBuy, 5);
    assert.equal(res.densityRatio, 1);
  });

  it("converts Red Heart Super Saver (3 balls = 1,092 yds) to Caron One Pound (2) & Vanna's Choice (7)", () => {
    const toOnePound = calcYarnSubstitution({
      originalYardsPerBall: 364,
      originalBalls: 3,
      originalGramsPerBall: 198,
      targetYardsPerBall: 812,
      targetGramsPerBall: 454,
      targetPricePerBall: 11.99,
    });
    assert.equal(toOnePound.totalYardsNeeded, 1092);
    assert.equal(toOnePound.targetBallsToBuy, 2);
    assert.equal(toOnePound.targetTotalGrams, 908);
    assert.equal(Number(toOnePound.targetTotalCost.toFixed(2)), 23.98);

    const toVannas = calcYarnSubstitution({
      originalYardsPerBall: 364,
      originalBalls: 3,
      originalGramsPerBall: 198,
      targetYardsPerBall: 170,
      targetGramsPerBall: 100,
    });
    assert.equal(toVannas.targetBallsToBuy, 7);
  });

  it('flags density_thick for Premier Parfait Chunky -> Bernat Blanket and density_thin in reverse', () => {
    const thicker = calcYarnSubstitution({
      originalYardsPerBall: 131,
      originalBalls: 4,
      originalGramsPerBall: 100,
      targetYardsPerBall: 220,
      targetGramsPerBall: 300,
    });
    assert.ok(thicker.densityRatio < 0.85);
    assert.ok(thicker.warnings.some((w) => w.code === 'density_thick'));

    const thinner = calcYarnSubstitution({
      originalYardsPerBall: 220,
      originalBalls: 2,
      originalGramsPerBall: 300,
      targetYardsPerBall: 131,
      targetGramsPerBall: 100,
    });
    assert.ok(thinner.densityRatio > 1.18);
    assert.ok(thinner.warnings.some((w) => w.code === 'density_thin'));
  });

  it('flags overbuy (>60%) and rejects non-positive inputs', () => {
    const over = calcYarnSubstitution({
      originalYardsPerBall: 50,
      originalBalls: 1,
      targetYardsPerBall: 300,
    });
    assert.equal(over.targetBallsToBuy, 1);
    assert.ok(over.warnings.some((w) => w.code === 'overbuy'));

    assert.throws(() =>
      calcYarnSubstitution({ originalYardsPerBall: 0, originalBalls: 3, targetYardsPerBall: 200 })
    );
  });
});
