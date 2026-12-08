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
| `calcYarnSubstitution` / `VERIFIED_YARNS_26` | Match total yardage, round up whole balls & flag `yd/g` thickness mismatches across 26 verified yarns | [Yarn Substitution Calculator](https://aeternacraft.com/tools/yarn-substitution-calculator/) · [26-Yarn Directory](https://aeternacraft.com/yarn-substitutes/) |
| `scaleAmigurumiByHookRatio` | Scale plushies linearly by hook/gauge or cubically (`s³`) by pattern rounds | [aeternacraft.com/tools/amigurumi-calculator/](https://aeternacraft.com/tools/amigurumi-calculator/) |
| `bresenhamEvenIncreaseDecrease` | Distribute non-divisible increases or decreases evenly across rounds & rows | [aeternacraft.com/tools/even-increase-decrease-calculator/](https://aeternacraft.com/tools/even-increase-decrease-calculator/) |
| `calcGrannySquareBlanketGrid` | Compute blanket square grids, seam joining yardage, border rounds & skeins | [aeternacraft.com/tools/granny-square-blanket-calculator/](https://aeternacraft.com/tools/granny-square-blanket-calculator/) |
| `calcGaugeRatio` | Diagnose loose/tight tension, hook shift advice & multiple-snapped cast-on | [aeternacraft.com/tools/crochet-gauge-calculator/](https://aeternacraft.com/tools/crochet-gauge-calculator/) |
| `calcCandleWaxAndFragrance` | Calculate soy/coconut-soy/beeswax/paraffin weight, FO load & wick sizing | [aeternacraft.com/tools/candle-making-calculator/](https://aeternacraft.com/tools/candle-making-calculator/) |
| **Bonus Free Tools** | 365-Day Bell-Curve Planner · Anti-Fake AI Pattern Checker | [Temperature Blanket](https://aeternacraft.com/tools/temperature-blanket-planner/) · [AI Pattern Verifier](https://aeternacraft.com/tools/anti-fake-crochet-verifier/) |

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

## Verified 26-Yarn Put-Up & Linear Density (`yd/g`) Benchmark

All 26 commercial yarn specifications are shipped in [`data/verified-yarns-26.json`](./data/verified-yarns-26.json) (`VERIFIED_YARNS_26`) and power the live ball-count swap charts at [aeternacraft.com/yarn-substitutes/](https://aeternacraft.com/yarn-substitutes/).

| Yarn | CYC Weight | Ball (g) | Length | Density (`yd/g`) | Fiber | Hook | Gauge |
| :--- | :--- | :-: | :-: | :-: | :--- | :-: | :-: |
| Scheepjes Catona | #2 Fine | 50 g | 137 yd (125 m) | **2.74** | 100% Mercerized Cotton | 2.5–3.5 mm | 26 sts/10cm |
| Hobbii Rainbow Cotton 8/4 | #2 Fine | 50 g | 186 yd (170 m) | **3.72** | 100% Cotton | 2.5–3.5 mm | 27 sts/10cm |
| Paintbox Yarns Cotton DK | #3 DK | 50 g | 137 yd (125 m) | **2.74** | 100% Cotton | 4.0 mm | 22 sts/10cm |
| YarnArt Jeans | #3 DK / Sport | 50 g | 174 yd (160 m) | **3.48** | 55% Cotton, 45% Acrylic | 3.5 mm | 24 sts/10cm |
| Stylecraft Special DK | #3 DK | 100 g | 322 yd (295 m) | **3.22** | 100% Acrylic | 4.0 mm | 22 sts/10cm |
| DROPS Merino Extra Fine | #3 DK | 50 g | 115 yd (105 m) | **2.30** | 100% Superwash Merino | 4.0 mm | 21 sts/10cm |
| Lion Brand Mandala | #3 DK | 150 g | 590 yd (539 m) | **3.93** | 100% Acrylic | 5.0 mm | 16–22 sts/10cm |
| Paintbox Yarns Cotton Aran | #4 Worsted / Aran | 50 g | 93 yd (85 m) | **1.86** | 100% Cotton | 5.0 mm | 18 sts/10cm |
| Lion Brand 24/7 Cotton | #4 Worsted | 100 g | 186 yd (170 m) | **1.86** | 100% Mercerized Cotton | 4.0–5.0 mm | 20 sts/10cm |
| Lily Sugar'n Cream | #4 Worsted | 71 g | 120 yd (110 m) | **1.69** | 100% U.S. Grown Cotton | 5.0 mm | 20 sts/10cm |
| Knit Picks Dishie | #4 Worsted | 100 g | 190 yd (174 m) | **1.90** | 100% Cotton | 4.5–5.5 mm | 18 sts/10cm |
| Red Heart Super Saver | #4 Worsted | 198 g | 364 yd (333 m) | **1.84** | 100% Acrylic | 5.5 mm | 17 sts/10cm |
| Caron Simply Soft | #4 Worsted | 170 g | 315 yd (288 m) | **1.85** | 100% Acrylic | 5.0 mm | 18 sts/10cm |
| Caron One Pound | #4 Worsted | 454 g | 812 yd (742 m) | **1.79** | 100% Acrylic | 5.0–5.5 mm | 16 sts/10cm |
| Loops & Threads Impeccable | #4 Worsted | 127.5 g | 285 yd (260 m) | **2.24** | 100% Acrylic | 5.0 mm | 18 sts/10cm |
| Lion Brand Vanna's Choice | #4 Worsted | 100 g | 170 yd (156 m) | **1.70** | 100% Acrylic | 5.5–6.0 mm | 16 sts/10cm |
| Malabrigo Rios | #4 Worsted | 100 g | 210 yd (192 m) | **2.10** | 100% Superwash Merino | 5.0–5.5 mm | 18–22 sts/10cm |
| Cascade 220 | #4 Worsted | 100 g | 220 yd (201 m) | **2.20** | 100% Peruvian Highland Wool | 5.0 mm | 18–20 sts/10cm |
| Patons Classic Wool Worsted | #4 Worsted | 100 g | 194 yd (177 m) | **1.94** | 100% Wool | 5.0 mm | 20 sts/10cm |
| Lion Brand Wool-Ease | #4 Worsted | 85 g | 197 yd (180 m) | **2.32** | 80% Acrylic, 20% Wool | 5.5–6.0 mm | 18 sts/10cm |
| DROPS Air | #4–#5 Aran / Bulky | 50 g | 164 yd (150 m) | **3.28** | 65% Alpaca, 28% Polyamide, 7% Wool | 5.0 mm | 17 sts/10cm |
| Bernat Velvet | #5 Bulky | 300 g | 315 yd (288 m) | **1.05** | 100% Polyester | 6.5 mm | 16 sts/10cm |
| Premier Parfait Chunky | #6 Super Bulky | 100 g | 131 yd (120 m) | **1.31** | 100% Polyester Chenille | 6.5–8.0 mm | 10 sts/10cm |
| Hobbii Honey Bunny | #6 Super Bulky | 100 g | 131 yd (120 m) | **1.31** | 100% Polyester Chenille | 6.0–7.0 mm | 10 sts/10cm |
| Himalaya Dolphin Baby | #6 Super Bulky | 100 g | 131 yd (120 m) | **1.31** | 100% Polyester Chenille | 4.5–6.5 mm | 10–14 sts/10cm |
| Bernat Blanket | #6 Super Bulky | 300 g | 220 yd (201 m) | **0.73** | 100% Polyester Chenille | 8.0 mm | 8 sts/10cm |

> **Density traps caught by `calcYarnSubstitution`:** `DROPS Air` (blown alpaca tube at `3.28 yd/g`) behaves far lighter than plied bulky yarns, and `Bernat Blanket` (`0.73 yd/g`) is nearly twice as thick per yard as `Premier Parfait Chunky` (`1.31 yd/g`) even though both carry the CYC `#6 Super Bulky` label.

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
  calcYarnSubstitution,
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

// 8. Substitute 3 skeins of Red Heart Super Saver (364 yd / 198 g) with Caron One Pound (812 yd / 454 g)
const swap = calcYarnSubstitution({
  originalYardsPerBall: 364,
  originalBalls: 3,
  originalGramsPerBall: 198,
  targetYardsPerBall: 812,
  targetGramsPerBall: 454,
});
// -> { totalYardsNeeded: 1092, targetBallsToBuy: 2, purchasedYards: 1624, densityRatio: 0.973... }
```

---

## License

MIT © 2026 [AeternaCraft](https://aeternacraft.com)
