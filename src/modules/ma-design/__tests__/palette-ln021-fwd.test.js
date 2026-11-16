// ============================================================
//  08.11.2026 · FIX-HEUTE ⑤ (DÉCIDÉ A) — LN BS-021 du monde palette au modèle FWD : 3 lignes de Mitarbeiter, Version 2,
//  2 signatures posées (MA-14, MA-17, par la porte). Semis palette SEUL (palette.demodata.js / lnPalette).
//  Sonde au navigateur (monde palette, dim. 08.11 et lun. 09.11) : dokumentAblage.liste() → LNW-FWD v1 (freigabe) et v2
//  (freigabe ; unterschriften zeile:blatt1:0, zeile:blatt1:1 ; blatt1 = MA-14, MA-17, MA-13) ; Heute : « Version 2 ·
//  0/2 unterschrieben · 2 zu unterschreiben » (le total exclut les zones de ligne, Wortlaut 510 — question à A).
//  ① mitDazu : les Mitarbeiter ajoutés sur une COPIE, la semaine du monde intacte ;
//  ② l'appel de BS-021 : FWD, MA-14 et MA-17, version2, deux signatures ; BS-014 inchangé.
//  Mutants : version2 retiré, ou la semaine modifiée en place → ROUGE.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { mitDazu } from "../../../lib/demo/palette.demodata.js";

const SRC = readFileSync(new URL("../../../lib/demo/palette.demodata.js", import.meta.url), "utf8");
const woche = () => ({ tag: "02.11-08.11.26", blocks: [{ titles: ["BS-021 · Hafenblock · Weiche 12", "BS-021 · Hafenblock · Weiche 12"],
  pers: [{ perDay: [{ funktion: "150 SA", gemeldet: "MA-13" }, null] }, { perDay: [null, { funktion: "150 SA", gemeldet: "MA-13" }] }] }] });
const BS021 = /await lnPalette\(l, sd, KW45, "BS-021", null, \{ typ: LNW_FWD, dazu: \[\[0, "100 SI", "MA-14"\], \[0, "100 SI", "MA-17"\]\], version2: true, signiert: \[\["MA-14", "ma-14"\], \["MA-17", "ma-17"\]\] \}\)/;

describe("FIX-HEUTE ⑤ · LN BS-021 en FWD, Version 2, 2 signatures (semis palette)", () => {
  it("① mitDazu : copie, la semaine du monde n'est pas touchée", () => {
    const w = woche(); const vorher = JSON.stringify(w);
    const k = mitDazu(w, "BS-021", [[0, "100 SI", "MA-14"], [0, "100 SI", "MA-17"]]);
    expect(JSON.stringify(w)).toBe(vorher);
    const montag = k.blocks[0].pers.map((r) => r.perDay[0]).filter(Boolean).map((x) => x.gemeldet);
    expect(montag).toEqual(["MA-13", "MA-14", "MA-17"]);
    expect(k.blocks[0].pers.map((r) => r.perDay[1]).filter(Boolean).map((x) => x.gemeldet)).toEqual(["MA-13"]);
    expect(mitDazu(w, "BS-021", [])).toBe(w);
  });
  it("② l'appel : FWD, 3 lignes, Version 2, deux signatures — BS-014 inchangé", () => {
    expect(SRC).toMatch(BS021);
    expect(SRC).toMatch(/await lnPalette\(l, sd, KW46, "BS-014", zuErgaenzenEintrag\(\{ feld: "bis_di", label: "bis Uhrzeit Di\., 10\.11\.", pflicht: true \}\)\)\]/);
    expect(SRC).toContain("await version2Freigeben(a.dokument.id");
    expect(SRC).not.toMatch(/dokumentAblage\.versionAnlegen/);   // la porte se joue dans le fichier-semis (gate-sweep)
    expect(SRC).toContain("await andereUnterschreiben(v2.dokument.id, paare)");
    // mutant : sans la Version 2 → rouge
    expect(SRC.replace("version2: true, ", "")).not.toMatch(BS021);
  });
});
