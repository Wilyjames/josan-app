// ============================================================
//  AUDIT — les MENUS de chaque profil (Wortlaut 24.07 : « dans tout cela tu
//  dois verfier tout les menu de chaque profil .. si ca s integre dans tout
//  les workflow possible »).
//
//  Ce que ce fichier prouve mécaniquement, écran par écran :
//   (a) tout point de menu proposé à un profil mène à un écran RÉEL —
//       sinon on clique dans le vide (le pire défaut : l'app a l'air complète
//       et ne l'est pas) ;
//   (b) tout écran routé est atteignable par AU MOINS un profil — sinon c'est
//       du code mort qui donne l'illusion d'une fonction livrée ;
//   (c) l'écran d'accueil de chaque profil lui est bien autorisé — sinon il
//       ouvre l'app sur une page qu'il n'a pas le droit de voir ;
//   (d) les cloisonnements décidés (Diagnose = Administrator seul, etc.)
//       tiennent toujours.
//
//  On lit le VRAI App.jsx : pas de liste recopiée à la main, qui divergerait
//  au premier ajout de menu.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { DISPO_ALLOW, DROLE_LABEL, startAnsicht, darfSchreiben } from "../lib/roles.js";

const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");

/** Ids d'écran rendus directement : {view==="xxx" && …}. */
function direkteViews(src) {
  const out = new Set();
  for (const m of src.matchAll(/view\s*===\s*"([a-z0-9]+)"/g)) out.add(m[1]);
  return out;
}

/** Ids groupés derrière un sous-routeur : ["a","b",…].includes(view). */
function gruppenViews(src) {
  const out = new Set();
  for (const m of src.matchAll(/\[((?:"[a-z0-9]+"\s*,\s*)*"[a-z0-9]+")\]\.includes\(view\)/g))
    for (const t of m[1].matchAll(/"([a-z0-9]+)"/g)) out.add(t[1]);
  return out;
}

/** Points de menu déclarés : ["id","Label",I.icon]. */
function menuIds(src) {
  const out = new Set();
  for (const m of src.matchAll(/\["([a-z0-9]+)"\s*,\s*"[^"]+"\s*,\s*I\./g)) out.add(m[1]);
  return out;
}

const DIREKT = direkteViews(APP);
const GRUPPE = gruppenViews(APP);
const GERENDERT = new Set([...DIREKT, ...GRUPPE]);
const MENUE = menuIds(APP);
const PROFILE = Object.keys(DISPO_ALLOW);

describe("lecture du vrai App.jsx (garde-fou de la méthode)", () => {
  it("les extractions trouvent bien des écrans et des menus", () => {
    expect(GERENDERT.size).toBeGreaterThan(30);
    expect(MENUE.size).toBeGreaterThan(30);
    expect(PROFILE.length).toBeGreaterThanOrEqual(11);
  });
});

describe("(a) aucun point de menu ne mène dans le vide", () => {
  it("chaque entrée de menu correspond à un écran rendu", () => {
    const tot = [...MENUE].filter((id) => !GERENDERT.has(id));
    expect(tot, `Menüpunkte ohne Bildschirm: ${tot.join(", ")}`).toEqual([]);
  });

  it.each(PROFILE)("profil %s : tous ses menus mènent quelque part", (drole) => {
    const tot = (DISPO_ALLOW[drole] || []).filter((id) => MENUE.has(id) && !GERENDERT.has(id));
    expect(tot, `${DROLE_LABEL[drole]}: ${tot.join(", ")}`).toEqual([]);
  });
});

describe("(b) aucun écran orphelin", () => {
  it("chaque écran routé est accessible à au moins un profil", () => {
    const erreichbar = new Set(PROFILE.flatMap((d) => DISPO_ALLOW[d] || []));
    // « profil » et « konto » etc. peuvent être atteints hors menu (en-tête) :
    // on ne contrôle que ce qui a un point de menu déclaré.
    const waisen = [...MENUE].filter((id) => !erreichbar.has(id));
    expect(waisen, `Bildschirme, die kein Profil erreicht: ${waisen.join(", ")}`).toEqual([]);
  });
});

describe("(c) chaque profil ouvre l'app sur un écran qu'il a le droit de voir", () => {
  it.each(PROFILE)("profil %s : sa vue par défaut lui est autorisée", (drole) => {
    const allow = DISPO_ALLOW[drole] || [];
    expect(allow.length, `${DROLE_LABEL[drole]} hat gar keinen Bildschirm`).toBeGreaterThan(0);
    // n°156 : l'accueil n'est plus `allow[0]` (le hasard d'une liste) mais une
    // DÉCLARATION, `startAnsicht(drole)`. Ce banc garde ce qu'il gardait déjà —
    // l'écran d'accueil existe et est autorisé ; le n156 garde qu'il est le SIEN.
    const start = startAnsicht(drole);
    expect(allow, `${DROLE_LABEL[drole]} landet auf „${start}“ ohne Recht darauf`).toContain(start);
    expect(GERENDERT.has(start), `${DROLE_LABEL[drole]} landet auf „${start}“`).toBe(true);
  });
});

describe("(d) les cloisonnements décidés tiennent", () => {
  it("Diagnose (System-Health) reste EXCLUSIF à l'Administrator", () => {
    const mitDiagnose = PROFILE.filter((d) => (DISPO_ALLOW[d] || []).includes("diagnose"));
    expect(mitDiagnose).toEqual(["master", "qm"]);   // r35 Q4 (28.10.2026) : QM sieht alle Menüs NUR LESEND — Inhaber 27.10, 20261028030300
  });

  it("les données médicales restent chez Verwaltung (+ Administrator/GF)", () => {
    const mit = PROFILE.filter((d) => (DISPO_ALLOW[d] || []).includes("medizinisch"));
    expect(mit.sort()).toEqual(["chefin", "master", "qm", "verwaltung"]);   // r35 Q4 (28.10.2026) : QM sieht alle Menüs NUR LESEND — Inhaber 27.10, 20261028030300 (Werte maskiert)
  });

  it("le Kraftstoff-Manager voit le Fuhrpark (Wortlaut : accès complet en lecture)", () => {
    const ks = DISPO_ALLOW.kraftstoff || [];
    for (const v of ["fzliste", "fzzuord", "fzprotokoll", "fzwartung", "fzfahrten"])
      expect(ks, `Kraftstoff braucht ${v}`).toContain(v);
  });

  it("le Datencenter a remplacé l'Eingang pour TOUS les profils", () => {
    for (const d of PROFILE) {
      expect(DISPO_ALLOW[d], `${DROLE_LABEL[d]} ohne Datencenter`).toContain("datencenter");
      expect(DISPO_ALLOW[d], `${DROLE_LABEL[d]} hat noch „eingang“`).not.toContain("eingang");
    }
  });

  // DÉCISION DU 11.08 — la Lohnbuchhaltung rejoint la liste.
  //
  // le propriétaire : « durchfuhrung doit aussi etre vue et bearbeitet par le lohn
  // manager ». Le titre du test disait « ceux qui planifient ou surveillent » ;
  // la Lohnbuchhaltung ne fait ni l'un ni l'autre — elle PAIE, et le constat
  // de Durchführung commande la paie. C'est une quatrième raison d'être là,
  // et le Prüfassistent l'y envoie explicitement (règle ①).
  // DÉCISION DU 07.10 — le Qualitätsmanagement rejoint la liste, EN LECTURE.
  //
  // Le §9 du concept de son profil interdit de confondre trois états : le
  // prévu, le constaté et le confirmé. Il avait le plan et les
  // Bestätigungen, et pas la Durchführung : deux des trois, donc la
  // comparaison qui est sa matière même lui était impossible. Et c'est une
  // cinquième raison d'être là, distincte des quatre autres : il ne planifie
  // pas, ne surveille pas le chantier, ne paie pas — il COMPARE.
  //
  // Le domaine d'écriture `durchfuehrung`, lui, ne le nomme toujours pas :
  // le banc q1-q4 mesure qu'aucune des six vues ouvertes ce jour-là n'a
  // ouvert un droit d'écriture au passage.
  it("la Durchführung est réservée à ceux qui planifient, surveillent, paient ou comparent", () => {
    const mit = PROFILE.filter((d) => (DISPO_ALLOW[d] || []).includes("durchfuehrung"));
    expect(mit.sort()).toEqual(["chefin", "einsatzleiter", "lohn", "master", "qm", "teamleiter"]);
    expect(darfSchreiben("durchfuehrung", "qm", null),
      "il compare le constaté, il ne l'écrit pas").toBe(false);
  });

  it("chaque profil garde le socle commun (plan + son compte)", () => {
    for (const d of PROFILE) {
      expect(DISPO_ALLOW[d], `${DROLE_LABEL[d]} ohne Wochenplan`).toContain("plan");
      expect(DISPO_ALLOW[d], `${DROLE_LABEL[d]} ohne eigenes Konto`).toContain("konto");
    }
  });
});
