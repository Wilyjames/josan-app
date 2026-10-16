// ============================================================
//  SMART v2 · LOT B — LA LAGE DE CHAQUE PROFIL (concept V2 §2.3 ; clause 384,
//  réponse 1 « Écran d'arrivée » et réponse 2 « Groupe SMART » ; clause 385).
//
//  Quatre promesses :
//   ① la Lage est l'écran d'arrivée de chaque profil de disposition, et son
//      écran de métier reste déclaré et atteignable ;
//   ② les horizons rangent les tâches par leur date (passé et aujourd'hui
//      ensemble, la semaine, le mois, sans date) ;
//   ③ les sept dimensions portent chacune un compte OU le mot de ce qui leur
//      manque, jamais zéro pour une source absente ;
//   ④ le livre des ordres se lit en trois états.
// ============================================================
import { describe, it, expect } from "vitest";
import { lageFuer, horizontVon, HORIZONT, HORIZONTE, OHNE_ZAHL } from "../lage.js";
import { DIMENSION, DIMENSION_IDS } from "../dimensionen.js";
import { DISPO_ALLOW, startAnsicht, metierAnsicht, LAGE_ANSICHT, ansichtenVon, istProfil } from "../../roles.js";

const JETZT = "2026-10-07T08:00:00.000Z";
const PROFILE = Object.keys(DISPO_ALLOW).filter(istProfil);

function welt() {
  return {
    jetzt: JETZT,
    einweisungFehlt: [
      { sid: "s1", baustelle: "Hanau", tag: "2026-10-07", name: "Adel Muster" },
      { sid: "s2", baustelle: "Kandel", tag: "2026-10-10", name: "Stefan Beispiel" },
      { sid: "s3", baustelle: "Mainz", tag: "2026-10-28", name: "Malik Probe" },
    ],
    nachweisLaeuftAb: [
      { name: "Ion Test", dokument: "Ausweis", ablauf: "2026-10-11", baustelle: "Kandel", tag: "2026-10-13", sid: "s4" },
    ],
    nkWirksamkeitOffen: [],
  };
}

describe("① la Lage est l'écran d'arrivée, le métier reste atteignable", () => {
  it("chaque profil de disposition entre par la Lage", () => {
    for (const p of PROFILE) {
      expect(startAnsicht(p), p).toBe(LAGE_ANSICHT);
      expect(ansichtenVon(p), p).toContain(LAGE_ANSICHT);
    }
  });
  it("l'écran de métier n'a pas bougé et reste dans le menu du profil", () => {
    for (const p of PROFILE) {
      const m = metierAnsicht(p);
      expect(m, p).not.toBe(LAGE_ANSICHT);
      expect(ansichtenVon(p), `${p} → ${m}`).toContain(m);
    }
    expect(metierAnsicht("einsatzleiter")).toBe("cockpit");
    expect(metierAnsicht("lohn")).toBe("lohnauto");
  });
  it("un compte sans profil garde son compte", () => {
    expect(startAnsicht("kein-profil")).toBe("konto");
    expect(metierAnsicht("kein-profil")).toBe("konto");
  });
});

describe("② les horizons se tirent de la date de la tâche", () => {
  //  BUGS-947/S083-7, S083-8, S084-1, S083-6 — CE BANC GARDAIT TROIS CHOSES
  //  FAUSSES, et ce qu'il garde VRAIMENT est intact ci-dessous.
  //   · La semaine allait jusqu'a aujourd hui+7 et le mois jusqu a +31, tandis
  //     que la Lage du Mitarbeiter (LAGE_HORIZONTE) les ferme a +6 et +29 :
  //     une tache sur le bord changeait d horizon selon l ecran ouvert. Sept
  //     jours, c est aujourd hui et les six suivants.
  //   · Une tache DATEE au-dela du mois se rangeait sous « ohne_frist », dont
  //     le mot est « Ohne Datum » : elle avait une date, et l ecran disait le
  //     contraire. Elle a son horizon, « Später » (mot deja traduit).
  //   · Un `tag` illisible gagnait contre une `frist` lisible.
  //  Ce que le banc garde — le passe et aujourd hui pressent aujourd hui, une
  //  date proche se range par sa distance, et une tache SANS date lisible
  //  tombe dans « ohne » — est prouve ici, borne par borne.
  it("le passé et aujourd'hui pressent « heute » ; +6 la semaine, +29 le mois, au-delà « später », sans date « ohne »", () => {
    expect(horizontVon({ tag: "2026-10-05" }, JETZT)).toBe(HORIZONT.HEUTE);
    expect(horizontVon({ tag: "2026-10-07" }, JETZT)).toBe(HORIZONT.HEUTE);
    expect(horizontVon({ tag: "2026-10-10" }, JETZT)).toBe(HORIZONT.WOCHE);
    //  Les bords, nommés : +6 est encore la semaine, +7 est déjà le mois.
    expect(horizontVon({ tag: "2026-10-13" }, JETZT)).toBe(HORIZONT.WOCHE);
    expect(horizontVon({ tag: "2026-10-14" }, JETZT)).toBe(HORIZONT.MONAT);
    expect(horizontVon({ frist: "2026-10-28" }, JETZT)).toBe(HORIZONT.MONAT);
    //  +29 est encore le mois, +30 est déjà « plus tard ».
    expect(horizontVon({ tag: "2026-11-05" }, JETZT)).toBe(HORIZONT.MONAT);
    expect(horizontVon({ tag: "2026-11-06" }, JETZT)).toBe(HORIZONT.SPAETER);
    expect(horizontVon({ tag: "2026-12-01" }, JETZT)).toBe(HORIZONT.SPAETER);
    //  SANS date lisible — et seulement là — « ohne ».
    expect(horizontVon({}, JETZT)).toBe(HORIZONT.OHNE);
    expect(horizontVon({ tag: "kein datum" }, JETZT)).toBe(HORIZONT.OHNE);
    //  Et un `tag` illisible ne cache plus une `frist` qui se lit.
    expect(horizontVon({ tag: "kein datum", frist: "2026-10-10" }, JETZT)).toBe(HORIZONT.WOCHE);
  });
  it("la Lage range ses phrases par horizon et compte chacun", () => {
    const l = lageFuer("einsatzleiter", welt(), { jetzt: JETZT, erlaubt: ansichtenVon("einsatzleiter") });
    expect(l.gelesen).toBe(true);
    const gesamt = HORIZONTE.reduce((n, h) => n + l.horizontZahlen[h], 0);
    expect(gesamt).toBe(l.kompass.aufgaben.length);
    expect(l.horizonte[HORIZONT.HEUTE].some((s) => s.namen.includes("Hanau"))).toBe(true);
    expect(l.horizonte[HORIZONT.WOCHE].some((s) => s.namen.includes("Kandel"))).toBe(true);
    expect(l.horizonte[HORIZONT.MONAT].some((s) => s.namen.includes("Mainz"))).toBe(true);
    for (const h of HORIZONTE) for (const s of l.horizonte[h]) expect(s.text).not.toMatch(/\d/);
  });
});

describe("③ sept dimensions, un compte ou le mot du manque", () => {
  it("les sept, dans l'ordre, chacune avec zahl OU grund", () => {
    const l = lageFuer("einsatzleiter", welt(), { jetzt: JETZT, erlaubt: ansichtenVon("einsatzleiter") });
    expect(l.dimensionen.map((d) => d.id)).toEqual(DIMENSION_IDS);
    for (const d of l.dimensionen) {
      const gemessen = d.zahl !== null;
      expect(gemessen !== (d.grund !== null), d.id).toBe(true);
      expect(d.wort).toBeTruthy();
    }
  });
  it("le Kompass compte la file ; la Vorschau compte ses règles lues ; le Radar lu et vide vaut zéro", () => {
    const l = lageFuer("einsatzleiter", welt(), { jetzt: JETZT, erlaubt: ansichtenVon("einsatzleiter") });
    const by = Object.fromEntries(l.dimensionen.map((d) => [d.id, d]));
    expect(by[DIMENSION.KOMPASS].zahl).toBe(l.kompass.aufgaben.length);
    expect(by[DIMENSION.VORSCHAU].zahl).toBeGreaterThanOrEqual(1);
    expect(by[DIMENSION.RADAR].zahl).toBe(0);
  });
  it("une source absente n'est pas zéro : Zwilling et Erfahrung disent « keine Quelle »", () => {
    const l = lageFuer("einsatzleiter", welt(), { jetzt: JETZT });
    const by = Object.fromEntries(l.dimensionen.map((d) => [d.id, d]));
    expect(by[DIMENSION.ZWILLING]).toMatchObject({ zahl: null, grund: OHNE_ZAHL.KEINE_QUELLE });
    expect(by[DIMENSION.ERFAHRUNG]).toMatchObject({ zahl: null, grund: OHNE_ZAHL.KEINE_QUELLE });
    expect(by[DIMENSION.ASSISTENT]).toMatchObject({ zahl: null, grund: OHNE_ZAHL.KEINE_QUELLE });
  });
  it("une source injectée compte ; un stockage muet le dit", () => {
    const q = { varianten: [{ id: "v1" }, { id: "v2" }], lektionen: [], auftraege: null, ketten: [{ id: "k1" }] };
    const l = lageFuer("einsatzleiter", welt(), { jetzt: JETZT, quellen: q });
    const by = Object.fromEntries(l.dimensionen.map((d) => [d.id, d]));
    expect(by[DIMENSION.ZWILLING].zahl).toBe(2);
    expect(by[DIMENSION.ERFAHRUNG].zahl).toBe(0);
    expect(by[DIMENSION.KETTE].zahl).toBe(1);
    expect(by[DIMENSION.ASSISTENT]).toMatchObject({ zahl: null, grund: OHNE_ZAHL.SPEICHER_STUMM });
  });
  it("un monde absent : rien n'est lu, et chaque compte de la file le dit", () => {
    const l = lageFuer("einsatzleiter", null, { jetzt: JETZT });
    expect(l.gelesen).toBe(false);
    const by = Object.fromEntries(l.dimensionen.map((d) => [d.id, d]));
    expect(by[DIMENSION.KOMPASS]).toMatchObject({ zahl: null, grund: OHNE_ZAHL.FILE_NICHT_GELESEN });
    expect(by[DIMENSION.VORSCHAU].zahl).toBe(null);
    for (const h of HORIZONTE) expect(l.horizonte[h]).toEqual([]);
  });
  it("chaque dimension qui a un écran chez ce profil le nomme ; le Kompass n'en a pas, il est ici", () => {
    const l = lageFuer("qm", welt(), { jetzt: JETZT, erlaubt: ansichtenVon("qm") });
    const by = Object.fromEntries(l.dimensionen.map((d) => [d.id, d]));
    expect(by[DIMENSION.RADAR].ziel).toBe("qmcockpit");
    expect(by[DIMENSION.ASSISTENT].ziel).toBe("assistent");
    expect(by[DIMENSION.KOMPASS].ziel).toBe(null);
  });
});

describe("④ le livre des ordres, trois états", () => {
  it("absent, muet, lu", () => {
    const w = welt();
    expect(lageFuer("lohn", w, { jetzt: JETZT }).auftraege).toMatchObject({ gelesen: false, offen: null });
    expect(lageFuer("lohn", w, { jetzt: JETZT, quellen: { auftraege: null } }).auftraege).toMatchObject({ gelesen: false, offen: null });
    const liste = [{ id: "a1", stand: "offen" }, { id: "a2", stand: "erledigt" }];
    const l = lageFuer("lohn", w, { jetzt: JETZT, quellen: { auftraege: liste } });
    expect(l.auftraege).toMatchObject({ gelesen: true, offen: 1 });
    expect(l.auftraege.liste).toHaveLength(2);
  });
});
