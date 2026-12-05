# Changelog

## Unreleased

Planned for **1.7.0**. Behavior changes:

- **Fix `starterGrowth` with dead yeast (`startCellsB === 0`)**: returns `0` grown cells and `0` total cells across all agitation modes instead of full growth. Negative or infinite extract with `0` starting cells also returns `0`.
- **Guard `strikeTemperatureF` at zero mash ratio (`ratioQtPerLb === 0`)**: returns `NaN` instead of `±Infinity` (no strike water).
- **Propagate `NaN` instead of returning `0`**: replaced `|| 0` with `+ 0` across `sgToBrix`, `sgToPlato`, `moreySRM`, `srmToEBC`, `tinsethIBU`, `residualAlkalinity`, `lacticAlkalinityDrop`, `lacticAlkalinityDropSI`, `saltIonDelta`, `addIons`, `applySalts`, `applyLactic`, and `blendWater`. As a result, `estimatedMashPH` now returns `NaN` for `NaN` ions instead of a plausible pH, and `moreySRM` returns `NaN` for negative MCU.
- **Propagate `NaN` in `starterGrowth` and `starterGrowthPerGram`**: `NaN` in `startCellsB`, `extractGrams`, or `inoculationBPerG` now returns `NaN` across all agitation modes (`stirPlate`, `shaken`, `none`), including `(0, NaN)` and `(NaN, 0)`.
- **Normalize `-0` to `0`**: numeric returns never emit signed `-0`.
- **Round once in multi-step calculations**: results can change. `dmeForGravity` no longer rounds SG to whole points first, so SGs given to 4 or more decimals can move by up to about 1.4 g per liter of starter (unchanged for 3-decimal SGs). `tinsethIBU` with whirlpool additions can move by 0.1–0.2 IBU, `predictedOG` with `extractPercent` by 0.001 SG, and `estimatedMashPH` by 0.01 pH.
- **Guard unknown and inherited lookup keys**: unknown or inherited keys (`'toString'`, `'__proto__'`, `null`, `undefined`) passed to `hopFormFactor`, `saltIonDelta`, `saltIonDeltaPerGramPerLiter`, `applySalts`, `starterGrowthPerGram`, or `starterGrowth` now return `NaN` (all-`NaN` ions for water). Previously they threw `TypeError`, returned non-numbers, or, on zero-volume, zero-extract, and over-inoculated paths, returned plausible values such as RO zeros or `{ inoculationRate: 0, grownB: 0, totalB: startCells }`. Invalid keys now take precedence over those sentinels.

Internal and docs:

- Hoist loop-invariant `tinsethBigness` in `tinsethIBU`
- Document the 80–88 % w/w lactic acid density accuracy range in `README.md`

## 1.6.1

- Compile with TypeScript 7.0.2. Tests are emitted by `tsc` and run by Jest 30. `ts-jest` is removed
- `WATER_SALT_FORMULA` strings in `lib/water.d.ts` use single quotes

## 1.6.0

- Yeast starter module (`starter.ts`): `targetCells` / `pitchRateFor`, `liquidYeastViability`, `dmeForGravity` / `starterGravity`, `starterGrowthPerGram` / `starterGrowth`
- Constants: `PITCH_RATE`, `DME_PPG`, `STARTER_GROWTH_B_PER_G`, `STARTER_STIR_PLATE_FLAT_BELOW_B_PER_G`, `STARTER_MAX_INOCULATION_B_PER_G`, and viability defaults. Objects are frozen

Locked defaults:

1. **Units**: cells in billions, volumes in liters, pitch rates in million cells / mL / °P. Presets: ale 0.75, high-gravity ale 1.0, lager 1.5, high-gravity lager 2.0.
2. **Viability**: linear from the manufacture date, 97 % start and −0.7 % per day, clamped to `[0, start]`. Start and rate are arguments.
3. **DME = 44 PPG**, and DME grams count as grams of extract. `starterGravity` goes through `predictedOG` (100 % efficient addition).
4. **Growth = Troester/Braukaiser**, per gram of extract, keyed on the inoculation rate. Stir plate: 1.4 below 1.4 B/g, `2.33 − 0.67 × rate` up to 3.5 (clamped at 0), none above 3.5. Shaken 0.62 and still 0.4, both none above 3.5. ±15 % estimates.

5. **Rounding**: `starterGrowth` rounds `grownB` to tenths (with the `1e-8` halfway nudge `troesterMashPH` uses), then `totalB = start + grownB`, so the two always agree. Only exactly-zero volume / °P / extract get a sentinel; negatives run through the formulas like the other modules.

Parked: step starters, White/Mr Malty growth, dry yeast and slurry cell densities.

## 1.5.0

- **Fix `residualAlkalinity`**: it applied Kolbach's hardness-as-CaCO₃ divisors (`Ca/3.5 + Mg/7`) to ion ppm, understating the Ca/Mg effect by ~2.5×. It now uses Palmer's ion-ppm form `alkalinity − (Ca/1.4 + Mg/1.7)`. RA is lower (often much lower) for any water with Ca or Mg, and `estimatedMashPH` drops with it. Example: Ca 50, Mg 10, alk 50 was 34.3 and is now 8.4.
- `applySalts` and `applyLactic` round once at the end instead of after each step
- Exported constants (`RO_WATER`, `SALT_PPM_PER_G_PER_GAL`, `WATER_SALT_FORMULA`, `HOP_FORM_FACTOR`) are frozen and typed read-only
- `tsconfig.tsbuildinfo` is no longer shipped in the npm tarball
- CI runs on Node 26 with `actions/checkout@v7` and `actions/setup-node@v7`. The publish job no longer restores the npm cache
- `jest` and `@jest/globals` are explicit devDependencies
- Source comments cite primary formula sources

## 1.4.0

- Water chemistry helpers: ions, salt → Δions, lactic acidification, Kolbach RA, Troester/Braukaiser mash pH, dilution/blend
- Salt hydrates are explicit (`NaHCO₃`, `CaSO₄·2H₂O`, **`CaCl₂·2H₂O` default**, `MgSO₄·7H₂O`, `CaCO₃`). Anhydrous CaCl₂ is not assumed
- Lactic is required; strength % is always an API argument (default **88**). Phosphoric is parked
- Ion yields are **ppm Δ per gram per US gallon** (Ken Schwartz / Palmer table). SI per-g-per-L helpers are included
- Mash pH v1 is Troester/Braukaiser (RA + grain acidity from color). Not deLange charge-balance

Locked defaults:

1. **Kolbach RA** (ppm as CaCO₃) = `alkalinity − (Ca/3.5 + Mg/7)`. Ca and Mg are ion ppm. *(Incorrect for ion ppm; fixed in 1.5.0.)*
2. **Troester mash pH** uses DI mash pH `5.6` plus the Braukaiser color shift and `spH = 0.013·R + 0.013` (default thickness **4 L/kg**). Color roasted fraction `0` = all crystal/non-roast.
3. **Calcium chloride = dihydrate**. **Lactic strength is an argument** (default 88%).

Parked: NaCl, pickling lime, phosphoric, deLange, anhydrous CaCl₂ as default.

## 1.3.0

- Predicted OG (points / PPG method), including `% extract → PPG` via sucrose ~46
- Predicted FG from OG and yeast attenuation %
- Tinseth IBU plus a simplified whirlpool/hopstand util; dry hop = 0 IBU
- Morey SRM from MCU, with an optional `srmToEBC` helper
- Thin volume helpers: boil-off, shrinkage (default 4%), grain absorption, Palmer strike temperature

Locked defaults (also documented on the IBU module):

1. **Tinseth gravity input = pre-boil SG** (Brewfather-like). The parameter is `preBoilSG`; callers pass that SG.
2. **Whirlpool temp→util** is linear: factor `1.0` at `212°F`, `0.15` at `170°F`, clamp outside that band; multiply the Tinseth time factor at contact minutes.
3. **Cryo form factor = pellet (`1.1`)** for MVP (Cryo already carries higher AA% on the label). Forms are explicit: `pellet | whole | plug | cryo`.

## 1.2.1

- Add a LICENSE file (ISC, Copyright Joshua Baran)
- Add `publishConfig.access: public` so a later npm flip stays public
- Limit the published tarball to `lib/` (`files`)
- Add package keywords
- Remove the leftover `echo` script

## 1.2.0

- Published while the package was private
