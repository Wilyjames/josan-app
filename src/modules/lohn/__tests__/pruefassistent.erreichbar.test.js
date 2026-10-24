// ============================================================
//  11.08 — LE CLIC QUI PROMET ET NE FAIT RIEN.
//
//  Le Prüfassistent est devenu cliquable le matin même. Mesuré en `master`,
//  qui voit TOUT : les cinq liens fonctionnaient. Mais `go(v)` filtre sur les
//  vues du profil (`VIEWS[drole]`) et ignore **en silence** ce qui n'y est
//  pas — et le Prüfassistent est l'écran de la LOHNBUCHHALTUNG, pas du master.
//
//  Le profil `lohn` n'avait ni `durchfuehrung`, ni `unbest`, ni `plan`, ni
//  `fuel` : quatre destinations sur sept. Les deux règles les plus fréquentes
//  — « ohne Durchführungs-Nachweis » et « nicht bestätigt » — envoyaient donc
//  la Lohnbuchhaltung dans le vide.
//
//  Wilfrid : « durchfuhrung doit aussi etre vue et bearbeitet par le lohn
//  manager », puis « oui le lohn doit voir tout ça ».
//
//  Ce banc tient la règle générale, pas le cas d'espèce : *quiconque reçoit un
//  constat doit pouvoir aller le voir.* Une règle qui gagnerait demain une
//  destination hors des vues du profil casse ici, pas en production.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { zielErreichbar, lohnAnomalien } from "../pruefassistent.js";
import { DISPO_ALLOW, darfSchreiben } from "../../../lib/roles.js";

const schicht = (o = {}) => ({
  datum: "2026-08-10", baustelle: "BAU-1", stunden: 7.5,
  weekTag: "10.08-16.08.26", block: 0, tag: 0, ...o,
});

/** Une zeile par règle — chacune déclenchée isolément. */
const FAELLE = [
  { name: "A", schichten: [schicht({ datum: "2026-08-20" })] },
  { name: "B", schichten: [schicht({ durchgefuehrt: false })] },
  { name: "C", schichten: [schicht({ bestaetigt: false })] },
  { name: "D", schichten: [schicht(), schicht()] },
  { name: "E", schichten: [schicht({ stunden: 9 }), schicht({ baustelle: "B2", stunden: 8 })] },
  { name: "F", abwesend: true, schichten: [schicht()] },
  { name: "G", brutto: 100, zuschlaege: 60, schichten: [] },
  { name: "H", azkSaldo: 50, azkErwartet: 10, schichten: [] },
  { name: "I", vorschussOffen: 200, schichten: [] },
  { name: "J", kraftstoffAbzugOffen: 50, schichten: [] },
  { name: "K", stunden: 200, vertragStunden: 168, schichten: [] },
  { name: "L", funktion: "250 BE", zulageErwartet: 10, zulageGezahlt: 0, schichten: [] },
];

const alleZiele = () => {
  const out = [];
  for (const z of FAELLE)
    for (const a of lohnAnomalien([z], null, "2026-08-11"))
      if (a.ziel) out.push(a);
  return out;
};

/** Qui voit le Prüfassistent ? Ceux dont les vues portent `lohnauto` ET qui
 *  peuvent ouvrir l'onglet Lohn-Monat, où le panneau est monté. LohnBereich
 *  en écarte les profils « nurSuivi » (Bloc 15 : l'Einsatzleitung n'accède
 *  qu'au suivi Büro/Baustelle). Les deux règles sont LUES dans les sources —
 *  une liste recopiée cesserait d'être vraie au premier changement.
 *
 *  Ce n'est pas une commodité de test : c'est ce qui empêche d'élargir les
 *  droits de quelqu'un qui ne voit même pas l'écran. */
const RECHTE_SRC = readFileSync(new URL("../rechte.js", import.meta.url), "utf8");
// 01.10.2026 : la liste porte DEUX profils depuis que le Qualitaetsmanagement
// lit la paie (clause 309), l Einsatzleitung et lui. Elle est nommee a sa
// source, `NUR_SUIVI_ROLLEN` dans LohnBereich.jsx, et lue ici : un motif sur
// une expression ne captait que le premier nom, et une liste recopiee dans un
// test cesse d etre vraie au premier changement.
const NUR_SUIVI = new Set(
  ((/NUR_SUIVI_ROLLEN = \[([^\]]*)\]/.exec(RECHTE_SRC) || [])[1] || "")
    .split(",").map((x) => x.trim().replace(/^"|"$/g, "")).filter(Boolean));
const LESER = Object.keys(DISPO_ALLOW)
  .filter((r) => (DISPO_ALLOW[r] || []).includes("lohnauto") && !NUR_SUIVI.has(r));

describe("un constat cliquable mène quelque part POUR CELUI QUI LE REÇOIT", () => {
  it("① la Lohnbuchhaltung lit bien le Prüfassistent", () => {
    expect(LESER).toContain("lohn");
  });

  it("② AUCUN CLIC MORT n'est OFFERT — la destination reste a la regle, l'ecran ne la propose qu'atteignable", () => {
    // CLAUSE RE-VISEE 1:1 (24.10, T11). Elle disait « toute destination est
    // atteignable par CHAQUE profil qui voit le panneau », et c'etait vrai tant
    // qu'aucun profil ne lisait la paie sans pouvoir la traiter. La re-visee Q3
    // du 24.10 (« inclut le Lohn ») fait du Teamleiter le PREMIER : il voit le
    // Prüfassistent (`lohnauto`) et n'a PAS `loehne`, l'etendue exacte de
    // l'ordre. Deux regles y menent, donc deux boutons morts.
    // CE QUE LA MAISON A CORRIGE : la regle GARDE son `ziel` (doctrine de
    // pruefassistent.js l.203-204, « la destination appartient a la REGLE »), et
    // l'ecran ne l'offre que si CE lecteur peut la suivre — `zielErreichbar`,
    // la source unique que le panneau et ce banc lisent tous les deux.
    const morts = [];
    for (const rolle of LESER)
      for (const a of alleZiele())
        if (a.ziel.view && !(DISPO_ALLOW[rolle] || []).includes(a.ziel.view)
          && zielErreichbar(a.ziel, rolle))
          morts.push(`${rolle} · ${a.typ} → ${a.ziel.view}`);
    expect(morts, "ces clics promettent et ne font rien").toEqual([]);
  });

  it("② bis LE CAS QUI L'A OUVERTE, nomme : le Teamleiter lit la paie, pas les taux", () => {
    // Il est bien LECTEUR du panneau...
    expect(LESER).toContain("teamleiter");
    // ...et `loehne` lui reste ferme (c'est la decision, pas un oubli).
    expect(DISPO_ALLOW.teamleiter).not.toContain("loehne");
    // Les destinations vers `loehne` existent TOUJOURS dans les regles...
    const versLoehne = alleZiele().filter((a) => a.ziel.view === "loehne");
    expect(versLoehne.length, "les regles gardent leur destination").toBeGreaterThan(0);
    // ...et aucune ne lui est OFFERTE.
    for (const a of versLoehne) {
      expect(zielErreichbar(a.ziel, "teamleiter"), a.typ).toBe(false);
      // alors qu'elle l'est pour la Lohnbuchhaltung, qui doit y aller
      expect(zielErreichbar(a.ziel, "lohn"), a.typ).toBe(true);
    }
    // et le predicat se tait hors session, comme `torWache` : aucun clic retire
    expect(zielErreichbar({ view: "loehne" }, null)).toBe(true);
    expect(zielErreichbar(null, "teamleiter")).toBe(true);
  });

  it("③ le Lohn voit nommément les trois vues qui manquaient", () => {
    for (const v of ["durchfuehrung", "unbest", "fuel"])
      expect(DISPO_ALLOW.lohn, v).toContain(v);
    // `plan` venait déjà de STATS_BASE — on le vérifie pour que la règle ⓪
    // ne devienne pas un clic mort si cette base changeait un jour.
    expect(DISPO_ALLOW.lohn).toContain("plan");
  });

  it("④ « vue ET bearbeitet » : le Lohn peut aussi ÉCRIRE la Durchführung", () => {
    expect(darfSchreiben("durchfuehrung", "lohn")).toBe(true);
  });

  it("⑤ voir n'est pas écrire — le reste des droits n'a pas bougé", () => {
    // Il voit les Bestätigungen (le Prüfassistent l'y envoie) sans pouvoir
    // répondre à la place d'un Mitarbeiter : ça reste l'Einsatzleitung.
    expect(darfSchreiben("bestaetigung", "lohn")).toBe(false);
  });
});
