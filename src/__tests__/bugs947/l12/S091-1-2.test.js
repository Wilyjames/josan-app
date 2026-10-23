// ============================================================
//  BUGS-947 / L12 · S091-1 et S091-2 (LOW) — DEUX ECRANS D'ANTRAEGE.
//
//  S091-1 · MaSonstigeAntraege L291-316 — les deux boutons de la reponse du
//    collegue (« Ich tausche mit dir » / « Geht bei mir nicht ») n'etaient
//    tenus par rien pendant l'aller-retour. Le magasin garde bien la porte
//    (`status === "kollege"`), donc un second clic SEQUENTIEL ne faisait
//    qu'un toast d'erreur. Mais `sGet`/`sSet` n'est pas atomique : deux tapes
//    rapides — « oui » puis « non » — lisent le meme etat, passent la porte
//    toutes les deux, et la DERNIERE ecrit. Le collegue a dit oui, le plan
//    lit non, ou l'inverse : il se retrouve inscrit sur une Schicht qu'il a
//    refusee. Le commentaire de la rangee d'actions le nomme deja pour la
//    largeur du bouton : « pour qu'un doigt gante ne dise jamais oui a la
//    place de non ». La largeur ne suffit pas si le premier clic laisse
//    partir le second.
//
//  S091-2 · SonstigeAntraegeBereich L374 — `new Date(am).toISOString()` sur
//    la valeur brute d'un `datetime-local` (« 2026-09-01T06:00 », sans
//    fuseau) est lue par la norme comme une heure LOCALE, celle du
//    navigateur. La correction d'un check-in RETIRE l'ancien point de
//    Puenktlichkeit et pose le nouveau (§2.6) : le decalage entrait dans la
//    note du salarie — une correction qui PUNIT au lieu de reparer — et il
//    decidait aussi du mois de paie verifie par le verrou de la porte.
//
//  CES DEUX-LA SE MESURENT A LA SOURCE : ce sont des ecrans, et la maison ne
//  monte ni jsdom ni testing-library (n°303). La partie CALCULABLE de S091-2
//  — « 06:00 de Berlin, hiver et ete » — est eprouvee pour de vrai par
//  `berlinWandMs`, l'helper que l'ecran appelle : clauses ⑤ et ⑥.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { berlinWandMs } from "../../../modules/antraege/logic.js";

const ohneKommentar = (t) => t
  .replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, "")
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/^[ \t]*\/\/.*$/gm, "");
const q = (f) => ohneKommentar(readFileSync(
  new URL("../../../modules/antraege/components/" + f, import.meta.url), "utf8"));
const MA = q("MaSonstigeAntraege.jsx");
const EL = q("SonstigeAntraegeBereich.jsx");

describe("S091-1 · la reponse du collegue se ferme pendant l'ecriture", () => {
  it("① un verrou existe, et il porte l'ID de la demande en cours", () => {
    expect(MA, "pas un booleen : deux demandes se repondent toujours en parallele")
      .toMatch(/const \[antwortet, setAntwortet\] = useState\(null\);/);
    expect(MA).toMatch(/setAntwortet\(a\.id\)/);
  });

  it("② les DEUX boutons se desactivent, et seulement pour CETTE demande", () => {
    const zeilen = MA.split("\n").filter((l) => /kollegeAntwort\(a, "(ja|nein)"\)/.test(l));
    expect(zeilen, "les deux boutons de la rangee d'actions").toHaveLength(2);
    for (const z of zeilen)
      expect(z, `le bouton reste ouvert : ${z.trim().slice(0, 60)}`)
        .toMatch(/disabled=\{nurLesen \|\| antwortet === a\.id\}/);
  });

  it("③ la fonction refuse le second appel, et rend la main meme sur un refus", () => {
    // La borne est la DECLARATION SUIVANTE du composant, pas une longueur :
    // un commentaire ajoute ne doit pas sortir une mesure du cadre.
    const von = MA.indexOf("const kollegeAntwort = async (a, antwort) => {");
    expect(von, "la fonction existe toujours").toBeGreaterThan(-1);
    const bis = MA.indexOf("const tauschZurueckziehen = async (", von);
    const fn = MA.slice(von, bis > von ? bis : MA.length);
    expect(fn).toMatch(/if \(antwortet\) return;/);
    expect(fn, "un echec reseau ne condamne pas la ligne pour de bon")
      .toMatch(/finally \{ setAntwortet\(null\); \}/);
    // Le verrou se pose APRES la boite du motif : un « Abbrechen » ne doit pas
    // laisser la ligne fermee.
    expect(fn.indexOf("setAntwortet(a.id)"), "le verrou vient apres la boite")
      .toBeGreaterThan(fn.indexOf("okLabel: tt(\"Absage senden\")"));
  });
});

describe("S091-2 · l'heure tapee est l'heure murale de Berlin", () => {
  it("④ l'ecran ne lit plus l'heure dans le fuseau du navigateur", () => {
    const fn = EL.slice(EL.indexOf("const los = async () => {"),
      EL.indexOf("if (!offen)"));
    expect(fn, "la lecture locale a disparu").not.toMatch(/new Date\(am\)/);
    expect(fn, "le fuseau est nomme par l'helper du module").toMatch(/berlinWandMs\(/);
    // Et une valeur illisible ne part plus au depot comme « Invalid Date ».
    expect(fn).toMatch(/ms == null/);
  });

  it("⑤ 06:00 en hiver vaut 05:00 UTC, et en ete 04:00 UTC", () => {
    expect(berlinWandMs("2026-01-15", 6, 0)).toBe(Date.parse("2026-01-15T05:00:00.000Z"));
    expect(berlinWandMs("2026-07-15", 6, 0)).toBe(Date.parse("2026-07-15T04:00:00.000Z"));
  });

  it("⑥ et le 1er du mois a 00:30 de Berlin reste le 1er — le mois du verrou en depend", () => {
    const ms = berlinWandMs("2026-09-01", 0, 30);
    expect(new Date(ms).toISOString(), "l'ISO UTC porte encore aout")
      .toBe("2026-08-31T22:30:00.000Z");
    // C'est exactement le piege que S092-1 ferme a la porte : l'instant est
    // juste, et c'est la porte qui doit le relire a Berlin.
    expect(new Date(ms).toISOString().slice(0, 7)).toBe("2026-08");
  });
});
