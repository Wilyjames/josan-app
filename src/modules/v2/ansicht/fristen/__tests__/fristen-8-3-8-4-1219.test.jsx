// V2 · ÉCRANS · C2-FRISTEN-FRAGIL (19.12.2026) — banc concept 8.3 et concept 8.4 : « Fristen und Fragilität » sous l'écran Krise.
// ① clé concept:v2_fristen_fragil_1219 AUS : l'hôte tel quel (même objet, même HTML, rien chargé) ; ② l'exemple chiffré du
// concept 8.4 (22:00, 30 + 75 Min. → Losgehen 20:15 ; renfort expirant à 18:00 → Entscheidung bis 18:00) ; ③ « Entscheidung bis »
// et « Losgehen » toujours deux champs distincts ; ④ le point le plus fragile (8.3, einzelpunkte) ; ⑤ règles d'écran, clavier,
// téléphone ; ⑥ données réelles : « nicht gelesen » ; ⑦ montage sans ligne de plus. Données INVENTÉES (kriseWelt.js).
// À lancer sous TZ=UTC ET TZ=Europe/Berlin.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { fristenDazu, fristenAn, V2_FRISTEN_FRAGIL_1219 } from "../fristenHost.jsx";
import { V2Fristen } from "../V2Fristen.jsx";
import { fristenBild, entscheidungZeile, JETZT } from "../fristenBild.js";
import { V2Krise } from "../../V2Krise.jsx";
import { V2_ECRAN_KRISE } from "../../schalter.js";
import { KOPIE_SATZ } from "../../tranche172.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const BASIS = "9f927aafe1"; // reprise/c2-integration-1219 au départ de C2-FRISTEN-FRAGIL

describe("concept 8.3, concept 8.4 · ① clé AUS : l'hôte identique", () => {
  it("sans carte ou valeur ≠ « an » : fristenDazu rend le même objet ; hôte éteint (null) : rien, même clé AN", () => {
    const el = h("p", null, "x");
    expect(fristenAn()).toBe(false);
    expect(fristenDazu(el)).toBe(el);
    for (const v of ["ja", "AN", "1", true]) { karte({ [V2_FRISTEN_FRAGIL_1219]: v }); expect(fristenDazu(el)).toBe(el); }
    karte({ [V2_FRISTEN_FRAGIL_1219]: "an" });
    expect(fristenDazu(el)).not.toBe(el);
    expect(fristenDazu(null)).toBe(null);
  });
  it("écran Krise AN, clé 1219 absente / ≠ « an » : même HTML, aucune trace de l'écran ; Krise AUS : rien", () => {
    karte({ [V2_ECRAN_KRISE]: "an" });
    const vorher = r(h(V2Krise));
    expect(vorher.length).toBeGreaterThan(0);
    expect(vorher).not.toMatch(/v2\.fristen|Fristen und Fragilität/);
    karte({ [V2_ECRAN_KRISE]: "an", [V2_FRISTEN_FRAGIL_1219]: "aus" });
    expect(r(h(V2Krise))).toBe(vorher);
    karte({ [V2_FRISTEN_FRAGIL_1219]: "an" });
    expect(r(h(V2Krise))).toBe("");
  });
});

describe("concept 8.4 · ② l'exemple chiffré du concept", () => {
  it("renfort E-A : Entscheidung bis 18:00 (l'offre expire), Losgehen 20:15, Abfahrt 20:45, Restzeit 2 Std. à 16:00", () => {
    const z = entscheidungZeile("E-A");
    expect(z.entscheidungBis.text).toBe("18:00 Uhr (14.12.)");
    expect(z.entscheidungBis.grund).toBe("Angebot E-A läuft ab");
    expect(z.losgehen.text).toBe("20:15 Uhr (14.12.)");
    expect(z.losgehen.abfahrt).toBe("20:45 Uhr (14.12.)");
    expect(z.marge).toBe("noch 2 Std.");
    expect(z.gleicheMinute).toBe(false);
  });
  it("sans échéance (V-L) : les deux heures tombent à 20:15, l'écran dit que ce sont deux choses ; après 20:15 : abgelaufen", () => {
    const z = entscheidungZeile("V-L");
    expect([z.entscheidungBis.text, z.losgehen.text]).toEqual(["20:15 Uhr (14.12.)", "20:15 Uhr (14.12.)"]);
    expect(z.gleicheMinute).toBe(true);
    expect(z.gleichSatz).toMatch(/zwei verschiedene Dinge/);
    expect(entscheidungZeile("V-L", JETZT + 5 * 60).zustand).toBe("nicht_moeglich");
    expect(entscheidungZeile("V-L", null).marge).toBe("nicht gemessen");
  });
  it("P1 : trois décisions ouvertes triées par Entscheidung bis (E-A, V-L, Bett-C) ; P0 : seulement E-A ; P2 : E-B", () => {
    expect(fristenBild("P1").zeilen.map((z) => z.id)).toEqual(["E-A", "V-L", "Bett-C"]);
    expect(fristenBild("P0").zeilen.map((z) => z.id)).toEqual(["E-A"]);
    expect(fristenBild("P2").zeilen.map((z) => z.id)).toEqual(["E-B", "V-L", "Bett-C"]);
    expect(fristenBild("P1").erste).toEqual({ id: "E-A", text: "18:00 Uhr (14.12.)" });
  });
});

describe("concept 8.4 · ③ deux champs distincts à l'écran, toujours", () => {
  it("chaque décision porte un champ « Entscheidung bis » ET un champ « Losgehen », jamais un seul", () => {
    karte({ [V2_FRISTEN_FRAGIL_1219]: "an" });
    const html = r(h(V2Fristen));
    const n = (html.match(/data-entscheidung="/g) || []).length;
    expect(n).toBe(3);
    expect((html.match(/data-feld="entscheidung-bis"/g) || []).length).toBe(n);
    expect((html.match(/data-feld="losgehen"/g) || []).length).toBe(n);
    expect(html).toContain("Entscheidung bis");
    expect(html).toContain("Losgehen");
    expect(html).toContain(KOPIE_SATZ);
  });
});

describe("concept 8.3 · ④ le point le plus fragile du plan (einzelpunkte)", () => {
  it("P1 : E-A est le point unique le plus lourd (A tombe, 16 Std.) ; P2 : E-B (B tombe)", () => {
    const s1 = fristenBild("P1").schwach, s2 = fristenBild("P2").schwach;
    expect(s1.gedeckt).toEqual(["A", "B", "C"]);
    expect(s1.top).toMatchObject({ ressourceId: "E-A", faellt: ["A"], stunden: "16 Std." });
    expect(s1.einzelpunkte).toContain("V-L");
    expect(s2.top).toMatchObject({ ressourceId: "E-B", faellt: ["B"] });
    karte({ [V2_FRISTEN_FRAGIL_1219]: "an" });
    expect(r(h(V2Fristen))).toContain('data-schwach="E-A"');
  });
});

describe("concept 8.3, concept 8.4 · ⑤ règles d'écran, clavier, téléphone", () => {
  it("pas de <select>, pas de px hors 1px, « Std. » jamais « h », aucun montant ni motif ; boutons aria-pressed ≥ 2.75rem", () => {
    karte({ [V2_FRISTEN_FRAGIL_1219]: "an" });
    const html = r(h(V2Fristen));
    expect(html).not.toMatch(/<select/i);
    expect(html.match(/\d+(\.\d+)?px/g) || []).toEqual(html.match(/\b1px/g) || []);
    expect(html).not.toMatch(/\d\s*h\b|€|krank|urlaub/i);
    expect([...html.matchAll(/aria-pressed="(true|false)"/g)].map((m) => m[1])).toEqual(["false", "true", "false"]);
    expect(html).toMatch(/\.v2f-wahl button\{min-height:2\.75rem;min-width:2\.75rem/);
    for (const f of ["V2Fristen.jsx", "fristenHost.jsx", "fristenBild.js"]) {
      const s = lies(`src/modules/v2/ansicht/fristen/${f}`);
      expect(s).not.toMatch(/<select/i);
      expect((s.match(/\d+px/g) || []).filter((x) => x !== "1px")).toEqual([]);
    }
  });
});

describe("concept 8.3, concept 8.4 · ⑥ données réelles : « nicht gelesen »", () => {
  it("concept:v2_echte_daten_1217 AN : aucune échéance inventée", () => {
    karte({ [V2_FRISTEN_FRAGIL_1219]: "an", "concept:v2_echte_daten_1217": "an" });
    const html = r(h(V2Fristen));
    expect(html).toContain("nicht gelesen");
    expect(html).not.toContain("data-entscheidung");
  });
});

describe("concept 8.3, concept 8.4 · ⑦ montage", () => {
  it("V2Krise.jsx : aucune ligne ajoutée ; la ligne de déclaration et la ligne 13 complétées ; écran chargé à la demande", () => {
    const p = "src/modules/v2/ansicht/V2Krise.jsx";
    const basis = execFileSync("git", ["show", `${BASIS}:${p}`], { cwd: WURZEL, encoding: "utf8" });
    const WC = (s) => (s.match(/\n/g) || []).length;
    expect(WC(lies(p))).toBe(WC(basis));
    expect(lies(p)).toContain("export function V2Krise() { return fristenDazu(V2KriseKern()); } function V2KriseKern() {");
    expect(lies(p)).not.toMatch(/V2Fristen\.jsx/);
    expect(lies("src/modules/v2/ansicht/fristen/fristenHost.jsx")).toMatch(/import\("\.\/V2Fristen\.jsx"\)/);
  });
  it("la fiche dit son Profil, Empfehlung: an et son Rückweg", () => {
    const f = lies("docs/schalter/concept-v2-fristen-fragil-1219.md");
    expect(f).toMatch(/\*\*Profil\*\* :/);
    expect(f).toMatch(/Empfehlung: an/);
    expect(f).toMatch(/## Rückweg/);
  });
});
