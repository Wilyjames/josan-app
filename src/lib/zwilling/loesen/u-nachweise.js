// ============================================================
//  DER ZWILLING LÖST · NACHWEISE UND PROJEKTE (S2, 24.12.2026 ; Chef 23:08) — `ln`, `bericht`, `durch`, `projekt`. PUR : die Knöpfe ; die Türen stehen in u-nachweise-tueren.js.
//  Dieselbe Form wie u-geld.js : { id, ursache, knopf(n, dinge), wirkung(n, dinge), haupt, einzeln, porte, args(dinge, { eingabe }), recht, sonst, passt, eingabe? }.
//  Dinge der Stadt : « ln:<Montag>:<Kasten>-<Tag> », « schicht:… » (gleich gebaut), « ln-woche:<Montag>:<Kasten>:<Baustelle> », « lnanfrage:<id> », « tagesbericht:<Konto> », « projekt:<id> », « ohne-projekt:<Baustelle> ».
//  `darf(wer)` : ein Recht, das kein Schreibbereich ist (Tagesbericht-Stand) ; `recht: null` ohne `darf` : jedes Profil.
//  Nichts geht von hier an einen Kunden oder an Lexoffice.
// ============================================================
import { darfTagesberichtStand } from "../../../modules/tagesbericht/schalter.js";

export const NACHWEIS_TUER = Object.freeze({ LN: "nwLnErinnern", LN_PLAN: "nwLnVorbereiten", BERICHT: "nwBerichtErinnern", DURCH: "nwDurchgefuehrt", NICHT: "nwNichtStattgefunden", PROJEKT_NEU: "nwProjektAnlegen", PROJEKT_ZU: "nwProjektZuordnen", PROJEKT_PLAN: "nwProjektErgaenzen", NACHTRAG: "nwNachtrag", AUFGABE: "nwAufgabe" });

const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), txt = (v) => String(v == null ? "" : v).trim(), n1 = (n, ein, viele) => (n === 1 ? ein : viele(n));
export const kennung = (d) => txt(d && typeof d === "object" ? d.id : d);
const ids = (dinge) => [...new Set(L(dinge).map(kennung).filter(Boolean))];
/** Ein Ding der Stadt → was die App davon weiß ; `null` : keins von diesen. */
export function dingLesen(id) {
  const t = kennung(id); let m;
  if ((m = /^(?:ln|schicht):(\d{4}-\d\d-\d\d):(\d+)-(\d)$/u.exec(t))) return { art: "tag", montag: m[1], bi: +m[2], d: +m[3] };
  if ((m = /^ln-woche:(\d{4}-\d\d-\d\d):(\d+)(?::|$)/u.exec(t))) return { art: "woche", montag: m[1], bi: +m[2] };
  if ((m = /^(lnanfrage|tagesbericht|projekt|ohne-projekt):([\s\S]+)$/u.exec(t))) return { art: m[1], schluessel: m[2] };
  return null;
}
const art = (...a) => (d) => { const x = dingLesen(d); return !!x && a.includes(x.art); }, konto = (d) => { const x = dingLesen(d); return !!x && x.art === "tagesbericht" && !/^\d{4}-\d\d-\d\d$/u.test(x.schluessel); };
const LN = { ursache: "ln", recht: ["ln", "ln_anforderung"], sonst: "lnb", passt: art("tag", "woche", "lnanfrage") }, TB = { ursache: "bericht", recht: null, darf: (wer) => darfTagesberichtStand(wer && wer.drole), sonst: "qm", passt: konto }, DF = { ursache: "durch", recht: ["durchfuehrung"], sonst: "einsatzleiter", passt: art("tag") }, PJ = { ursache: "projekt", recht: ["projekte"], sonst: "projektmanager" };
const alles = (dinge) => ({ dinge: ids(dinge) }), auf = (was, an, wort) => ({ recht: null, haupt: false, einzeln: true, porte: NACHWEIS_TUER.AUFGABE, args: (dinge) => ({ dinge: ids(dinge), an, was }), knopf: () => `Aufgabe an ${wort}`, wirkung: () => `${wort[0].toUpperCase()}${wort.slice(1)} bekommt eine Aufgabe bis morgen, mit allem, was hier steht.` });

export const NACHWEIS_LOESUNGEN = Object.freeze([
  // --- Leistungsnachweis fehlt
  { ...LN, id: "ln-erinnern", haupt: true, einzeln: true, porte: NACHWEIS_TUER.LN, args: alles, knopf: (n) => n1(n, "Jetzt erinnern", (z) => `Alle ${z} jetzt anmahnen`),
    wirkung: () => "Die Verantwortlichen vor Ort bekommen eine Nachricht aufs Telefon. Wer mehrere schuldet, bekommt eine einzige, in der alle stehen." },
  { ...LN, id: "ln-plan", recht: ["dateien"], haupt: false, einzeln: true, porte: NACHWEIS_TUER.LN_PLAN, args: alles, knopf: (n) => n1(n, "Aus dem Plan ausfüllen", () => "Alle aus dem Plan ausfüllen"),
    wirkung: () => "Der Leistungsnachweis wird mit den Zeiten und Personen aus dem Plan vorbereitet. Es fehlt dann nur noch die Unterschrift." },
  { ...LN, id: "ln-aufgabe", ...auf("ln", "lnb", "das LN-Management") },
  // --- Tagesbericht fehlt
  { ...TB, id: "bericht-erinnern", haupt: true, einzeln: true, porte: NACHWEIS_TUER.BERICHT, args: alles, knopf: (n) => n1(n, "Jetzt erinnern", (z) => `${z} Personen jetzt erinnern`), wirkung: () => "Jede Person bekommt eine Nachricht mit ihren offenen Tagen, höchstens eine am Tag." },
  { ...TB, id: "bericht-aufgabe", ...auf("bericht", "qm", "das Qualitätsmanagement") },
  // --- Durchführung nicht eingetragen
  { ...DF, id: "durch-ja", haupt: true, einzeln: true, porte: NACHWEIS_TUER.DURCH, args: alles, knopf: (n) => n1(n, "Hat stattgefunden", (z) => `Alle ${z} haben stattgefunden`), wirkung: () => "Alle eingeteilten Personen gelten an diesem Tag als da. Das zählt für den Lohn. Wer abwesend gemeldet ist, bleibt offen." },
  { ...DF, id: "durch-nein", haupt: false, einzeln: true, nurEinzeln: true, porte: NACHWEIS_TUER.NICHT, knopf: () => "Hat nicht stattgefunden", wirkung: () => "Die Schicht zählt für niemanden, und die Personen bekommen Bescheid.",
    eingabe: { art: "wahl", wort: "Grund", werte: [["storniert", "Einsatz kurzfristig storniert"], ["sonstiges", "Sonstiges"]] }, args: (dinge, { eingabe = "" } = {}) => ({ dinge: ids(dinge).slice(0, 1), grund: txt(eingabe) }) },
  { ...DF, id: "durch-aufgabe", ...auf("durch", "einsatzleiter", "die Einsatzleitung") },
  // --- Auftrag oder Projekt fehlt
  { ...PJ, id: "projekt-anlegen", passt: art("ohne-projekt"), haupt: true, einzeln: true, porte: NACHWEIS_TUER.PROJEKT_NEU, args: alles, knopf: (n) => n1(n, "Projekt dafür anlegen", (z) => `${z} Projekte anlegen`), wirkung: () => "Kunde, Nummern und Zeitraum kommen aus dem Wochenplan. Die Stunden gehören danach zu diesem Projekt." },
  { ...PJ, id: "projekt-zuordnen", passt: art("ohne-projekt"), haupt: false, einzeln: true, porte: NACHWEIS_TUER.PROJEKT_ZU, eingabe: { art: "wahl", wort: "Projekt", quelle: "projekte" }, knopf: () => "Einem Projekt zuordnen", wirkung: () => "Die Baustelle und ihre Nummern kommen zu dem Projekt, das du wählst.", args: (dinge, { eingabe = "" } = {}) => ({ dinge: ids(dinge), projekt: txt(eingabe) }) },
  { ...PJ, id: "projekt-ergaenzen", passt: art("projekt"), haupt: true, einzeln: true, porte: NACHWEIS_TUER.PROJEKT_PLAN, args: alles, knopf: (n) => n1(n, "Aus dem Plan ergänzen", (z) => `${z} Projekte aus dem Plan ergänzen`), wirkung: () => "Fehlende Nummern, Zeitraum und Kunde kommen aus dem Wochenplan. Was schon eingetragen ist, bleibt." },
  { ...PJ, id: "projekt-nachtrag", passt: art("projekt"), recht: ["nachtrag"], haupt: false, einzeln: true, porte: NACHWEIS_TUER.NACHTRAG, args: alles, knopf: (n) => n1(n, "Nachtrag erfassen", () => "Nachträge erfassen"), wirkung: () => "Die Stunden über dem Vertrag werden als Nachtrag erfasst. An den Kunden geht noch nichts." },
  { ...PJ, id: "projekt-aufgabe", passt: art("projekt", "ohne-projekt"), ...auf("projekt", "projektmanager", "das Projektmanagement") },
].map(Object.freeze));
