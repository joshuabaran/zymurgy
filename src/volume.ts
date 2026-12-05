// Thin volume / mash numerics only. Vessel wiring (deadspace, 3-vessel order,
// sparge algebra) is left to the caller.

export const DEFAULT_SHRINKAGE_FRAC = 0.04;

export function boilOffGal(rateGalPerHour: number, hours: number): number {
  return Number((rateGalPerHour * hours).toFixed(3)) + 0;
}

export function applyShrinkage(hotVolume: number, shrinkageFrac: number = DEFAULT_SHRINKAGE_FRAC): number {
  return Number((hotVolume * (1 - shrinkageFrac)).toFixed(3)) + 0;
}

export function undoShrinkage(coldVolume: number, shrinkageFrac: number = DEFAULT_SHRINKAGE_FRAC): number {
  if (shrinkageFrac === 1) {
    return 0;
  }
  return Number((coldVolume / (1 - shrinkageFrac)).toFixed(3)) + 0;
}

export function grainAbsorptionGal(grainLb: number, absorptionGalPerLb: number): number {
  return Number((grainLb * absorptionGalPerLb).toFixed(3)) + 0;
}

// Palmer, How to Brew: strike_F = (0.2 / ratio_qt_per_lb) * (target_F - grain_F) + target_F
export function strikeTemperatureF(targetF: number, grainF: number, ratioQtPerLb: number): number {
  if (ratioQtPerLb === 0) {
    return Number(targetF.toFixed(1)) + 0;
  }
  const strike = (0.2 / ratioQtPerLb) * (targetF - grainF) + targetF;
  return Number(strike.toFixed(1)) + 0;
}
