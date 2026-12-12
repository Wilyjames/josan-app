// ============================================================
//  PROJEKTE · LN-STAND MASSGEBLICH (clé projekte:ln_stand_massgeblich_1211) — banc PUR, données inventées.
//  « Le LN corrigé et ENVOYÉ fait foi et l'emporte sur l'Einsatztabelle » (propriétaire, 11.12) :
//   ① l'envoi (journal ln-mail, Verlauf, zustand) et la version qui fait foi ; ② l'Ist (Schicht couverte → lignes du LN, ni double
//   compte ni trou ; non envoyé → plan) ; ③ la consommation du LV (une LN-Nr. comptée une fois, correction + renvoi REMPLACE) ;
//   ④ Nachtrag automatique (dépassement du Soll → Entwurf chiffré ; ligne sans position → Entwurf « ohne Position ») ;
//   projet non Büro intact ; AUS : chaque porte rend l'entrée telle quelle ; paie : aucun import de lohn.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { projektIst, mitIstKorrektur } from "../logic.js";
import { modellStand } from "../nachtragModell.js";
import { projektLvStand } from "../lvLose.js";
import {
  LN_STAND_MASSGEBLICH_SCHALTER, lnStandMassgeblichAn, lnStandProjekt, lnGesendet, versandIndex, massgeblicheLn, zeilenTag,
  projektIstLnStand, lnVerbrauch, verbrauchKurz, autoNachtraege, modellStandLn, lnAbgleich, AUTO_MARKE,
} from "../lnStandMassgeblich.js";
import { lnIst, lnIstListe } from "../useLnStand.js";
import { abrufVorschlag, lnZeilenAusDokument, MATERIAL_TABELLE } from "../../../lib/lv/lnAbrufTabelle.js";

const T = { ln: "", lo: "", re: "", kritisch: "", tp: "", ap: "", shareId: "", sap: "" };
const leerTag = { uhrzeit: "", kunde: "", anr: "", status: "", pnr: "", ...T };
const leerP = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
const tagMit = (sid) => ({ uhrzeit: "07:00-15:00", kunde: "DB InfraGO", anr: "", status: "", pnr: "P-OF", sid, ...T });
const p = (funktion, name) => ({ funktion, gemeldet: name, abgerechnet: "", auto: "" });
/** KW 46/2026 (lundi 09.11) : un Kasten du projet Lu + Ma, 2 personnes, 07:00–15:00 (7,5 h nettes). */
const woche = () => ({ tag: "09.11-15.11.26", monday: "2026-11-09T00:00:00.000Z", blocks: [{
  addr: "", rechnr: "", titles: ["OF Gleis 3", "OF Gleis 3", "", "", "", "", ""],
  days: [tagMit("s1-mo"), tagMit("s1-di"), leerTag, leerTag, leerTag, leerTag, leerTag],
  pers: [{ perDay: [p("100 SI", "Ada Erfunden"), p("100 SI", "Ada Erfunden"), leerP, leerP, leerP, leerP, leerP] },
    { perDay: [p("300 HIB", "Bo Erfunden"), p("300 HIB", "Bo Erfunden"), leerP, leerP, leerP, leerP, leerP] }],
  mat: [{ tag: 0, name: "ATWS", menge: 2, status: "", standort: "" }],
}] });
const LV = [
  { nr: "01.01.0010", kurztext: "[h] Sicherungsaufsicht Stunden", einheit: "h", preis: 50, mengeLV: 100, mengeNT: 0 },
  { nr: "01.01.0020", kurztext: "[ZSS] Zulage", einheit: "ZSS", preis: 20, mengeLV: 10, mengeNT: 0 },
  { nr: "01.02.0010", kurztext: "[h] HIB Stunden", einheit: "h", preis: 40, mengeLV: 10, mengeNT: 0 },
  { nr: "01.02.0020", kurztext: "[ZSS] Zulage HIB", einheit: "ZSS", preis: 15, mengeLV: 10, mengeNT: 0 },
  { nr: "01.01.0040", kurztext: "[h] Sonntag", einheit: "h", preis: 5, mengeLV: 10, mengeNT: 0 },
];
const projekt = (extra = {}) => ({ id: "pj-of", titel: "OF erfunden", kunde: "DB InfraGO", pnr: "P-OF", anrs: [], ln_modus: "infrago_buero", nachtragModell: true,
  preise: { 100: 60, 300: 45 }, zeitraum: { von: "2026-11-01", bis: "2026-12-31" },
  lose: [{ id: "los-of", projektNr: "P-OF", titel: "Los OF", kurz: "Los 7", zeitraum: { von: "2026-11-01", bis: "2026-12-31" }, positionen: LV.map((x) => ({ ...x })), abrufe: [] }], ...extra });
/** Une ligne InfraGO (forme du gabarit : quantième seul dans datumLang). */
const z = (name, tag, datumLang, buchstabe, svs) => ({ name, tag, datumLang, von: "07:00", bis: "15:00", taetigkeit: buchstabe, svs });
const dok = (extra = {}) => ({ id: "dok-of-1", wurzel: "dok-of-1", version: 1, vorlage: "LNW-INFRAGO", lnProjekt: "pj-of", lnNummer: "F-2026-0007", zustand: "Entwurf",
  sids: ["s1-mo"], baustelle: "09.11-15.11.26|0", zeitraum: { von: "2026-11-09", bis: "2026-11-09" }, verlauf: [],
  tabellen: { blatt1: [z("Ada Erfunden", "MO", "9.", "C", "9,5"), { leer: true }, z("Bo Erfunden", "MO", "9.", "F", "8")] }, ...extra });
const gesendet = (d, id = 1) => ({ versand: [{ id, status: "gesendet", gesendet_am: "2026-11-10T09:00:00Z" }], versandLn: [{ versand_id: id, dok_id: d.id, version: d.version }] });
const daten = (doks, versand = {}) => ({ dokumente: doks, versand: [], versandLn: [], ...versand });
const HEUTE = "2026-11-20";

beforeEach(() => { _readFromFuerBank({}); });
afterEach(() => { _readFromFuerBank(null); });

describe("① l'envoi : quand un LN fait foi", () => {
  it("journal ln-mail (dok_id + version « gesendet »), Verlauf ln_mail_versendet, zustand gesendet ; un tirage seul ne compte pas", () => {
    const d = dok();
    expect(lnGesendet(d, versandIndex(gesendet(d)))).toMatchObject({ quelle: "mail", am: "2026-11-10T09:00:00Z" });
    expect(lnGesendet(d, versandIndex({ versand: [{ id: 1, status: "fehler" }], versandLn: [{ versand_id: 1, dok_id: d.id, version: 1 }] }))).toBeNull();
    expect(lnGesendet(d, versandIndex({ versand: [{ id: 1, status: "gesendet" }], versandLn: [{ versand_id: 1, dok_id: d.id, version: 2 }] }))).toBeNull();
    expect(lnGesendet({ ...d, verlauf: [{ von: "Entwurf", nach: "Entwurf", art: "ln_mail_versendet", am: "2026-11-11T08:00:00Z" }] })).toMatchObject({ quelle: "verlauf" });
    expect(lnGesendet({ ...d, zustand: "gesendet", verlauf: [{ von: "Entwurf", nach: "gesendet", am: "2026-11-12T08:00:00Z" }] })).toMatchObject({ quelle: "versendet", am: "2026-11-12T08:00:00Z" });
    expect(lnGesendet({ ...d, zustand: "unterschrieben" })).toMatchObject({ quelle: "versendet" });
    expect(lnGesendet({ ...d, ausgabe: { am: "2026-11-10" } })).toBeNull();
    expect(lnGesendet({ ...d, zustand: "zu ergänzen" })).toBeNull();
  });
  it("la version qui fait foi = la dernière ENVOYÉE de la chaîne ; une correction non renvoyée ne remplace rien ; refusée / archivée / papier / autre projet : rien", () => {
    const v1 = dok({ zustand: "gesendet" });
    const v2 = dok({ id: "dok-of-1b", version: 2, vorgaenger: "dok-of-1", zustand: "Entwurf" });
    expect(massgeblicheLn(projekt(), daten([v1, v2])).map((r) => r.schluessel)).toEqual(["F-2026-0007@v1"]);
    expect(massgeblicheLn(projekt(), daten([v1, { ...v2, zustand: "gesendet" }])).map((r) => r.schluessel)).toEqual(["F-2026-0007@v2"]);
    expect(massgeblicheLn(projekt(), daten([v1, { ...v2, zustand: "abgelehnt" }])).map((r) => r.schluessel)).toEqual(["F-2026-0007@v1"]);
    expect(massgeblicheLn(projekt(), daten([{ ...v1, zustand: "archiviert" }]))).toEqual([]);
    expect(massgeblicheLn(projekt(), daten([{ ...v1, vorlage: "LNW-PAPIER" }]))).toEqual([]);
    expect(massgeblicheLn(projekt(), daten([{ ...v1, lnProjekt: "anderes" }]))).toEqual([]);
    expect(massgeblicheLn(projekt(), daten([{ ...v1, deletedAt: "2026-11-11" }]))).toEqual([]);
    expect(massgeblicheLn(projekt(), daten([dok()]))).toEqual([]);   // freigegeben ou non : tant qu'il n'est pas parti, il ne fait pas foi
  });
  it("le quantième InfraGO se lit dans le Zeitraum du LN", () => {
    expect(zeilenTag("9.", { von: "2026-11-09", bis: "2026-11-15" })).toBe("2026-11-09");
    expect(zeilenTag("2.", { von: "2026-11-30", bis: "2026-12-06" })).toBe("2026-12-02");
    expect(zeilenTag("09.11.2026", null)).toBe("2026-11-09");
    expect(zeilenTag("2026-11-10", null)).toBe("2026-11-10");
    expect(zeilenTag("31.", { von: "2026-11-09", bis: "2026-11-15" })).toBeNull();
  });
});

describe("② l'Ist : le LN envoyé remplace le plan pour SES Schichten, le reste garde le plan", () => {
  it("lundi couvert par le LN (9,5 h + 8 h au lieu de 2 × 7,5 h), mardi du plan ; ni double compte ni trou ; matériel du plan", () => {
    const P = projekt(); const weeks = [woche()];
    const plan = projektIst({ weeks, projekt: P, heute: HEUTE });
    expect(plan.schichten).toBe(4);
    expect(plan.stunden).toEqual({ 100: 15, 300: 15 });
    const recs = massgeblicheLn(P, daten([dok()], gesendet(dok())));
    expect(recs).toHaveLength(1);
    const ist = projektIstLnStand({ weeks, projekt: P, heute: HEUTE, records: recs, planIst: plan });
    expect(ist.schichten).toBe(4);
    expect(ist.stunden).toEqual({ 100: 17, 300: 15.5 });   // Ada 9,5 (LN) + 7,5 (plan mardi) ; Bo 8 (LN) + 7,5
    expect(ist.gesamtStunden).toBe(32.5);
    expect(ist.verbraucht).toBe(17 * 60 + 15.5 * 45);
    expect(ist.material).toEqual(plan.material);
    expect(ist.lnStand).toMatchObject({ ersetzteSchichten: 2, planStundenErsetzt: 15, lnStunden: 17.5, lns: [{ ln: "F-2026-0007", version: 1, quelle: "mail" }] });
    // les périodes suivent (KW, mois, an) et la correction manuelle n°109 s'applique ensuite comme d'habitude
    expect(ist.perioden.kw).toHaveLength(1);
    expect(ist.perioden.kw[0]).toMatchObject({ schichten: 4, stunden: 32.5, jeCode: { 100: 17, 300: 15.5 } });
    expect(mitIstKorrektur(ist, P, {}, false).gesamtStunden).toBe(32.5);
  });
  it("sans sid (semaine d'avant F1) : la Schicht se reconnaît par le Kasten et le Zeitraum du LN", () => {
    const P = projekt(); const weeks = [woche()];
    const d = dok({ sids: [] });
    const ist = projektIstLnStand({ weeks, projekt: P, heute: HEUTE, records: massgeblicheLn(P, daten([d], gesendet(d))) });
    expect(ist.stunden).toEqual({ 100: 17, 300: 15.5 });
  });
  it("un LN pas encore envoyé : l'Ist du plan, à l'objet près", () => {
    const P = projekt(); const weeks = [woche()];
    const plan = projektIst({ weeks, projekt: P, heute: HEUTE });
    expect(projektIstLnStand({ weeks, projekt: P, heute: HEUTE, records: massgeblicheLn(P, daten([dok()])), planIst: plan })).toBe(plan);
  });
  it("une ligne ajoutée à la main (personne absente du plan) prend la Funktion de sa lettre", () => {
    const P = projekt(); const weeks = [woche()];
    const d = dok({ tabellen: { blatt1: [z("Ada Erfunden", "MO", "9.", "C", "9,5"), z("Bo Erfunden", "MO", "9.", "F", "8"), z("Cy Neu", "MO", "9.", "F", "4")] } });
    const ist = projektIstLnStand({ weeks, projekt: P, heute: HEUTE, records: massgeblicheLn(P, daten([d], gesendet(d))) });
    expect(ist.stunden).toEqual({ 100: 17, 300: 19.5 });
  });
});

describe("③ la consommation du LV : par le LN, une fois", () => {
  it("les lignes du LN → positions (table 102) ; un Abruf saisi de la même LN-Nr. ne compte plus, il rapproche", () => {
    const d = dok({ zustand: "gesendet" });
    const P = projekt();
    const v = lnVerbrauch(P, massgeblicheLn(P, daten([d])));
    expect(v.jeLos["los-of"].mengen).toEqual({ "01.01.0010": 9.5, "01.01.0020": 1, "01.02.0010": 8, "01.02.0020": 1 });
    const mitAbruf = projekt({ lose: [{ ...P.lose[0], abrufe: [{ ln: "F-2026-0007", rechnungNr: "RE-1", mengen: { "01.01.0010": 8, "01.01.0020": 1, "01.02.0010": 8, "01.02.0020": 1 }, rechnungBrutto: 100, bezahltAm: "2026-11-15" }] }] });
    const m = modellStand(mitAbruf, { nachtraege: [], reg: [], zuordnung: {} }, { heute: HEUTE, lnVerbrauch: verbrauchKurz(v) }).lose[0];
    const pos = Object.fromEntries(m.positionen.map((x) => [x.nr, x]));
    expect(pos["01.01.0010"]).toMatchObject({ mengeBezahlt: 8, mengeLn: 9.5, mengeVerbraucht: 9.5, rest: 90.5 });   // le LN fait foi, l'Abruf (8) n'est pas ajouté
    expect(m.kpi.bezahltCt).toBe(Math.round(100 / 1.19 * 100));   // l'argent reste celui des factures
    expect(lnAbgleich(mitAbruf.lose[0], v.jeLos["los-of"])).toEqual([{ ln: "F-2026-0007", version: 1, rechnungNr: "RE-1", abweichung: [{ nr: "01.01.0010", abruf: 8, ln: 9.5 }] }]);
    // l'écran « LV & Lose » d'hier (lvLose) : la même règle
    const s = projektLvStand(mitAbruf, { reg: [], zuordnung: {}, lnVerbrauch: verbrauchKurz(v) }).lose[0];
    expect(Object.fromEntries(s.positionen.map((x) => [x.nr, x.ist]))["01.01.0010"]).toBe(9.5);
    expect(Object.fromEntries(s.positionen.map((x) => [x.nr, x.offen]))["01.01.0010"]).toBe(0);
  });
  it("correction + renvoi : la version 2 REMPLACE la version 1 (jamais additionnée) ; rejouer le calcul ne change rien (idempotent)", () => {
    const v1 = dok({ zustand: "gesendet" });
    const v2 = dok({ id: "dok-of-1b", version: 2, vorgaenger: "dok-of-1", zustand: "gesendet", tabellen: { blatt1: [z("Ada Erfunden", "MO", "9.", "C", "6"), z("Bo Erfunden", "MO", "9.", "F", "8")] } });
    const P = projekt(); const weeks = [woche()];
    const r1 = massgeblicheLn(P, daten([v1]));
    const r2 = massgeblicheLn(P, daten([v1, v2]));
    expect(r2.map((r) => r.schluessel)).toEqual(["F-2026-0007@v2"]);
    expect(lnVerbrauch(P, r2).jeLos["los-of"].mengen["01.01.0010"]).toBe(6);
    expect(lnVerbrauch(P, r1).jeLos["los-of"].mengen["01.01.0010"]).toBe(9.5);
    const a = modellStandLn(P, { nachtraege: [], reg: [], zuordnung: {} }, { heute: HEUTE, records: r2 });
    const b = modellStandLn(P, { nachtraege: [], reg: [], zuordnung: {} }, { heute: HEUTE, records: massgeblicheLn(P, daten([v1, v2])) });
    expect(JSON.stringify(b)).toBe(JSON.stringify(a));
    expect(a.lose[0].positionen.find((x) => x.nr === "01.01.0010").mengeVerbraucht).toBe(6);
    expect(projektIstLnStand({ weeks, projekt: P, heute: HEUTE, records: r2 }).stunden).toEqual({ 100: 13.5, 300: 15.5 });
  });
});

describe("④ le Nachtrag automatique", () => {
  it("au-delà du Soll → un Entwurf calculé au registre du modèle (quantité × prix du LV), qui disparaît quand un NT réel couvre la quantité", () => {
    const d = dok({ zustand: "gesendet", tabellen: { blatt1: [z("Bo Erfunden", "MO", "9.", "F", "12"), z("Bo Erfunden", "DI", "10.", "F", "3")] }, zeitraum: { von: "2026-11-09", bis: "2026-11-10" } });
    const P = projekt();
    const s = modellStandLn(P, { nachtraege: [], reg: [], zuordnung: {} }, { heute: HEUTE, records: massgeblicheLn(P, daten([d])) });
    const t = s.lose[0];
    const hib = t.positionen.find((x) => x.nr === "01.02.0010");
    expect(hib).toMatchObject({ mengeVerbraucht: 15, gesamt: 10, rest: -5 });
    const auto = t.register.filter((r) => r.auto === AUTO_MARKE);
    expect(auto).toHaveLength(1);
    expect(auto[0]).toMatchObject({ status: "Entwurf", position: "01.02.0010", mengeBeantragt: 5, preis: 40, betragBeantragtCt: 20000, imLv: true });
    expect(t.kpi.entwuerfe).toBe(1);
    expect(s.lnStand.auto).toEqual([`${AUTO_MARKE}:los-of:mehrmenge`]);
    // un NT réel « Beantragt » de 5 h sur la position : plus d'Entwurf calculé (aucun double)
    const nt = { id: "nt-1", projektId: "pj-of", ref: "lv:los-of", status: "eingereicht", positionen: [{ nr: "01.02.0010", menge: 5, preis: 40 }], verlauf: [] };
    const s2 = modellStandLn(P, { nachtraege: [nt], reg: [], zuordnung: {} }, { heute: HEUTE, records: massgeblicheLn(P, daten([d])) });
    expect(s2.lose[0].register.filter((r) => r.auto)).toEqual([]);
    // genehmigt : la quantité entre au Soll (LV + NT), le dépassement est couvert
    const gen = { ...nt, status: "genehmigt", verlauf: [{ nach: "genehmigt", ts: "2026-11-15T10:00:00Z" }] };
    const s3 = modellStandLn(P, { nachtraege: [gen], reg: [], zuordnung: {} }, { heute: HEUTE, records: massgeblicheLn(P, daten([d])) });
    expect(s3.lose[0].positionen.find((x) => x.nr === "01.02.0010")).toMatchObject({ gesamt: 15, rest: 0 });
    expect(s3.lose[0].register.filter((r) => r.auto)).toEqual([]);
  });
  it("une ligne sans position (lettre sans position au LV, position absente, lettre K) → Entwurf « ohne Position », signalé, sans prix", () => {
    const d = dok({ zustand: "gesendet", tabellen: { blatt1: [z("Ada Erfunden", "MO", "9.", "D", "7"), z("Bo Erfunden", "MO", "9.", "K", "3"), z("Cy Neu", "MO", "9.", "L", "2")] } });
    const P = projekt({ lose: [{ ...projekt().lose[0], positionen: LV.filter((x) => x.nr !== "01.02.0020").map((x) => ({ ...x })) }] });
    const s = modellStandLn(P, { nachtraege: [], reg: [], zuordnung: {} }, { heute: HEUTE, records: massgeblicheLn(P, daten([d])) });
    const auto = s.lose[0].register.filter((r) => r.auto);
    const ohne = auto.filter((r) => r.ohnePosition);
    expect(ohne.map((r) => r.kurztext).sort()).toEqual(["Mehrleistung laut LN · Buchstabe D · 7 h", "Mehrleistung laut LN · Buchstabe K · 3 h"]);
    expect(ohne.every((r) => r.preis === 0 && r.betragBeantragtCt === 0)).toBe(true);
    const nichtImLv = auto.filter((r) => !r.ohnePosition);
    expect(nichtImLv).toMatchObject([{ position: "01.02.0020", imLv: false, preis: 0, mengeBeantragt: 1 }]);
    expect(s.lose[0].kpi.ohnePosition).toBe(2);
  });
  it("autoNachtraege : forme du registre de l'app (ref lv:, statut erfasst, marque auto), ids stables", () => {
    const d = dok({ zustand: "gesendet", tabellen: { blatt1: [z("Bo Erfunden", "MO", "9.", "F", "12")] } });
    const P = projekt();
    const v = lnVerbrauch(P, massgeblicheLn(P, daten([d])));
    const a = autoNachtraege(P, v, { soll: { "los-of": { "01.02.0010": 10 } }, verbraucht: { "los-of": { "01.02.0010": 12 } } });
    expect(a).toEqual([expect.objectContaining({ id: `${AUTO_MARKE}:los-of:mehrmenge`, ref: "lv:los-of", status: "erfasst", auto: AUTO_MARKE, betrag: 80,
      positionen: [{ nr: "01.02.0010", kurztext: "[h] HIB Stunden", einheit: "h", preis: 40, menge: 2 }], lnBelege: ["F-2026-0007@v1"] })]);
  });
});

describe("le périmètre : projet non Büro, clé AUS, paie", () => {
  it("projet non Büro : aucun relevé, Ist et modèle d'hier", () => {
    const P = projekt({ ln_modus: null });
    expect(lnStandProjekt(P)).toBe(false);
    expect(lnStandProjekt(projekt({ archiviert: true }))).toBe(false);
    _readFromFuerBank({ [LN_STAND_MASSGEBLICH_SCHALTER]: "an" });
    const plan = projektIst({ weeks: [woche()], projekt: P, heute: HEUTE });
    const d = dok({ zustand: "gesendet" });
    expect(lnIst(plan, daten([d]), { weeks: [woche()], projekt: P, heute: HEUTE })).toBe(plan);
  });
  it("AUS (absente, « aus », autre valeur) : lnIst / lnIstListe rendent l'entrée ; modellStandLn sans relevés = modellStand à l'octet", () => {
    const P = projekt(); const weeks = [woche()]; const d = dok({ zustand: "gesendet" });
    for (const karte of [{}, { [LN_STAND_MASSGEBLICH_SCHALTER]: "aus" }, { [LN_STAND_MASSGEBLICH_SCHALTER]: "ein" }]) {
      _readFromFuerBank(karte);
      expect(lnStandMassgeblichAn()).toBe(false);
      const plan = projektIst({ weeks, projekt: P, heute: HEUTE });
      expect(lnIst(plan, daten([d]), { weeks, projekt: P, heute: HEUTE })).toBe(plan);
      const g = mitIstKorrektur(plan, P, {});
      expect(lnIstListe(g, daten([d]), { weeks, projekt: P, heute: HEUTE })).toBe(g);
    }
    const leer = { nachtraege: [], reg: [], zuordnung: {} };
    expect(JSON.stringify(modellStandLn(P, leer, { heute: HEUTE, records: null }))).toBe(JSON.stringify(modellStand(P, leer, { heute: HEUTE })));
    // AN : la même porte calcule
    _readFromFuerBank({ [LN_STAND_MASSGEBLICH_SCHALTER]: "an" });
    expect(lnStandMassgeblichAn()).toBe(true);
    const plan = projektIst({ weeks, projekt: P, heute: HEUTE });
    expect(lnIst(plan, daten([d]), { weeks, projekt: P, heute: HEUTE }).stunden).toEqual({ 100: 17, 300: 15.5 });
  });
  it("paie : ni lnStandMassgeblich.js ni useLnStand.js n'importent un chemin de paie", () => {
    for (const f of ["../lnStandMassgeblich.js", "../useLnStand.js", "../components/LnStandKarte.jsx"]) {
      const src = readFileSync(new URL(f, import.meta.url), "utf8");
      const imports = src.split("\n").filter((l) => /^import /.test(l)).join("\n");
      expect(imports, f).not.toMatch(/lohn|Lohn|zeiterfassung|lohnsaetze/);
    }
  });
});

describe("la table 102, compléments opt-in : contrat (nuit, Feiertage), matériel — vides = la règle d'hier", () => {
  const LV2 = [...LV, { nr: "01.01.0030", preis: 3, mengeLV: 50 }, { nr: "01.01.0050", preis: 4, mengeLV: 50 }, { nr: "01.02.0030", preis: 3, mengeLV: 50 }, { nr: "01.02.0050", preis: 4, mengeLV: 50 },
    { nr: "03.01.0020", preis: 1, mengeLV: 500 }, { nr: "03.02.0020", preis: 2, mengeLV: 100 }, { nr: "03.02.0010", preis: 9, mengeLV: 50 }];
  const zeile = (x) => ({ name: "Ada Erfunden", tag: "MO", datum: "9.", datumIso: "2026-11-09", von: "18:00", bis: "04:00", taetigkeit: "C", svs: "9,5", nz: "6", fz: null, ...x });
  const mengen = (zs, opt) => Object.fromEntries(abrufVorschlag(zs, LV2, opt).filter((x) => x.position).map((x) => [x.position, x.menge]));
  const offen = (zs, opt) => abrufVorschlag(zs, LV2, opt).filter((x) => !x.position).map((x) => x.grund);
  it("AUS : NZ et FZ du LN restent « zuzuordnen » (proposition D1 d'hier) ; l'option matériel sans colonnes matériel ne change rien", () => {
    const zs = [zeile(), zeile({ name: "Bo Erfunden", taetigkeit: "F", fz: "2" })];
    expect(offen(zs, {})).toEqual(expect.arrayContaining(["nacht", "feiertag"]));
    expect(abrufVorschlag(zs, LV2, { material: true })).toEqual(abrufVorschlag(zs, LV2));
    expect(mengen(zs, {})["01.01.0030"]).toBeUndefined();
  });
  it("AN : le LN fait foi — NZ → <groupe>.0030, FZ → <groupe>.0050 (fenêtre et fériés Hessen de l'app), M garde sa règle, dimanche par le jour", () => {
    _readFromFuerBank({ [LN_STAND_MASSGEBLICH_SCHALTER]: "an" });
    const zs = [zeile(), zeile({ name: "Bo Erfunden", taetigkeit: "F", von: "07:00", bis: "15:00", svs: "7,5", nz: null, fz: "7,5" }),
      zeile({ name: "Max Erder", taetigkeit: "M", nz: "4" })];
    const m = mengen(zs, {});
    expect(m["01.01.0030"]).toBe(6);
    expect(m["01.02.0050"]).toBe(7.5);
    expect(m["01.01.0050"]).toBeUndefined();
    expect(offen(zs, {})).not.toContain("nacht");
    expect(offen(zs, {})).not.toContain("feiertag");
    expect(abrufVorschlag(zs, LV2).filter((x) => x.grund === "bahnerder_stunden").map((x) => x.quelle).sort()).toEqual(["nacht", "stunden"]);
    const so = mengen([zeile({ tag: "SO", von: "07:00", bis: "15:00", svs: "7,5", nz: null })], {});
    expect(so["01.01.0040"]).toBe(7.5);
  });
  it("ZSS : 1 par personne et par jour, même au-delà de 10 h (propriétaire 12.12), M compris", () => {
    const zs = [zeile({ von: "06:00", bis: "18:30", svs: "12" }), zeile({ name: "Max Erder", taetigkeit: "M", von: "06:00", bis: "21:00", svs: "14" })];
    const m = mengen(zs, { vertrag: { nachtVon: "", nachtBis: "" }, material: true });
    expect([m["01.01.0020"], m["03.02.0010"]]).toEqual([1, 1]);
    const d = dok({ zustand: "gesendet", tabellen: { blatt1: [z("Ada Erfunden", "MO", "9.", "C", "12")] } });
    expect(lnVerbrauch(projekt(), massgeblicheLn(projekt(), daten([d]))).jeLos["los-of"].mengen["01.01.0020"]).toBe(1);
  });
  it("matériel du LN (colonnes EG / Sh2 de la ligne Sakra) → 03.02.0020 / 03.01.0020 ; 03.01.0010 (aufstellen) reste à affecter ; sans l'option : hier", () => {
    expect(MATERIAL_TABELLE).toEqual({ eg: "03.02.0020", sh2: "03.01.0020" });
    const dk = { tabellen: { blatt1: [{ name: "Ada Erfunden", tag: "MO", datumLang: "9.", taetigkeit: "C", svs: "8", eg: "2", sh2: "6", gsmr: "1" }, { name: "Ada Erfunden", tag: "DI", datumLang: "10.", taetigkeit: "C", svs: "8", eg: "2", sh2: "6" }] } };
    expect(lnZeilenAusDokument(dk)[0]).not.toHaveProperty("eg");
    const zs = lnZeilenAusDokument(dk, { material: true });
    const m = mengen(zs, { material: true });
    expect([m["03.02.0020"], m["03.01.0020"]]).toEqual([4, 12]);
    expect(offen(zs, { material: true })).toContain("material_aufstellen");
    expect(abrufVorschlag(zs, LV2)).toEqual(abrufVorschlag(lnZeilenAusDokument(dk), LV2));
  });
});

describe("lettres K = BüP (Bahnübergangsposten) et L = HIBüP (Bahnübergangshilfsposten) — propriétaire 12.12, sous la clé seulement", async () => {
  const { lnwGabarit, lnwLegende, LNW_LEGENDE, INFRAGO_K_ALT, INFRAGO_K_BUEP, INFRAGO_L_ALT, INFRAGO_L_BUEP } = await import("../../../lib/lnwVordruck.js");
  const { LNW_INFRAGO, LNW_FWD } = await import("../../../lib/kunden.js");
  const kZeile = [{ name: "Kai Erfunden", tag: "SO", datum: "15.", von: "07:00", bis: "15:00", taetigkeit: "K", svs: "7,5" }, { name: "Lu Erfunden", tag: "SO", datum: "15.", von: "07:00", bis: "15:00", taetigkeit: "L", svs: "7,5" }];
  const hinweise = () => lnwGabarit(LNW_INFRAGO, { blaetter: [] }).gabarit.abschnitte.filter((a) => a.art === "hinweis").map((a) => a.text).join("\n");
  it("AUS : K reste « à clarifier », la légende d'hier à l'octet", () => {
    const v = abrufVorschlag(kZeile, LV);
    expect(v.filter((x) => x.grund === "buchstabe_k")).toHaveLength(1);
    expect(lnwLegende(LNW_INFRAGO)).toBe(LNW_LEGENDE[LNW_INFRAGO]);
    expect(hinweise()).toContain(INFRAGO_K_ALT);
    expect(hinweise()).not.toContain(INFRAGO_K_BUEP);
    expect(hinweise()).toContain(INFRAGO_L_ALT);
    expect(hinweise()).not.toContain(INFRAGO_L_BUEP);
  });
  it("AN : K → Sicherungspersonal 01.02 (heures, ZSS, Sonntag), comme L ; légende K et L corrigées, FWD intact", () => {
    _readFromFuerBank({ [LN_STAND_MASSGEBLICH_SCHALTER]: "an" });
    const LVK = [...LV, { nr: "01.02.0040", preis: 5, mengeLV: 10 }];
    const m = Object.fromEntries(abrufVorschlag(kZeile, LVK).filter((x) => x.position).map((x) => [x.position, x.menge]));
    expect(m).toMatchObject({ "01.02.0010": 15, "01.02.0020": 2, "01.02.0040": 15 });
    expect(abrufVorschlag(kZeile, LVK).filter((x) => x.grund === "buchstabe_k")).toEqual([]);
    expect(lnwLegende(LNW_INFRAGO)).toContain(INFRAGO_K_BUEP);
    expect(lnwLegende(LNW_INFRAGO)).toContain(INFRAGO_L_BUEP);
    expect(lnwLegende(LNW_INFRAGO)).not.toContain(INFRAGO_L_ALT);
    expect(lnwLegende(LNW_INFRAGO)).toHaveLength(LNW_LEGENDE[LNW_INFRAGO].length);
    expect(lnwLegende(LNW_INFRAGO)).not.toContain(INFRAGO_K_ALT);
    expect(lnwLegende(LNW_FWD)).toBe(LNW_LEGENDE[LNW_FWD]);
    expect(hinweise()).toContain(INFRAGO_K_BUEP);
    expect(hinweise()).toContain(INFRAGO_L_BUEP);
  });
  it("PDF sur le formulaire original : la légende (ancienne comme corrigée) n'est pas recopiée en annexe — le formulaire l'imprime", () => {
    const src = readFileSync(new URL("../../../lib/dokument/original/lnw.js", import.meta.url), "utf8");
    expect(src).toMatch(/INFRAGO_LEGENDE_KORREKTUR\[x\] \|\| x/);
  });
});
