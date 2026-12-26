// ============================================================
//  DER ZWILLING LÖST · NACHWEISE UND PROJEKTE (S2, 24.12.2026 ; Chef 23:08) — `ln`, `bericht`, `durch`, `projekt`. PUR : die Knöpfe ; die Türen stehen in u-nachweise-tueren.js.
//  Der Vertrag steht in vertrag.js. Die Aufgabe an den Dienst gibt das Register dazu (u-aufgabe.js).
//  Dinge der Stadt : « ln:<Montag>:<Kasten>-<Tag> », « schicht:… » (gleich gebaut), « ln-woche:<Montag>:<Kasten>:<Baustelle> », « lnanfrage:<id> », « tagesbericht:<Konto> », « projekt:<id> », « ohne-projekt:<Baustelle> ».
//  `darf(wer)` : ein Recht, das kein Schreibbereich ist (Tagesbericht-Stand) .
//  Nichts geht von hier an einen Kunden oder an Lexoffice.
// ============================================================
import { lnStand } from "./lnStand.js"; import { darfTagesberichtStand } from "../../../modules/tagesbericht/schalter.js"; import { berlinTag, berlinTagPlus } from "../../dates.js";

export const NACHWEIS_TUER = Object.freeze({ WISSEN: "nwWissen", LN_PLAN: "nwLnVorbereiten", BERICHT: "nwBerichtErinnern", DURCH: "nwDurchgefuehrt", NICHT: "nwNichtStattgefunden", PROJEKT_NEU: "nwProjektAnlegen", PROJEKT_ZU: "nwProjektZuordnen", PROJEKT_PLAN: "nwProjektErgaenzen", NACHTRAG: "nwNachtrag", WERT: "nwProjektWert", LN_JA: "nwLnAnnehmen", LN_NEIN: "nwLnZurueckgeben", LN_DOCH: "nwLnDochAnnehmen", LN_SEHEN: "nwLnAnsehen", LN_SCAN: "nwLnZuordnen" });

const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), txt = (v) => String(v == null ? "" : v).trim(), n1 = (n, ein, viele) => (n === 1 ? ein : viele(n));
export const kennung = (d) => txt(d && typeof d === "object" ? d.id : d);
const ids = (dinge) => [...new Set(L(dinge).map(kennung).filter(Boolean))];
/** Ohne Montag im Namen : die laufende Woche, in Berlin. */
const dieseWoche = () => { const h = berlinTag(new Date()); return berlinTagPlus(h, -((new Date(`${h}T12:00:00Z`).getUTCDay() + 6) % 7)); };
/** Ein Ding der Stadt → was die App davon weiß ; `null` : keins von diesen. */
export function dingLesen(id) {
  const t = kennung(id); let m;
  if ((m = /^(?:ln|schicht):(?:(\d{4}-\d\d-\d\d):)?(\d+)-(\d)$/u.exec(t))) return { art: "tag", montag: m[1] || dieseWoche(), bi: +m[2], d: +m[3] };
  if ((m = /^ln-woche:(?:(\d{4}-\d\d-\d\d):)?(\d+)(?::|$)/u.exec(t))) return { art: "woche", montag: m[1] || dieseWoche(), bi: +m[2] };
  if ((m = /^ln:kl:([^|]+)\|(\d+)#(.+)$/u.exec(t))) return { art: "beleg", woche: m[1], bi: +m[2], rec: m[3] };   // ein Rücklauf, so wie der Server ihn nennt (ln/lnLage1223.js) : Woche, Kasten, Blatt
  if ((m = /^ln-scan:(.+)$/u.exec(t))) return { art: "scan", schluessel: m[1] };   // ein Blatt, das noch bei keiner Baustelle liegt (meldung.js)
  if ((m = /^(lnanfrage|tagesbericht|projekt|ohne-projekt):([\s\S]+)$/u.exec(t))) return { art: m[1], schluessel: m[2] };
  // die Meldungen des Kompass zum Vertrag (« lv_alarm », « stunden_ohne_lv ») meinen ihr Projekt
  if ((m = /^(?:[a-z]+:)?kompass:(?:lv_alarm|lv_waechter|stunden_ohne_lv):(?:lv-ursache|lv-alarm|lv-verbrauch|ohne-lv):([^:]+)/u.exec(t))) return { art: "projekt", schluessel: m[1], meldung: true };
  return null;
}
const art = (...a) => (d) => { const x = dingLesen(d); return !!x && a.includes(x.art); }, konto = (d) => { const x = dingLesen(d); return !!x && x.art === "tagesbericht" && !/^\d{4}-\d\d-\d\d$/u.test(x.schluessel); };
/** Dieselben Gründe wie im Schirm Durchführung (durchfuehrung/logic.js, AUSFALL_GRUENDE ; der Versuch vergleicht). */
export const AUSFALL_GRUND = Object.freeze([["ersetzt", "Durch andere Person ersetzt"], ["krank", "Krank gemeldet"], ["nicht_erschienen", "Nicht erschienen (ohne Abmeldung)"], ["verspaetet_weg", "Zu spät — Einsatz nicht angetreten"], ["storniert", "Einsatz kurzfristig storniert"], ["sonstiges", "Sonstiges"]]);
/** Dieselben Gründe wie im LN-Management (ln/management.js, ABLEHNUNG_GRUENDE ; der Versuch vergleicht) : hier noch einmal, damit die Knöpfe nicht das ganze Modul laden. */
export const LN_GRUND = Object.freeze([["unleserlich", "Unleserlich / schlechte Qualität"], ["unvollstaendig", "Unvollständig (Zeiten fehlen)"], ["unterschrift_fehlt", "Unterschrift fehlt"], ["falsches_datum", "Falsches Datum"], ["falsche_baustelle", "Falsche Baustelle"], ["falsches_formular", "Falsches Formular"], ["sonstiges", "Sonstiges (siehe Notiz)"]]);
const LN = { ursache: "ln", recht: ["ln", "ln_anforderung"], passt: art("tag", "woche", "lnanfrage", "beleg") }, TB = { ursache: "bericht", recht: null, darf: (wer) => darfTagesberichtStand(wer && wer.drole), passt: konto }, DF = { ursache: "durch", recht: ["durchfuehrung"], passt: art("tag") }, PJ = { ursache: "projekt", recht: ["projekte"] };
/** Der Satz der Zeile sagt, was dem Projekt fehlt ; ohne Satz gilt jeder Weg. */
const wegen = (re) => (d) => { const x = dingLesen(d), g = txt(d && d.grund); return !!x && x.art === "projekt" && (x.meldung ? re === MEHR : !g || re.test(g)); };
const ENDE = /Projektende|außerhalb des Zeitraums/u, WERT = /Vertragswert|Preis/u, STUNDEN = /Stunden im Vertrag/u, MEHR = /mehr als im Vertrag|Nachtrag|% des Vertrag/u, ANGABE = /Zuordnung|Nummer|Zeitraum|Kunde/u;
const wert = (feld) => ({ porte: NACHWEIS_TUER.WERT, args: (dinge, { eingabe = "" } = {}) => ({ dinge: ids(dinge).slice(0, 1), feld, wert: txt(eingabe) }) });
/** Der Stand kommt aus dem Satz der Zeile (lnStand.js) : fehlt, abgelehnt, wartet auf die Unterschrift, wartet auf die Prüfung ; eine Woche kann mehreres sein. */
const liegtDa = (d) => art("beleg")(d) || lnStand(d).liegt, zurueckDa = (d) => art("tag", "woche")(d) && lnStand(d).abgelehnt, lnFehlt = (d) => art("tag", "woche", "lnanfrage")(d) && lnStand(d).fehlt;
const alles = (dinge) => ({ dinge: ids(dinge) });
/** Was `nwWissen` vorher gelesen hat (die Tür schreibt nichts) : { [ding.id]: { zu: [Lösung, die hier sicher nein sagt], n: { [Lösung]: Zahl } } }. Ungelesen : alles bleibt, wie es ist ; die Tür prüft beim Druck noch einmal. */
const WISSEN = new Map(); export function nachweisWissenSetzen(je) { if (!je) return WISSEN.clear(); for (const [id, w] of Object.entries(je)) WISSEN.set(id, w); }
/** Wer als Einziges noch offen ist, weil abgesagt oder abwesend ; ungelesen : niemand. */
const wegLeute = (dinge) => [...new Set(L(dinge).flatMap((d) => (WISSEN.get(kennung(d)) || {}).leute || []))];
/** « am 22.12. » : bei einer einzigen Schicht gehört der Tag in den Knopf. */
const wann = (dinge) => { const l = ids(dinge), t = l.length === 1 && dingLesen(l[0]); return t && t.art === "tag" ? `am ${berlinTagPlus(t.montag, t.d).slice(5).split("-").reverse().join(".")}. ` : ""; };
const geht = (loesung, passt) => (d) => passt(d) && !((WISSEN.get(kennung(d)) || {}).zu || []).includes(loesung), anzahl = (loesung, dinge) => { const l = L(dinge).map((d) => ((WISSEN.get(kennung(d)) || {}).n || {})[loesung]); return l.length && l.every((x) => x > 0) ? l.reduce((s, x) => s + x, 0) : 0; };

export const LOESUNGEN = Object.freeze([
  // --- Leistungsnachweis fehlt
  { ...LN, id: "ln-plan", passt: lnFehlt, recht: ["dateien"], haupt: false, einzeln: true, porte: NACHWEIS_TUER.LN_PLAN, args: alles, knopf: (n) => n1(n, "Aus dem Plan ausfüllen", () => "Alle aus dem Plan ausfüllen"),
    wirkung: () => "Der Leistungsnachweis wird mit den Zeiten und Personen aus dem Plan vorbereitet. Es fehlt dann nur noch die Unterschrift." },
  { ...LN, id: "ln-annehmen", passt: (d) => LN.passt(d) && liegtDa(d), recht: ["ln"], haupt: true, einzeln: true, porte: NACHWEIS_TUER.LN_JA, args: alles, kurz: "Annehmen", knopf: (n) => n1(n, "Geprüft, annehmen", () => "Alle geprüft, annehmen"), wirkung: (n) => n1(n, "Der eingereichte Leistungsnachweis gilt, und der Tag kann abgerechnet werden. An den Kunden geht nichts.", () => "Die eingereichten Leistungsnachweise gelten, und ihre Tage können abgerechnet werden. An den Kunden geht nichts.") },
  { ...LN, id: "ln-zurueckgeben", kurz: "Zurückgeben", danach: "zurückgegeben", passt: (d) => LN.passt(d) && liegtDa(d), recht: ["ln"], haupt: false, einzeln: true, nurEinzeln: true, porte: NACHWEIS_TUER.LN_NEIN, eingabe: [{ id: "grund", art: "wahl", wort: "Was stimmt nicht?", wahl: () => LN_GRUND }, { id: "notiz", art: "text", wort: "Notiz", frei: true }],
    args: (dinge, { eingabe } = {}) => ({ dinge: ids(dinge), grund: txt(eingabe && eingabe.grund), notiz: txt(eingabe && eingabe.notiz) }), knopf: () => "Mit Grund zurückgeben", wirkung: () => "Wer ihn geschickt hat, bekommt den Grund aufs Telefon und schickt einen neuen." },
  { ...LN, id: "ln-doch-annehmen", kurz: "Doch annehmen", danach: "angenommen", passt: zurueckDa, recht: ["ln"], haupt: false, einzeln: true, porte: NACHWEIS_TUER.LN_DOCH, args: alles, knopf: (n) => n1(n, "Doch annehmen", () => "Alle doch annehmen"), wirkung: () => "Der zurückgegebene Leistungsnachweis gilt jetzt doch, und der Tag kann abgerechnet werden. An den Kunden geht nichts." },
  { ...LN, id: "ln-zuordnen", kurz: "Zuordnen", danach: "zugeordnet", passt: art("scan"), recht: ["dateien"], haupt: true, einzeln: true, nurEinzeln: true, porte: NACHWEIS_TUER.LN_SCAN, eingabe: { id: "kasten", art: "wahl", wort: "Baustelle und Woche", quelle: "nwLnZuordnenWahl" }, args: (dinge, { eingabe = "" } = {}) => ({ dinge: ids(dinge).slice(0, 1), kasten: txt(eingabe && typeof eingabe === "object" ? eingabe.kasten : eingabe) }),
    knopf: () => "Einer Baustelle zuordnen", wirkung: () => "Das Blatt liegt danach bei dieser Baustelle und ihrem Zeitraum und wartet auf die Prüfung." },
  { ...LN, id: "ln-scan-ansehen", kurz: "Ansehen", passt: art("scan"), recht: ["ln", "ln_anforderung", "dateien"], haupt: false, einzeln: true, nurEinzeln: true, porte: NACHWEIS_TUER.LN_SEHEN, args: alles, knopf: () => "Nachweis ansehen", wirkung: () => "Öffnet genau dieses Blatt." },
  { ...LN, id: "ln-ansehen", kurz: "Ansehen", passt: (d) => LN.passt(d) && (liegtDa(d) || zurueckDa(d)), recht: ["ln", "ln_anforderung"], haupt: false, einzeln: true, nurEinzeln: true, porte: NACHWEIS_TUER.LN_SEHEN, args: alles, knopf: () => "Nachweis ansehen", wirkung: () => "Öffnet genau dieses Blatt." },
  // --- Tagesbericht fehlt
  { ...TB, id: "bericht-erinnern", passt: geht("bericht-erinnern", TB.passt), wissen: NACHWEIS_TUER.WISSEN, haupt: true, einzeln: true, porte: NACHWEIS_TUER.BERICHT, args: alles, knopf: (n) => n1(n, "Jetzt erinnern", (z) => `${z} Personen jetzt erinnern`), wirkung: () => "Jede Person bekommt eine Nachricht mit ihren offenen Tagen, höchstens eine am Tag. Das lässt sich nicht zurücknehmen." },
  // --- Durchführung nicht eingetragen
  { ...DF, id: "durch-ja", passt: geht("durch-ja", DF.passt), wissen: NACHWEIS_TUER.WISSEN, haupt: true, einzeln: true, porte: NACHWEIS_TUER.DURCH, args: alles, knopf: (n) => n1(n, "Hat stattgefunden", (z) => `Alle ${z} haben stattgefunden`), wirkung: () => "Alle eingeteilten Personen gelten an diesem Tag als da. Das zählt für den Lohn. Wer abwesend gemeldet ist oder abgesagt hat, bleibt offen." },
  { ...DF, id: "durch-nein", passt: geht("durch-nein", DF.passt), kurz: "Fand nicht statt", haupt: false, einzeln: true, nurEinzeln: true, porte: NACHWEIS_TUER.NICHT, knopf: () => "Hat nicht stattgefunden", wirkung: () => "Die Schicht zählt für niemanden, und die Personen bekommen Bescheid.",
    eingabe: { art: "wahl", wort: "Grund", wahl: () => [["storniert", "Einsatz kurzfristig storniert"], ["sonstiges", "Sonstiges"]] }, args: (dinge, { eingabe = "" } = {}) => ({ dinge: ids(dinge).slice(0, 1), grund: txt(eingabe) }) },
  // JUMEAU-2 25.12. : offen ist nur noch, wer abgesagt hat oder abwesend gemeldet ist (nwWissen hat es gelesen) ; vorher sagte « Hat stattgefunden » dort nein
  { ...DF, id: "durch-nicht-da", passt: (d) => DF.passt(d) && wegLeute([d]).length > 0, kurz: "War nicht da", haupt: true, einzeln: true, porte: NACHWEIS_TUER.NICHT, knopf: (n, dinge) => { const l = wegLeute(dinge); return l.length === 1 ? `${l[0]} war ${wann(dinge)}nicht da` : `${l.length} Personen waren ${wann(dinge)}nicht da`; }, wirkung: (n, dinge) => { const l = wegLeute(dinge); return l.length > 1 ? `${l.join(", ")}: abgesagt oder abwesend gemeldet. Die Stunden zählen dann nicht, und die Personen bekommen Bescheid.` : "Hat abgesagt oder ist abwesend gemeldet. Die Stunden zählen dann nicht, und die Person bekommt Bescheid."; },
    eingabe: { art: "wahl", wort: "Grund", wahl: () => AUSFALL_GRUND.map((x) => [...x]) }, args: (dinge, { eingabe = "" } = {}) => ({ dinge: ids(dinge), grund: txt(eingabe), nurWeg: true }) },
  { ...DF, id: "durch-doch-da", passt: (d) => DF.passt(d) && wegLeute([d]).length > 0, kurz: "War doch da", haupt: false, einzeln: true, porte: NACHWEIS_TUER.DURCH, knopf: (n, dinge) => { const l = wegLeute(dinge); return l.length === 1 ? `${l[0]} war ${wann(dinge)}doch da` : `${l.length} Personen waren ${wann(dinge)}doch da`; }, wirkung: () => "Trägt den Tag als gearbeitet ein. Nach einer Absage zählt der Lohn erst, wenn die Schicht bestätigt ist.", args: (dinge) => ({ dinge: ids(dinge), doch: true }) },
  // --- Auftrag oder Projekt fehlt
  { ...PJ, id: "projekt-anlegen", passt: art("ohne-projekt"), haupt: true, einzeln: true, porte: NACHWEIS_TUER.PROJEKT_NEU, args: alles, knopf: (n) => n1(n, "Projekt dafür anlegen", (z) => `${z} Projekte anlegen`), wirkung: () => "Kunde, Nummern und Zeitraum kommen aus dem Wochenplan. Die Stunden gehören danach zu diesem Projekt." },
  { ...PJ, id: "projekt-zuordnen", passt: art("ohne-projekt"), haupt: false, einzeln: true, porte: NACHWEIS_TUER.PROJEKT_ZU, eingabe: { art: "wahl", wort: "Projekt", quelle: "nwProjektWahl" }, knopf: () => "Einem Projekt zuordnen", wirkung: () => "Die Baustelle und ihre Nummern kommen zu dem Projekt, das du wählst.", args: (dinge, { eingabe = "" } = {}) => ({ dinge: ids(dinge), projekt: txt(eingabe) }) },
  { ...PJ, id: "projekt-ergaenzen", passt: geht("projekt-ergaenzen", wegen(ANGABE)), wissen: NACHWEIS_TUER.WISSEN, haupt: true, einzeln: true, porte: NACHWEIS_TUER.PROJEKT_PLAN, args: alles, knopf: (n) => n1(n, "Aus dem Plan ergänzen", (z) => `${z} Projekte aus dem Plan ergänzen`), wirkung: () => "Fehlende Nummern, Zeitraum und Kunde kommen aus dem Wochenplan. Was schon eingetragen ist, bleibt." },
  { ...PJ, id: "projekt-nachtrag", passt: geht("projekt-nachtrag", wegen(MEHR)), wissen: NACHWEIS_TUER.WISSEN, recht: ["nachtrag"], haupt: false, einzeln: true, porte: NACHWEIS_TUER.NACHTRAG, args: alles, knopf: (n, dinge) => { const z = anzahl("projekt-nachtrag", dinge); return z > 1 ? `${z} Nachträge erfassen` : z === 1 ? "Nachtrag erfassen" : n1(n, "Nachtrag erfassen", () => "Nachträge erfassen"); }, wirkung: (n, dinge) => `${anzahl("projekt-nachtrag", dinge) > 1 ? "Jede Leistung über dem Vertrag (Stunden, Funktion, Material) wird ein eigener Nachtrag." : "Was über dem Vertrag liegt, wird als Nachtrag erfasst."} An den Kunden geht noch nichts.` },
  { ...PJ, id: "projekt-ende", passt: wegen(ENDE), haupt: false, einzeln: true, nurEinzeln: true, ...wert("bis"), eingabe: { art: "tag", wort: "Neues Ende" }, knopf: () => "Projekt verlängern", wirkung: () => "Das Projekt läuft bis zu diesem Tag. Am Vertrag ändert sich sonst nichts." },
  { ...PJ, id: "projekt-stunden", kurz: "Stunden eintragen", passt: wegen(STUNDEN), haupt: false, einzeln: true, nurEinzeln: true, ...wert("stunden"), eingabe: { art: "zahl", wort: "Stunden im Vertrag" }, knopf: () => "Vertragsstunden eintragen", wirkung: () => "Danach zeigt das Projekt, wie viele Stunden noch frei sind." },
  { ...PJ, id: "projekt-wert", passt: wegen(WERT), haupt: false, einzeln: true, nurEinzeln: true, ...wert("budget"), eingabe: { art: "zahl", wort: "Vertragswert in Euro" }, knopf: () => "Vertragswert eintragen", wirkung: () => "Danach zeigt das Projekt, wie viel vom Vertrag verbraucht ist." },
].map(Object.freeze));
