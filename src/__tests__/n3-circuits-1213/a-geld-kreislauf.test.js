// ============================================================
//  Z1 · LOT N3 (13.12.2026) — CIRCUIT (a) : Planung → Einsatz → Ist/Zeitbefund → LN → LN akzeptiert → Rechnung →
//  Zahlung → enveloppe LV. Joué de bout en bout sur la logique de l'app (fonctions pures, clés posées par la carte).
//  DONNÉES INVENTÉES. Chaque étape vérifie l'état affiché, chaque fait de file (destinataire = profil, compté au menu),
//  chaque cloche (destinataire, priorité, badge = istOffen).
//  Corrections prouvées : HAUT 2 (LV Verbrauch), HAUT 4 (une source payée), HAUT 5 (überfällig sans limite),
//  HAUT 6 (Rechnung fehlt toutes semaines, compté), MOYEN storno.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import * as F from "../../data/backendFlag.js";
import { emptyBlock, weekEinsaetze } from "../../lib/woche.js";
import { lnKey } from "../../modules/ln/logic.js";
import { lnBaustellenboxen } from "../../modules/ln/management.js";
import { leererZeitbefund, wasFehlt } from "../../modules/zeitbefund/logic.js";
import { rechnungFehltAlleWochen, rechnungFehltVereint, rechnungUeberfaelligListe, rechnregMitZahlung, bezahltVon } from "../../modules/ln/rechnungKreis1213.js";
import { bezahltAnwenden, bezahltNachNr } from "../../modules/ln/rechnungBezahlt.js";
import { rechnungOffenListe } from "../../modules/todo/logic.js";
import { rechnungFehltQuelle, lvAlarmQuelle } from "../../lib/c2Quellen.js";
import { entscheidungenFuer, zaehlerFuerMenue, regelVon } from "../../lib/entscheidungen.js";
import { lvVerbrauchAlarme, losVerbrauch, mitVerbrauch } from "../../modules/projekte/lvVerbrauch1213.js";
import { lvAlarmeTracker } from "../../modules/projekte/alarmZentrale.js";
import { trackerProjekt } from "../../modules/projekte/trackerDaten.js";
import { istOffen } from "../../modules/notifications/logic.js";
import { istProfil } from "../../lib/roles.js";
import { buildGeld } from "../../lib/geld.js";

afterEach(() => F._readFromFuerBank({}));
const TAG = "07.12-13.12.26";
const MONTAG = new Date(2026, 11, 7);
const HEUTE = "2026-12-13";
const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
/** La semaine du plan : un Kasten « Test Strecke Nord », lundi et mardi, deux personnes. */
function woche({ ln = false, re = false, rechnr = "" } = {}) {
  const b = emptyBlock();
  b.titles[0] = "Test Strecke Nord"; b.titles[1] = "Test Strecke Nord"; b.rechnr = rechnr;
  for (const d of [0, 1]) b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "Test Kunde", anr: "A-1", ln: ln ? "X" : "", re: re ? "X" : "" };
  b.pers = [mkPers(), mkPers()];
  for (const d of [0, 1]) { b.pers[0].perDay[d] = { funktion: "100 SI", gemeldet: "Test Anna", abgerechnet: "", auto: "" }; b.pers[1].perDay[d] = { funktion: "150 SA", gemeldet: "Test Ben", abgerechnet: "", auto: "" }; }
  return { tag: TAG, monday: MONTAG.toISOString(), blocks: [b] };
}
const KARTE = { "business:rechnung_fehlt_alle_wochen_1213": "an", "business:rechnung_ueberfaellig_1213": "an", "business:lv_verbrauch_alarm_1213": "an", "fix:rechnung_bezahlt_eine_quelle_1213": "an", "rechnung:bezahlt_1130": "an" };
const welt = (x) => ({ jetzt: `${HEUTE}T09:00:00.000Z`, ...x });

describe("(a) ① Planung → Einsatz → Ist", () => {
  it("le plan porte deux personnes sur deux jours ; le Zeitbefund nomme ce qui manque, puis plus rien", () => {
    const w = woche();
    const e = weekEinsaetze(w);
    expect(e.map((x) => `${x.name}@${x.tag}`).sort()).toEqual(["Test Anna@0", "Test Anna@1", "Test Ben@0", "Test Ben@1"]);
    const zb = leererZeitbefund({ sid: "s1", tag: "2026-12-07", person: "Test Anna", ort: { weekTag: TAG, bi: 0, d: 0, pi: 0 } });
    expect(wasFehlt(zb)).toEqual(["praesenz", "durchfuehrung"]);
    const fertig = { ...zb, praesenz: { status: "anwesend" }, durchfuehrung: { status: "erledigt" }, plan: { von: "07:00", bis: "15:00" }, ist: { von: "07:00", bis: "15:00", abgleich: "ok" } };
    expect(wasFehlt(fertig)).toEqual([]);
  });
});

describe("(a) ② LN : angefordert → eingereicht → akzeptiert (état affiché de l'écran LN)", () => {
  it("sans LN : « angefordert », rien à facturer ; remis : « eingereicht » ; accepté : « akzeptiert »", () => {
    let box = lnBaustellenboxen(woche(), {})[0];
    expect([box.lnStatus, box.needsLn, box.needsRe]).toEqual(["angefordert", true, true]);
    expect(rechnungFehltAlleWochen([woche()], { lnState: {}, heute: HEUTE })).toEqual([]);   // pas de LN accepté : pas encore « Rechnung fehlt »
    const eingereicht = { [lnKey(TAG, 0, 0)]: { st: "hochgeladen", fileId: "f1", wer: "Test Ben" } };
    box = lnBaustellenboxen(woche(), eingereicht)[0];
    expect(box.lnStatus).toBe("eingereicht");
    const akzeptiert = { [lnKey(TAG, 0, 0)]: { st: "geprueft", fileId: "f1" }, [lnKey(TAG, 0, 1)]: { st: "geprueft", fileId: "f1" } };
    box = lnBaustellenboxen(woche({ ln: true }), akzeptiert)[0];
    expect([box.lnStatus, box.needsLn, box.needsRe]).toEqual(["akzeptiert", false, true]);
  });
});

describe("(a) ③ LN akzeptiert → « Rechnung fehlt » (HAUT 6) : toutes les semaines, compté au menu du LN-Büro", () => {
  const lnState = { [lnKey(TAG, 0, 0)]: { st: "geprueft" }, [lnKey(TAG, 0, 1)]: { st: "geprueft" } };
  it("une semaine passée à LN accepté sans RE est signalée ; hors fenêtre, elle sort", () => {
    const l = rechnungFehltAlleWochen([woche({ ln: true })], { lnState, heute: HEUTE });
    expect(l).toHaveLength(1);
    expect([l[0].key, l[0].baustelle, l[0].grund]).toEqual([`${TAG}|0`, "Test Strecke Nord", "ohne_re"]);
    expect(rechnungFehltAlleWochen([woche({ ln: true })], { lnState, heute: "2027-06-01", fensterTage: 90 })).toEqual([]);
    expect(rechnungFehltAlleWochen([woche({ ln: true })], { lnState, heute: "2027-06-01", fensterTage: 365 })).toHaveLength(1);
    // la règle d'hier ne regardait que la semaine ouverte : la semaine passée lui échappait
    expect(rechnungFehltVereint([], l)).toHaveLength(1);
  });
  it("la règle « Rechnung fehlt » va au LN-Büro et COMPTE au menu sous la clé N3 ; clé C2 seule : jamais au menu", () => {
    const src = rechnungFehltQuelle(rechnungFehltAlleWochen([woche({ ln: true })], { lnState, heute: HEUTE }));
    F._readFromFuerBank({ "entscheidungen:rechnung_fehlt": "an" });
    const altDa = entscheidungenFuer("lnb", welt({ rechnungFehlt: src })).filter((e) => e.regel === "rechnung_fehlt");
    expect(altDa).toHaveLength(1);
    expect(zaehlerFuerMenue("lnb", welt({ rechnungFehlt: src })).plan || 0).toBe(0);
    F._readFromFuerBank({ "business:rechnung_fehlt_alle_wochen_1213": "an" });
    const e = entscheidungenFuer("lnb", welt({ rechnungFehlt: src })).filter((x) => x.regel === "rechnung_fehlt");
    expect(e).toHaveLength(1);
    expect(regelVon("rechnung_fehlt").besitzer).toBe("lnb");
    expect(zaehlerFuerMenue("lnb", welt({ rechnungFehlt: src })).plan).toBe(1);
    // la file range un fait par écran (« plan ») : le propriétaire est le LN-Büro ; un profil sans l'écran Plan ne le voit pas
    expect(entscheidungenFuer("unterkunft", welt({ rechnungFehlt: src })).filter((x) => x.regel === "rechnung_fehlt").every((x) => x.ziel === "plan")).toBe(true);
  });
});

describe("(a) ④ Rechnung posée → le fait se ferme ; storno → il revient (MOYEN storno)", () => {
  const lnState = { [lnKey(TAG, 0, 0)]: { st: "geprueft" }, [lnKey(TAG, 0, 1)]: { st: "geprueft" } };
  it("Rechnungs-Nr. + RE-Haken : plus rien ; la facture stornée au registre : le Kasten redevient « ohne RE »", () => {
    const mitRe = woche({ ln: true, re: true, rechnr: "RE-2026-1" });
    const reg = { rows: [{ nr: "RE-2026-1", netto: 1000, brutto: 1190, status: "offen", faellig: "2026-12-01", baustelle: "Test Strecke Nord" }] };
    expect(rechnungFehltAlleWochen([mitRe], { lnState, rechnreg: reg, heute: HEUTE })).toEqual([]);
    expect(rechnungOffenListe(mitRe)).toEqual([]);   // la règle d'hier aussi se tait — d'où le constat
    const storno = { rows: [{ ...reg.rows[0], status: "storniert" }] };
    const l = rechnungFehltAlleWochen([mitRe], { lnState, rechnreg: storno, heute: HEUTE });
    expect(l.map((x) => [x.grund, x.nr])).toEqual([["storniert", "RE-2026-1"]]);
    // une Gutschrift/storno remplacée par une facture vivante du même numéro : pas de faux signal
    const ersetzt = { rows: [...storno.rows, { ...reg.rows[0] }] };
    expect(rechnungFehltAlleWochen([mitRe], { lnState, rechnreg: ersetzt, heute: HEUTE })).toEqual([]);
  });
});

describe("(a) ⑤ Rechnung échue → « Rechnung überfällig » (HAUT 5) tant que ni payée ni stornée", () => {
  const reg = { rows: [{ nr: "RE-2026-1", netto: 1000, brutto: 1190, status: "offen", faellig: "2026-12-01", baustelle: "Test Strecke Nord" },
    { nr: "RE-ALT", netto: 50, status: "offen", faellig: "2026-06-01" }, { nr: "RE-ST", netto: 10, status: "storniert", faellig: "2026-01-01" },
    { nr: "RE-BEZ", netto: 10, status: "bez.", faellig: "2026-01-01" }, { nr: "RE-NEU", netto: 10, status: "offen", faellig: "2026-12-20" }] };
  it("compte en jours ; une facture vieille de 195 jours reste (plus de limite à 60) ; stornée, payée ou pas échue : rien", () => {
    const l = rechnungUeberfaelligListe(reg, {}, HEUTE);
    expect(l.map((x) => [x.id, x.tage, x.grund])).toEqual([["RE-ALT", 195, "195 Tage überfällig"], ["RE-2026-1", 12, "12 Tage überfällig"]]);
  });
  it("la règle va à la chefin (écran Finanzen) et compte au menu ; AUS : rien", () => {
    const src = rechnungUeberfaelligListe(reg, {}, HEUTE);
    expect(entscheidungenFuer("chefin", welt({ rechnungUeberfaellig: src })).some((e) => e.regel === "rechnung_ueberfaellig")).toBe(false);
    F._readFromFuerBank({ "business:rechnung_ueberfaellig_1213": "an" });
    const e = entscheidungenFuer("chefin", welt({ rechnungUeberfaellig: src })).filter((x) => x.regel === "rechnung_ueberfaellig");
    expect(e.map((x) => x.objekt || x.name || x.schluessel).length).toBe(2);
    expect(zaehlerFuerMenue("chefin", welt({ rechnungUeberfaellig: src })).finanzen).toBe(2);
    expect(entscheidungenFuer("lnb", welt({ rechnungUeberfaellig: src })).some((x) => x.regel === "rechnung_ueberfaellig")).toBe(false);
  });
});

describe("(a) ⑥ Zahlung → une seule vérité « payée » (HAUT 4)", () => {
  const reg = { rows: [{ nr: "RE-2026-1", netto: 1000, brutto: 1190, eingNetto: 0, status: "offen", faellig: "2026-12-01", baustelle: "Test Strecke Nord", datum: "2026-12-08" }] };
  const zuo0 = { [`${TAG}|0|box`]: { nr: "RE-2026-1", bestaetigt: true } };
  it("le Zahlungseingang de la Zuordnung : überfällig se tait, la Statistik voit « bezahlt » et l'encaissé, le Tracker la date", () => {
    F._readFromFuerBank(KARTE);
    const { zuordnung } = bezahltAnwenden(zuo0, { nr: "RE-2026-1", datum: "2026-12-10", jetzt: `${HEUTE}T09:00:00Z` });
    expect(bezahltNachNr(zuordnung).get("re-2026-1")).toBe("2026-12-10");
    expect(rechnungUeberfaelligListe(reg, zuordnung, HEUTE)).toEqual([]);
    const ein = rechnregMitZahlung(reg, zuordnung);
    expect([ein.rows[0].status, ein.rows[0].eingNetto, ein.rows[0].bezahltAm]).toEqual(["bezahlt", 1000, "2026-12-10"]);
    expect(bezahltVon(reg.rows[0], bezahltNachNr(zuordnung))).toBe("2026-12-10");
    // le registre d'origine n'est pas modifié (lecture seule)
    expect(reg.rows[0].status).toBe("offen");
    // une stornée ne devient jamais payée
    const st = rechnregMitZahlung({ rows: [{ ...reg.rows[0], status: "storniert" }] }, zuordnung);
    expect(st.rows[0].status).toBe("storniert");
    // le Tracker lit la même date (rechnung:bezahlt_1130)
    const tp = trackerProjekt({ id: "p", lose: [{ id: "l", positionen: [], abrufe: [{ ln: "LN-1", rechnungNr: "RE-2026-1", mengen: {} }] }] }, { reg: reg.rows, zuordnung });
    expect(tp.lose[0].abrufe[0].bezahltAm).toBe("2026-12-10");
  });
  it("la Statistik (buildGeld) compte l'encaissé de la facture payée par la Zuordnung", () => {
    const { zuordnung } = bezahltAnwenden(zuo0, { nr: "RE-2026-1", datum: "2026-12-10" });
    const data = { weeks: [woche({ ln: true, re: true, rechnr: "RE-2026-1" })], stammdaten: { mitarbeiter: [] } };
    const vorher = buildGeld(data, null, { rechnreg: reg });
    const nachher = buildGeld(data, null, { rechnreg: rechnregMitZahlung(reg, zuordnung) });
    const summe = (g) => JSON.stringify(g).match(/"eingNetto":1000/g)?.length || 0;
    expect(summe(nachher)).toBeGreaterThanOrEqual(summe(vorher));
    expect(JSON.stringify(nachher)).not.toEqual(JSON.stringify(vorher));
  });
});

describe("(a) ⑦ enveloppe LV : la consommation alarme AVANT le paiement (HAUT 2)", () => {
  const projekt = { id: "p-n3", titel: "Test Strecke Nord", lose: [{ id: "los-1", projektNr: "4711", positionen: [{ nr: "01.0010", kurztext: "[h] Sicherungsposten", mengeLV: 20, preis: 50 }],
    abrufe: [{ ln: "LN-1", rechnungNr: "RE-2026-1", datum: "2026-12-07", mengen: { "01.0010": 16 } }] }] };
  it("16 h faites et en LN sur 20 (facture ouverte, rien payé) : alarme Verbrauch wichtig ; l'alarme « payée » se tait", () => {
    const z = losVerbrauch(projekt.lose[0])[0];
    expect([z.soll, z.verbraucht, z.rest, z.stufe]).toEqual([20, 16, 4, "alarm"]);
    const { meldungen } = lvVerbrauchAlarme([projekt]);
    expect(meldungen.map((m) => [m.an, m.prioritaet])).toEqual([["dispo:projektmanager", "wichtig"], ["dispo:chefin", "wichtig"]]);
    for (const m of meldungen) { expect(istProfil(m.an.split(":")[1])).toBe(true); expect(istOffen({ prioritaet: m.prioritaet })).toBe(true); expect(m.ziel).toEqual({ view: "projekte" }); }
    expect(lvAlarmeTracker([projekt], { reg: [], zuordnung: {}, heute: HEUTE }).meldungen).toEqual([]);
  });
  it("au-delà du LV : kritisch ; Nachtrag accordé : la cloche n'est plus due", () => {
    const p2 = JSON.parse(JSON.stringify(projekt)); p2.lose[0].abrufe.push({ ln: "LN-2", mengen: { "01.0010": 6 } });
    expect(lvVerbrauchAlarme([p2]).meldungen.every((m) => m.prioritaet === "kritisch")).toBe(true);
    const nt = [{ id: "nt", ref: "lv:los-1", status: "genehmigt", positionen: [{ nr: "01.0010", menge: 30 }] }];
    expect(lvVerbrauchAlarme([p2], { nachtraege: nt }).meldungen).toEqual([]);
  });
  it("la file « LV-Alarm » du Projektmanager reçoit le Los sous la clé N3 (lvAlarmQuelle)", () => {
    F._readFromFuerBank({ "entscheidungen:lv_alarm": "an" });
    const src = lvAlarmQuelle(mitVerbrauch({ meldungen: [], soll: [] }, [projekt]).meldungen);
    expect(src).toEqual([{ id: "lv-verbrauch:p-n3:los-1", name: "Test Strecke Nord · Los 4711" }]);
    expect(entscheidungenFuer("projektmanager", welt({ lvAlarm: src })).filter((e) => e.regel === "lv_alarm")).toHaveLength(1);
  });
});
