// ============================================================
//  BUGS-947 · L04 · R1-15 (annexe B, LOW) — LES DEUX MAGASINS DONT LA CLEF
//  PORTE LE NOM DU CHANTIER.
//
//  `LESE_KEYS` (src/lib/baustelleCascade.js) ne nommait ni
//  `state:steuerfaelle` ni `state:distanzmatrix`. Et ce n'est pas un simple
//  oubli de liste : dans ces deux magasins le chantier n'est pas un CHAMP, il
//  est un SEGMENT DE LA CLEF —
//      state:steuerfaelle = { faeden:   { "fall:<art>:<baustelle>:<datum>": [...] } }
//      state:distanzmatrix = { eintraege: { "dist:<art>:<von>:<nach>":      {...} } }
//  — donc aucune des familles de la cascade (`hatBaustellenFeld`,
//  `remapPipeKey`, `remapEinsatzMap`) ne pouvait les voir. Un chantier
//  supprime laissait son fil de reponses humaines et ses kilometrages
//  derriere lui, et la planification lisait encore ces distances.
// ============================================================
import { beforeEach, describe, expect, it } from "vitest";

const S = await import("../../../lib/storage.js");
const { baustellenLoeschplan, baustelleSidecarsLoeschen } = await import("../../../lib/baustelleCascade.js");

const block = (t) => ({ titles: [t, "", "", "", "", "", ""], days: [{ anr: "A-1" }], pers: [], mat: [] });
const TAG = "14.09-20.09.26";
const ZIEL = "P-WEG-R1-15";
const plan = () => baustellenLoeschplan([{ tag: TAG, blocks: [block(ZIEL), block("Nord")] }],
  { weekTag: TAG, bi: 0, baustelle: ZIEL });

beforeEach(() => {
  S.setDemo(true);
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
});

describe("R1-15 · steuerfaelle et distanzmatrix entrent dans la cascade", () => {
  it("① le fil de reponses d'un cas du chantier supprime part", async () => {
    await S.sSet("state:steuerfaelle", { faeden: {
      [`fall:unterkunft:${ZIEL.toLowerCase()}:2026-09-16`]: [{ wer: "Anna", text: "geklaert" }],
      "fall:unterkunft:nord:2026-09-16": [{ wer: "Anna", text: "bleibt" }],
    } });
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt", grund: "banc R1-15" });
    const f = (await S.sGet("state:steuerfaelle", {})).faeden;
    expect(Object.keys(f)).toEqual(["fall:unterkunft:nord:2026-09-16"]);
  });

  it("② les kilometrages du chantier supprime partent aussi, des deux cotes", async () => {
    await S.sSet("state:distanzmatrix", { eintraege: {
      [`dist:bau_bau:${ZIEL.toLowerCase()}:nord`]: { km: 12, lage: "gemessen" },
      [`dist:ma_bau:dorian:${ZIEL.toLowerCase()}`]: { km: 30, lage: "gemessen" },
      "dist:ma_bau:dorian:nord": { km: 8, lage: "gemessen" },
    } });
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt" });
    const e = (await S.sGet("state:distanzmatrix", {})).eintraege;
    expect(Object.keys(e)).toEqual(["dist:ma_bau:dorian:nord"]);
  });

  it("③ la normalisation est celle des CLEFS, pas celle du fichier", async () => {
    // « T4 Köln-Hbf » : espaces compactes, minuscules, accents GARDES (c'est
    // ce que fait `schluesselTeil`). Comparer avec la normalisation de la
    // cascade, qui decompose les accents, laisserait passer la clef.
    const nom = "T4 Köln-Hbf";
    const plan2 = baustellenLoeschplan([{ tag: TAG, blocks: [block(nom), block("Nord")] }],
      { weekTag: TAG, bi: 0, baustelle: nom });
    await S.sSet("state:steuerfaelle", { faeden: {
      "fall:unterkunft:t4 köln-hbf:2026-09-16": [{ wer: "Anna", text: "x" }],
    } });
    await baustelleSidecarsLoeschen(plan2, { wer: "Nina Brandt" });
    expect((await S.sGet("state:steuerfaelle", {})).faeden).toEqual({});
  });

  it("④ ce qui n'est pas une clef de ces familles ne bouge pas, et le reste du magasin survit", async () => {
    await S.sSet("state:distanzmatrix", {
      stand: "2026-09-16", eintraege: { "dist:ma_bau:dorian:nord": { km: 8 } },
    });
    await S.sSet("state:steuerfaelle", { faeden: {} });
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt" });
    const d = await S.sGet("state:distanzmatrix", {});
    expect(d.stand, "le reste du magasin n'est pas touche").toBe("2026-09-16");
    expect(Object.keys(d.eintraege)).toEqual(["dist:ma_bau:dorian:nord"]);
  });
});
