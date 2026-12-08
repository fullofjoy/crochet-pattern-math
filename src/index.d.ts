export declare const GRAMS_PER_OZ: number;
export declare const METERS_PER_YARD: number;

export type ConversionDirection = 'weight-to-length' | 'length-to-weight';
export type WeightUnit = 'g' | 'oz';
export type LengthUnit = 'yd' | 'm';
export type YarnFiber = 'acrylic' | 'wool' | 'cotton' | 'chenille';
export type CycCode =
  | 'lace-0'
  | 'fingering-1'
  | 'sport-2'
  | 'dk-3'
  | 'worsted-4'
  | 'bulky-5'
  | 'super-bulky-6'
  | 'jumbo-7';

export interface CycWeightStandard {
  readonly cyc: number;
  readonly code: CycCode;
  readonly label: string;
  readonly hookRangeMm: string;
  readonly defaultBallGrams: number;
  readonly yardsPer100g: Readonly<Record<YarnFiber, number>>;
}

export interface HookSize {
  readonly mm: number;
  readonly us?: string;
}

export declare const CYC_WEIGHT_STANDARDS: readonly CycWeightStandard[];
export declare const HOOK_SIZES: readonly HookSize[];

export declare function roundNum(value: number, decimals?: number): number;

export interface PresetBallBand {
  cyc: number;
  code: CycCode;
  label: string;
  grams: number;
  yards: number;
  meters: number;
}

export declare function getPresetBallBand(
  cycCode?: CycCode | number,
  fiber?: YarnFiber
): PresetBallBand;

export interface YarnCalculationInput {
  direction: ConversionDirection;
  amount: number;
  weightUnit: WeightUnit;
  lengthUnit: LengthUnit;
  labelWeight: number;
  labelWeightUnit: WeightUnit;
  labelLength: number;
  labelLengthUnit: LengthUnit;
  includeSafetyBuffer: boolean;
  pricePerSkein?: number;
}

export interface YarnConversionResult {
  direction: ConversionDirection;
  ballGrams: number;
  ballOz: number;
  ballYards: number;
  ballMeters: number;
  yardsPerGram: number;
  metersPerGram: number;
  gramsPer100Yards: number;
  totalGrams: number;
  totalOz: number;
  totalYards: number;
  totalMeters: number;
  rawYards: number;
  rawMeters: number;
  rawGrams: number;
  safePatternYards: number;
  safePatternMeters: number;
  exactSkeins: number;
  skeinsToBuy: number;
  purchasedYards: number;
  purchasedMeters: number;
  purchasedGrams: number;
  leftoverYards: number;
  estimatedCost?: number;
}

export declare function calculateYarnGramsAndYards(
  input: YarnCalculationInput
): YarnConversionResult | null;

export interface YarnGramsToYardsOptions {
  amount?: number;
  grams?: number;
  weightUnit?: WeightUnit;
  lengthUnit?: LengthUnit;
  cycCode?: CycCode | number;
  fiber?: YarnFiber;
  labelWeight?: number;
  labelWeightUnit?: WeightUnit;
  labelLength?: number;
  labelLengthUnit?: LengthUnit;
  includeSafetyBuffer?: boolean;
  pricePerSkein?: number;
}

export declare function yarnGramsToYards(
  opts?: YarnGramsToYardsOptions
): YarnConversionResult | null;

export interface YarnYardsToGramsOptions {
  amount?: number;
  yards?: number;
  weightUnit?: WeightUnit;
  lengthUnit?: LengthUnit;
  cycCode?: CycCode | number;
  fiber?: YarnFiber;
  labelWeight?: number;
  labelWeightUnit?: WeightUnit;
  labelLength?: number;
  labelLengthUnit?: LengthUnit;
  includeSafetyBuffer?: boolean;
  pricePerSkein?: number;
}

export declare function yarnYardsToGrams(
  opts?: YarnYardsToGramsOptions
): YarnConversionResult | null;

export interface AmigurumiScaleOptions {
  mode?: 'linear' | 'cubic';
  originalYarnG: number;
  originalHookMm?: number;
  targetHookMm?: number;
  originalGauge?: number;
  targetGauge?: number;
  scale?: number;
  originalHeight?: number;
}

export interface AmigurumiScaleResult {
  mode: 'linear' | 'cubic';
  scale: number;
  sizeFactor: number;
  volumeFactor: number;
  stuffingMultiplier: number;
  newYarnG: number;
  newHeight?: number;
  warnings: string[];
}

export declare function scaleAmigurumiByHookRatio(
  opts: AmigurumiScaleOptions
): AmigurumiScaleResult;

export interface BresenhamOptions {
  operation?: 'increase' | 'decrease';
  startStitches: number;
  changeCount: number;
  stitchName?: string;
}

export interface BresenhamCompressedGroup {
  normalCount: number;
  repeat: number;
}

export interface BresenhamErrorResult {
  valid: false;
  operation: 'increase' | 'decrease';
  startStitches: number;
  changeCount: number;
  error: string;
}

export interface BresenhamSuccessResult {
  valid: true;
  operation: 'increase' | 'decrease';
  startStitches: number;
  changeCount: number;
  endStitches: number;
  instruction: string;
  q: number;
  r: number;
  largerGroupsCount: number;
  smallerGroupsCount: number;
  compressed: BresenhamCompressedGroup[];
  patternSequence: Array<{ normal: number; isInc?: boolean; isDec?: boolean }>;
}

export type BresenhamResult = BresenhamSuccessResult | BresenhamErrorResult;

export declare function bresenhamEvenIncreaseDecrease(
  opts: BresenhamOptions
): BresenhamResult;

export type JoiningMethod = 'invisible' | 'slip' | 'sc' | 'flat_braid';

export interface GrannyBlanketPreset {
  readonly id: string;
  readonly widthInches: number;
  readonly lengthInches: number;
}

export declare const GRANNY_BLANKET_PRESETS: readonly GrannyBlanketPreset[];
export declare const JOINING_MULTIPLIERS: Readonly<Record<JoiningMethod, number>>;

export interface GrannyBlanketOptions {
  unit?: 'inches' | 'cm';
  squareSize?: number;
  preset?: string;
  targetWidth?: number;
  targetLength?: number;
  completedSquares?: number;
  joiningMethod?: JoiningMethod;
  borderRounds?: number;
  skeinYardage?: number;
}

export interface GrannyBlanketResult {
  cols: number;
  rows: number;
  totalSquares: number;
  remainingSquares: number;
  progressPercent: number;
  actualWidthInches: number;
  actualLengthInches: number;
  actualWidthCm: number;
  actualLengthCm: number;
  joiningMethod: JoiningMethod;
  joiningYards: number;
  joiningMeters: number;
  borderRounds: number;
  borderYards: number;
  borderMeters: number;
  totalAssemblyYards: number;
  totalAssemblyMeters: number;
  ballsToBuy: number;
}

export declare function calcGrannySquareBlanketGrid(
  opts?: GrannyBlanketOptions
): GrannyBlanketResult;

export interface StitchMultipleRule {
  base: number;
  plus?: number;
}

export interface GaugeRatioOptions {
  unit?: 'inches' | 'cm';
  swatchSpan?: number;
  patternSts: number;
  patternRows: number;
  actualSts: number;
  actualRows: number;
  targetMeasurement: number;
  stitchMultiple?: StitchMultipleRule;
}

export interface GaugeRatioResult {
  unit: 'inches' | 'cm';
  standardSpan: number;
  status: 'MATCH' | 'LOOSE' | 'TIGHT';
  widthScaleRatio: number;
  heightScaleRatio: number;
  projectedMeasurement: number;
  measurementDifference: number;
  percentDeviation: number;
  adjustedStitchesNeeded: number;
  snappedStitches: number;
  repeatsCount: number | null;
  hookRecommendation: string;
  aStsPerUnit: number;
  pStsPerUnit: number;
}

export declare function calcGaugeRatio(opts: GaugeRatioOptions): GaugeRatioResult;

export type WaxKey = 'soy_464' | 'coconut_soy' | 'beeswax' | 'paraffin';

export interface WaxSpec {
  readonly name: string;
  readonly density: number;
  readonly maxFo: number;
  readonly meltTempF: number;
  readonly addFoTempF: number;
  readonly pourTempF: number;
}

export declare const WAX_PRESETS: Readonly<Record<WaxKey, WaxSpec>>;

export interface CandleWaxOptions {
  unit?: 'oz' | 'grams';
  batchCount?: number;
  jarCapacity?: number;
  fillPercentage?: number;
  waxKey?: WaxKey;
  fragranceLoad?: number;
  jarDiameter?: number;
}

export interface CandleWaxResult {
  batchCount: number;
  unit: 'oz' | 'grams';
  waxName: string;
  waxSpec: WaxSpec;
  fragranceLoad: number;
  exceedsMaxFo: boolean;
  totalWaxOz: number;
  totalFoOz: number;
  totalBatchOz: number;
  totalWaxGrams: number;
  totalFoGrams: number;
  totalBatchGrams: number;
  totalWaxLbs: number;
  waxPerJarOz: number;
  foPerJarOz: number;
  waxPerJarGrams: number;
  foPerJarGrams: number;
  wickRecommendation: string;
  isDoubleWick: boolean;
}

export declare function calcCandleWaxAndFragrance(
  opts?: CandleWaxOptions
): CandleWaxResult;

export interface VerifiedYarnSpec {
  readonly slug: string;
  readonly name: string;
  readonly brand: string;
  readonly family: string;
  readonly weightClass: 2 | 3 | 4 | 5 | 6;
  readonly weightLabel: string;
  readonly grams: number;
  readonly yards: number;
  readonly meters: number;
  readonly yardsPerGram: number;
  readonly fiber: string;
  readonly texture: string;
  readonly hookMm: string;
  readonly gaugePer10cm: string;
  readonly typicalProjectBalls: number;
  readonly substitutes: readonly string[];
  readonly url: string;
}

export declare const VERIFIED_YARNS_26: readonly VerifiedYarnSpec[];

export interface YarnSubstitutionInput {
  originalYardsPerBall: number;
  originalBalls: number;
  originalGramsPerBall?: number;
  targetYardsPerBall: number;
  targetGramsPerBall?: number;
  targetPricePerBall?: number;
}

export type YarnSubstitutionWarning =
  | { code: 'safety_low'; percent: string }
  | { code: 'overbuy'; percent: string }
  | { code: 'density_thick'; target: string; orig: string }
  | { code: 'density_thin'; target: string; orig: string };

export interface YarnSubstitutionResult {
  totalYardsNeeded: number;
  targetBallsExact: number;
  targetBallsToBuy: number;
  purchasedYards: number;
  extraYards: number;
  extraPercent: number;
  originalYardsPerGram?: number;
  targetTotalGrams?: number;
  targetYardsPerGram?: number;
  densityRatio?: number;
  targetTotalCost?: number;
  warnings: YarnSubstitutionWarning[];
}

export declare function calcYarnSubstitution(
  input: YarnSubstitutionInput
): YarnSubstitutionResult;
