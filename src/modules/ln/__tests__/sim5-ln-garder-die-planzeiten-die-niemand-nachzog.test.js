// ============================================================
//  23.10.2026 · SIM5 lot A — ÉTAPE (6) « LN GARDER ».
//
//  LE POINT, TEL QU'IL M'EST ROUTÉ : « la Vorbereitung part avec les
//  Planzeiten, puis les Istzeiten corrigent. »
//
//  LA MESURE D'ABORD, sur `a751e1457`, avant toute pose. Ce banc commence par
//  établir ce qui EXISTE déjà — et beaucoup existe :
//
//   · `lnwZeile` marque la ligne `geplant` quand aucun relevé n'est
//     exploitable, et garde les heures du PLAN (`lib/lnw.js` l.373, l.457) ;
//   · dès qu'un relevé l'est (`st === "ok"`), la marque tombe et les heures
//     deviennent celles du relevé — `istEinsatz`, la MÊME fonction que la paie ;
//   · Wortlaut 514 : la porte `lnwDarfZumKunden` AVERTIT avec le compte et ne
//     refuse jamais (`ok: true` toujours) ;
//   · Wortlaut 410/452 : `dokumentLetzterStand` compare la pièce déposée aux
//     dates du plan et dit « auf den letzten Stand bringen » quand le plan a
//     bougé après elle.
//
//  LE TROU, LUI, EST À L'ENDROIT EXACT DE LA PROMESSE DE L'ÉCRAN. La maison
//  écrit elle-même, dans `PLANZEITEN_TEXT.folge` :
//
//      « Sobald die Sakra die Ist-Zeiten bestätigt hat, stehen sie im
//        Nachweis. »
//
//  Deux faits mesurés ci-dessous font que cette phrase ne tient PAS pour une
//  Vorbereitung DÉJÀ DÉPOSÉE :
//
//   ① `STAND_QUELLE` ne connaît que trois sources — `plan`, `korrektur`,
//      `vorbereitung`. L'arrivée d'une Istzeit n'est PAS une date comparée :
//      une Vorbereitung déposée après le dernier changement du plan n'est
//      jamais dite dépassée, même quand le relevé est arrivé depuis.
//   ② la ligne FIGÉE du document (`zeileFuerTabelle`) garde `von`/`bis` mais
//      NI `geplant` NI `marke` : le document conserve des heures de plan sans
//      plus dire qu'elles viennent du plan.
//
//  Donc : le LN GARDE — et c'est juste, 514 l'a voulu — mais il garde en
//  silence, et personne n'est prévenu quand le relevé promis est arrivé.
//
//  DONNÉES INVENTÉES : « Musterstrecke LNG », personnes « Muster ».
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  lnwZeile, lnwDarfZumKunden, lnwVorbereiten, planzeitenHinweis,
  PLANZEITEN_TEXT, PLANZEITEN_STUFE,
} from "../../../lib/lnw.js";
import { STAND_QUELLE, STAND_TEXT, letzterStand, dokumentLetzterStand } from "../../../lib/lnwStand.js";
import { istEinsatz } from "../../../lib/lohn.js";
import { kundeEntscheidung } from "../../../lib/kunden.js";

// Le Kunde se LIT par la porte de la maison, jamais fabriqué à la main :
// `lnwVorbereiten` refuse « kein_muster » sans un `lnwTyp` reconnu, et c'est
// `kundeEntscheidung` qui le pose. Premier instrument corrigé de ce banc.
const SD = { mitarbeiter: [{ id: "ma-lng", name: "Zora Musterfall", tel: "" }] };
const KUNDE = kundeEntscheidung(SD, "InfraGO").kunde;
const einsatz = (tag, over = {}) => ({
  id: "LNG-" + tag, sid: "s-lng-" + tag, name: "Zora Musterfall", funktion: "150 SA",
  zweitfunktion: "", status: "", tag, weekTag: "19.10-25.10.26", block: 0,
  datum: "2026-10-2" + tag, von: "07:00", bis: "15:00", uhrzeit: "07:00-15:00",
  pause: 30, baustelle: "Musterstrecke LNG", kunde: "InfraGO", anr: "A-MUSTER-LNG",
  ...over,
});

// Un relevé EXPLOITABLE au sens de la maison, et son horodatage.
const istOk = (ts) => ({ von: "06:30", bis: "16:00", st: "ok", ts });

describe("LN garder ① · CE QUI EXISTE DÉJÀ — mesuré avant toute pose", () => {
  it("sans relevé exploitable, la ligne est marquée `geplant` et garde les heures DU PLAN", () => {
    const { zeile } = lnwZeile(einsatz(1), { kunde: KUNDE, ist: null });
    expect(zeile.geplant, "la marque est posée").toBe(true);
    expect(zeile.marke, "et elle est écrite pour le lecteur").toContain("geplant");
    expect([zeile.von, zeile.bis], "les heures sont celles du plan").toEqual(["07:00", "15:00"]);
  });

  it("dès qu'un relevé est exploitable, la marque tombe et les heures sont celles du RELEVÉ", () => {
    const e = einsatz(1);
    const { zeile } = lnwZeile(e, { kunde: KUNDE, ist: { [e.id]: istOk("2026-10-22T18:00:00.000Z") } });
    expect(zeile.geplant, "plus rien de planifié").toBe(false);
    // `marke` vaut `null` quand il n'y a rien à marquer — le fichier le dit
    // l.457-463. Deuxième instrument corrigé : on ne cherche pas une sous-chaîne
    // dans une absence, on constate l'absence.
    expect(zeile.marke, "et plus de marque du tout").toBe(null);
    expect([zeile.von, zeile.bis], "le relevé a corrigé").toEqual(["06:30", "16:00"]);
    // Une seule question, posée une fois (leçon n°275) : c'est `istEinsatz`,
    // la MÊME fonction que la paie, qui juge « exploitable ».
    expect(istEinsatz(e, istOk("x")).ist).toBe(true);
    expect(istEinsatz(e, { von: "06:30", bis: "16:00", st: "offen" }).ist, "un relevé non validé ne corrige rien").toBe(false);
  });

  it("Wortlaut 514 : la porte AVERTIT avec le compte et ne refuse JAMAIS", () => {
    const r = lnwDarfZumKunden([{ geplant: true }, { geplant: true }, { geplant: false }]);
    expect(r.ok, "jamais un refus").toBe(true);
    expect(r.stufe).toBe(PLANZEITEN_STUFE.WARNEN);
    expect(r.betroffen).toBe(2);
    expect(lnwDarfZumKunden([{ geplant: false }]).stufe).toBe(PLANZEITEN_STUFE.FREI);
    // ET LA MAISON PROMET, à l'écran, ce qui va se passer ensuite :
    expect(PLANZEITEN_TEXT.folge)
      .toBe("Sobald die Sakra die Ist-Zeiten bestätigt hat, stehen sie im Nachweis.");
    expect(planzeitenHinweis(2).lang).toContain(PLANZEITEN_TEXT.folge);
  });

  it("Wortlaut 410/452 : quand le PLAN bouge après le dépôt, l'écran le dit", () => {
    const dok = {
      id: "dok-lng", vorlage: "LNW-INFRAGO", version: 1, zustand: "Entwurf",
      erstelltAm: "2026-10-22T09:00:00.000Z", erstelltVon: "LN Muster",
      zeitraum: { von: "2026-10-21", bis: "2026-10-22" }, felder: {}, tabellen: { blatt1: [] },
    };
    const apres = letzterStand({
      planStaende: [{ sid: "s-lng-1", datum: "2026-10-21", stand: { am: "2026-10-22T11:00:00.000Z", von: "Planer Muster" }, inhalt: true }],
      periode: dok.zeitraum, dokument: dok,
    });
    expect(apres.veraltet, "le plan a bougé après le dépôt").toBe(true);
    expect(apres.quelle).toBe(STAND_QUELLE.PLAN);
    expect(STAND_TEXT.veraltet).toBe("Der Wochenplan wurde nach der abgelegten Vorbereitung geändert.");
  });
});

describe("LN garder ② · LE TROU, MESURÉ À L'ENDROIT DE LA PROMESSE", () => {
  const DOK = {
    id: "dok-lng", vorlage: "LNW-INFRAGO", version: 1, zustand: "Entwurf",
    erstelltAm: "2026-10-22T09:00:00.000Z", erstelltVon: "LN Muster",
    zeitraum: { von: "2026-10-21", bis: "2026-10-22" }, felder: {}, tabellen: { blatt1: [] },
  };
  // Le plan n'a PAS bougé après le dépôt : son dernier changement précède.
  const PLAN_AVANT = [{ sid: "s-lng-1", datum: "2026-10-21", stand: { am: "2026-10-20T08:00:00.000Z", von: "Planer Muster" }, inhalt: true }];

  it("① l'arrivée d'une Istzeit n'est PAS une source d'état — trois sources, et aucune n'est elle", () => {
    expect(Object.values(STAND_QUELLE).sort()).toEqual(["korrektur", "plan", "vorbereitung"]);
    expect(Object.keys(STAND_TEXT)).not.toContain("ist");
    expect(JSON.stringify(STAND_TEXT).toLowerCase()).not.toContain("ist-zeit");
  });

  it("② donc une Vorbereitung déposée n'est JAMAIS dite dépassée par un relevé arrivé depuis", () => {
    const r = letzterStand({ planStaende: PLAN_AVANT, periode: DOK.zeitraum, dokument: DOK });
    expect(r.veraltet, "rien ne dit que la pièce est en retard").toBeFalsy();
    // Et la décision au niveau du document ne demande aucun rattrapage.
    const d = dokumentLetzterStand({
      entwurf: { zeitraum: DOK.zeitraum, felder: {}, tabellen: { blatt1: [] } },
      zeilen: [], dokument: DOK, planStaende: PLAN_AVANT, periode: DOK.zeitraum,
    });
    expect(d.aktion === "nachziehen", "aucun « auf den letzten Stand bringen »").toBe(false);
    // Pourtant le relevé EST là, et il est exploitable, et il est postérieur.
    expect(istEinsatz(einsatz(1), istOk("2026-10-22T18:00:00.000Z")).ist).toBe(true);
  });

  it("③ et la ligne FIGÉE du document ne dit plus que ses heures venaient du plan", () => {
    const v = lnwVorbereiten({
      kunde: KUNDE, einsaetze: [einsatz(1), einsatz(2)], ist: null,
      kopf: { baustelle: "Musterstrecke LNG" },
    });
    expect(v.refus, "aucun refus : le Kunde est reconnu").toBe(null);
    const vb = (v.vorbereitungen || [])[0];
    expect(vb, "une préparation est bien composée").toBeTruthy();
    // La ligne VIVANTE porte la marque…
    expect(vb.zeilen.some((z) => z.geplant), "la ligne vivante est marquée").toBe(true);
    // …mais AUCUNE table figée du brouillon ne porte `geplant` ni `marke`.
    const figees = Object.values(vb.entwurf.tabellen || {}).flat().filter((x) => x && !x.leer);
    expect(figees.length, "il y a bien des lignes figées").toBeGreaterThan(0);
    for (const f of figees) {
      expect(Object.keys(f), "la ligne figée ne porte pas `geplant`").not.toContain("geplant");
      expect(Object.keys(f), "ni `marke`").not.toContain("marke");
    }
    // Les heures du plan, elles, sont bien figées : le LN GARDE.
    expect(figees.some((f) => f.von === "07:00" && f.bis === "15:00"), "les heures du plan sont gardées").toBe(true);
  });
});

// ============================================================
//  ROUGE D'ABORD — ce que « LN garder » demande, et qui n'existe pas encore.
//
//  Le remède ne touche NI le calcul NI la porte 514 : le document garde ses
//  Planzeiten, comme Wilfrid l'a voulu. Il ajoute UNE phrase, à l'endroit où
//  la maison a déjà promis quelque chose : la Vorbereitung déposée porte des
//  heures de plan, et le relevé promis EST ARRIVÉ DEPUIS — on peut la mettre
//  au dernier état.
//
//  Il vit dans `src/modules/ln`, dans un fichier NEUF : `LnwVorbereitung.jsx`
//  est cité 2731 fois par numéro de ligne dans `docs`, et `LnwTab.jsx` 1008
//  fois. Rien ne s'y insère.
// ============================================================
describe("LN garder ③ · LA PHRASE QUI MANQUE, exigée ici avant d'être écrite", () => {
  const mod = async () => import("../planzeitStand.js");
  const DOK = {
    id: "dok-lng", erstelltAm: "2026-10-22T09:00:00.000Z",
    zeitraum: { von: "2026-10-21", bis: "2026-10-22" },
  };
  const ZEILEN = [
    { id: "LNG-1", datum: "2026-10-21", geplant: true },
    { id: "LNG-2", datum: "2026-10-22", geplant: true },
  ];

  it("④ un relevé exploitable ARRIVÉ APRÈS le dépôt est compté, et son jour est nommé", async () => {
    const { istNachAblage } = await mod();
    const r = istNachAblage({
      zeilen: ZEILEN, dokument: DOK,
      ist: { "LNG-1": istOk("2026-10-22T18:00:00.000Z") },
    });
    expect(r.bekannt).toBe(true);
    expect(r.betroffen).toBe(1);
    expect(r.tage).toEqual(["2026-10-21"]);
    expect(r.seit).toBe("2026-10-22T18:00:00.000Z");
  });

  it("⑤ un relevé D'AVANT le dépôt ne compte pas : il était déjà dans la pièce", async () => {
    const { istNachAblage } = await mod();
    const r = istNachAblage({
      zeilen: ZEILEN, dokument: DOK,
      ist: { "LNG-1": istOk("2026-10-21T06:00:00.000Z") },
    });
    expect(r.betroffen, "antérieur au dépôt").toBe(0);
    expect(r.tage).toEqual([]);
  });

  it("⑥ un relevé NON VALIDÉ ne compte pas — c'est `istEinsatz` qui juge, pas moi", async () => {
    const { istNachAblage } = await mod();
    const r = istNachAblage({
      zeilen: ZEILEN, dokument: DOK,
      ist: { "LNG-1": { von: "06:30", bis: "16:00", st: "offen", ts: "2026-10-22T18:00:00.000Z" } },
    });
    expect(r.betroffen).toBe(0);
  });

  it("⑦ un relevé SANS DATE se dit à part, et ne se compte JAMAIS comme « arrivé depuis »", async () => {
    const { istNachAblage } = await mod();
    const r = istNachAblage({
      zeilen: ZEILEN, dokument: DOK,
      ist: { "LNG-1": { von: "06:30", bis: "16:00", st: "ok" } },
    });
    // Sans `ts`, on ne SAIT pas s'il est arrivé après : l'affirmer serait faux.
    expect(r.betroffen, "jamais compté comme postérieur").toBe(0);
    expect(r.ohneDatum, "mais jamais perdu non plus").toBe(1);
  });

  it("⑧ sans pièce déposée, il n'y a rien à dire — et le module se taît", async () => {
    const { istNachAblage } = await mod();
    const r = istNachAblage({ zeilen: ZEILEN, dokument: null, ist: { "LNG-1": istOk("2026-10-22T18:00:00.000Z") } });
    expect(r.bekannt).toBe(false);
    expect(r.betroffen).toBe(0);
  });

  it("⑨ un jour HORS de la période de la pièce ne la concerne pas", async () => {
    const { istNachAblage } = await mod();
    const r = istNachAblage({
      zeilen: [{ id: "LNG-9", datum: "2026-11-02", geplant: true }], dokument: DOK,
      ist: { "LNG-9": istOk("2026-10-22T18:00:00.000Z") },
    });
    expect(r.betroffen).toBe(0);
  });

  it("⑩ la phrase ne juge rien et ne change rien : elle dit l'état et ce qu'on peut faire", async () => {
    const { istNachAblageHinweis, IST_NACH_ABLAGE_TEXT } = await mod();
    const h = istNachAblageHinweis({ betroffen: 2, ohneDatum: 0 });
    expect(h.kurz).toBe("2 " + IST_NACH_ABLAGE_TEXT.mehrere);
    expect(h.lang, "elle dit ce qu'on peut faire").toContain(IST_NACH_ABLAGE_TEXT.folge);
    expect(istNachAblageHinweis({ betroffen: 1, ohneDatum: 0 }).kurz).toBe("1 " + IST_NACH_ABLAGE_TEXT.eine);
    expect(istNachAblageHinweis({ betroffen: 0, ohneDatum: 0 }), "rien à dire, rien de dit").toBe(null);
    // La pièce GARDE ses Planzeiten : aucune phrase ne dit le contraire.
    expect(JSON.stringify(IST_NACH_ABLAGE_TEXT)).toContain("behält");
  });

  it("⑪ les quatre phrases existent dans les CINQ langues, le jour même", async () => {
    const { IST_NACH_ABLAGE_TEXT } = await mod();
    const I18N = readFileSync(new URL("../../../i18n.auto.js", import.meta.url), "utf8");
    for (const phrase of Object.values(IST_NACH_ABLAGE_TEXT)) {
      const n = (I18N.match(new RegExp(phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g")) || []).length;
      expect(n, "fr, en, tr, pl, ro — une fois par bloc : " + phrase).toBe(5);
    }
  });

  it("⑫ et LnwVorbereitung.jsx NE BOUGE PAS D'UNE LIGNE — l'invariant, gardé ici", () => {
    // POURQUOI CE CAS EXISTE. Cet écran est cité PAR NUMÉRO DE LIGNE 2731 fois
    // dans `docs` (et `LnwTab.jsx` 1008 fois) : y insérer une ligne périmerait
    // silencieusement toutes ces citations — aucun rouge ne se lèverait, et
    // chaque lecteur qui suit une citation atterrirait à côté. Le calcul vit
    // donc dans `../planzeitStand.js`, le rendu dans
    // `../components/IstNachAblageHinweis.jsx`, et ici seules DEUX fins de
    // ligne existantes se sont allongées.
    const VUE = readFileSync(new URL("../components/LnwVorbereitung.jsx", import.meta.url), "utf8");
    expect(VUE.split("\n").length, "le nombre de lignes de LnwVorbereitung.jsx").toBe(528);
    const l = VUE.split("\n");
    expect(l[43], "l.44 — l'import, en fin de ligne existante").toContain("IstNachAblageHinweis");
    expect(l[43], "et la ligne d'origine est intacte devant lui").toContain("import { lnwVorbereiten, lnwEmpfaenger,");
    expect(l[446], "l.447 — le rendu, en fin de la ligne qui ferme le bloc du 514")
      .toMatch(/^\s*<\/p>\}<IstNachAblageHinweis zeilen=\{v\.zeilen\} ist=\{ist\} dokument=\{schon\} \/>/);
    // Et le rendu est bien VOISIN de la promesse du 514, pas ailleurs.
    expect(l[445], "la ligne juste avant porte la phrase du 514").toContain("planzeitenHinweis(v.zumKunden.betroffen, tt).lang");
  });
});
