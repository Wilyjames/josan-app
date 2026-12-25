// Z1 · 25.12.2026 — EINE FRAGE, EINE ZAHL, ZWEITER TEIL : Leistungsnachweise, Betten, Fahrten, Kosten. Dieselbe erfundene Welt geht durch Schirm, Smart, Wily und Stadt.
//  Die Welt trägt, worüber die Schirme stolperten : ein in der App unterschriebener Nachweis, ein reserviertes Bett ohne Bewohner, eine Fahrt von Hand, dasselbe Auto in beiden Registern,
//  ein gemeldetes Problem, eine aufgelöste Fahrt, « Auto » im Wochenplan, Gemeinkosten und eine Unterkunft für zwei Baustellen.
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fragenStellen } from "../../lib/assistent/wissen/fragen/index.js";
import { schriftlich } from "../../lib/assistent/gesprochen.js";
import { welt } from "../../lib/assistent/wissen/fragen/__tests__/welt.js";
import { LNW_VORLAGE_ID } from "../../lib/lnwVordruck.js";
import { LNW_INFRAGO } from "../../lib/kunden.js";
import { abgeleiteteLnIndex, abgeleiteterLn } from "../../lib/dokument/abgeleitet.js";
import { allEinsaetze } from "../../lib/woche.js";
import { dayDate, isoDay } from "../../lib/dates.js";
import { RECHNER } from "../../modules/smart/profil/rechner.js";
import { lnManagementListe, mgmtBilanz } from "../../modules/ln/management.js";
import { berichtKachelWelt } from "../../modules/koordination/kachelKennzahlen.js";
import { tagesFakten } from "../../modules/zwillingRegler/verhalten/aufgabenZwilling.js";
import { kapazitaetGesamt } from "../../modules/unterkunft/logic.js";
import { fahrtenAm, anreiseAm, fgFaehrt } from "../../modules/fahrgemeinschaft/fahrtenTag1225.js";
import { kostenListe, istOffeneKosten, offeneKosten } from "../../modules/statistik/offeneKosten1225.js";
import { lnStaendeFlach, lnDigitalFlach } from "../../modules/planspiel1215/host/innenW1Lesen1222.js";
import { zuordnungenAuszug, fahrtenAuszug } from "../../modules/planspiel1215/host/innenModellW2Lesen1222.js";
import { kostenOffenAuszug } from "../../modules/planspiel1215/host/innenW3Auszug1222.js";
import { fahrtRegel } from "../../modules/planspiel1215/lesen/innen/modell1222/fahrtRegel1223.js";
import { modell as stadtLn } from "../../modules/planspiel1215/lesen/innen/modell1222/domaenen/berichte.js";
import { modell as stadtBetten } from "../../modules/planspiel1215/lesen/innen/modell1222/domaenen/unterkunft.js";
import { modell as stadtFahrten } from "../../modules/planspiel1215/lesen/innen/modell1222/domaenen/fahrgemeinschaft.js";

const HEUTE = "2026-12-16", MORGEN = "2026-12-17", chefin = { drole: "chefin", person: { name: "Muster Chefin" } };
const ORTE = { baustellen: ["Bahnhof Muster", "Gleis Beispiel"], personen: ["Max Muster", "Beispiel Ben", "Anna Musterfrau"] };
const wily = (frage, w) => { const e = fragenStellen(schriftlich(frage, ORTE, "chefin"), chefin, w, { roh: frage }); return e && e.antwort ? e.antwort.kopf : `nicht verstanden : ${frage}`; };
const zahlIn = (satz, wort) => { const m = new RegExp(`(\\d+) (?:${wort})`).exec(satz); return m ? +m[1] : /\b(?:Kein|Keine|Niemand|Alle eingeplanten)\b/.test(satz) ? 0 : satz; };
const gleich = (schirme, soll) => expect(schirme).toEqual(Object.fromEntries(Object.keys(schirme).map((s) => [s, soll])));

/** Die Welt der Wily-Proben mit anderen Quellen. */
const mit = (neu, stamm = null) => { const w = welt(); return { ...w, data: { ...w.data, ...(stamm || {}) }, fragen: new Proxy({}, { get: (_, n) => { const s = String(n).split("|")[0]; return s in neu ? { ...w.fragen[n], wert: neu[s] } : w.fragen[n]; }, has: (_, n) => n in w.fragen }) }; };

describe("Leistungsnachweise : ein in der App unterschriebener Nachweis fehlt nirgends", () => {
  const w0 = welt(), weeks = structuredClone(w0.data.weeks), alt = w0.fragen.lnMagazin.wert;
  weeks[1].blocks[0].days[0].sid = "S-1";
  const lnw = { id: "lnw1", wurzel: "lnw1", version: 1, vorlage: LNW_VORLAGE_ID(LNW_INFRAGO), vorlageVersion: "1", baustelle: "Bahnhof Muster", sids: ["S-1"], zustand: "unterschrieben", unterschriften: [{ rolle: "ag" }], felder: {}, erstelltAm: "2026-12-15T09:00:00Z" };
  const dokumente = [...alt.dokumente, lnw], w = mit({ lnMagazin: { ...alt, dokumente } }, { weeks }), jetzt = new Date(w.jetzt), sd = w.data.stammdaten;
  const liste = (d) => lnManagementListe(weeks[1], alt.lnState, sd, d, jetzt), menue = (d) => liste(d).filter((e) => e.nachweisPflichtig && e.lnStand === "fehlt").length;
  beforeAll(() => { vi.useFakeTimers({ now: jetzt, toFake: ["Date"] }); }); afterAll(() => { vi.useRealTimers(); });   // der Tagesbericht rechnet mit der Uhr
  it("fehlen diese Woche", () => {
    const m = stadtLn({ gelesen: { weeks, lnStaende: lnStaendeFlach(weeks, alt.lnState), lnDigital: lnDigitalFlach(weeks, dokumente, { index: abgeleiteteLnIndex, zustand: abgeleiteterLn }), bestaetigungen: [], durchfuehrung: [], baustellen: [], mitarbeiter: sd.mitarbeiter }, heute: HEUTE, kw: "2026-12-14", profil: "chefin", rechte: ["ln", "berichte"] });
    const tage = Array.from({ length: 7 }, (_, d) => isoDay(dayDate(weeks[1].monday, d)));
    gleich({
      "LN-Management": mgmtBilanz(liste(dokumente)).fehlen,
      "Menü und Cockpits": menue(dokumente),
      Tagesbericht: tage.reduce((n, datum) => n + tagesFakten({ week: weeks[1], lnState: alt.lnState, dokumente, datum }).lnFehlt, 0),
      Wily: zahlIn(wily("Wie viele Leistungsnachweise fehlen diese Woche?", w), "davon fehlen|fehlen"),
      Stadt: m.objekte.filter((o) => o.id.startsWith(`ln:${tage[0]}`) && o.stufe === "offen").length,
    }, 2);
    expect(menue(null)).toBe(3);   // ohne die Dokumente gefragt : der unterschriebene zählte als fehlend
  });
  it("jede Zählung fragt mit den Dokumenten : kein Schirm ruft lnManagementListe ohne sie", () => {
    const OHNE = { "modules/ln/management.js": 1, "lib/zwilling/loesen/beweis-leser.js": 1, "lib/zwilling/loesen/u-nachweise-tueren.js": 1 };   // Ziele einer neuen Zuordnung ; zwei Türen, die nur eingereichte (mit Eintrag) suchen
    const dateien = (o) => readdirSync(o, { withFileTypes: true }).flatMap((d) => (d.name === "__tests__" ? [] : d.isDirectory() ? dateien(join(o, d.name)) : /\.jsx?$/.test(d.name) ? [join(o, d.name)] : []));
    const teile = (t, i) => { let tiefe = 0, n = 1; for (let k = i; k < t.length; k++) { const c = t[k]; if ("([{".includes(c)) tiefe++; else if (")]}".includes(c)) { if (!tiefe) return n; tiefe--; } else if (c === "," && !tiefe) n++; } return n; };
    const src = join(process.cwd(), "src"), aus = {};
    for (const p of dateien(src)) { const t = readFileSync(p, "utf8"); if (!t.includes("lnManagementListe(")) continue;
      for (const m of t.matchAll(/lnManagementListe\((?!week\)`)/g)) if (!/function $/.test(t.slice(m.index - 9, m.index)) && teile(t, m.index + m[0].length) < 4) aus[p.slice(src.length + 1)] = (aus[p.slice(src.length + 1)] || 0) + 1; }
    expect(aus).toEqual(OHNE);
  });
  it("die Kachel im Bericht zählt dieselben offenen", () => {
    const b = mgmtBilanz(liste(dokumente));
    expect(berichtKachelWelt({ week: weeks[1], lnState: alt.lnState, dokumente, data: w.data, jetzt }).lnb).toEqual({ offen: b.ohneLn, gesamt: b.gesamt, abgelehnt: b.abgelehnt });
  });
});

describe("Betten : ein reserviertes Bett ist nicht frei", () => {
  it("frei heute", () => {
    const w = welt(), U = w.fragen.unterkunft.wert, m = stadtBetten({ gelesen: { unterkuenfte: U.liste, zuordnungen: zuordnungenAuszug(U.zuordnungen), vertraege: [], probleme: [], schichten: [], mitarbeiter: w.data.stammdaten.mitarbeiter, baustellen: [] }, heute: HEUTE, kw: "2026-12-14", profil: "chefin", rechte: ["unterkunft"] });
    gleich({
      Unterkunft: kapazitaetGesamt(U.liste, U.zuordnungen, new Date(w.jetzt)).frei,
      Smart: RECHNER.bettenFrei({ unterkuenfte: U.liste, unterkunftZuordnungen: U.zuordnungen, weeks: w.data.weeks }, { heute: HEUTE, tag: HEUTE, jetzt: new Date(w.jetzt) }).zahl,
      Wily: zahlIn(wily("Wie viele Betten sind heute frei?", w), "Betten"),
      Stadt: m.objekte.flatMap((o) => o.naechte || []).filter((n) => n.tag === HEUTE && n.zustand === "frei").length,
    }, 3);
  });
});

describe("Fahrten : jedes Auto einmal, aus beiden Registern", () => {
  const fg = (id, status, m, baustelle, mehr = {}) => ({ id, status, datum: MORGEN, baustelle, fahrer: { maId: m, name: { m1: "Max Muster", m2: "Beispiel Ben", m3: "Anna Musterfrau" }[m] }, mitfahrer: [], plaetze: 3, abfahrtZeit: "05:15", fahrzeugId: "privat", ...mehr });
  const hand = (id, m, name, baustelle, mehr = {}) => ({ id, datum: MORGEN, baustelle, fahrerId: m, fahrerName: name, mitfahrer: [], plaetze: 3, abfahrtZeit: "05:15", ...mehr });
  const w0 = welt(), regeln = w0.fragen.fahrtListe.wert.regeln;
  const schirme = (gemeinschaften, von, weeks = w0.data.weeks) => {
    const w = mit({ fahrtListe: { gemeinschaften, hand: von, regeln } }, { weeks }), k = { weeks, fahrgemeinschaften: gemeinschaften, handfahrten: von }, f = { heute: HEUTE, tag: MORGEN, jetzt: new Date(w.jetzt) };
    const eins = allEinsaetze({ weeks }).filter((e) => e.name), S = eins.map((e, i) => ({ id: `s${i}`, ma: e.maId, datum: isoDay(dayDate(e.monday, e.tag)), baustelle: e.baustelle, auto: e.auto }));
    const R = fahrtRegel({ fahrgemeinschaften: gemeinschaften, fahrten: fahrtenAuszug(von), autos: S.filter((s) => s.auto), plan: S });
    const m = stadtFahrten({ gelesen: { fahrgemeinschaften: gemeinschaften, vorschlaege: [], probleme: [], fahrten: fahrtenAuszug(von), fahrzeuge: [], scheine: [], autos: [], fzZuordnungen: [], schichten: [], mitarbeiter: w.data.stammdaten.mitarbeiter, baustellen: [] }, heute: HEUTE, kw: "2026-12-14", profil: "chefin", rechte: ["fahrgemeinschaft"] });
    const F = fahrtenAm(gemeinschaften, von, MORGEN, HEUTE), ohne = new Set(anreiseAm(weeks, F, MORGEN).filter((e) => !e.fahrt).map((e) => e.name)).size;
    return { fahrten: { Fahrgemeinschaft: F.length, Smart: RECHNER.abfahrten(k, f).zahl, Wily: zahlIn(wily("Wie viele Fahrten gibt es morgen?", w), "Fahrt"), Stadt: m.objekte.filter((o) => o.tag === MORGEN && ["zusage", "abfahrt", "gefahren"].includes(o.stufe)).length },
      ohne: { Fahrgemeinschaft: ohne, Smart: RECHNER.ohnePlatz(k, f).zahl, Wily: zahlIn(wily("Wer hat morgen keinen Platz im Auto?", w), "Person"), Stadt: new Set(S.filter((s) => s.datum === MORGEN && R(s.ma, s.datum, { vorbei: false, baustelle: s.baustelle }) === null).map((s) => s.ma)).size } };
  };
  const eine = fg("g1", "Bestätigt", "m1", "Bahnhof Muster");
  it("nur eine bestätigte", () => { const s = schirme([eine], []); gleich(s.fahrten, 1); gleich(s.ohne, 1); });
  it("dazu eine von Hand", () => { const s = schirme([eine], [hand("h1", "m2", "Beispiel Ben", "Gleis Beispiel")]); gleich(s.fahrten, 2); gleich(s.ohne, 0); });
  it("dasselbe Auto steht in beiden Registern", () => { const s = schirme([eine], [hand("h1", "m1", "Max Muster", "Bahnhof Muster")]); gleich(s.fahrten, 1); gleich(s.ohne, 1); });
  it("eine mit gemeldetem Problem und eine aufgelöste fahren nicht", () => { const s = schirme([eine, fg("g2", "Problem", "m2", "Gleis Beispiel"), fg("g3", "Beendet", "m2", "Gleis Beispiel")], []); gleich(s.fahrten, 1); gleich(s.ohne, 1); });
  it("wer im Wochenplan « Auto » hat, braucht keinen Platz", () => {
    const weeks = structuredClone(w0.data.weeks); for (const b of weeks[1].blocks) for (const r of b.pers) { const p = r.perDay && r.perDay[3]; if (p && /Ben/.test(`${p.gemeldet || ""}${p.abgerechnet || ""}`)) p.auto = "x"; }
    const s = schirme([eine], [], weeks); gleich(s.fahrten, 1); gleich(s.ohne, 0);
  });
  it("beendet heißt gefahren, wenn der Tag vorbei ist oder die Fahrt als durchgeführt eingetragen ist", () => {
    expect([{ status: "Beendet", datum: "2026-12-15" }, { status: "Beendet", datum: MORGEN }, { status: "Beendet", datum: MORGEN, durchgefuehrt: true }, { status: "Problem", datum: MORGEN }].map((g) => fgFaehrt(g, HEUTE))).toEqual([true, false, true, false]);
  });
});

describe("Kosten : offen ist, worüber noch jemand entscheiden muss", () => {
  it("Gemeinkosten sind entschieden, eine Unterkunft teilt sich auf ihre Baustellen auf", () => {
    const w0 = welt(), alt = w0.fragen.wirtschaftKosten.wert, k = (id, kategorie, betrag, mehr = {}) => ({ id, kategorie, betrag, datum: "2026-12-10", bezeichnung: id, quelle: "Verwaltung", ...mehr });
    const K = { ...alt, positionen: [...alt.positionen, k("gemein", "sonstiges", 700, { nichtUmlegen: true }), k("haus", "unterkunft", 200, { belegung: { maId: "m1", name: "Max Muster", von: "2026-12-14", bis: "2026-12-18" } })] }, w = mit({ wirtschaftKosten: K });
    const st = { alleKosten: K.positionen, zuordnungen: K.zuordnungen, einstellungen: K.einstellungen }, eins = allEinsaetze({ weeks: w.data.weeks }), liste = kostenListe(st, eins);
    gleich({
      "Kosten-Zuordnung": liste.filter(istOffeneKosten).length,
      Smart: RECHNER.kostenOffen({ statistik: st, weeks: w.data.weeks }, { heute: HEUTE }).zahl,
      Wily: zahlIn(wily("Welche Kosten sind noch nicht zugeordnet?", w), "Kostenposition"),
      "Stadt (Kosten-Zuordnung)": kostenOffenAuszug(liste).length,
      "Stadt (Monatsabschluss)": offeneKosten(st, eins).length,
    }, 2);
    expect(liste.some((x) => x.id === "gemein")).toBe(true); expect(liste.filter((x) => String(x.id).startsWith("haus")).length).toBe(2);
  });
});
