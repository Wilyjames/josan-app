// ============================================================
//  M10-A16 (04.12) intégration 6 — DÉCISION M10 39 : fusionKatalog (lot T12, clé zwilling:kette_fusion_1204) passe
//  `serverKetten` = T2_KETTEN à fusionBauen quand la clé T2 netz:kette_start_d2_1204 est AN (le départ de ces chaînes est alors un
//  fait D2 vu du serveur). T2 AUS (absente, « aus », « AN », true, vide) : la fusion d'hier, à l'octet.
//   ① T2 AUS : aucune chaîne vue du serveur (= fusionBauen sans serverKetten, JSON identique)
//   ② T2 AN : aufnahme (neueinstellung) et erneuerung_nachweis (nachweis_ablauf) vus du serveur, AUCUN double départ serveur,
//      fusionPruefen vert ; = fusionBauen({ serverKetten: T2_KETTEN }) ; la clé qui change refait la fusion (pas de cache périmé)
//   ③ le source porte les lignes marquées « décision 39 »
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../schalterKarte.js";
import { katalogAktuell } from "../katalog.js";
import { T2_SCHALTER, T2_KETTEN } from "../drahtVorschlaege.js";
import { FUSION_SCHALTER, fusionBauen, fusionKatalog, fusionZeile, fusionPruefen } from "../katalogFusion.js";

const mit = (karte, f) => { schalterLeserSetzen(() => karte); try { return f(); } finally { schalterLeserSetzen(null); } };
const AN = { [FUSION_SCHALTER]: "an" };
const T2 = { ...AN, [T2_SCHALTER.ketteStart]: "an" };
afterEach(() => schalterLeserSetzen(null));

describe("décision 39 — serverKetten de T2 dans la fusion T12", () => {
  it("① T2 AUS (absente, aus, AN, true, vide) : la fusion d'hier à l'octet, aucune chaîne vue du serveur", () => {
    const hier = JSON.stringify(mit(AN, () => fusionBauen({ katalog: katalogAktuell() })));
    for (const w of [undefined, "aus", "AN", true, ""]) {
      const karte = w === undefined ? AN : { ...AN, [T2_SCHALTER.ketteStart]: w };
      const z = mit(karte, () => fusionKatalog());
      expect(JSON.stringify(z), String(w)).toBe(hier);
      expect(z.every((x) => x.start.kette.every((s) => s.server === false)), String(w)).toBe(true);
    }
  });
  it("② T2 AN : aufnahme / erneuerung_nachweis vus du serveur, aucun double départ serveur ; la clé qui change refait la fusion", () => {
    const z = mit(T2, () => fusionKatalog());
    expect(JSON.stringify(z)).toBe(JSON.stringify(mit(T2, () => fusionBauen({ katalog: katalogAktuell(), serverKetten: [...T2_KETTEN] }))));
    expect(mit(T2, () => fusionZeile("neueinstellung")).start.kette[0].server).toBe(true);
    expect(mit(T2, () => fusionZeile("nachweis_ablauf")).start.kette[0].server).toBe(true);
    expect(z.every((x) => x.doppelStartServer.length === 0)).toBe(true);
    expect(fusionPruefen(z).ok).toBe(true);
    expect(mit(AN, () => fusionZeile("neueinstellung")).start.kette[0].server).toBe(false);   // retour AUS : refaite
    expect(mit(T2, () => fusionKatalog())).not.toBe(mit(AN, () => fusionKatalog()));
    expect(mit({ [T2_SCHALTER.ketteStart]: "an" }, () => fusionKatalog())).toBe(null);   // T12 AUS : rien, même sous T2
  });
  it("③ le source : lignes marquées « décision 39 » (import, clé, passage, garde)", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src/lib/zwilling/katalogFusion.js"), "utf8");
    expect(src.split("\n").filter((l) => /décision (M10 )?39/.test(l)).length).toBe(6);
    expect(src).toMatch(/fusionBauen\(\{ katalog: k, \.\.\.\(t2 \? \{ serverKetten: \[\.\.\.T2_KETTEN\] \} : \{\}\) \}\)/);
  });
});
