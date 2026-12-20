// ============================================================
//  PLANSPIEL-2 · D1b (ordre COORD 22:08) — les intérieurs sous la clé planspiel:katalog_1217_1218 (quellen.katalog1217 === true) :
//  chaque ablaufId d'un intérieur existe dans les 700 du catalogue 1217 (Steuerpult) ; AUS = sortie identique à l'octet ;
//  les objets indexés en 1216 restent comptés (alte) ; la paie : titre seul, jamais de pas ni de geste.
// ============================================================
import { describe, it, expect } from "vitest";
import PULT from "../../pupitre.gen.json";
import { katalogAblaeufe, ablaeufeBauen, gestenBauen } from "../_innen.js";
import { KATALOG_1217, katalog1217Angereichert } from "../../katalog1217.js";
import { lesenInnenKraftstoff } from "../kraftstoff.js";
import { lesenInnenFuhrpark } from "../fuhrpark.js";
import { lesenInnenMaterial } from "../material.js";
import { lesenInnenSignale } from "../signale.js";
import { lesenInnenFinanzen } from "../finanzen.js";
import { lesenInnenWochenplan } from "../wochenplan.js";
import { lesenInnenBerichte } from "../berichte.js";
import { lesenInnenProjekte } from "../projekte.js";
import { lesenInnenQm } from "../qm.js";
import { lesenInnenVerwaltung } from "../verwaltung.js";
import { lesenInnenKommunikation } from "../kommunikation.js";
import { lesenInnenUnterkunft } from "../unterkunft.js";
import { lesenInnenFahrgemeinschaft } from "../fahrgemeinschaft.js";
import { lesenInnenAntraege } from "../antraege.js";
import { lesenInnenBaustelle } from "../baustelle.js";
import { lesenProfilInnen, PROFILE } from "../profil/kern.js";

const HEUTE = "2026-12-18";
const IDS = new Set(Object.keys(PULT.ablaeufe));
const LESER = { kraftstoff: lesenInnenKraftstoff, fuhrpark: lesenInnenFuhrpark, material: lesenInnenMaterial, signale: lesenInnenSignale,
  finanzen: lesenInnenFinanzen, wochenplan: lesenInnenWochenplan, berichte: lesenInnenBerichte, projekte: lesenInnenProjekte, qm: lesenInnenQm,
  verwaltung: lesenInnenVerwaltung, kommunikation: lesenInnenKommunikation, unterkunft: lesenInnenUnterkunft, fahrgemeinschaft: lesenInnenFahrgemeinschaft,
  antraege: lesenInnenAntraege, baustelle: lesenInnenBaustelle };
/** tous les droits (Leitung) : un tableau dont includes() répond toujours oui */
const ALLE = Object.assign([], { includes: () => true });
const lauf = (f, q) => f(q, { profil: "chefin", heute: HEUTE, rechte: ALLE });
const profilIds = (r) => [...(r.ablaeufe ? [...(r.ablaeufe.eigen || []), ...(r.ablaeufe.beteiligt || [])] : [])].map((a) => a.id);
const innenProfil = (q, p) => lesenProfilInnen(q, { profil: "chefin", ziel: p, heute: HEUTE });

describe("D1b · intérieurs sur le catalogue 1217", () => {
  it("AN : chaque ablaufId de chaque intérieur de domaine existe dans les 700", () => {
    let n = 0;
    for (const [d, f] of Object.entries(LESER)) {
      const r = lauf(f, { katalog1217: true });
      for (const a of r.ablaeufe || []) { expect(IDS.has(a.ablaufId), `${d}: ${a.ablaufId}`).toBe(true); n++; }
    }
    expect(n).toBeGreaterThan(20);
  });
  it("AUS : sortie identique à l'octet (sans le champ, ou katalog1217 ≠ true)", () => {
    for (const [d, f] of Object.entries(LESER)) {
      const heute = JSON.stringify(lauf(f, {}));
      expect(JSON.stringify(lauf(f, { katalog1217: false })), d).toBe(heute);
      expect(JSON.stringify(lauf(f, { katalog1217: "an" })), d).toBe(heute);
    }
    for (const p of PROFILE) expect(JSON.stringify(innenProfil({ katalog1217: false }, p)), p).toBe(JSON.stringify(innenProfil({}, p)));
  });
  it("AN : les Abläufe de chaque profil existent dans les 700 ; la paie en titre seul", () => {
    for (const p of PROFILE) {
      const r = innenProfil({ katalog1217: true }, p);
      if (r.verweigert) continue;
      for (const id of profilIds(r)) expect(IDS.has(id), `${p}: ${id}`).toBe(true);
    }
    const paie = KATALOG_1217.ablaeufe.filter((a) => a.paie);
    expect(paie.every((a) => a.schritte.length === 0)).toBe(true);
  });
  it("les objets indexés en 1216 restent comptés (alte) ; un pas sans pendant 1216 → « nicht gelesen »", () => {
    const kat = katalogAblaeufe(["d1_app_woche_anlegen"], { katalog1217: true });
    expect(kat).toHaveLength(1);
    expect(kat[0].alte).toEqual(["d1_app_woche_anlegen"]);
    const ab = ablaeufeBauen(kat, (id) => (id === "d1_app_woche_anlegen" ? ["schicht:1", "schicht:2"] : null),
      (id, nr) => (id === "d1_app_woche_anlegen" && nr === 1 ? ["schicht:1"] : null));
    expect(ab[0].ablaufId).toBe(kat[0].id);
    expect(ab[0].laufend).toBe(2);
    expect(ab[0].schritte.some((s) => s.offen === 1)).toBe(true);
    const g = gestenBauen(kat, [], (id) => (id === "d1_app_woche_anlegen" ? ["schicht:1"] : null));
    expect(g.every((x) => x.fuer.includes("schicht:1"))).toBe(true);
    expect(katalogAblaeufe(["gibt_es_nicht"], { katalog1217: true })).toEqual([]);
  });
  it("catalogue enrichi : écran du 1216 par geste, nom d'écran 1217 gardé", () => {
    const K = katalog1217Angereichert();
    expect(K.ablaeufe).toHaveLength(700);
    const s = K.ablaeufe.flatMap((a) => a.schritte);
    expect(s.filter((x) => x.schirm).length).toBeGreaterThan(s.length / 2);
    expect(s.every((x) => "ecran" in x)).toBe(true);
    expect(katalog1217Angereichert()).toBe(K);
  });
});
