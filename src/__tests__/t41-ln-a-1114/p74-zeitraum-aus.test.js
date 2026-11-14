// ============================================================
//  TRAIN 41 · P3 P74 — LE LN-ZEITRAUM PAR BAUSTELLE, INTERRUPTEUR AUS.
//  `read_from["ln:zeitraum_baustelle"]` absent = AUS : un réglage déjà posé
//  dans les Stammdaten n'est pas lu, la grappe garde UN Leistungszeitraum
//  (le chemin d'hier) ; l'écran LNW n'offre pas le réglage.
//   ① AUS : lnwPlanGrundlage rend lnZeitraum = null, même avec un réglage posé ;
//   ② AN : le même réglage est lu ;
//   ③ l'écran LNW ne montre le réglage que sous l'interrupteur ;
//   ④ la carte read_from : absent = AUS.
//  Données inventées (« Fiktivhausen »). Aucun nom réel.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { lnZeitraumBaustelleSetzen, lnZeitraumBaustelleAn, SCHALTER_ZEITRAUM_BAUSTELLE } from "../../lib/lnZeitraumSchalter.js";
import { lnZeitraumEinstellung, mitLnZeitraum } from "../../lib/lnZeitraum.js";

const lies = (p) => fs.readFileSync(path.resolve(__dirname, "../../..", p), "utf8");
afterEach(() => lnZeitraumBaustelleSetzen(null));

describe("P3 P74 · ln:zeitraum_baustelle", () => {
  it("① AUS : la grappe ne lit pas le réglage posé (lnZeitraum = null)", () => {
    const src = lies("src/lib/lnwPlanEingaben.js");
    expect(src).toMatch(/lnZeitraum: lnZeitraumBaustelleAn\(\) \? lnZeitraumEinstellung\(sd, .*\) : null,/);
  });
  it("② le réglage posé reste lisible pour qui l'allume (module pur inchangé)", () => {
    const sd = mitLnZeitraum({}, "Fiktivhausen Bf", { art: "monat" }, { am: "2026-11-14", wer: "Disposition" });
    expect(lnZeitraumEinstellung(sd, "Fiktivhausen Bf")).toMatchObject({ art: "monat", gesetzt: true });
  });
  it("③ l'écran LNW n'offre le réglage que sous l'interrupteur", () => {
    const src = lies("src/modules/ln/components/LnwTab.jsx");
    expect(src).toMatch(/\{gewaehlt && gruppe && lnZeitraumBaustelleAn\(\) && \(\n\s*<LnZeitraumEinstellung /);
  });
  it("④ la carte read_from : absent = AUS ; forcé AN par un banc seulement", () => {
    expect(SCHALTER_ZEITRAUM_BAUSTELLE).toBe("ln:zeitraum_baustelle");
    expect(lnZeitraumBaustelleAn()).toBe(false);
    lnZeitraumBaustelleSetzen(true);
    expect(lnZeitraumBaustelleAn()).toBe(true);
  });
});
