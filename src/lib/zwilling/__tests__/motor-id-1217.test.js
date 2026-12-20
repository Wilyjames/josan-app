// ============================================================
//  C8 LOT 4 (REPRISE, 17.12.2026) — les ids du catalogue tiré du code de plus de 40 caractères (ADAPT-JUMEAU-2) : 8 au lot 4,
//  18 depuis la pose 1217-d (535 Abläufe) — la liste écrite ci-dessous est relue contre le catalogue.
//   ① motorId : ≤ 40, ^[a-z0-9_]{2,40}$, déterministe, sans collision ; un id ≤ 40 ne change pas ;
//   ② la porte (katalogTor) clé AN : plus aucun id > 40, `code_id` garde l'id du code, la borne 40 et les pas suivent ;
//      clé AUS : l'ancien catalogue, le même objet ;
//   ③ le serveur (katalog-sql.mjs, migration 20261216400000) : les mêmes ids moteur, aucun id > 40, le fichier = le générateur.
// ============================================================
import fs from "node:fs";
import { describe, it, expect } from "vitest";
import ROH from "../../../modules/planspiel1215/lesen/ablaeufeV2_1216.gen.json";
import { motorId, motorSchritt, motorKatalog, MOTOR_ID_MAX } from "../motorId1217.js";
import { katalogFuer, nrMax, jumeauKatalogSchritte, jumeauNetzErgaenzen, NR_MAX_NEU, NR_MAX_ALT } from "../katalogTor.js";
import { migration } from "../../../../scripts/adapt-jumeau-1216/katalog-sql.mjs";

const AN = { "concept:jumeau_ablaeufe_1216": "an" };
const LANG = ROH.ablaeufe.map((a) => a.id).filter((id) => id.length > MOTOR_ID_MAX);
const KURZ = {
  d1_abwesenheit_urlaub_aenderung_entscheiden: "d1_abwesenheit_urlaub_aenderung_f86ff231",
  d1_einsatzsteuerung_planungsregeln_einstellen: "d1_einsatzsteuerung_planungsreg_2de93a8b",
  d1_einsatzsteuerung_schicht_detail_pflegen: "d1_einsatzsteuerung_schicht_det_2bb8ee2c",
  d1_einsatzsteuerung_woche_planen_und_senden: "d1_einsatzsteuerung_woche_plane_d2f5de71",
  d1_koordination_aufgabe_zuweisen_und_pruefen: "d1_koordination_aufgabe_zuweise_14d384e5",
  d1_koordination_bericht_lesen_und_bearbeiten: "d1_koordination_bericht_lesen_u_7f6f9654",
  d2_tagesbericht_netz_eskalation_einstellen: "d2_tagesbericht_netz_eskalation_b8b6ea51",
  d2_tagesbericht_netz_vorschlag_entscheiden: "d2_tagesbericht_netz_vorschlag_bd98528a",
  d4_notifications_glocke_dispo_bearbeiten__2: "d4_notifications_glocke_dispo_b_7437cf9c",
  d4_notifications_schicht_avis_entscheiden: "d4_notifications_schicht_avis_e_367f5b0a",
  d5_zwilling_regler_ausfall_vertretung_regeln: "d5_zwilling_regler_ausfall_vert_f48d9bdd",
  d5_zwilling_regler_ereignis_start_anzeige: "d5_zwilling_regler_ereignis_sta_8defdf01",
  d5_zwilling_regler_fg_szenario_uebernehmen: "d5_zwilling_regler_fg_szenario_4e4cffb8",
  d5_zwilling_regler_plan_gesendet_nachziehen: "d5_zwilling_regler_plan_gesende_aad6ffb1",
  kraftstoff_ablauf_leitstand_belegverfolgung: "kraftstoff_ablauf_leitstand_bel_a2319517",
  material_ablauf_uebergabe_nachsorge_chefin: "material_ablauf_uebergabe_nachs_edc9ab74",
  projekte_ablauf_nachtrag_nachweis_terrain: "projekte_ablauf_nachtrag_nachwe_e6772dc7",
  projekte_ablauf_projekt_doku_unterschrift: "projekte_ablauf_projekt_doku_un_32c03a39",
};

describe("ids moteur (C8 lot 4)", () => {
  it("① motorId : ≤ 40, valide, déterministe, sans collision", () => {
    expect(LANG.sort()).toEqual(Object.keys(KURZ).sort());
    for (const [l, k] of Object.entries(KURZ)) { expect(motorId(l)).toBe(k); expect(k).toMatch(/^[a-z0-9_]{2,40}$/); }
    const alle = ROH.ablaeufe.map((a) => motorId(a.id));
    expect(new Set(alle).size).toBe(alle.length);
    for (const a of ROH.ablaeufe) if (a.id.length <= 40) expect(motorId(a.id)).toBe(a.id);
    expect(motorSchritt("kraftstoff_ablauf_leitstand_belegverfolgung#5")).toBe("kraftstoff_ablauf_leitstand_bel_a2319517#5");
    expect(motorSchritt("kurz#3")).toBe("kurz#3");
    expect(motorKatalog({ ablaeufe: [{ id: "kurz" }] })).toEqual({ ablaeufe: [{ id: "kurz" }] });
  });
  it("② la porte : clé AN, plus aucun id > 40 ; clé AUS, l'ancien catalogue", () => {
    const k = katalogFuer(AN).verteilung;
    expect(k.ablaeufe.filter((a) => a.id.length > 40)).toEqual([]);
    expect(k.ablaeufe.filter((a) => a.code_id).map((a) => [a.code_id, a.id]).sort()).toEqual(Object.entries(KURZ).sort());
    expect(JSON.stringify({ ...k, ablaeufe: k.ablaeufe.map(({ code_id, ...x }) => x) })).not.toMatch(new RegExp(`"(${LANG.join("|")})(#[0-9]+)?"`));
    for (const id of Object.values(KURZ)) {
      expect(nrMax(id, AN)).toBe(NR_MAX_NEU);
      expect(jumeauKatalogSchritte(id, AN).length).toBeGreaterThan(0);
    }
    for (const l of LANG) { expect(nrMax(l, AN)).toBe(NR_MAX_NEU); expect(nrMax(l, {})).toBe(NR_MAX_ALT); }   // l'id du code reste reconnu
    const q = jumeauNetzErgaenzen({ ablaeufe: [] }, AN);
    expect(q.ablaeufe.filter((a) => a.id.length > 40)).toEqual([]);
    const aus = katalogFuer({});
    expect(aus.an).toBe(false);
    expect(katalogFuer({}).verteilung).toBe(aus.verteilung);
  });
  it("③ le serveur : les mêmes ids moteur ; le fichier = le générateur", () => {
    const f = fs.readFileSync("supabase/migrations/20261216400000_jumeau_katalog_1216.sql", "utf8");
    expect(f).toBe(migration());   // ROUGES 1218 : le générateur lit le catalogue POSÉ (code + lignes retirées depuis par un delta, deltas-1218.mjs)
    for (const [l, kz] of Object.entries(KURZ)) { expect(f).not.toContain(`'${l}'`); expect(f).toContain(`'${kz}'`); }
    const ids = [...f.matchAll(/^\s+\('([a-z0-9_]+)', /gm)].map((m) => m[1]);
    expect(ids.length).toBeGreaterThan(900);
    expect(ids.filter((x) => x.length > 40)).toEqual([]);
  });
});
