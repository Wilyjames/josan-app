// ===========================================================================
//  SIM5 O1 · LNVIEW : UNE SEULE AUTORITE POUR LE MOIS CLOS.
//  23.10.2026 — forme proposee par le lot B (ba4d8ff76), appliquee ici.
//
//  D OU CA VIENT. La couture de fusion sur la region LNView a ete tranchee en
//  faveur de mon cote (le lot B a mesure que SA branche est l ancienne : elle
//  porte encore `updateWeek(wi, …)`, donc prendre son cote reintroduirait le
//  defaut du plan vise par la PLACE — « un ReferenceError est bruyant ; une
//  semaine ecrite au mauvais endroit, non »).
//
//  MAIS LE CONFLIT A MONTRE UN TROU REEL DANS MON COTE. Chez moi, deux
//  gardes vivent cote a cote et chaque site doit appeler LES DEUX :
//  `lnMonatStop` (le mois central) puis `nurLesenStop` (la lecture seule).
//  Les sept sites existants le font, dans cet ordre. Mais un site FUTUR qui
//  n appellerait que `nurLesenStop` — le reflexe naturel — perdrait le mois
//  EN SILENCE. Une saisie dans un mois clos passerait, et personne ne le
//  verrait.
//
//  LE REMEDE EST D UNE LIGNE : `nurLesenStop` DELEGUE au mois au lieu de
//  rendre `false` nu. `lnMonatStop` est inchange au caractere pres, il est
//  seulement declare EN PREMIER, et les huit sites existants ne bougent pas.
//  L ordre des priorites ne change pas non plus : les sites consultent le
//  mois d abord, donc son « err » garde la main ; et quand un site est en
//  lecture seule, l avertissement de lecture seule passe devant — le mois
//  n a plus rien a decider, l ecran s arrete de toute facon.
// ===========================================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const APP = fs.readFileSync(path.resolve("src/legacy/App.jsx"), "utf8");
const LIGNE = (APP.split("\n")[14346] || "");
const LN_MONAT = 'const lnMonatStop=(r)=>{const motiv=zentralesMonatsUrteil(lnMonatVonTag(r&&r.d),lnMonatZu);if(motiv){toast(motiv,"err");return true;}return false;};';

/** Les deux gardes, construites a partir du TEXTE REEL de la ligne, avec des
 *  doublures. C est la seule facon de jouer le comportement sans importer
 *  App.jsx — et c est la ligne du fichier, pas une copie ecrite ici. */
function gardesDeLaLigne({ nurLesen, motifDuMois }) {
  const dits = [];
  const toast = (m, n) => { dits.push([String(m), n]); };
  const tt = (s) => s;
  const lesegrund = () => "nur lesen";
  const zentralesMonatsUrteil = () => motifDuMois;
  const lnMonatVonTag = (d) => d;
  const lnMonatZu = null;
  const fabrique = new Function(
    "nurLesen", "toast", "tt", "lesegrund", "zentralesMonatsUrteil", "lnMonatVonTag", "lnMonatZu",
    LIGNE + "\nreturn { nurLesenStop, lnMonatStop };");
  const g = fabrique(nurLesen, toast, tt, lesegrund, zentralesMonatsUrteil, lnMonatVonTag, lnMonatZu);
  return { ...g, dits };
}

describe("LNView : une seule autorite pour le mois clos", () => {
  it("① PREUVE DE LECTURE — les deux gardes sont sur cette ligne", () => {
    expect(LIGNE, "lnMonatStop est declare").toContain("const lnMonatStop=(r)=>{");
    expect(LIGNE, "nurLesenStop aussi").toContain("const nurLesenStop=(r)=>{");
    expect(LIGNE.indexOf("const lnMonatStop"), "et le mois est declare EN PREMIER")
      .toBeLessThan(LIGNE.indexOf("const nurLesenStop"));
  });

  it("② LA LECTURE SEULE DELEGUE AU MOIS — structurel, donc vrai pour les sites a venir", () => {
    expect(LIGNE, "plus de `return false` nu dans nurLesenStop")
      .toContain("if(!nurLesen)return lnMonatStop(r);");
    expect(LIGNE, "et surtout plus celui qui perdait le mois en silence")
      .not.toContain("if(!nurLesen)return false;");
  });

  it("③ LE MOIS EST INCHANGE AU CARACTERE PRES", () => {
    expect(LIGNE, "lnMonatStop n a pas ete retouche").toContain(LN_MONAT);
    expect((LIGNE.match(/const lnMonatStop=/g) || []).length, "et il n y en a qu un").toBe(1);
  });

  it("④ CLIQUET — une seule autorite du mois dans LNView", () => {
    //  La regle du mois ne doit etre ECRITE qu une fois : les sites la LISENT
    //  par lnMonatStop, ils ne la refont pas (faute n°97).
    const d = APP.indexOf("function LNView({");
    const lnview = APP.slice(d, APP.indexOf("\nfunction ", d + 1));
    expect(lnview, "la region LNView a bien ete bornee").toBeTruthy();
    expect(lnview.length, "bornee, pas tout le fichier").toBeLessThan(APP.length / 4);
    expect((lnview.match(/zentralesMonatsUrteil\(/g) || []).length,
      "la regle du mois n est calculee qu a UN endroit dans LNView").toBe(1);
    //  Les SEPT sites existants n ont pas bouge : ils appellent le mois
    //  d abord, donc son « err » garde la priorite. Plus la delegation neuve
    //  depuis nurLesenStop, cela fait huit appels. (La declaration,
    //  `const lnMonatStop=`, n est pas un appel et ne compte pas ici — ma
    //  premiere version de cette clause attendait neuf et s est trompee.)
    expect((lnview.match(/lnMonatStop\(/g) || []).length,
      "sept sites + la delegation").toBe(8);
    expect((lnview.match(/if\(lnMonatStop\(/g) || []).length,
      "dont sept en tete de site").toBe(7);
  });

  it("⑤ LE COMPORTEMENT, JOUE SUR LA LIGNE REELLE — six cas", () => {
    //  a) mois OUVERT, en ecriture : rien ne stoppe, rien ne parle.
    let g = gardesDeLaLigne({ nurLesen: false, motifDuMois: null });
    expect(g.nurLesenStop({ bi: 0, d: 1 }), "a) rien ne stoppe").toBe(false);
    expect(g.dits, "a) et rien n est dit").toEqual([]);

    //  b) mois CLOS, en ecriture : c est le GAIN — un site qui n appelle que
    //     nurLesenStop est protege, et il entend le motif du mois.
    g = gardesDeLaLigne({ nurLesen: false, motifDuMois: "Monat ist geschlossen" });
    expect(g.nurLesenStop({ bi: 0, d: 1 }), "b) le mois clos stoppe").toBe(true);
    expect(g.dits, "b) et il dit le motif, en rouge").toEqual([["Monat ist geschlossen", "err"]]);

    //  c) LECTURE SEULE, mois ouvert : l avertissement de lecture seule.
    g = gardesDeLaLigne({ nurLesen: true, motifDuMois: null });
    expect(g.nurLesenStop({ bi: 0, d: 1 }), "c) la lecture seule stoppe").toBe(true);
    expect(g.dits, "c) avec son avertissement").toEqual([["nur lesen", "warn"]]);

    //  d) LECTURE SEULE et mois clos : UN SEUL message, celui de la lecture
    //     seule — l ecran s arrete de toute facon, et deux voix pour un seul
    //     geste refuse seraient une de trop.
    g = gardesDeLaLigne({ nurLesen: true, motifDuMois: "Monat ist geschlossen" });
    expect(g.nurLesenStop({ bi: 0, d: 1 }), "d) ca stoppe").toBe(true);
    expect(g.dits.length, "d) et une seule voix parle").toBe(1);
    expect(g.dits[0][1], "d) celle de la lecture seule").toBe("warn");

    //  e) LE SITE APPARIE, mois clos : identique a avant le durcissement —
    //     le site consulte le mois d abord, son « err » garde la priorite et
    //     nurLesenStop n est jamais atteint.
    g = gardesDeLaLigne({ nurLesen: false, motifDuMois: "Monat ist geschlossen" });
    const site = (r) => { if (g.lnMonatStop(r)) return "mois"; if (g.nurLesenStop(r)) return "lesen"; return "passe"; };
    expect(site({ bi: 0, d: 1 }), "e) le mois tranche le premier").toBe("mois");
    expect(g.dits.length, "e) et il ne parle qu une fois").toBe(1);
    expect(g.dits[0][1], "e) en rouge").toBe("err");

    //  f) LE SITE APPARIE, mois ouvert : la delegation ajoute une evaluation
    //     de plus (pure), et AUCUN message.
    g = gardesDeLaLigne({ nurLesen: false, motifDuMois: null });
    const site2 = (r) => { if (g.lnMonatStop(r)) return "mois"; if (g.nurLesenStop(r)) return "lesen"; return "passe"; };
    expect(site2({ bi: 0, d: 1 }), "f) le geste passe").toBe("passe");
    expect(g.dits, "f) en silence").toEqual([]);
  });
});
