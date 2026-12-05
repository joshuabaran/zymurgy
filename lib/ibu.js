"use strict";
// Tinseth utilization (Glenn Tinseth, 1997) plus a simplified whirlpool/hopstand scale.
//
// Locked defaults (also CHANGELOG / PR):
// 1. Gravity input is pre-boil SG (Brewfather-like). Parameter is named preBoilSG; callers pass that SG.
// 2. Whirlpool temp→util is linear: factor 1.0 at 212°F, 0.15 at 170°F, clamp outside that band;
//    multiply the Tinseth time factor at contact minutes. Chosen as a simple published-style
//    linear band (not Garetz/Rager).
// 3. Cryo form factor = pellet (1.1) for MVP — Cryo already carries higher AA% on the label.
//    Forms are explicit: pellet | whole | plug | cryo. Plug uses BeerSmith's 1.02 vs whole 1.0.
Object.defineProperty(exports, "__esModule", { value: true });
exports.HOP_FORM_FACTOR = void 0;
exports.hopFormFactor = hopFormFactor;
exports.whirlpoolTempFactor = whirlpoolTempFactor;
exports.tinsethUtilization = tinsethUtilization;
exports.tinsethIBU = tinsethIBU;
exports.HOP_FORM_FACTOR = Object.freeze({
    pellet: 1.1,
    whole: 1,
    plug: 1.02,
    cryo: 1.1,
});
function hopFormFactor(form) {
    if (!Object.prototype.hasOwnProperty.call(exports.HOP_FORM_FACTOR, form)) {
        return NaN;
    }
    return exports.HOP_FORM_FACTOR[form];
}
function rawWhirlpoolTempFactor(tempF) {
    const t = (tempF - 170) / (212 - 170);
    const factor = 0.15 + 0.85 * t;
    return factor < 0.15 ? 0.15 : factor > 1 ? 1 : factor;
}
function whirlpoolTempFactor(tempF) {
    return Number(rawWhirlpoolTempFactor(tempF).toFixed(3));
}
function tinsethUtilization(preBoilSG, timeMin) {
    return Number((tinsethBigness(preBoilSG) * tinsethTimeFactor(timeMin)).toFixed(4)) + 0;
}
function tinsethIBU(hops, preBoilSG, volumeL, hopUtilizationFactor = 1) {
    var _a, _b;
    if (volumeL === 0) {
        return 0;
    }
    const bigness = tinsethBigness(preBoilSG);
    let ibu = 0;
    for (const hop of hops) {
        if (hop.use === 'dryHop') {
            continue;
        }
        const form = hopFormFactor((_a = hop.form) !== null && _a !== void 0 ? _a : 'pellet');
        let utilization = bigness * tinsethTimeFactor(hop.timeMin);
        if (hop.use === 'whirlpool') {
            const tempF = (_b = hop.whirlpoolTempF) !== null && _b !== void 0 ? _b : 212;
            utilization *= rawWhirlpoolTempFactor(tempF);
        }
        const mgPerL = ((hop.alphaAcidPercent / 100) * hop.massG * 1000) / volumeL;
        ibu += mgPerL * utilization * form * hopUtilizationFactor;
    }
    return Number(ibu.toFixed(1)) + 0;
}
function tinsethBigness(preBoilSG) {
    return 1.65 * Math.pow(0.000125, preBoilSG - 1);
}
function tinsethTimeFactor(timeMin) {
    return (1 - Math.exp(-0.04 * timeMin)) / 4.15;
}
