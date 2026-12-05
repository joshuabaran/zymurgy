# AGENTS.md

`@jbaran/zymurgy` is a small TypeScript library of beer and wine fermentation utilities. It has no runtime dependencies.

## Layout

- Edit `src/` only. `src/index.ts` is the public entry and re-exports modules.
- `lib/` is compiled CommonJS + `.d.ts` output (`package.json` `"main"` is `./lib/index.js`). It is tracked and **must be committed after `tsc`**. Do not hand-edit it.
- This repo has **no husky/hooks**. After `src/` changes, run `npm run build` and commit the updated `lib/` alongside the source. A `src/` change without matching `lib/` is a failed cut.
- Colocate tests next to the code they cover as `*.test.ts`. Tests are excluded from `tsc`.

## Commands

```bash
npm test          # tsc compiles tests, Jest runs them (node)
npm run build     # tsc → lib/
```

After changing `src/`, run tests. If the public API or emitted JS/types change, run `npm run build` and include the updated `lib/` files.

## Code conventions

- TypeScript, `strict: true`, target ES2016, CommonJS. CI runs on Node 26.
- Named exports only. Keep functions pure and synchronous.
- Match existing style in the file you edit (2-space indent). `src/*.ts` uses semicolons; tests generally omit them and use single quotes.
- Round conversion results with `Number(x.toFixed(n))`: specific gravity to 3 decimal places, Brix/Plato to 1, gravity points to 0, ABV and apparent attenuation to 1, yeast cells (B) / DME grams / viability % to 1, inoculation and pitch rates to 2. Round once at the end of a calculation, not per step. Add `+ 0` on numeric returns that can yield `-0` so tiny negative residuals become `0` while `NaN` still propagates.
- Do not add a bundler, linter, formatter, or runtime dependency unless the task requires it.

## Domain

These are brewing estimates, not lab-grade measurements. Prefer established brewing formulas and document the source in a short comment when adding a new one.

Current public API:

- `brixToSG(brix)` / `sgToBrix(sg)`
- `platoToSG(plato)` / `sgToPlato(sg)`
- `sgToPoints(sg)` / `pointsToSG(points)`
- `abv(og, fg)` / `abvAlternate(og, fg)` / `apparentAttenuation(og, fg)`
- `correctHydrometerSG(sg, sampleTempF, calibrationTempF = 60)`
- `extractPercentToPPG(extractPercent)` / `fermentablePoints(amountLb, ppg)` / `predictedOG(fermentables, efficiencyPercent, batchGal)`
- `predictedFG(og, attenuationPercent)`
- `hopFormFactor(form)` / `whirlpoolTempFactor(tempF)` / `tinsethUtilization(preBoilSG, timeMin)` / `tinsethIBU(hops, preBoilSG, volumeL, hopUtilizationFactor?)`
- `maltColorUnits(colorLovibond, amountLb, batchGal)` / `moreySRM(mcu)` / `srmToEBC(srm)`
- `boilOffGal(rateGalPerHour, hours)` / `applyShrinkage(hotVolume, shrinkageFrac?)` / `undoShrinkage(coldVolume, shrinkageFrac?)` / `grainAbsorptionGal(grainLb, absorptionGalPerLb)` / `strikeTemperatureF(targetF, grainF, ratioQtPerLb)`
- `residualAlkalinity(ions)` / `estimatedMashPH(ions, colorSRM, thicknessLPerKg?, roastedFraction?)`
- `saltIonDelta(salt, grams, gallons)` / `saltIonDeltaPerGramPerLiter(salt)` / `addIons(base, delta)` / `applySalts(base, additions, gallons)` / `blendWater(source, fractionTowardDiluent, diluent?)`
- `lacticAlkalinityDrop(ml, gallons, strengthPercent?)` / `lacticAlkalinityDropSI(ml, liters, strengthPercent?)` / `applyLactic(ions, ml, gallons, strengthPercent?)`
- `troesterMashPH(raPpm, colorSRM, thicknessLPerKg?, roastedFraction?)` / `troesterRaPhSlope(thicknessLPerKg)` / `troesterColorPhShift(colorSRM, roastedFraction?)`
- `targetCells(pitchRate, batchL, plato)` / `pitchRateFor(cellsB, batchL, plato)` / `liquidYeastViability(days, startPercent?, dropPercentPerDay?)` / `dmeForGravity(sg, liters, ppg?)` / `starterGravity(dmeGrams, liters, ppg?)` / `starterGrowthPerGram(inoculationBPerG, agitation)` / `starterGrowth(startCellsB, extractGrams, agitation)`
- Constants: `PITCH_RATE`, `DME_PPG`, `STARTER_GROWTH_B_PER_G` and the other starter constants in `starter.ts`, `SUCROSE_PPG`, `HOP_FORM_FACTOR`, `DEFAULT_SHRINKAGE_FRAC`, `RO_WATER`, `LITERS_PER_US_GAL`, `WATER_SALT_FORMULA`, `SALT_PPM_PER_G_PER_GAL`, lactic and Troester constants in `water.ts`. Exported objects are `Object.freeze`d; keep new ones frozen.

Residual alkalinity takes Ca and Mg as ion ppm, so it uses Palmer's `Ca/1.4 + Mg/1.7`, not Kolbach's hardness-as-CaCO₃ `/3.5` and `/7`.

Related conversions are not exact inverses at every tested point (e.g. `sgToBrix(1.179)` is `40.1`, not `40`; `sgToPlato(1.048)` is `11.9`). Do not “fix” that unless asked; update tests if you intentionally change rounding or the formula.

`platoToSG` must call `brixToSG`. `sgToPlato` uses a different reverse polynomial than `sgToBrix` and must not share that implementation. Hydrometer temperatures are °F only.

## Tests

- Tests are compiled with tsc and run by Jest. `@jest/globals` imports (`describe` / `test` / `expect`).
- Assert the rounded public return values with `toBe`.
- Cover the same style of representative points used today (0 / low / mid / high), plus any new edge the formula defines.

## Scope

Keep this a focused estimation library. New helpers belong in a dedicated `src/` module and must be re-exported from `src/index.ts`.
