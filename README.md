# crochet-pattern-math

[![License: MIT](https://img.shields.io/badge/License-MIT-92400E.svg)](./LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18-brightgreen.svg)](https://nodejs.org/)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-blue.svg)](#installation)

**Deterministic crochet, yarn, and maker math library** (ESM + TypeScript definitions, zero dependencies) powering the free browser calculators at [AeternaCraft](https://aeternacraft.com/tools/).

Calibrated directly to **Craft Yarn Council (CYC)** yarn weight categories `#0 Lace` through `#7 Jumbo`, Bresenham discrete integer spacing for even stitch distribution, Euclidean linear/cubic amigurumi geometry, and standard chandler wax/fragrance formulation.

---

## Interactive Web Calculators

Every function in this package backs a free, zero-signup, 100% browser-side calculator on **AeternaCraft**:

| Function | Craft Problem Solved | Interactive Web Calculator |
| :--- | :--- | :--- |
| `yarnGramsToYards` / `yarnYardsToGrams` | Convert 50g–250g yarn cakes to yards/meters & 400–900 yds to whole skeins | [aeternacraft.com/tools/yarn-grams-to-yards-calculator/](https://aeternacraft.com/tools/yarn-grams-to-yards-calculator/) |
| `scaleAmigurumiByHookRatio` | Scale plushies linearly by hook/gauge or cubically (`s³`) by pattern rounds | [aeternacraft.com/tools/amigurumi-calculator/](https://aeternacraft.com/tools/amigurumi-calculator/) |
| `bresenhamEvenIncreaseDecrease` | Distribute non-divisible increases or decreases evenly across rounds & rows | [aeternacraft.com/tools/even-increase-decrease-calculator/](https://aeternacraft.com/tools/even-increase-decrease-calculator/) |
| `calcGrannySquareBlanketGrid` | Compute blanket square grids, seam joining yardage, border rounds & skeins | [aeternacraft.com/tools/granny-square-blanket-calculator/](https://aeternacraft.com/tools/granny-square-blanket-calculator/) |
| `calcGaugeRatio` | Diagnose loose/tight tension, hook shift advice & multiple-snapped cast-on | [aeternacraft.com/tools/crochet-gauge-calculator/](https://aeternacraft.com/tools/crochet-gauge-calculator/) |
| `calcCandleWaxAndFragrance` | Calculate soy/coconut-soy/beeswax/paraffin weight, FO load & wick sizing | [aeternacraft.com/tools/candle-making-calculator/](https://aeternacraft.com/tools/candle-making-calculator/) |
| **Bonus Free Tools** | 365-Day Bell-Curve Planner · Anti-Fake AI Pattern Checker · Yarn Substitution | [Temperature Blanket](https://aeternacraft.com/tools/temperature-blanket-planner/) · [AI Pattern Verifier](https://aeternacraft.com/tools/anti-fake-crochet-verifier/) · [Yarn Substitution](https://aeternacraft.com/tools/yarn-substitution-calculator/) |

---

## Craft Yarn Council (CYC) #0–#7 Reference Table

Approximate yards per 100 g by CYC weight category and fiber density (`CYC_WEIGHT_STANDARDS`):

| CYC | Code | Category | Hook Range | Default Ball | Acrylic (yd/100g) | Wool (yd/100g) | Cotton (yd/100g) | Chenille (yd/100g) |
| :-: | :--- | :--- | :--- | :-: | :-: | :-: | :-: | :-: |
| `#0` | `lace-0` | Lace / Thread | 1.5–2.25 mm | 50 g | 500 | 550 | 440 | 380 |
| `#1` | `fingering-1` | Super Fine / Fingering | 2.25–3.5 mm | 50 g | 400 | 420 | 340 | 300 |
| `#2` | `sport-2` | Fine / Sport | 3.5–4.5 mm | 50 g | 320 | 350 | 280 | 240 |
| `#3` | `dk-3` | Light / DK | 4.5–5.5 mm | 100 g | 270 | 280 | 230 | 195 |
| `#4` | `worsted-4` | Medium / Worsted (Aran) | 5.5–6.5 mm | 100 g | 210 | 220 | 180 | 155 |
| `#5` | `bulky-5` | Bulky / Chunky | 6.5–9.0 mm | 100 g | 140 | 150 | 125 | 118 |
| `#6` | `super-bulky-6` | Super Bulky (Blanket) | 9.0–15.0 mm | 100 g | 95 | 106 | 85 | 74 |
| `#7` | `jumbo-7` | Jumbo / Roving | 15.0–25.0 mm+ | 200 g | 44 | 50 | 38 | 32 |

> **Why cotton yields fewer yards per 100g:** Cellulose fibers have higher specific gravity and lower trapped air loft than spun acrylic or crimped wool. Always match substitutions by **total yardage**, never total gram weight alone.

---

## How Bresenham Even Stitch Distribution Works

When increasing $n$ stitches across $s$ base stitches (where $s$ is not evenly divisible by $n$), naive grouping dumps all remainder stitches at the end of a row—causing visible ridges or lopsided sleeves.

`bresenhamEvenIncreaseDecrease` applies **Bresenham integer error accumulation**:
1. Compute base interval $q = \lfloor s / n \rfloor$ and remainder $r = s \bmod n$.
2. Across $i = 0 \dots n-1$, accumulate `acc += r`. Whenever `acc >= n`, emit the wider group (`q` plain stitches + 1 increase) and subtract `n`; otherwise emit the narrower group (`q - 1` plain stitches + 1 increase).
3. Run-length compress adjacent identical groups into idiomatic US crochet repeat notation (e.g. `sc 6, 2 sc in next st, [sc 7, 2 sc in next st] × 5`).

Every generated sequence strictly satisfies **topological stitch conservation** ($N_{\text{consumed}} = s$ and $N_{\text{produced}} = s \pm n$).

---

## Installation

```bash
npm install crochet-pattern-math
```

Or run the built-in test suite from source (Node.js ≥ 18, zero external dependencies):

```bash
npm test
```

---

## Usage Examples

```js
import {
  yarnGramsToYards,
  yarnYardsToGrams,
  scaleAmigurumiByHookRatio,
  bresenhamEvenIncreaseDecrease,
  calcGrannySquareBlanketGrid,
  calcGaugeRatio,
  calcCandleWaxAndFragrance,
} from 'crochet-pattern-math';

// 1. Convert 100g of #4 Worsted Acrylic to yards & meters (with 10% safety reserve)
const stash = yarnGramsToYards({
  amount: 100,
  cycCode: 'worsted-4',
  fiber: 'acrylic',
  includeSafetyBuffer: true,
});
// -> { totalYards: 210, totalMeters: 192, safePatternYards: 189, yardsPerGram: 2.1 }

// 2. Convert 600 yards of #4 Worsted Wool to grams & whole 100g skeins (+10% buffer)
const shopping = yarnYardsToGrams({
  amount: 600,
  cycCode: 'worsted-4',
  fiber: 'wool',
  includeSafetyBuffer: true,
  pricePerSkein: 4.5,
});
// -> { totalYards: 660, totalGrams: 300, skeinsToBuy: 3, estimatedCost: 13.5 }

// 3. Scale an amigurumi plushie from a 2.5mm hook to a 5.5mm hook
const plush = scaleAmigurumiByHookRatio({
  mode: 'linear',
  originalYarnG: 50,
  originalHookMm: 2.5,
  targetHookMm: 5.5,
  originalHeight: 10,
});
// -> { scale: 2.2, newHeight: 22, newYarnG: 110, stuffingMultiplier: 10.65 }

// 4. Evenly increase 6 stitches across 47 base stitches
const inc = bresenhamEvenIncreaseDecrease({
  operation: 'increase',
  startStitches: 47,
  changeCount: 6,
  stitchName: 'sc',
});
// -> { valid: true, endStitches: 53, instruction: "sc 6, 2 sc in next st, [sc 7, 2 sc in next st] × 5" }

// 5. Granny square blanket layout & joining yarn (Throw 50"×60" with 4" squares)
const blanket = calcGrannySquareBlanketGrid({
  preset: 'Throw Blanket (Standard)',
  squareSize: 4,
  joiningMethod: 'slip',
  borderRounds: 3,
  skeinYardage: 200,
});
// -> { cols: 13, rows: 15, totalSquares: 195, joiningYards: 116, borderYards: 60, totalAssemblyYards: 176, ballsToBuy: 1 }

// 6. Diagnose swatch gauge mismatch & auto-snap to "multiple of 6 + 2"
const gauge = calcGaugeRatio({
  unit: 'inches',
  patternSts: 16,
  patternRows: 12,
  actualSts: 14,
  actualRows: 11,
  targetMeasurement: 40,
  stitchMultiple: { base: 6, plus: 2 },
});
// -> { status: 'LOOSE', percentDeviation: 14.3, projectedMeasurement: 45.7, snappedStitches: 140 }

// 7. Candle wax & fragrance oil formulation (4 × 8 oz Soy 464 jars @ 88% fill, 8% FO)
const candle = calcCandleWaxAndFragrance({
  batchCount: 4,
  jarCapacity: 8,
  fillPercentage: 88,
  waxKey: 'soy_464',
  fragranceLoad: 8,
  jarDiameter: 2.75,
});
// -> { waxPerJarOz: 5.6, foPerJarOz: 0.45, totalWaxOz: 22.4, totalFoOz: 1.79, exceedsMaxFo: false }
```

---

## License

MIT © 2026 [AeternaCraft](https://aeternacraft.com)
