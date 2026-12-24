// S1-FRAGEN · le monde inventé des bancs : chaque source des lecteurs, aux formes que l'hôte rend. Aucun vrai nom, aucun vrai montant.
import { quellen as ln } from "./welt-ln.js";
import { quellen as lohn } from "./welt-lohn.js";
import { quellen as material } from "./welt-material.js";
import { quellen as fuhrpark } from "./welt-fuhrpark.js";
import { quellen as kraftstoff } from "./welt-kraftstoff.js";
import { quellen as unterkunft } from "./welt-unterkunft.js";
import { quellen as fahrt } from "./welt-fahrt.js";
import { quellen as wirtschaft } from "./welt-wirtschaft.js";
import { quellen as projekte } from "./welt-projekte.js";
import { quellen as qualitaet, abweichungen } from "./welt-qualitaet.js";
import { quellen as koordination } from "./welt-koordination.js";
import { quellen as kommunikation } from "./welt-kommunikation.js";
import { quellen as dokumente } from "./welt-dokumente.js";
import { quellen as system } from "./welt-system.js";
import { quellen as mitarbeiter } from "./welt-mitarbeiter.js";
import { quellen as rest } from "./welt-rest.js";

const tage = (f) => Array.from({ length: 7 }, (_, d) => f(d));
export const JETZT = "2026-12-16T10:00:00";   // un mercredi, KW 51
const LESEZEIT = "2026-12-16T09:59:50";
const person = (name, maId, funktion, von) => ({ perDay: tage((d) => (von(d) ? { gemeldet: name, maId, funktion } : {})) });
const kasten = (ort, wann, uhrzeit, pers, tag = {}) => ({ titles: tage((d) => (wann(d) ? ort : "")), days: tage((d) => (wann(d) ? { uhrzeit, anr: "A-9001", kunde: "Muster AG", tp: "Tor Nord", ...(tag[d] || {}) } : {})), pers });
export const wochen = () => [
  { tag: "KW50", monday: "2026-12-07T00:00:00.000Z", blocks: [kasten("Bahnhof Muster", (d) => d < 5, "06:00-14:00", [person("Max Muster", "m1", "SAKRA", (d) => d < 5)])] },
  { tag: "KW51", monday: "2026-12-14T00:00:00.000Z", blocks: [
    kasten("Bahnhof Muster", (d) => d < 5, "06:00-14:00", [person("Max Muster", "m1", "SAKRA", (d) => d < 4), person("", "", "SIPO", (d) => d === 3)]),
    kasten("Gleis Beispiel", (d) => d < 5, "22:00-06:00", [person("Beispiel Ben", "m2", "SIPO", (d) => d < 5), person("Max Muster", "m1", "SAKRA", (d) => d === 3)]),
  ] },
  { tag: "KW52", monday: "2026-12-21T00:00:00.000Z", blocks: [kasten("Bahnhof Muster", (d) => d < 2, "06:00-14:00", [person("Anna Musterfrau", "m3", "SIPO", (d) => d < 2)])] },
];
export const stammdaten = () => ({
  mitarbeiter: [{ id: "m1", name: "Max Muster", vertrag: "Vollzeit", funktionen: ["SAKRA"] }, { id: "m2", name: "Beispiel Ben", vertrag: "Vollzeit", funktionen: ["SIPO"] }, { id: "m3", name: "Anna Musterfrau", vertrag: "Teilzeit", funktionen: ["SIPO"] }],
  kunden: ["Muster AG"],
});
export const quellen = () => ({
  verwaltung: {
    dokumentTypen: [{ id: "t1", name: "Sipo-Schein", kategorie: "zertifikat", pflicht: true, warnungTage: [30, 7] }, { id: "t2", name: "GEHEIME-UNTERSUCHUNG", kategorie: "medizinisch", pflicht: true, warnungTage: [30] }],
    maDokumente: [
      { id: "d1", mitarbeiterId: "m1", typId: "t1", ablaufAm: "2026-12-20", createdAt: "2026-01-01", pruefung: { status: "geprueft" } },
      { id: "d2", mitarbeiterId: "m2", typId: "t1", ablaufAm: "2026-12-01", createdAt: "2026-01-01", pruefung: { status: "geprueft" } },
      { id: "d3", mitarbeiterId: "m2", typId: "t2", ablaufAm: "2026-12-02", createdAt: "2026-01-01", pruefung: { status: "geprueft" } },
      { id: "d4", mitarbeiterId: "m3", typId: "t1", ablaufAm: "2028-12-01", createdAt: "2026-01-01", pruefung: { status: "geprueft" } },
    ],
    maFunktionen: {}, urlaubKonto: { m1: { jahr: 2026, anspruch: 24, uebertrag: 0, genommen: 20 }, m2: { jahr: 2026, anspruch: 24, uebertrag: 0, genommen: 24 } },
    schulungen: [{ id: "s1", mitarbeiterId: "m3", thema: "Erste Hilfe", datum: "2026-12-15", bisDatum: "2026-12-18" }, { id: "s2", mitarbeiterId: "m2", thema: "Unterweisung Gleis", datum: "2025-12-01", ablaufAm: "2026-12-01" }],
    psaBestellungen: [{ id: "b1", artikelName: "Warnweste", betrag: 340, datum: "2026-03-02", status: "geliefert" }, { id: "b2", artikelName: "Helm", betrag: 100, datum: "2026-11-02", status: "bestellt" }, { id: "b3", artikelName: "Helm", betrag: 999, datum: "2025-11-02", status: "geliefert" }],
  },
  buero: [],
  bueroProfile: { "k1": { name: "Muster Planerin", drole: "einsatzleiter" }, "k2": { name: "Beispiel Lohn", drole: "lohn" }, "k3": { name: "Max Muster", drole: "mitarbeiter", role: "mitarbeiter" } },
  sonstige: [{ id: "a3", typ: "tausch", name: "Max Muster", mitarbeiterId: "m1", status: "beantragt", createdAt: "2026-12-14T08:00:00Z" }, { id: "a4", typ: "vorschuss", name: "Beispiel Ben", mitarbeiterId: "m2", status: "genehmigt", betrag: 777, createdAt: "2026-12-14T08:00:00Z" }],
  meinVerlauf: { liste: [{ ts: "2026-12-16T08:05:00Z", aktion: "schicht_geloescht", ref: "KW51" }, { ts: "2026-12-16T07:05:00Z", aktion: "fahrzeug_geaendert", ref: "x-77_ab" }, { ts: "2026-12-15T09:00:00Z", aktion: "woche_kopiert", ref: "KW50" }] },
  verlauf: [
    { ts: "2026-12-15T13:05:00Z", domaene: "plan", aktion: "schicht_geloescht", ref: "KW51", akteur: "Muster Planerin" },
    { ts: "2026-12-13T13:05:00Z", domaene: "plan", aktion: "woche_kopiert", ref: "KW50", akteur: "Muster Planerin" },
    { ts: "2026-12-15T09:00:00Z", domaene: "fuhrpark", aktion: "fahrzeug_geaendert", ref: "MU-ST 1", akteur: "Muster Fuhrpark" },
  ],
});
const antraege = () => [
  { id: "a1", typ: "urlaub", name: "Beispiel Ben", maId: "m2", von: "2026-12-21", bis: "2026-12-23", status: "genehmigt", createdAt: "2026-12-01T08:00:00Z" },
  { id: "a2", typ: "krank", name: "Max Muster", maId: "m1", von: "2026-12-22", bis: "2026-12-22", status: "eingereicht", grund: "GEHEIMER-GRUND", createdAt: "2026-12-15T08:00:00Z" },
];
/** `nur(name)` : la clé de la source devient n'importe quelle forme « nom|case ». */
export function welt({ ohne = [], tot = [] } = {}) {
  const Q = Object.assign({}, quellen(), ln(), lohn(), material(), fuhrpark(), kraftstoff(), unterkunft(), fahrt(), wirtschaft(), projekte(), qualitaet(), koordination(), kommunikation(), dokumente(), system(), mitarbeiter(), rest()), fragen = new Proxy({}, { get: (_, k) => { const n = String(k).split("|")[0]; if (ohne.includes(n) || !(n in Q)) return undefined; return { wert: tot.includes(n) ? null : Q[n], stand: new Date(LESEZEIT).toISOString() }; }, has: () => true });
  return { jetzt: JETZT, data: { weeks: ohne.includes("plan") ? null : wochen(), stammdaten: stammdaten() }, antraege: tot.includes("antraege") ? null : antraege(), file: {}, abweichungen: abweichungen(), fragen };
}
