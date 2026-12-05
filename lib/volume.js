"use strict";
// Thin volume / mash numerics only. Vessel wiring (deadspace, 3-vessel order,
// sparge algebra) is left to the caller.
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEFAULT_SHRINKAGE_FRAC = void 0;
exports.boilOffGal = boilOffGal;
exports.applyShrinkage = applyShrinkage;
exports.undoShrinkage = undoShrinkage;
exports.grainAbsorptionGal = grainAbsorptionGal;
exports.strikeTemperatureF = strikeTemperatureF;
exports.DEFAULT_SHRINKAGE_FRAC = 0.04;
function boilOffGal(rateGalPerHour, hours) {
    return Number((rateGalPerHour * hours).toFixed(3)) + 0;
}
function applyShrinkage(hotVolume, shrinkageFrac = exports.DEFAULT_SHRINKAGE_FRAC) {
    return Number((hotVolume * (1 - shrinkageFrac)).toFixed(3)) + 0;
}
function undoShrinkage(coldVolume, shrinkageFrac = exports.DEFAULT_SHRINKAGE_FRAC) {
    if (shrinkageFrac === 1) {
        return 0;
    }
    return Number((coldVolume / (1 - shrinkageFrac)).toFixed(3)) + 0;
}
function grainAbsorptionGal(grainLb, absorptionGalPerLb) {
    return Number((grainLb * absorptionGalPerLb).toFixed(3)) + 0;
}
// Palmer, How to Brew: strike_F = (0.2 / ratio_qt_per_lb) * (target_F - grain_F) + target_F
function strikeTemperatureF(targetF, grainF, ratioQtPerLb) {
    if (ratioQtPerLb === 0) {
        return Number(targetF.toFixed(1)) + 0;
    }
    const strike = (0.2 / ratioQtPerLb) * (targetF - grainF) + targetF;
    return Number(strike.toFixed(1)) + 0;
}
