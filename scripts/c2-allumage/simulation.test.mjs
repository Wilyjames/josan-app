// C2-ALLUMAGE-SIMULATION (lot I113, compte 2, 19.12.2026) — la partie pure de simulation.mjs : lecture de l'ordre, blocs,
// carte de base, conditions COORD 2, textes interdits, et le fichier simulation-ordre.json livré.
import fs from "node:fs";
import { describe, it, expect } from "vitest";
import { endVerdikt, ordreLesen, ausschlussLesen, blocsLesen, basisKarte, verbotenFinden, ordreBauen, ORDRE_JSON, PAIE_NOM, JAMAIS, SZENEN, SZENEN_JE_CLE,
  maVerboten, betragFinden, auditSchluessel, zusammenfuehren, profilZusammen, verdikt, mdSchreiben, FICHEN_URTEIL, WIRKUNG_AUSSERHALB, SZENEN_NUR } from "./simulation.mjs";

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

  it("③bis I153 : clé livrée sans clé (OHNE_SCHLUESSEL), sans fiche et lue par aucun code → « sans objet » ; encore lue → « absente »", () => {
    const doc = DOC.replace("`concept:v2_b_1219`", "`concept:v2_zugang_1219`");
    const bau = (gelesen) => ordreBauen({ ordreText: doc, avantTexte: [], prod: {}, coord: {}, inTete: (k) => k !== "concept:v2_zugang_1219", kopf: "x", bed: {}, gelesen })
      .cles.find((c) => c.cle === "concept:v2_zugang_1219").statut;
    expect([bau(() => false), bau(() => true)]).toEqual(["sans objet", "absente"]);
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

  it("⑥ I133 : Mitarbeiter (lui seul, sans montant ni motif), montants hors GF, clé d'écart CSS sans nombres", () => {
    expect(maVerboten("Was sich für dich geändert hat · MA-T · Baustelle A", { eigen: true })).toEqual([]);
    expect(maVerboten("MA-T und MA-K · Baustelle A", { eigen: true }).map((x) => x[0])).toEqual(["autre personne"]);
    expect(maVerboten("Anna B. arbeitet", { eigen: true }).map((x) => x[0])).toEqual(["autre personne"]);
    expect(maVerboten("Anna B. arbeitet", { eigen: false })).toEqual([]);
    expect(maVerboten("Attest fehlt · 12 €").map((x) => x[0])).toEqual(["montant", "motif d'absence"]);
    expect(maVerboten("Tippe ein Verdikt an: Grund, Quellen · abwesend")).toEqual([]);
    expect(betragFinden("Variante A 1.200 € · B EUR 300 · EUROPA")).toEqual(["1.200 €", "EUR 300"]);
    expect(betragFinden("16 Std. · Betrag verborgen")).toEqual([]);
    expect(auditSchluessel("contraste 3.10:1 : span « A »")).toBe(auditSchluessel("contraste 2.95:1 : span « A »"));
  });

  it("⑦ I133 : deux fuseaux fusionnés (rouge si l'un l'est), verdicts ALLUMER / CORRIGER / EN ATTENTE, MD avec profils", () => {
    const c = (ergebnis, warum = "") => ({ nr: "1", cle: "concept:v2_a_1219", bloc: 1, szenen: ["lage"], statut: ergebnis === "non simulée" ? "absente" : "simulée", warum, ergebnis, je: { 390: [], 1280: [] }, wirkung: { 390: [], 1280: ["lage"] } });
    const r = zusammenfuehren([{ tz: "UTC", pageerror: 0, anfragen: 0, instabil: [], vorher: [], breiten: [390, 1280], uhr: "u", cles: [c("OK")] },
      { tz: "Europe/Berlin", pageerror: 0, anfragen: 0, instabil: [], vorher: [], breiten: [390, 1280], uhr: "u", cles: [{ ...c("rouge"), je: { 390: ["x"], 1280: [] } }] }]);
    expect([r.cles[0].ergebnis, r.zonen.map((z) => z.rouge)]).toEqual(["rouge", [0, 1]]);
    expect(verdikt(c("non simulée", "fiche ou lecteur absents de la tête"))).toBe("EN ATTENTE (branche pas encore dans la tête)");
    expect(verdikt(c("non simulée", "correctif C1 RACCORD pas posé"))).toBe("EN ATTENTE (correctif C1 RACCORD)");
    expect(verdikt(c("OK"), { rot: new Set(), css: new Set() })).toBe("ALLUMER après hotfix7");
    expect(verdikt(c("OK"), { rot: new Set(), css: new Set(["chefin@390/hell lage : contraste 3.1:1 (UTC)"]) })).toMatch(/^CORRIGER \(CSS : chefin@390\/hell lage : contraste/);
    // I153 : n° 47 population → ALLUMER (correctif I147 dans la tête) ; n° 28 Tafel → CSS + I146 ; n° 48 zugang → SANS OBJET
    expect(verdikt({ ...c("OK"), cle: "concept:v2_population_1219" }, { rot: new Set(), css: new Set() })).toBe("ALLUMER après hotfix7");
    expect(verdikt({ ...c("OK"), cle: "concept:v2_ma_optionen_1219", szenen: ["terrainMa"] }, { rot: new Set(), css: new Set() })).toBe("ALLUMER après hotfix7 ; hotfix 37181e7807 requis (Terrain MA)");
    expect(verdikt({ ...c("OK"), cle: "zwilling:chat_ereignis_1219", szenen: [] }, { rot: new Set(), css: new Set() })).toBe("ALLUMER");
    expect(verdikt({ ...c("OK"), cle: "concept:v2_ecran_tafel_1219" }, { rot: new Set(), css: new Set(["chefin@360/hell lage : date AAAA-MM-JJ à l'écran (UTC)"]) }))
      .toBe("CORRIGER (CSS : chefin@360/hell lage : date AAAA-MM-JJ à l'écran → I146 (date « Stand » ISO ; correctif non poussé))");
    expect(verdikt({ ...c("non simulée"), cle: "concept:v2_zugang_1219", statut: "sans objet" })).toMatch(/^SANS OBJET \(décision C2 : ZUGANG est dans la tête sans clé/);
    const prof = [{ tz: "UTC", profile: ["chefin", "mitarbeiter"], breiten: [360], themen: ["hell", "dunkel"], konfigurationen: 4, renders: 99, pageerror: 0, anfragen: 0, drift: [], vorher: {}, maMontiert: { "terrainMa@360/hell": true },
      cles: { "concept:v2_a_1219": { nr: "1", rot: [], css: [], wirkung: { lage: ["chefin@360/hell"] } } } }];
    expect(profilZusammen(prof)["concept:v2_a_1219"].wirkung.lage).toEqual(new Set(["chefin"]));
    const o = { kopf: "k", quellen: { ordre: "x" }, basis: [], basisAusgelassen: [], nieAn: [], ausschluss: [] };
    const md = mdSchreiben(o, { ...zusammenfuehren([{ tz: "UTC", pageerror: 0, anfragen: 0, instabil: [], vorher: [], breiten: [390, 1280], uhr: "u", cles: [c("OK")] }]), build: "b" }, prof);
    expect(md).toMatch(/\| \*\*ALLUMER après hotfix7\*\* \|/);
    // I153 : écart CSS effacé par le patch BESOIN C1 → ALLUMER après le patch ; écart restant → CORRIGER, avec l'état du patch
    const css = { rot: new Set(), css: new Set(["chefin@360/hell lage : date AAAA-MM-JJ à l'écran (UTC)"]) };
    const patch = (pcss) => ({ name: "le patch n1-stand (BESOIN C1)", r: { cles: [c("OK")] }, prof: [{ ...prof[0], cles: { "concept:v2_a_1219": { nr: "1", rot: [], css: pcss, wirkung: {} } } }] });
    expect(endVerdikt(c("OK"), css, patch([]))).toBe("ALLUMER après hotfix7 et après le patch n1-stand (BESOIN C1)");
    expect(endVerdikt(c("OK"), css, patch(["chefin@360/hell pilot : date AAAA-MM-JJ à l'écran (UTC)"]))).toMatch(/^CORRIGER \(CSS : .* ; avec le patch n1-stand \(BESOIN C1\) : 0 rouge\(s\), 1 écart\(s\) CSS/);
    expect(md).toMatch(/## Profils, tailles, thèmes/);
    expect(md).toMatch(/effet : lage \(chefin\)/);
  });

  it("⑧ I133 : tables des écrans — chaque scène existe ; observations I113 toutes tranchées ; Pilot réservé à GF/Administrator", () => {
    for (const [k, l] of Object.entries(WIRKUNG_AUSSERHALB)) for (const s of l) expect(SZENEN, `${k} → ${s}`).toHaveProperty(s);
    expect(SZENEN_JE_CLE["concept:v2_inverse_reel_1219"]).toEqual(["vergleich"]);
    expect(SZENEN_NUR.pilot).toEqual(["chefin", "master"]);
    expect(FICHEN_URTEIL.map((f) => f.nr)).toEqual([4, 15, 16, 17, 24, 26, 29, 41, 45, 47]);
  });
});

