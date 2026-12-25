// Z1 · 25.12.2026 — EINE FRAGE, EINE ZAHL, AUF JEDEM SCHIRM. Dieselbe erfundene Welt geht durch die Rechnung jedes Schirms : Lage, Cockpit, Satz am Morgen, Smart, Wily, Stadt.
//  COORD2 sah in Produktion Anträge 8 / 7 / 7 / 6. Hier genügt EINE Abweichung, und der Name des Schirms steht in der Meldung. Kommt ein Schirm dazu, bekommt er hier seine Zeile.
import { describe, it, expect, beforeAll } from "vitest";
import { fragenStellen } from "../../lib/assistent/wissen/fragen/index.js";
import { schriftlich } from "../../lib/assistent/gesprochen.js";
import { welt } from "../../lib/assistent/wissen/fragen/__tests__/welt.js";
import { wartendeAntraegeVon, wartendeSonstigeVon, offeneKennungen } from "../../lib/antraegeWarten1225.js";
import { antraegeFuer } from "../../modules/antraege/logic.js";
import { offeneSchichtenPlan, wartendeAntraege } from "../../modules/v2/ansicht/heuteBuero/zaehlen.js";
import { RECHNER } from "../../modules/smart/profil/rechner.js";
import { engagementQuellen } from "../../modules/planspiel1215/host/engagement1221.js";
import { wocheHolen } from "../../modules/planspiel1215/host/plan1222/optimum/zwillingModell.js";
import { offeneSchichten } from "../../modules/planspielFassung/direkt/faelle/regeln.js";
import { tagVon } from "../../modules/v2/kern/zeit.js";
import { modell as stadtTank } from "../../modules/planspiel1215/lesen/innen/modell1222/domaenen/kraftstoff.js";
import { modell as stadtSignale } from "../../modules/planspiel1215/lesen/innen/modell1222/domaenen/signale.js";
import { abdeckungsLage } from "../../modules/zwillingRegler/q3/abdeckung.js";
import { kraftstoffAusgabeRueckgabe } from "../../modules/kraftstoff/ausgabeRueckgabe.js";
import { funktionslisteBauen, zeilenFiltern } from "../../lib/funktionsliste.js";
import { funktionenVon } from "../../modules/verwaltung/logic.js";
import { funktionsCode } from "../../lib/funktionen.js";

const MITTWOCH = "2026-12-16", DONNERSTAG = "2026-12-17", chefin = { drole: "chefin", person: { name: "Muster Chefin" } };
const antrag = (id, status, mehr = {}) => ({ id, typ: "urlaub", name: "Beispiel Ben", maId: "m2", von: "2027-01-11", bis: "2027-01-12", status, createdAt: "2026-12-10T08:00:00Z", ...mehr });
const sonst = (id, typ, status) => ({ id, typ, status, name: "Max Muster", mitarbeiterId: "m1", createdAt: "2026-12-14T08:00:00Z" });
/** Die Welt der Wily-Proben, mit dem, worüber die Schirme früher stolperten : in Prüfung, Rückfrage, gelöscht, entschieden, Vorschuss ; Beleg abgelehnt ; eine Funktion nur in der Verwaltung, eine nur auf der Karte, eine dort weggenommen. */
function eineWelt() {
  const w = welt(), k = w.fragen.kraftstoff.wert, beleg = (id, status) => ({ ...k.anfragen[3], id, transaktion: { ...k.anfragen[3].transaktion, id: `t-${id}`, anfrageId: id }, beleg: { id: `b-${id}`, transaktionId: `t-${id}`, status, belegBetrag: 25 } });
  const antraege = [antrag("a1", "eingereicht"), antrag("a2", "in_pruefung"), antrag("a3", "genehmigt"), antrag("a4", "abgelehnt"), antrag("a5", "eingereicht", { deletedAt: "2026-12-15T08:00:00Z" })];
  const sonstige = [sonst("s1", "tausch", "beantragt"), sonst("s2", "tausch", "genehmigt"), sonst("s3", "vorschuss", "beantragt")];
  const kraftstoff = { ...k, anfragen: [...k.anfragen, beleg("f5", "eingereicht"), beleg("f6", "abgelehnt")] };
  const stammdaten = { ...w.data.stammdaten, mitarbeiter: [...w.data.stammdaten.mitarbeiter, { id: "m4", name: "Cleo Musterfeld", vertrag: "Vollzeit", funktionen: ["100 SI"] }, { id: "m5", name: "Dora Probe", vertrag: "Vollzeit", funktionen: ["150 SA"] }] };
  const verwaltung = { ...w.fragen.verwaltung.wert, maFunktionen: { m4: ["100 SI", "150 SA"], m5: ["200 HELFER"] } };
  const neu = { kraftstoff, sonstige, verwaltung }, fragen = new Proxy({}, { get: (_, n) => { const s = String(n).split("|")[0]; return s in neu ? { ...w.fragen[n], wert: neu[s] } : w.fragen[n]; }, has: (_, n) => n in w.fragen });
  return { ...w, data: { ...w.data, stammdaten }, antraege, fragen, sonstige, kraftstoff, verwaltung, stammdaten };
}
/** Wie im Haus : der Satz wird zuerst in Schrift gebracht. */
const ORTE = { baustellen: ["Bahnhof Muster", "Gleis Beispiel"], personen: ["Max Muster", "Beispiel Ben", "Anna Musterfrau"] };
const wily = (frage, w) => { const e = fragenStellen(schriftlich(frage, ORTE, "chefin"), chefin, w, { roh: frage }); return e && e.antwort ? e.antwort.kopf : `nicht verstanden : ${frage}`; };
/** « 3 Anträge warten … », « …: 2 Posten sind ohne Person. », « Alle geplanten Posten sind besetzt » → die Zahl ; sonst der ganze Satz (dann ist es rot, und man liest warum). */
const zahlIn = (satz, wort) => { const m = new RegExp(`(\\d+) (?:${wort})`).exec(satz); return m ? +m[1] : /\b(?:Kein|Niemand|Alle geplanten)\b/.test(satz) ? 0 : satz; };
/** Alle Schirme sagen `soll`. */
const gleich = (schirme, soll) => expect(schirme).toEqual(Object.fromEntries(Object.keys(schirme).map((s) => [s, soll])));

describe("eine Frage, eine Zahl, auf jedem Schirm", () => {
  let w; beforeAll(() => { w = eineWelt(); });

  it("Anträge, die warten", () => {
    const glocke = (id) => ({ id: `antrag:${id}`, typ: "antrag_neu", titel: "Neu: Urlaubsantrag", an: "dispo:chefin", created_at: "2026-12-14T08:00:00Z", prioritaet: "wichtig", ziel: { view: "antr" } });
    const alle = [...w.antraege, ...w.sonstige.filter((x) => x.typ !== "vorschuss")], glocken = [...alle.map((x) => glocke(x.id)), { ...glocke("a1"), id: "antrag:a1:p:chefin" }];
    const cockpit = [...wartendeAntraegeVon(w.antraege), ...wartendeSonstigeVon(antraegeFuer(w.sonstige, "chefin"))].length;   // derselbe Ausdruck wie App.jsx (Lage und Cockpit) ; antraege.test.js hält ihn dort fest
    gleich({
      "Lage und Cockpit": cockpit,
      Wily: zahlIn(wily("Wie viele Anträge warten?", w), "Antr[aä]g"),
      Stadt: stadtSignale({ gelesen: { meldungen: glocken, mitarbeiter: [], baustellen: [], feiertage: [], antraegeWarten: offeneKennungen(w.antraege, w.sonstige) }, heute: MITTWOCH, profil: "chefin", rechte: ["antr"] }).objekte.length,
      "Satz am Morgen, mit dem Tausch": wartendeAntraege({ antraege: w.antraege }, { darf: { antraege: true } }) + wartendeSonstigeVon(w.sonstige).length,
    }, 3);
  });

  it("offene Posten der Woche, ab heute", () => {
    const { weeks } = w.data, o = wocheHolen({ heute: MITTWOCH, stand: { weeks, stammdaten: w.stammdaten } }), s = offeneSchichten(o.welt, "KW51", MITTWOCH, tagVon);
    gleich({
      Wily: zahlIn(wily("Welche Posten sind diese Woche offen?", w), "Posten"),
      Smart: RECHNER.postenOffen({ weeks }, { jetzt: new Date(w.jetzt), heute: MITTWOCH }).zahl,
      "Lage (Abdeckung)": abdeckungsLage(null, { week: weeks[1] }).offen,
      Stadt: s.niemand.length + s.posten.reduce((n, x) => n + x.fehlt.reduce((q, f) => q + f.soll - f.ist, 0), 0),
    }, 2);
  });
  it("Schichten, denen an einem Tag jemand fehlt : heute keine, am Donnerstag eine", () => {
    const { weeks } = w.data;
    for (const [tag, wort, soll] of [[MITTWOCH, "heute", 0], [DONNERSTAG, "am Donnerstag", 1]]) {
      const s = offeneSchichten(wocheHolen({ heute: tag, stand: { weeks, stammdaten: w.stammdaten } }).welt, "KW51", tag, tagVon), E = engagementQuellen({ weeks }, tag);
      gleich({
        "Satz am Morgen": offeneSchichtenPlan(weeks, tag),
        Wily: zahlIn(wily(`Welche Posten sind ${wort} offen?`, w), "Posten"),
        Stadt: [...s.niemand, ...s.posten].filter((x) => x.tag === tag).length,
        "Stadt (Stundenkette)": new Set(E.schichten.filter((x) => !x.besetzt && x.iso === tag).map((x) => x.block)).size,
      }, soll);
    }
  });

  it("Tankbelege, die auf die Prüfung warten", () => {
    const l = { ...w.kraftstoff, belegverluste: [], tankbelegPapierkorb: [] };
    gleich({
      Wily: zahlIn(wily("Wie viele Tankbelege sind zu prüfen?", w), "Tankbeleg"),
      Kraftstoff: kraftstoffAusgabeRueckgabe(l.anfragen).maAnfragen.filter((z) => String(z.id).startsWith("mb:")).length,
      Stadt: stadtTank({ gelesen: { leitstand: l, fahrzeuge: [], schichten: [], mitarbeiter: w.stammdaten.mitarbeiter, baustellen: [] }, heute: MITTWOCH, profil: "chefin", rechte: ["fuel"] }).objekte.filter((x) => x.stufe === "pruefung").length,
    }, 2);
  });

  it("wer als Sicherungsaufsicht eingetragen ist : die Zuordnung der Verwaltung zuerst, dann die Karte", () => {
    const { maFunktionen } = w.verwaltung, leute = w.stammdaten.mitarbeiter;
    gleich({
      Wily: zahlIn(wily("Wer darf bei uns alles als Sicherungsaufsicht arbeiten?", w), "Person"),
      Verwaltung: zeilenFiltern(funktionslisteBauen({ sd: w.stammdaten, wochen: w.data.weeks, heute: MITTWOCH, maFunktionen }).zeilen, {}).filter((z) => z.bestaetigt.some((c) => funktionsCode(c) === "150")).length,
      "Planung und Stadt": leute.filter((m) => funktionenVon(m, maFunktionen).some((c) => funktionsCode(c) === "150")).length,
    }, 2);
  });
});
