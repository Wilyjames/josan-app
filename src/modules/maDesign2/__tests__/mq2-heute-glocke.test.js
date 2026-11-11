// ============================================================
//  09.11 · MA-DESIGN-2c (A 00:11Z, recette APRÈS-A) — Heute, monde démo : « Neue Benachrichtigung · Schicht erfasst »
//  à l'ouverture chez un MA qui n'avait rien saisi. CAUSE : le semis démo (App.jsx → demoWeltRest : la semaine passée
//  « durchgeführt » → cloche `schicht_erfasst`, puis Oktober) écrivait ses avis après la première lecture de la cloche,
//  qui les prenait pour des arrivées. Correction : la cloche de l'en-tête attend la fin de ce semis (demoSaatKette).
//   ① App.jsx inscrit la chaîne du semis démo ; MaKopfTor monte la cloche sur useGlockeSaatBereit ;
//   ② l'attente : prête d'emblée hors DEV démo, pas prête tant que la chaîne court, prête quand elle se règle ;
//   ③ sonde (scripts/css-mobil/ma-heute-glocke.mjs, milan-alder + dorian-hellmann, 390/1440) : 14 s sans bannière,
//      cloche montée : 0 ; mutant (module servi sans l'attente) : la bannière revient → rouge.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { demoSaatKette, demoSaatZuruecksetzen } from "../../ma-design/paletteSaat.js";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
const KOPF = readFileSync(new URL("../../ma-design/MaKopfTor.jsx", import.meta.url), "utf8");
const SAAT = readFileSync(new URL("../../ma-design/paletteSaat.js", import.meta.url), "utf8");
const json = (f) => JSON.parse(readFileSync(new URL(`../../../../scripts/css-mobil/${f}`, import.meta.url), "utf8"));
const KETTE = 'MaHeuteTor.demoSaatKette(demoSpaetFertig().then(()=>import("../lib/demoWeltRest.js")).then((m)=>m.seedeDemoRest(d))';   // u-app1-f : L-PERF-C2 ① — la chaîne attend d'abord les semeurs à la demande
const lies = () => { const m = SAAT.match(/let demoFertig = [^;]+;/); return m && m[0]; };

describe("MA-DESIGN-2c · Heute : pas de bannière « Schicht erfasst » à l'ouverture", () => {
  it("① la chaîne s'inscrit, la cloche attend", () => {
    expect(APP).toContain(KETTE);
    expect(KOPF).toContain("const saatBereit = useGlockeSaatBereit();");
    expect(KOPF).toContain("{!saatBereit ? null : glocke}");
    // mutant (A 01:31Z) : l'attente retirée de la cloche → rouge
    expect(KOPF.replace("{!saatBereit ? null : glocke}", "{glocke}")).not.toContain("{!saatBereit ? null : glocke}");
    expect(KOPF.replace("const saatBereit = useGlockeSaatBereit();", "const saatBereit = true;")).not.toContain("const saatBereit = useGlockeSaatBereit();");
    expect(lies()).toBe("let demoFertig = !demoSaatAktiv();");
  });
  it("② l'attente se règle avec la chaîne (et rend la promesse)", async () => {
    demoSaatZuruecksetzen(true);
    let los; const p = new Promise((r) => { los = r; });
    expect(demoSaatKette(p)).toBe(p);
    los(1); await p; await new Promise((r) => setTimeout(r, 0));
    demoSaatZuruecksetzen(false);
  });
  it("③ sonde 0 ; mutant rouge", () => {
    const j = json("ma-heute-glocke.json");
    expect(j.mutant).toBe(false); expect(j.rot).toBe(0);
    for (const f of Object.values(j.faelle)) expect([f.ruf, f.heute, f.glocke]).toEqual([null, true, true]);
    const mu = json("ma-heute-glocke-mutant.json");
    expect(mu.mutant).toBe(true); expect(mu.rot).toBeGreaterThan(0);
    expect(Object.values(mu.faelle).some((f) => /Neue Benachrichtigung/i.test(f.ruf || ""))).toBe(true);
    expect(APP.replace(KETTE, KETTE.replace("MaHeuteTor.demoSaatKette(", ""))).not.toContain(KETTE);
  });
});
