// ============================================================
//  WORTLAUT 410 ① à ③ — LA VORBEREITUNG PREND LE DERNIER ÉTAT MODIFIÉ.
//  Et Wortlaut 449 — seul l'original de le propriétaire compte.
//
//  « c est le dernier etat modifier qui prime..et meme lorsqu on modifie un
//  materiel..la ligne dans bemerkung doit suivre » (le propriétaire, 07.10.2026).
//  « les template du leistungnacweis fait par le systeme lui meme dit etre
//  ignorer » (le propriétaire, 08.10.2026).
//
//  PREMIER ÉTAGE (UNITÉ) : fonctions pures. La forme de la date (schichtStand),
//  la date posée à l'écriture (planStand), la date de la correction
//  (objekt.zelleSetzen), la décision (lnwStand.letzterStand), le contenu case
//  par case (lnwStand.letzterStandInhalt), la dernière version déposée, et le
//  recalcul de la Checkliste et de la Kontrolle quand le plan change.
//  Le second étage vit dans data/repositories/__tests__ (la vraie porte du
//  plan contre un magasin versionné) et modules/ln/__tests__ (l'écran).
//
//  DONNÉES INVENTÉES : « Musterstrecke 410 », personnes « Muster ».
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock, packWeek, unpackWeek } from "../woche.js";
import { standNormalisieren, amVergleich } from "../schichtStand.js";
import { planStandStempeln, ohneStand, schichtSignatur } from "../planStand.js";
import { zelleSetzen, feldSetzen } from "../dokument/objekt.js";
import {
  letzterStand, letzterStandInhalt, abgelegteVorbereitung, planStand, korrekturStand,
  lnwOriginal, STAND_QUELLE, zeilenSchluessel, dokumentLetzterStand, STAND_AKTION,
} from "../lnwStand.js";
import { Z_ENTWURF, Z_GESENDET } from "../dokument/objekt.js";
import { checklisteGrappen, postfachDerGruppe, checklisteEntwurf } from "../checkliste.js";
import { kontrolleVorbereiten } from "../kontrolle.js";

const T0 = "2026-10-06T08:00:00.000Z";
const T1 = "2026-10-06T09:00:00.000Z";
const T2 = "2026-10-06T10:00:00.000Z";
const T3 = "2026-10-06T11:00:00.000Z";

function woche() {
  const b = emptyBlock();
  b.addr = "Musterweg 4, 99999 Musterstadt";
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({})) }];
  for (const d of [0, 1]) {
    b.titles[d] = "Musterstrecke 410";
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "Muster Bahn AG", anr: "A-MUSTER-410" };
    b.pers[0].perDay[d] = { gemeldet: "Zora Muster", funktion: "150 SA" };
  }
  b.mat = [{ tag: 0, name: "SH2 Scheibe", artikelId: "std-sh2-scheibe", menge: "6", einheit: "Stk" }];
  return { tag: "05.10-11.10.26", monday: new Date(2026, 9, 5).toISOString(), blocks: [b] };
}
const kopie = (x) => JSON.parse(JSON.stringify(x));

// ------------------------------------------------------------
describe("410 ① · la date d'une Schicht : sa forme, et son voyage dans la semaine stockée", () => {
  it("une date lisible passe, une date absente ou fausse rend `null` (jamais 1970)", () => {
    expect(standNormalisieren({ am: T1, von: "Planer Muster" })).toEqual({ am: T1, von: "Planer Muster" });
    expect(standNormalisieren({ am: T1 })).toEqual({ am: T1, von: null });
    expect(standNormalisieren({ am: "" })).toBeNull();
    expect(standNormalisieren({ am: "gestern" })).toBeNull();
    expect(standNormalisieren(null)).toBeNull();
    expect(amVergleich(T2, T1)).toBeGreaterThan(0);
    expect(amVergleich(null, T1)).toBeNull();
  });

  it("packWeek porte la date en index 16 et unpackWeek la rend ; une semaine sans date garde son volume", () => {
    const w = woche();
    const ohne = packWeek(w);
    expect(ohne.blocks[0].d[0].length, "aucune date : la case ne grandit pas").toBeLessThan(17);
    w.blocks[0].days[0].stand = { am: T1, von: "Planer Muster" };
    const mit = packWeek(w);
    expect(mit.blocks[0].d[0][16]).toEqual({ am: T1, von: "Planer Muster" });
    const zurueck = unpackWeek(mit);
    expect(zurueck.blocks[0].days[0].stand).toEqual({ am: T1, von: "Planer Muster" });
    expect(zurueck.blocks[0].days[1].stand, "la case non datée reste sans date").toBeUndefined();
    expect(zurueck.blocks[0].days[0].sid).toBe(w.blocks[0].days[0].sid);
  });
});

// ------------------------------------------------------------
describe("410 ① · la porte du plan date chaque Schicht qu'elle change, et seulement elle", () => {
  it("l'heure d'une Schicht change : elle seule reçoit la date et l'auteur", () => {
    const alt = unpackWeek(packWeek(woche()));
    const neu = kopie(alt);
    neu.blocks[0].days[1].uhrzeit = "06:00-14:00";
    const r = planStandStempeln(alt, neu, { jetzt: T1, von: "Planer Muster" });
    expect(r.woche.blocks[0].days[1].stand).toEqual({ am: T1, von: "Planer Muster" });
    expect(r.woche.blocks[0].days[0].stand).toBeUndefined();
    expect(r.geaendert).toEqual([alt.blocks[0].days[1].sid]);
  });

  it("une Schicht inchangée garde SA date, pas celle de l'écran", () => {
    const alt = unpackWeek(packWeek(woche()));
    alt.blocks[0].days[0].stand = { am: T0, von: "Planer Muster" };
    const neu = kopie(alt);
    neu.blocks[0].days[0].stand = { am: T3, von: "Faux" };   // l'écran n'est jamais cru
    neu.blocks[0].days[1].kunde = "Muster Netz AG";
    const r = planStandStempeln(alt, neu, { jetzt: T1, von: "Planer Muster" });
    expect(r.woche.blocks[0].days[0].stand).toEqual({ am: T0, von: "Planer Muster" });
    expect(r.woche.blocks[0].days[1].stand.am).toBe(T1);
  });

  it("personne, fonction et matériel du jour comptent ; le matériel d'un autre jour non", () => {
    const alt = unpackWeek(packWeek(woche()));
    const p = kopie(alt); p.blocks[0].pers[0].perDay[1].funktion = "200 ARB";
    expect(planStandStempeln(alt, p, { jetzt: T1 }).geaendert).toEqual([alt.blocks[0].days[1].sid]);
    const m = kopie(alt); m.blocks[0].mat[0].menge = "8";
    expect(planStandStempeln(alt, m, { jetzt: T1 }).geaendert, "le Sh2 est posé le lundi")
      .toEqual([alt.blocks[0].days[0].sid]);
  });

  it("le statut du matériel posé au jour (clause 413) est un changement de ce jour", () => {
    const alt = unpackWeek(packWeek(woche()));
    const neu = kopie(alt);
    neu.blocks[0].days[0].z = { lnw: { bemerkung: "Aufbau · Vorhaltung" } };
    const avant = schichtSignatur(alt.blocks[0], 0);
    expect(schichtSignatur(neu.blocks[0], 0)).not.toBe(avant);
    expect(planStandStempeln(alt, neu, { jetzt: T1 }).geaendert).toEqual([alt.blocks[0].days[0].sid]);
  });

  it("vider une Schicht est un changement daté ; une case neuve et vide ne l'est pas", () => {
    const alt = unpackWeek(packWeek(woche()));
    const neu = kopie(alt);
    neu.blocks[0].days[1].uhrzeit = ""; neu.blocks[0].pers[0].perDay[1] = {};
    const r = planStandStempeln(alt, neu, { jetzt: T1 });
    expect(r.woche.blocks[0].days[1].stand.am).toBe(T1);
    const frisch = kopie(alt); frisch.blocks.push(emptyBlock());
    const r2 = planStandStempeln(alt, frisch, { jetzt: T1 });
    expect(r2.woche.blocks[1].days.every((D) => !D.stand)).toBe(true);
  });

  it("sans semaine d'avant, rien n'est daté ni effacé : on ne sait pas ce qui a changé", () => {
    const neu = unpackWeek(packWeek(woche()));
    neu.blocks[0].days[0].stand = { am: T0, von: null };
    const r = planStandStempeln(null, neu, { jetzt: T1 });
    expect(r.geaendert).toEqual([]);
    expect(r.woche.blocks[0].days[0].stand).toEqual({ am: T0, von: null });
  });

  it("`ohneStand` retire les dates (fusion W2, jugement du droit) sans toucher au reste", () => {
    const w = unpackWeek(packWeek(woche()));
    w.blocks[0].days[0].stand = { am: T0, von: null };
    const o = ohneStand(w);
    expect(o.blocks[0].days[0].stand).toBeUndefined();
    expect(o.blocks[0].days[0].uhrzeit).toBe("07:00-15:00");
    expect(w.blocks[0].days[0].stand, "l'original n'est pas muté").toBeDefined();
  });
});

// ------------------------------------------------------------
describe("410 ① · chaque correction à la main porte sa date et son auteur", () => {
  const dok = () => ({
    id: "dok-410", vorlage: "LNW-FWD", zustand: "entwurf", unterschriften: [], verlauf: [],
    felder: {}, tabellen: { blatt1: [{ tagFwd: "Mo 05.10.", name: "ZORA MUSTER", bemerkungen: "6 x Sh2" }] },
  });

  it("zelleSetzen et feldSetzen avec un tampon : `quellen[feld].am`, `felder[n].am`", () => {
    const z = zelleSetzen(dok(), "blatt1", 0, "bemerkungen", "8 x Sh2", "befund", "ln-manager", { am: T1, von: "LN Muster" });
    expect(z.dokument.tabellen.blatt1[0].quellen.bemerkungen).toEqual({ schicht: "befund", herkunft: "ln-manager", am: T1, von: "LN Muster" });
    const f = feldSetzen(dok(), "baustelle", "Musterstrecke 410 Süd", "befund", "ln-manager", { am: T1, von: null });
    expect(f.dokument.felder.baustelle).toEqual({ wert: "Musterstrecke 410 Süd", schicht: "befund", herkunft: "ln-manager", am: T1, von: null });
  });

  it("sans tampon, la forme d'avant ne change pas (un appelant ancien ne fabrique pas de date)", () => {
    const z = zelleSetzen(dok(), "blatt1", 0, "bemerkungen", "8 x Sh2", "befund", "ln-manager");
    expect(z.dokument.tabellen.blatt1[0].quellen.bemerkungen).toEqual({ schicht: "befund", herkunft: "ln-manager" });
  });
});

// ------------------------------------------------------------
//  LA DÉCISION.
// ------------------------------------------------------------
const PERIODE = { von: "2026-10-05", bis: "2026-10-06" };
const staende = (am0, am1) => [
  { sid: "s0", datum: "2026-10-05", stand: am0 ? { am: am0, von: "Planer Muster" } : null, inhalt: true },
  { sid: "s1", datum: "2026-10-06", stand: am1 ? { am: am1, von: "Planer Muster" } : null, inhalt: true },
];
const abgelegt = ({ erstellt = T1, korrigiert = null, von = "LN Muster" } = {}) => ({
  id: "dok-410", vorlage: "LNW-FWD", version: 1, erstelltAm: erstellt, erstelltVon: "LN Muster",
  zeitraum: PERIODE, zustand: "entwurf",
  felder: {},
  tabellen: { blatt1: [
    { tagFwd: "Mo 05.10.", name: "ZORA MUSTER", bemerkungen: korrigiert ? "von Hand" : "6 x Sh2",
      ...(korrigiert ? { quellen: { bemerkungen: { schicht: "befund", herkunft: "ln-manager", ...(korrigiert === "ohne" ? {} : { am: korrigiert, von }) } } } : {}) },
    { leer: true },
  ] },
});

describe("410 ① · quelle source porte le dernier état, et quand", () => {
  it("rien de daté, rien de déposé : la source est absente, et dite absente", () => {
    const r = letzterStand({ planStaende: staende(null, null), periode: PERIODE, dokument: null });
    expect(r.quelle).toBeNull();
    expect(r.am).toBeNull();
    expect(r.plan.undatiert, "deux Schichten sans date, comptées, pas zéro").toBe(2);
  });

  it("sans Vorbereitung déposée : le plan, avec sa dernière date", () => {
    const r = letzterStand({ planStaende: staende(T0, T2), periode: PERIODE });
    expect([r.quelle, r.am, r.von]).toEqual([STAND_QUELLE.PLAN, T2, "Planer Muster"]);
  });

  it("le plan a changé APRÈS la Vorbereitung et sa correction : le plan prime, la Vorbereitung est dépassée", () => {
    const r = letzterStand({ planStaende: staende(T0, T3), periode: PERIODE, dokument: abgelegt({ korrigiert: T2 }) });
    expect([r.quelle, r.am, r.veraltet]).toEqual([STAND_QUELLE.PLAN, T3, true]);
  });

  it("la correction est plus récente que tout changement du plan : la correction prime", () => {
    const r = letzterStand({ planStaende: staende(T0, T0), periode: PERIODE, dokument: abgelegt({ korrigiert: T2 }) });
    expect([r.quelle, r.am, r.von, r.veraltet]).toEqual([STAND_QUELLE.KORREKTUR, T2, "LN Muster", false]);
  });

  it("déposée, jamais corrigée, plan inchangé depuis : la Vorbereitung déposée", () => {
    const r = letzterStand({ planStaende: staende(T0, T0), periode: PERIODE, dokument: abgelegt() });
    expect([r.quelle, r.am, r.veraltet]).toEqual([STAND_QUELLE.VORBEREITUNG, T1, false]);
  });

  it("le plan sans aucune date : « dépassée ? » reste INCONNU, jamais `false`", () => {
    const r = letzterStand({ planStaende: staende(null, null), periode: PERIODE, dokument: abgelegt() });
    expect(r.quelle).toBe(STAND_QUELLE.VORBEREITUNG);
    expect(r.veraltet).toBeNull();
  });

  it("une correction sans date (d'avant la clause) est comptée à part", () => {
    expect(korrekturStand(abgelegt({ korrigiert: "ohne" }))).toMatchObject({ bekannt: false, undatiert: 1 });
  });

  it("une Schicht hors du Zeitraum ne compte pas", () => {
    const p = planStand([...staende(T0, T0), { sid: "x", datum: "2026-10-20", stand: { am: T3 }, inhalt: true }], PERIODE);
    expect(p.am).toBe(T0);
  });
});

// ------------------------------------------------------------
describe("410 ② · case par case : la plus récente gagne, et la Bemerkung suit le matériel", () => {
  const ZEILEN = [{ datum: "2026-10-05", tagFwd: "Mo 05.10.", nameGross: "ZORA MUSTER" }];
  const entwurf = (bem) => ({
    vorlage: "LNW-FWD", zeitraum: PERIODE, felder: {},
    tabellen: { blatt1: [{ tagFwd: "Mo 05.10.", name: "ZORA MUSTER", bemerkungen: bem, frei: [] }, { leer: true }] },
    zuErgaenzen: [],
  });

  it("le matériel change au plan APRÈS la correction de la Bemerkung : la Bemerkung du plan revient", () => {
    const r = letzterStandInhalt({
      entwurf: entwurf("8 x Sh2"), zeilen: ZEILEN,
      dokument: abgelegt({ korrigiert: T1 }), planStaende: staende(T2, null),
    });
    expect(r.tabellen.blatt1[0].bemerkungen).toBe("8 x Sh2");
    expect(r.ueberholt.length).toBe(1);
    expect(r.behalten).toEqual([]);
  });

  it("la correction est faite APRÈS le changement du plan : elle reste, avec sa provenance et sa date", () => {
    const r = letzterStandInhalt({
      entwurf: entwurf("8 x Sh2"), zeilen: ZEILEN,
      dokument: abgelegt({ korrigiert: T3 }), planStaende: staende(T2, null),
    });
    expect(r.tabellen.blatt1[0].bemerkungen).toBe("von Hand");
    expect(r.tabellen.blatt1[0].quellen.bemerkungen).toMatchObject({ herkunft: "ln-manager", am: T3 });
    expect(r.behalten.length).toBe(1);
  });

  it("le jour se compare au jour : un changement du mardi n'écrase pas la correction du lundi", () => {
    const r = letzterStandInhalt({
      entwurf: entwurf("8 x Sh2"), zeilen: ZEILEN,
      dokument: abgelegt({ korrigiert: T1 }), planStaende: staende(T0, T3),
    });
    expect(r.tabellen.blatt1[0].bemerkungen).toBe("von Hand");
  });

  it("une ligne retrouvée par le jour et le nom, pas par sa position", () => {
    const e = entwurf("8 x Sh2");
    e.tabellen.blatt1.unshift({ tagFwd: "Mo 05.10.", name: "CEM MUSTER", bemerkungen: null, frei: ["bemerkungen"] });
    const r = letzterStandInhalt({ entwurf: e, zeilen: ZEILEN, dokument: abgelegt({ korrigiert: T3 }), planStaende: staende(T2, null) });
    expect(r.tabellen.blatt1[0].bemerkungen, "la ligne ajoutée n'hérite de rien").toBeNull();
    expect(r.tabellen.blatt1[1].bemerkungen).toBe("von Hand");
    expect(zeilenSchluessel({ leer: true })).toBeNull();
  });

  it("une correction sans date est gardée et comptée ; une ligne disparue du plan est dite, pas perdue en silence", () => {
    const sans = letzterStandInhalt({ entwurf: entwurf("8 x Sh2"), zeilen: ZEILEN, dokument: abgelegt({ korrigiert: "ohne" }), planStaende: staende(T2, null) });
    expect(sans.tabellen.blatt1[0].bemerkungen).toBe("von Hand");
    expect(sans.ohneDatum).toBe(1);
    const weg = entwurf("x"); weg.tabellen.blatt1[0].name = "ANNA MUSTER";
    const r = letzterStandInhalt({ entwurf: weg, zeilen: ZEILEN, dokument: abgelegt({ korrigiert: T3 }), planStaende: staende(T2, null) });
    expect(r.ohneZeile.length).toBe(1);
  });
});

// ------------------------------------------------------------
describe("Wortlaut 449 · seul l'original de le propriétaire est une source ou une cible", () => {
  it("les trois modèles relevés sortent sur un original ; un modèle du système n'en a pas", () => {
    expect(lnwOriginal("LNW-FWD")).toBe("lnw-fwd");
    expect(lnwOriginal("LNW-FSG")).toBe("lnw-fwd");
    expect(lnwOriginal("LNW-INFRAGO")).toBe("lnw-infrago");
    expect(lnwOriginal("LNW-SYSTEM")).toBeNull();
    expect(lnwOriginal("Baustellen-Checkliste"), "une Checkliste n'est pas un Leistungsnachweis").toBeNull();
    expect(lnwOriginal("")).toBeNull();
  });

  it("la DERNIÈRE version déposée sur l'original est prise ; une fiche sur un modèle du système est ignorée", () => {
    const v1 = { ...abgelegt(), id: "a", version: 1 };
    const v2 = { ...abgelegt(), id: "b", version: 2, erstelltAm: T2 };
    const sys = { ...abgelegt(), id: "c", version: 9, vorlage: "LNW-SYSTEM" };
    const ck = { ...abgelegt(), id: "d", version: 7, vorlage: "Baustellen-Checkliste" };
    expect(abgelegteVorbereitung([v1, v2, sys, ck], PERIODE).id).toBe("b");
    expect(abgelegteVorbereitung([sys], PERIODE)).toBeNull();
    expect(abgelegteVorbereitung(null, PERIODE)).toBeNull();
  });
});

// ------------------------------------------------------------
describe("410 ③ · la Checkliste et la Kontrolle se recalculent à chaque modification du plan", () => {
  const gruppe = (weeks) => checklisteGrappen({ weeks })[0];
  it("Checkliste : une quantité changée au plan change le SOLL de la fiche", () => {
    const a = woche();
    a.blocks[0].eigentum = { massnahme: "josan" };
    const b = kopie(a); b.blocks[0].mat[0].menge = "9";
    const soll = (w) => checklisteEntwurf(postfachDerGruppe([w], gruppe([w]), null), { akte: "AKTE-410" })
      .tabellen.a4.find((z) => /SH2/i.test(z.material)).soll;
    expect(soll(a)).toBe("6 Stk");
    expect(soll(b)).toBe("9 Stk");
  });

  it("Baustellen-Control : une heure changée au plan change la préparation", () => {
    const a = woche();
    const b = kopie(a); b.blocks[0].days[0].uhrzeit = "05:00-13:00";
    const ka = kontrolleVorbereiten({ week: a, bi: 0, tage: [0] });
    const kb = kontrolleVorbereiten({ week: b, bi: 0, tage: [0] });
    expect(ka.refus || null).toBeNull();
    expect(JSON.stringify(kb.entwurf || kb)).not.toBe(JSON.stringify(ka.entwurf || ka));
    expect(JSON.stringify(kb)).toContain("05:00");
  });
});

// ------------------------------------------------------------
describe("Wortlaut 452 · `dokumentLetzterStand`, la fonction unique des trois documents", () => {
  const ZEILEN = [{ datum: "2026-10-05", tagFwd: "Mo 05.10.", nameGross: "ZORA MUSTER" }];
  const entwurf = () => ({
    vorlage: "LNW-FWD", zeitraum: PERIODE, felder: {},
    tabellen: { blatt1: [{ tagFwd: "Mo 05.10.", name: "ZORA MUSTER", bemerkungen: "8 x Sh2", frei: [] }] },
    zuErgaenzen: [],
  });

  it("rien de déposé : « anlegen »", () => {
    const r = dokumentLetzterStand({ entwurf: entwurf(), planStaende: staende(T0, T0) });
    expect(r.aktion).toBe(STAND_AKTION.ANLEGEN);
    expect(r.stand.quelle).toBe(STAND_QUELLE.PLAN);
  });

  it("le plan a changé après la pièce : « nachziehen », avec le contenu du dernier état", () => {
    const d = { ...abgelegt({ korrigiert: T1 }), zustand: Z_ENTWURF };
    const r = dokumentLetzterStand({ entwurf: entwurf(), zeilen: ZEILEN, dokument: d, planStaende: staende(T2, null) });
    expect(r.aktion).toBe(STAND_AKTION.NACHZIEHEN);
    expect(r.inhalt.tabellen.blatt1[0].bemerkungen).toBe("8 x Sh2");
    expect(r.neueVersion).toBe(false);
  });

  it("une pièce déjà partie ou signée reste telle quelle : la suite se fait sur une version neuve", () => {
    const d = { ...abgelegt({ korrigiert: T1 }), zustand: Z_GESENDET };
    expect(dokumentLetzterStand({ entwurf: entwurf(), zeilen: ZEILEN, dokument: d, planStaende: staende(T2, null) }).neueVersion).toBe(true);
    const s = { ...abgelegt(), zustand: Z_ENTWURF, unterschriften: [{ zone: "sakra", name: "Zora Muster", zeit: T1, bild: "data:image/png;base64,AA" }] };
    expect(dokumentLetzterStand({ entwurf: entwurf(), dokument: s, planStaende: staende(T2, null) }).neueVersion).toBe(true);
  });

  it("la pièce porte le dernier état : « aktuell » ; le plan sans date : « unbekannt »", () => {
    const d = { ...abgelegt({ korrigiert: T3 }), zustand: Z_ENTWURF };
    expect(dokumentLetzterStand({ entwurf: entwurf(), dokument: d, planStaende: staende(T0, T0) }).aktion).toBe(STAND_AKTION.AKTUELL);
    expect(dokumentLetzterStand({ entwurf: entwurf(), dokument: d, planStaende: staende(null, null) }).aktion).toBe(STAND_AKTION.UNBEKANNT);
  });

  it("une autre forme de document (Checkliste, Kontrolle) passe sa clé de ligne et sa lecture du jour", () => {
    const dok = {
      id: "ck", vorlage: "Baustellen-Checkliste", erstelltAm: T0, zeitraum: PERIODE, zustand: Z_ENTWURF, felder: {},
      tabellen: { a4: [{ nr: "A.4.1", material: "SH2 Scheibe", ist: "5",
        quellen: { ist: { schicht: "befund", herkunft: "ln-manager", am: T3, von: "Muster" } } }] },
    };
    const neu = { zeitraum: PERIODE, felder: {}, zuErgaenzen: [],
      tabellen: { a4: [{ nr: "A.4.1", material: "FA Normal", ist: null }, { nr: "A.4.2", material: "SH2 Scheibe", ist: null }] } };
    const r = dokumentLetzterStand({
      entwurf: neu, dokument: dok, planStaende: staende(T1, T2),
      schluessel: (t, z) => (t === "a4" && z && z.material ? z.material : null),
    });
    // Le plan (T2) est plus ancien que la correction (T3) : la pièce est à jour.
    expect(r.aktion).toBe(STAND_AKTION.AKTUELL);
    const plusTard = dokumentLetzterStand({
      entwurf: neu, dokument: { ...dok, erstelltAm: T0 }, planStaende: [...staende(T1, T2), { sid: "s9", datum: "2026-10-06", stand: { am: "2026-10-06T12:00:00.000Z" }, inhalt: true }],
      schluessel: (t, z) => (t === "a4" && z && z.material ? z.material : null),
      tagVon: () => "2026-10-05",
    });
    expect(plusTard.aktion).toBe(STAND_AKTION.NACHZIEHEN);
    expect(plusTard.inhalt.tabellen.a4[1].ist, "retrouvée par sa clé, la correction du lundi (plus récente que lui) reste").toBe("5");
    expect(plusTard.inhalt.tabellen.a4[0].ist).toBeNull();
  });
});
