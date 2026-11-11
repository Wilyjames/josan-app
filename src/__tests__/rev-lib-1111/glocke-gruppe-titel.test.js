// Repris du parcours 027 (P027-7/8), vert depuis rev-lib 11.11. Avant : ROUGE : P027-7 — la cloche annonce « 11× Wirksamkeit prüfen » alors que 2 avis seulement le sont — à verdir par la correction dans
//   src/lib/aktionen.js:54 (clé de groupe = typ ET titre ; aujourd'hui typ seul, le titre du PREMIER avis nomme tout le paquet).
// Vu au navigateur (Einsatzleitung, cloche du haut, monde démo) : 11 avis de typ « nichtkonformitaet » — Nichtkonformität erfasst ×5,
// Maßnahme eingetragen ×3, Wirksamkeit prüfen ×2, Sofortmaßnahme eingetragen ×1 — groupés sous « 11× Wirksamkeit prüfen ».
// Banc de comportement : appel réel de meldungenGruppieren (la fonction que NotificationCenter.jsx:384 appelle).
import { describe, it, expect } from "vitest";
import { meldungenGruppieren } from "../../lib/aktionen.js";

const nk = (id, titel) => ({ id, typ: "nichtkonformitaet", titel, baustelle: "Mannheim Rbf" });
const AVIS = [
  nk("a", "Wirksamkeit prüfen"),
  nk("b", "Maßnahme eingetragen"), nk("c", "Maßnahme eingetragen"), nk("d", "Maßnahme eingetragen"),
  nk("e", "Sofortmaßnahme eingetragen"),
  nk("f", "Nichtkonformität erfasst"), nk("g", "Nichtkonformität erfasst"), nk("h", "Nichtkonformität erfasst"),
  nk("i", "Nichtkonformität erfasst"), nk("j", "Nichtkonformität erfasst"),
  nk("k", "Wirksamkeit prüfen"),
];

describe("P027-7 · un paquet de la cloche dit vrai : « n× Titel » compte les avis qui portent CE titre", () => {
  it("aucun paquet ne nomme d'un seul titre des avis qui en portent un autre", () => {
    for (const g of meldungenGruppieren(AVIS)) {
      const titres = new Set(g.meldungen.map((m) => m.titel));
      // Obtenu : un seul paquet, « 11× Wirksamkeit prüfen — 1 Baustelle(n) », 4 titres dedans.
      expect([...titres], "« " + g.titel + " » ne contient que des avis de ce titre").toHaveLength(1);
    }
  });
  it("« Wirksamkeit prüfen » : 2×, pas 11×", () => {
    const g = meldungenGruppieren(AVIS).find((x) => /Wirksamkeit prüfen/.test(x.titel));
    expect(g && g.titel).toMatch(/^2× Wirksamkeit prüfen/);
  });
  it("même titre, même typ : le paquet reste un seul (« 5× Nichtkonformität erfasst »)", () => {
    const g = meldungenGruppieren(AVIS).find((x) => /Nichtkonformität erfasst/.test(x.titel));
    expect(g && g.anzahl).toBe(5);
  });
});

// Repris du parcours 027 (P027-7/8), vert depuis rev-lib 11.11. Avant : ROUGE : P027-8 — « fällig in 0 Tag(en) » sous « ➜ Als nächstes » et dans le paquet de la cloche — à verdir par la correction dans
//   src/lib/aktionen.js:185 (aujourd'hui : « heute fällig » ; demain : « morgen fällig » ; sinon « fällig in 2 Tagen »).
import { meldungPrioritaet } from "../../lib/aktionen.js";
describe("P027-8 · l'échéance se lit en allemand courant", () => {
  const heute = new Date("2026-11-11T10:00:00+01:00");
  const grund = (faelligAm) => meldungPrioritaet({ typ: "x", faelligAm }, { heute }).gruende.find((g) => /fällig/.test(g));
  it("échéance aujourd'hui → « heute fällig » (obtenu : « fällig in 0 Tag(en) »)", () => {
    expect(grund("2026-11-11")).toBe("heute fällig");
  });
  it("demain → « morgen fällig », après-demain → « fällig in 2 Tagen »", () => {
    expect(grund("2026-11-12")).toBe("morgen fällig");
    expect(grund("2026-11-13")).toBe("fällig in 2 Tagen");
  });
});
