// ============================================================
//  LAUF 4 · lot M5 — le plan du J0 (docs/AUTOPILOT/VT2609/LAUF-4/J0-PLAN.json)
//  reste conforme au schéma du geste (Wortlaut 539 et 540), à une seule
//  déviation connue et acceptée : le J0 (25.11.2026) précède toujours
//  FENSTER.von (26.11.2026) par construction, puisqu'il est la veille du
//  premier jour. pruefeGeste la nomme « tag hors de la fenêtre » pour
//  chaque geste ; c'est la SEULE faute que ce banc tolère. Toute autre
//  faute — profil inconnu, id en double, refus sans motif, etc. — reste
//  un vrai défaut du plan.
//
//  Garde aussi l'annexe J0-WELT.json (les faits du monde, classe M, que la
//  phase écran doit attendre et non lire comme des défauts de l'app) : sa
//  forme, son rappel de décision, et que la liste des échéances bloquées
//  reste honnêtement vide (jamais un faux zéro, jamais un mitarbeiterId ou
//  un nom réel écrit dans le dépôt).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { pruefeGeste, PROFILE } from "../../../scripts/v10/lauf4/geste-schema.mjs";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const PLAN_PATH = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4", "J0-PLAN.json");
const WELT_PATH = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4", "J0-WELT.json");
const plan = JSON.parse(readFileSync(PLAN_PATH, "utf8"));
const welt = JSON.parse(readFileSync(WELT_PATH, "utf8"));

const SEULE_FAUTE_ACCEPTEE = /tag hors de la fenêtre/;

describe("LAUF 4 · M5 · J0-PLAN.json", () => {
  it("porte un tag de la veille (25.11.2026), hors de la fenêtre du Drehbuch", () => {
    expect(plan.tag).toBe("2026-11-25");
    expect(Array.isArray(plan.gestes)).toBe(true);
    expect(plan.gestes.length).toBeGreaterThan(0);
  });

  it("chaque geste ne porte AUCUNE faute hors « tag hors de la fenêtre »", () => {
    for (const g of plan.gestes) {
      const fautes = pruefeGeste(g, "J0-PLAN.json");
      const inattendues = fautes.filter((f) => !SEULE_FAUTE_ACCEPTEE.test(f));
      expect(inattendues, `[${g.id}] : ${JSON.stringify(inattendues)}`).toEqual([]);
      expect(fautes.length, `[${g.id}] devrait porter exactement la faute « tag hors fenêtre »`).toBe(1);
    }
  });

  it("les ids sont uniques", () => {
    const ids = plan.gestes.map((g) => g.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("chaque akteur.profil est un profil du Drehbuch", () => {
    for (const g of plan.gestes) expect(PROFILE).toContain(g.akteur.profil);
  });

  it("un refus attendu nomme toujours son motif (refus = motif obligatoire)", () => {
    for (const g of plan.gestes) {
      if (g.erwartet && g.erwartet.ergebnis === "refus") expect(g.erwartet.motif).toBeTruthy();
    }
  });

  it("les quatre lignes en trop de la KW 48 sont toutes couvertes par un geste de retrait", () => {
    const retraits = plan.gestes.filter((g) => g.id.includes("ligne-hors-drehbuch-retrait"));
    expect(retraits.map((g) => g.eingabe.ma).sort()).toEqual(["M01", "M03", "M05", "M06"]);
  });

  it("nomme ce qui n'a pas de porte de retour, avec sa raison", () => {
    expect(Array.isArray(plan.sans_rueckweg)).toBe(true);
    expect(plan.sans_rueckweg.length).toBeGreaterThan(0);
    for (const o of plan.sans_rueckweg) {
      expect(o.pourquoi_sans_porte).toBeTruthy();
      expect(o.decision).toBeTruthy();
    }
  });

  it("les 120 fiches restent (aucune suppression) et portent leur conséquence par profil", () => {
    expect(plan.fiches_120.mesure_12_10.bloc_app_stammdaten).toBe(120);
    expect(plan.fiches_120.consequence_3_lignes.length).toBe(3);
  });
});

describe("LAUF 4 · M5 · J0-WELT.json (les faits du monde, classe M)", () => {
  it("rappelle la décision sans la rouvrir : aucune suppression sur le staging", () => {
    expect(welt.decision_rappel).toMatch(/aucune suppression/i);
  });

  it("chaque fait porte sa classe, sa source et ce que l'écran a le droit d'afficher", () => {
    expect(Array.isArray(welt.faits)).toBe(true);
    expect(welt.faits.length).toBeGreaterThan(0);
    for (const f of welt.faits) {
      expect(f.classe).toBe("M");
      expect(f.fait).toBeTruthy();
      expect(f.source).toBeTruthy();
      expect(f.ecran_a_le_droit_de).toBeTruthy();
    }
  });

  it("le fait des 120 fiches est chiffré et cohérent avec J0-PLAN.json", () => {
    const f = welt.faits.find((x) => x.id === "fiches-120-vs-18");
    expect(f.mesure.fiches_avant_import).toBe(18);
    expect(f.mesure.fiches_aujourdhui).toBe(120);
    expect(f.mesure.fiches_creees_par_import_created_at_10_10).toBe(104);
    expect(f.mesure.fiches_aujourdhui).toBe(plan.fiches_120.mesure_12_10.bloc_app_stammdaten);
  });

  it("les échéances des fiches étrangères sont mesurées, jamais un faux zéro", () => {
    const e = welt.echeances_fiches_etrangeres;
    expect(e.statut).toMatch(/MESURE/);
    expect(e.compte_exact).toBe(7);
    expect(e.fiches_distinctes).toBe(7);
    expect(e.toutes_etrangeres_au_monde_vt2609).toBe(true);
    expect(e.liste.length).toBe(7);
    for (const entree of e.liste) {
      expect(entree.fiche).toMatch(/^fiche-f\d+$/);
      expect(entree.type_piece).toBeTruthy();
      expect(entree.echeance).toMatch(/^2026-(11|12)-\d{2}$/);
      expect(entree.echeance >= welt.fenetre.von && entree.echeance <= welt.fenetre.bis).toBe(true);
    }
    expect(new Set(e.liste.map((x) => x.fiche)).size).toBe(7);
    expect(e.methode_de_mesure.corrections_par_rapport_a_la_requete_preparee_par_m5.length).toBeGreaterThan(0);
  });

  it("n'écrit aucun mitarbeiterId/source_key réel ni nom : seuls des identifiants anonymes fiche-fNN apparaissent", () => {
    const texte = JSON.stringify(welt);
    // Les ids de test du monde VT2609 (M01 etc.) restent autorisés ; aucun
    // "mitarbeiterId" littéral ne doit apparaître comme une clé de donnée réelle.
    expect(texte).not.toMatch(/"mitarbeiterId"\s*:\s*"(?!fiche-f)/);
    for (const entree of welt.echeances_fiches_etrangeres.liste) {
      expect(entree.fiche).toMatch(/^fiche-f\d+$/);
    }
  });
});
