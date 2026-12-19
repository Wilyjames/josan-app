// C2-ALLUMAGE-SIMULATION (lot I113, compte 2, 19.12.2026) — la partie pure de simulation.mjs : lecture de l'ordre, blocs,
// carte de base, conditions COORD 2, textes interdits, et le fichier simulation-ordre.json livré.
import fs from "node:fs";
import { describe, it, expect } from "vitest";
import { ordreLesen, ausschlussLesen, blocsLesen, basisKarte, verbotenFinden, ordreBauen, ORDRE_JSON, PAIE_NOM, JAMAIS, SZENEN, SZENEN_JE_CLE } from "./simulation.mjs";

const DOC = [
  "| # | Clé | Prérequis | Dans n |", "|---|---|---|---|",
  "| 1 | `concept:v2_a_1219` | — | oui |", "| 2 | `concept:v2_b_1219` | `concept:v2_a_1219` | non |",
  "| 3 | `v2audit:k1_zweiter_1218` | `concept:v2_dossier_1218` | oui |", "| 4 | `concept:v2_c_1219` | EN ATTENTE | oui |", "",
  "Bloc 1, sans décision :", "", "```", "concept:v2_a_1219", "concept:v2_b_1219", "```", "",
  "Bloc 2, ensuite :", "", "```", "v2audit:k1_zweiter_1218", "concept:v2_c_1219", "```", "",
  "| Clé | État | Raison |", "|---|---|---|",
  "| `concept:v2_auftrag_x_1219` | à ne pas allumer | Lohn/Projekte : manuell |",
  "| `concept:v2_glossar_x_1219` | compte 1 | ordre de C |",
  "| `concept:v2_anlegen_x_1219` | compte 1 | après `concept:v2_dossier_1218` |",
].join("\n");

describe("C2-ALLUMAGE-SIMULATION · simulation.mjs (pur)", () => {
  it("① ordre, « Dans n », EN ATTENTE, blocs et « Pas à poser » lus", () => {
    const r = ordreLesen(DOC);
    expect(r.map((x) => [x.nr, x.keys[0], x.dansN, x.attente])).toEqual([["1", "concept:v2_a_1219", "oui", false], ["2", "concept:v2_b_1219", "non", false],
      ["3", "v2audit:k1_zweiter_1218", "oui", false], ["4", "concept:v2_c_1219", "oui", true]]);
    expect(blocsLesen(DOC).map((b) => [b.nr, b.keys.length])).toEqual([[1, 2], [2, 2]]);
    expect(ausschlussLesen(DOC).map((a) => a.etat)).toEqual(["à ne pas allumer", "compte 1", "compte 1"]);
  });

  it("② carte de base : listes d'avant (sans EN ATTENTE), prod, COORD ; jamais paie/projets, pont, dossier_1218, « Pas à poser », ordre c2", () => {
    const avant = ["| # | Clé | Prérequis |\n|---|---|---|\n| 1 | `concept:v2_x_1218` | — |\n| 2 | `concept:v2_y_1218` | EN ATTENTE |\n| 3 | `concept:v2_dossier_1218` | — |"];
    const prod = { read_from: { "fix:rechnung_q_1213": "an", "vernetzung:pont_1218": "an", "concept:v2_z_1216": "an", "concept:v2_aus_1216": "aus" } };
    const coord = { an: [{ cle: "concept:v2_w_1217" }, { cle: "concept:v2_a_1219" }], aus: [{ cle: "concept:v2_z_1216" }] };
    const b = basisKarte({ avant, prod, coord, ausschluss: ausschlussLesen(DOC), ordre: ["concept:v2_a_1219"] });
    expect(b.an).toEqual(["concept:v2_glossar_x_1219", "concept:v2_w_1217", "concept:v2_x_1218"]);
    expect(b.ausgelassen).toEqual(["concept:v2_a_1219", "concept:v2_dossier_1218", "fix:rechnung_q_1213", "vernetzung:pont_1218"]);
  });

  it("③ conditions : clé absente de la tête → absente ; condition non remplie → AUS ; nom de paie → AUS", () => {
    const o = ordreBauen({ ordreText: DOC, avantTexte: [], prod: {}, coord: {}, inTete: (k) => k !== "concept:v2_b_1219", kopf: "x",
      bed: { "v2audit:k1_zweiter_1218": { ok: false, warum: "RACCORD pas posé" } } });
    expect(o.cles.map((c) => [c.cle, c.bloc, c.statut])).toEqual([["concept:v2_a_1219", 1, "simulée"], ["concept:v2_b_1219", 1, "absente"],
      ["v2audit:k1_zweiter_1218", 2, "AUS"], ["concept:v2_c_1219", 2, "simulée"]]);
    expect(o.nieAn).toContain("concept:v2_auftrag_x_1219");
    expect(o.nieAn).not.toContain("concept:v2_glossar_x_1219");
  });

  it("④ textes interdits : montant de paie, motif d'absence, ville, « h » ; pas de faux rouge sur « Lohn: erfüllt » ni « 16 Std. »", () => {
    expect(verbotenFinden("Stundenlohn 14,50 €").map((x) => x[0])).toEqual(["montant de paie"]);
    expect(verbotenFinden("12,00 € / Std.").map((x) => x[0])).toEqual(["montant de paie"]);
    expect(verbotenFinden("Grund: Urlaub").map((x) => x[0])).toEqual(["motif d'absence"]);
    expect(verbotenFinden("wohnt in Offenbach").map((x) => x[0])).toEqual(["ville d'un Mitarbeiter"]);
    expect(verbotenFinden("noch 16 h offen").map((x) => x[0])).toEqual(["« h » au lieu de « Std. »"]);
    expect(verbotenFinden("Lohn: erfüllt (R32, R59) · 16 Std. noch zu klären · Ausfall")).toEqual([]);
  });

  it("⑤ simulation-ordre.json livré : 53 clés, blocs 1–4, n° 4 avec I94, n° 51/52 AUS (RACCORD), pas à poser et paie hors de la carte", () => {
    const o = JSON.parse(fs.readFileSync(ORDRE_JSON, "utf8"));
    expect(o.cles.length).toBe(53);
    expect([...new Set(o.cles.map((c) => c.bloc))]).toEqual([1, 2, 3, 4]);
    const von = new Map(o.cles.map((c) => [c.cle, c]));
    expect(von.get("concept:v2_audit_12_1219").statut).toBe("simulée");
    for (const k of ["v2audit:g7_vorpruefung_1218", "v2audit:k1_zweiter_1218"]) expect([von.get(k).statut, von.get(k).warum]).toEqual(["AUS", expect.stringMatching(/correctif C1 RACCORD/)]);
    const karte = [...o.basis, ...o.cles.filter((c) => c.statut === "simulée").map((c) => c.cle)];
    expect(karte.filter((k) => PAIE_NOM.test(k))).toEqual([]);
    for (const k of [...JAMAIS, "concept:v2_dossier_1218", "concept:v2_alarm_vorrang_1219", "concept:v2_auftrag_ein_fakt_1219", "concept:v2_events_factures_1219"]) expect(karte, k).not.toContain(k);
    for (const c of o.cles) for (const s of SZENEN_JE_CLE[c.cle] || []) expect(SZENEN, s).toHaveProperty(s);
  });
});
