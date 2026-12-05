// Points / PPG method (Palmer, How to Brew, extract potential and brewhouse efficiency).
// BeerJSON yield.fineGrind / potential: PPG ≈ yield% / 100 * 46 (sucrose).
export const SUCROSE_PPG = 46;

export type PredictedOGFermentable = {
  amountLb: number;
  ppg?: number;
  extractPercent?: number;
  // Late boil sugars/adjuncts: counted at 100% efficiency. Mash/steep grains use efficiencyPercent.
  lateAddition?: boolean;
};

function rawExtractPercentToPPG(extractPercent: number): number {
  return (extractPercent / 100) * SUCROSE_PPG;
}

export function extractPercentToPPG(extractPercent: number): number {
  return Number(rawExtractPercentToPPG(extractPercent).toFixed(1)) + 0;
}

export function fermentablePoints(amountLb: number, ppg: number): number {
  return amountLb * ppg + 0;
}

export function predictedOG(
  fermentables: readonly PredictedOGFermentable[],
  efficiencyPercent: number,
  batchGal: number
): number {
  if (batchGal === 0) {
    return 1;
  }

  let mashPoints = 0;
  let lateSugarPoints = 0;

  for (const fermentable of fermentables) {
    const ppg = fermentable.ppg !== undefined
      ? fermentable.ppg
      : rawExtractPercentToPPG(fermentable.extractPercent ?? 0);
    const points = fermentablePoints(fermentable.amountLb, ppg);
    if (fermentable.lateAddition) {
      lateSugarPoints += points;
    } else {
      mashPoints += points;
    }
  }

  const ogPoints = (mashPoints * (efficiencyPercent / 100) + lateSugarPoints) / batchGal;
  return Number((1 + ogPoints / 1000).toFixed(3)) + 0;
}
