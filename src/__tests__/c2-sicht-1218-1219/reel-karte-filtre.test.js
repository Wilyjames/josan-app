// ============================================================
//  C2-SICHT-1218 (I160b, compte 2, 19.12.2026) — bilan I154b lot 4, anschluss/sicht-1218 ④ « une seule porte ».
//  zwilling/reel.js (COMPTE2 ffbf90b2dc / fdea72c851) lit anschluss/echt.js : unternehmenEcht passait déjà chaque verdict
//  par verdiktFuerLeser, karteEcht NON (l.139 : anzeigeEcht(…).zustand directement). Correctif c2 : la Karte passe le même
//  filtre (refusé → « zu_bestaetigen »). Le nom de reel.js dans LAUF_LESER (sicht.js, zone C1) est le patch
//  docs/plan-1217/compte2/besoins/I160/sicht-1218-02-lauf-leser.patch.
//  ① source : karteEcht filtre ; ② à l'octet pour un lecteur qui a tous les droits (même Karte qu'avant) ;
//  ③ contre-épreuve : les états de la Karte = ceux de verdiktFuerLeser, pour chaque profil restreint.
//  Données INVENTÉES (_echtWelt.js). Ce banc n'ouvre ni n'importe aucun fichier de paie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeEach } from "vitest";
import { karteEcht } from "../../modules/v2/ansicht/zwilling/reel.js";
import { echtStand } from "../../modules/v2/anschluss/__tests__/_echtWelt.js";
import { lauf, anzeigeEcht, _laufLeeren } from "../../modules/v2/anschluss/echt.js";
import { verdiktFuerLeser } from "../../modules/v2/anschluss/sicht.js";

const WURZEL = path.resolve(__dirname, "../../..");
const QUELLE = fs.readFileSync(path.join(WURZEL, "src/modules/v2/ansicht/zwilling/reel.js"), "utf8");
const ALLE = { plan: true, antraege: true, verwaltung: true, personalakte: true, fuhrpark: true, unterkunft: true, material: true };
const leser = (weg = []) => Object.freeze({ profil: "disponent", gelesen: true, darf: Object.freeze(Object.fromEntries(Object.entries(ALLE).map(([k, v]) => [k, weg.includes(k) ? false : v]))) });
const HEUTE = "2026-12-15";
const zustaende = (k) => k.orte.flatMap((o) => o.schichten.map((s) => [s.id, s.zustand]));
beforeEach(() => { _laufLeeren(); });

describe("C2-SICHT-1218 · zwilling/reel.js karteEcht passe la porte (verdiktFuerLeser)", () => {
  it("① source : la ligne d'état de karteEcht appelle verdiktFuerLeser(anzeigeEcht(…), leser) ; plus aucun anzeigeEcht nu", () => {
    const k = QUELLE.slice(QUELLE.indexOf("export function karteEcht"));
    expect(k).toMatch(/verdiktFuerLeser\(anzeigeEcht\(v, l\.a, null, l\), leser\)/);
    expect(QUELLE.match(/anzeigeEcht\(/g).length).toBe(QUELLE.match(/verdiktFuerLeser\(anzeigeEcht\(/g).length);
  });
  it("② tous les droits : les états de la Karte = anzeigeEcht d'avant (à l'octet)", () => {
    const L = leser();
    const k = karteEcht(echtStand(), { heute: HEUTE, leser: L });
    const l = lauf({ ...echtStand(), week: null }, { heute: HEUTE });
    const vorher = new Map(l.r.verdikte.map((v) => [v.engagementId, anzeigeEcht(v, l.a, null, l).zustand]));
    expect(zustaende(k).length).toBeGreaterThan(0);
    for (const [id, z] of zustaende(k)) expect(z, id).toBe(vorher.get(id) || "zu_bestaetigen");
  });
  it.each([[["fuhrpark"]], [["unterkunft"]], [["fuhrpark", "unterkunft", "material", "verwaltung"]]])("③ profil sans %j : chaque état = verdiktFuerLeser, refusé → « zu_bestaetigen »", (weg) => {
    const L = leser(weg);
    const k = karteEcht(echtStand(), { heute: HEUTE, leser: L });
    const l = lauf({ ...echtStand(), week: null }, { heute: HEUTE });
    const soll = new Map(l.r.verdikte.map((v) => [v.engagementId, (verdiktFuerLeser(anzeigeEcht(v, l.a, null, l), L) || {}).zustand]));
    for (const [id, z] of zustaende(k)) expect(z, id).toBe(soll.get(id) || "zu_bestaetigen");
  });
});
