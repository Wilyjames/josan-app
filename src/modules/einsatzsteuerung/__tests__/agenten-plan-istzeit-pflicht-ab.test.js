// ============================================================
//  03.09.2026 — PROPRIETAIRE TRANCHE (Q27) : L'IST-ZEIT DEVIENT OBLIGATOIRE POUR
//  L'ABSCHLUSS-AMPEL DU WOCHENPLAN, MAIS SEULEMENT A PARTIR DU 01.09.2026.
//
//  CE QUI L'A FAIT NAITRE. Q21 a tranche que LES HEURES DU PLAN NE COMPTENT
//  PAS COMME REEL. Le chip « Abschluss-Ampel » du Kasten (src/legacy/App.jsx,
//  PlanEdit) faisait exactement l'inverse : son `zeitenErfasst` valait le seul
//  controle de FORMAT de la case `uhrzeit` —
//  `/^\s*\d{1,2}[:.]\d{2}\s*-\s*\d{1,2}[:.]\d{2}\s*$/` — c'est-a-dire l'heure
//  PLANIFIEE, tapee avant la Schicht. Un « 07:00-15:00 » saisi le lundi
//  rendait l'Ampel verte le samedi sans qu'une seule heure reelle ait ete
//  declaree, et le point ROUGE d'`abschlussAmpel` — « Ist-Zeiten fehlen — die
//  Schicht zaehlt sonst 0 Stunden » — ne pouvait litteralement PAS se
//  declencher depuis cet ecran.
//
//  POURQUOI UNE DATE DE BASCULE, et pas un basculement sec. Rendre l'exigence
//  retroactive repeindrait en rouge toutes les semaines deja closes : des mois
//  de Schichten dont plus personne ne peut saisir l'Ist-Zeit, et dont la paie
//  est deja payee. Une Ampel rouge sur du passe irreparable n'apprend qu'une
//  chose : ignorer la couleur. ISTZEIT_PFLICHT_AB = "2026-09-01" — le premier
//  jour du mois en cours au moment de la decision, donc le premier mois entier
//  que la maison peut encore tenir.
//
//  CE QUI EST MESURE ICI :
//   ① la constante existe, elle est NOMMEE et exportee (elle se cite, elle ne
//     se devine pas dans une comparaison en ligne) ;
//   ② l'ecran l'applique : format seul avant la bascule, format + Ist-Zeit a
//     partir d'elle, avec la cle d'Einsatz de lib/woche.js ;
//   ③ le point rouge existe bien dans la logique pure qu'on declenche — sinon
//     on rendrait rouge sans dire pourquoi ;
//   ④ LA MESURE DE LA DECISION : semaine du 31.08 au 06.09.2026 — 1 jour a
//     l'ancienne regle, 6 a la neuve. Rien ne rougit avant septembre.
// ============================================================
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { abschlussAmpel, ISTZEIT_PFLICHT_AB } from "../../durchfuehrung/abschluss.js";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
// 03.09.2026 — LA CONSTANTE A DEMENAGE, ET CE BANC LA SUIT. Elle etait
// ecrite DEUX fois, mot pour mot (App.jsx et durchfuehrung/abschluss.js) ;
// la double declaration a ete refermee dans la vague de rejeu : la VERITE vit
// desormais dans le module qui juge l'Ist-Zeit, App.jsx la LIT et la
// re-exporte. Ce banc lisait le LITTERAL disparu d'App.jsx par regex — il
// mesurait donc `undefined` et rougissait sur une reparation. Il importe la
// constante a sa source unique, et verifie que l'ecran la re-exporte bien
// (c'est cela, desormais, qui prouve que les deux cotes disent la meme date).

describe("Q27 · la date de bascule de l'Ist-Zeit est DECLAREE", () => {
  it("① ISTZEIT_PFLICHT_AB vaut le 01.09.2026, et elle est nommee", () => {
    expect(ISTZEIT_PFLICHT_AB).toBe("2026-09-01");
    // UNE seule autorite, et l'ecran la re-exporte au lieu de la re-declarer :
    // deux litteraux pour une decision, c'est une divergence en attente.
    expect(APP).toContain("export { ISTZEIT_PFLICHT_AB };");
    expect(APP).toContain('import { abschlussAmpel, AMPEL_FARBE, AMPEL_WORT, ISTZEIT_PFLICHT_AB } from "../modules/durchfuehrung/abschluss.js";');
    expect(/export const ISTZEIT_PFLICHT_AB\s*=/.test(APP),
      "l'ecran ne redeclare plus la date de son cote").toBe(false);
    // La decision se lit AU-DESSUS de la constante : un chiffre nu se change
    // sans que personne ne sache ce qu'il tenait.
    expect(APP).toContain("PROPRIETAIRE TRANCHE (Q27) : LA DATE DE BASCULE DE L'IST-ZEIT");
  });
});

describe("Q27 · le chip du Kasten applique la bascule", () => {
  it("② l'ancien controle de format survit, et il ne SUFFIT plus apres la bascule", () => {
    // L'ancienne regle, mot pour mot — elle reste le controle des jours anterieurs.
    // audit planung 08.12 (fb5a30d51f, AUS planung:audit_fix_1208) : AN lit l'heure comme le champ (uhrzeitWieFeld) ;
    // AUS garde l'ancienne regle mot pour mot, epinglee ci-dessous derriere le ternaire.
    expect(APP).toContain("const formatOk=auditFix1208An()?(!!clean(D.uhrzeit)&&uhrzeitWieFeld(D.uhrzeit)):/^\\s*\\d{1,2}[:.]\\d{2}\\s*-\\s*\\d{1,2}[:.]\\d{2}\\s*$/.test(String(D.uhrzeit||\"\").replace(/[\\s(,/]+(?:ohne\\s*pause|p(?:ause)?\\s*[:=]?\\s*0+\\s*(?:min\\.?|[\\'′])?)\\s*\\)?\\s*$/i,\"\"));");   // hotfix 13.11 lohn ohne Pause, décision M4 (b) …hzvj : épingle réécrite DÉCLARÉE (le juge lit l heure sans le marqueur « ohne Pause / P0 »)
    // La bascule elle-meme, par la date du jour de la Schicht.
    expect(APP).toContain("const istPflicht=!!dd&&isoDay(dd)>=ISTZEIT_PFLICHT_AB;");
    // Et la composition : avant, le format seul ; a partir de la bascule, les deux.
    expect(APP).toContain("const zeitOk=istPflicht?(formatOk&&istAlleErfasst):formatOk;");
    // L'Ist-Zeit est lue dans la table `ist`, avec la cle d'Einsatz de
    // lib/woche.js (`${week.tag}_${bi}_${d}_${pi}`) — pas une cle inventee ici.
    expect(APP).toContain("const r=ist&&ist[`${week.tag}_${bi}_${d}_${pi}`];");
    expect(APP).toContain("return !!(r&&clean(r.von)&&clean(r.bis));});");
  });

  it("② le chip ne lit plus l'heure PLANIFIEE comme une heure reelle", () => {
    // La ligne d'avant — `const zeitOk=/…/.test(D.uhrzeit||"");` immediatement
    // suivie de l'appel a l'Ampel — n'existe plus.
    expect(APP).not.toContain(
      'const zeitOk=/^\\s*\\d{1,2}[:.]\\d{2}\\s*-\\s*\\d{1,2}[:.]\\d{2}\\s*$/.test(D.uhrzeit||"");\n              const am=abschlussAmpel({',
    );
  });

  it("③ le point rouge existe et se NOMME — une Ampel rouge sans motif ne dit rien", () => {
    const rot = abschlussAmpel({ durchgefuehrt: true, statusGesetzt: true, teamErfasst: true, zeitenErfasst: false });
    expect(rot.ampel).toBe("rot");
    expect(rot.abschliessbar).toBe(false);
    expect(rot.punkte.map((p) => p.was)).toContain("Ist-Zeiten fehlen — die Schicht zählt sonst 0 Stunden");
    // Et le meme etat, Ist-Zeit posee, redevient vert : la bascule n'ajoute
    // pas un rouge indelebile, elle ajoute une CONDITION qu'on peut remplir.
    const gruen = abschlussAmpel({ durchgefuehrt: true, statusGesetzt: true, teamErfasst: true, zeitenErfasst: true });
    expect(gruen.ampel).toBe("gruen");
  });
});

describe("Q27 · la mesure : la semaine du 31.08 au 06.09.2026", () => {
  // La regle de bascule, isolee de React : c'est exactement la comparaison
  // ecrite dans le chip (`isoDay(dd) >= ISTZEIT_PFLICHT_AB`).
  const pflichtAm = (iso) => iso >= ISTZEIT_PFLICHT_AB;
  const woche = ["2026-08-31", "2026-09-01", "2026-09-02", "2026-09-03", "2026-09-04", "2026-09-05", "2026-09-06"];

  it("④ 1 jour reste a l'ancienne regle, 6 passent a la neuve", () => {
    const alt = woche.filter((t) => !pflichtAm(t));
    const neu = woche.filter(pflichtAm);
    expect(alt).toEqual(["2026-08-31"]);
    expect(neu).toHaveLength(6);
  });

  it("④ rien ne rougit retroactivement avant septembre", () => {
    // Un jour d'aout sans aucune Ist-Zeit, mais au format valide : l'ancien
    // controle passe, donc l'Ampel ne rougit PAS pour ce motif.
    const formatOk = true, istErfasst = false;
    const zeitOkAugust = pflichtAm("2026-08-31") ? (formatOk && istErfasst) : formatOk;
    expect(zeitOkAugust).toBe(true);
    expect(abschlussAmpel({ durchgefuehrt: true, statusGesetzt: true, teamErfasst: true, zeitenErfasst: zeitOkAugust }).ampel)
      .toBe("gruen");
    // Le MEME jour, un jour plus tard : la Schicht n'est plus cloturable.
    const zeitOkSeptember = pflichtAm("2026-09-01") ? (formatOk && istErfasst) : formatOk;
    expect(zeitOkSeptember).toBe(false);
    expect(abschlussAmpel({ durchgefuehrt: true, statusGesetzt: true, teamErfasst: true, zeitenErfasst: zeitOkSeptember }).ampel)
      .toBe("rot");
  });
});
