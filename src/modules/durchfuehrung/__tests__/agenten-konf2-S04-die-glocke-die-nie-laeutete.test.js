// ============================================================
//  BANC DE LA CONFIRMATION · S04 « Ist-Zeiten unter dem Regen »
//  (docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05-KONF2/S04.confirm.json)
//
//  L'ÉLÉMENT, MOT POUR MOT. Verdikt ROUGE, 3ᵉ ligne de `repariert` non lue :
//
//    « Taper un acteur P-KETTE dans "Gemeldet als" du Kasten pour ensuite
//      saisir une Ist-Zeit et lire la puce Differenz. […] non lue — 4 acteurs
//      essayes (P-KETTE-S75-ZEUGE, P-KETTE-S55-NOWAK, T14-MA-B,
//      P-KETTE-S15CONF), chacun REFUSE a l'ecran : toast "(nom) kann nicht
//      eingeplant werden — Bahnarzt-Untersuchung […] (fehlt)". »
//
//  ------------------------------------------------------------
//  CE QUE CE BANC N'EST PAS. Il ne rouvre PAS la porte du plan. Le refus
//  mesuré par le confirmateur est la règle de la maison — décision 13 du
//  05.09, « GARDER `auch_fehlend` : un dossier incomplet bloque planification
//  et paie ». Quatre témoins sans un seul Dokument Pflicht DOIVENT être
//  refusés, et rien ici n'allège cela d'un caractère.
//
//  CE QU'IL ÉTABLIT. En allant relire le scénario derrière la cellule non
//  lue, TROIS lignes de son tableau d'impact se sont révélées absentes du
//  code — pas non lues : ABSENTES. Verbatim, docs/AUTOPILOT/
//  SZENARIEN-100-TERRAIN.md, fiche S04 :
//
//    | Durchfuehrung  | 1 saisie, pas deux apres la panne | une seule entree,
//                       un seul horodatage |
//    | Notifications  | 1 cloche pour Nadine, 0 pour Ali  | « Abweichung
//                       Ist/Soll · Marek Nowak · +0:40 » ; Ali : rien |
//    | Verlauf        | 2 lignes | saisie (akteur Marek) puis decision
//                       (akteur Nadine) |
//
//  MESURE EN SOURCE, avant correction : `MaPlan#saveIst` (legacy/App.jsx)
//  faisait `setIst(…)` puis `toast(…)`, rien d'autre. Aucun `logEreignis` —
//  la ligne « saisie (akteur Marek) » n'a jamais existé. Aucun
//  `notificationsRepository.sende` hors de la branche du mois clos : la
//  recherche `Abweichung Ist|ist_abweichung|Ist/Soll` sur tout `src/` rendait
//  ZÉRO occurrence. Et le `ts` repartait à `new Date()` à chaque envoi : le
//  téléphone rallumé à 23:19 après la panne de 23:14 réécrivait la saisie de
//  23:12 — « un seul horodatage » perdu sur le bord que le scénario joue
//  exprès (« Les bords joues : (1) panne de telephone au milieu de l'envoi +
//  reconnexion »).
//
//  La réparation est À LA PORTE : `istMeldung` (durchfuehrung/differenz.js)
//  est pure et ne refait pas la règle de tolérance ; `saveIst` ne fait
//  qu'appliquer. Ce banc mesure la porte, puis vérifie que les deux gestes
//  d'écran la consomment.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { istMeldung, istAbweichung } from "../differenz.js";
import { AKTION_LABEL } from "../../verlauf/aktionen.js";

const APP = new URL("../../../legacy/App.jsx", import.meta.url);
// Les commentaires citent l'ancien état : on ne mesure que le CODE.
const appCode = () => readFileSync(APP, "utf8")
  .split(/\r?\n/).filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");

// La Schicht du scénario, mot pour mot : « Le plan disait 13:00–23:00. Le
// train de service a eu 40 minutes de retard : Ist 13:00–23:40 ».
const PLAN = { von: "13:00", bis: "23:00" };
const IST = { von: "13:00", bis: "23:40" };

describe("S04 · KONF2 — la saisie d'Ist-Zeit n'arrivait nulle part", () => {
  it("① la porte rend « +0:40 » sur les chiffres exacts du scénario, et la saisie est un fait NEUF", () => {
    const m = istMeldung({ vorher: null, plan: PLAN, ist: IST });
    expect(m.neu).toBe(true);
    expect(m.abw).toEqual({ minuten: 40, art: "mehr", text: "+0:40" });
    expect(m.vorherText).toBe(null);
    expect(m.nachherText).toBe("13:00–23:40");
  });

  it("② LE BORD DE LA PANNE : le téléphone rallumé renvoie la même saisie — ce n'est pas une seconde", () => {
    // 23:12 Marek envoie ; 23:14 la batterie meurt ; 23:19 il se reconnecte et
    // renvoie. « sa saisie doit etre la, UNE FOIS » — « une seule entree, un
    // seul horodatage ».
    const m = istMeldung({ vorher: { von: "13:00", bis: "23:40", ts: "2026-09-10T21:12:00.000Z" },
      plan: PLAN, ist: IST });
    expect(m.neu).toBe(false);
    // La différence reste lisible : ne rien réécrire n'est pas ne rien savoir.
    expect(m.abw.text).toBe("+0:40");
  });

  it("③ une VRAIE correction reste un fait neuf, et le journal sait dire d'où elle vient", () => {
    const m = istMeldung({ vorher: { von: "13:00", bis: "23:40" },
      plan: PLAN, ist: { von: "13:00", bis: "23:55" } });
    expect(m.neu).toBe(true);
    expect(m.vorherText).toBe("13:00–23:40");
    expect(m.nachherText).toBe("13:00–23:55");
    expect(m.abw.text).toBe("+0:55");
  });

  it("④ AUCUN « ±0:00 » INVENTÉ : une saisie à moitié faite n'annonce pas d'écart (P4)", () => {
    const m = istMeldung({ vorher: null, plan: PLAN, ist: { von: "13:00", bis: "" } });
    expect(m.abw).toBe(null);
    expect(m.nachherText).toBe("13:00–—");
    // …et un plan sans heures ne fabrique pas non plus de différence.
    expect(istMeldung({ plan: {}, ist: IST }).abw).toBe(null);
  });

  it("⑤ la nuit tient : 21:00→05:00 constaté 21:00→04:30 vaut −0:30, jamais −16 h", () => {
    const m = istMeldung({ plan: { von: "21:00", bis: "05:00" },
      ist: { von: "21:00", bis: "04:30" } });
    expect(m.abw.text).toBe("-0:30");
    expect(m.abw.minuten).toBe(-30);
    // La porte ne recalcule rien qu'`istAbweichung` ne dise déjà : une seule
    // soustraction dans la maison.
    expect(m.abw).toEqual(istAbweichung({ plan: { von: "21:00", bis: "05:00" },
      ist: { von: "21:00", bis: "04:30" } }));
  });

  it("⑥ la porte ne tombe sur rien — ni `undefined`, ni objet nul", () => {
    expect(istMeldung().neu).toBe(false);          // "" === "" : rien n'a bougé
    expect(istMeldung().abw).toBe(null);
    expect(istMeldung({ vorher: null, plan: null, ist: null }).abw).toBe(null);
  });

  it("⑦ L'ÉCRAN CONSOMME LA PORTE : `saveIst` écrit le Verlauf, et seulement sur un fait neuf", () => {
    const src = appCode();
    expect(src).toContain("istMeldung");
    expect(src).toMatch(/const meldung=istMeldung\(\{vorher:ist\[e\.id\]/);
    expect(src).toMatch(/if\(meldung\.neu\)\{/);
    // La ligne « saisie (akteur Marek) » du tableau d'impact.
    expect(src).toMatch(/aktion:"ist_gemeldet",akteur:name/);
    expect(src).toMatch(/domaene:"durchfuehrung",aktion:"ist_gemeldet"/);
    // …et son libellé, sans quoi le Verlauf rendrait la clef nue hors de tt()
    // pour les six langues (K-1676 ①, balayage du dépôt).
    expect(AKTION_LABEL.ist_gemeldet).toBe("Ist-Zeit gemeldet");
  });

  it("⑧ LA CLOCHE DE NADINE EXISTE — et elle ne peut pas tomber chez Ali", () => {
    const src = appCode();
    expect(src).toContain('typ:"ist_abweichung"');
    // Adressée à la BOÎTE DE LA DISPOSITION. Ali est un `ma:` : la cloche ne
    // connaît pas son adresse, donc « 0 pour Ali » n'est pas une précaution,
    // c'est une impossibilité.
    const glocke = src.slice(src.indexOf('typ:"ist_abweichung"') - 300,
      src.indexOf('typ:"ist_abweichung"') + 400);
    expect(glocke).toContain('an:"dispo:einsatzleiter"');
    expect(glocke).not.toMatch(/an:\s*[`"']ma:/);
    // Un id FIXE par Einsatz : `sende` garde alors l'entrée d'origine et sa
    // date quand la même chose est renvoyée (notifications/repository.js,
    // « réémettre à l'identique n'est pas émettre ») — la reconnexion après
    // la panne ne fait pas une seconde cloche.
    expect(glocke).toContain("id:`ist-abweichung:${e.id}`");
    // Elle ne sonne QUE hors tolérance : `st` reste la règle d'avant, et elle
    // n'est pas recopiée dans la porte pure.
    expect(src).toMatch(/if\(st!=="ok"\)notificationsRepository\.sende/);
    expect(readFileSync(new URL("../differenz.js", import.meta.url), "utf8"))
      .not.toContain("toleranz");
  });

  it("⑨ le texte de la cloche est COMPOSÉ de clefs déjà traduites — aucune clef neuve", () => {
    const src = appCode();
    // « Abweichung Ist/Soll » n'existe pas comme clef ; ses trois morceaux, si.
    expect(src).toContain('titel:`${tt("Abweichung")} ${tt("Ist")}/${tt("Soll")}`');
    const i18n = readFileSync(new URL("../../../i18n.auto.js", import.meta.url), "utf8");
    for (const k of ['"Abweichung"', '"Ist"', '"Soll"']) expect(i18n).toContain(k);
    expect(i18n).not.toContain('"Abweichung Ist/Soll"');
  });

  it("⑩ le Soll ne bouge pas : la porte ne rend AUCUN chemin d'écriture vers le plan", () => {
    // « Wochenplan | le Soll ne bouge PAS | reste 13:00–23:00 — l'Ist ne
    // reecrit jamais le Soll ». La porte est pure : elle ne reçoit que des
    // valeurs et n'en rend que des valeurs.
    const gelesen = istMeldung({ vorher: null, plan: PLAN, ist: IST });
    expect(PLAN).toEqual({ von: "13:00", bis: "23:00" });
    expect(IST).toEqual({ von: "13:00", bis: "23:40" });
    expect(Object.keys(gelesen).sort()).toEqual(["abw", "nachherText", "neu", "vorherText"]);
  });
});
