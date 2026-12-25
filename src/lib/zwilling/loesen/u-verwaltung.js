// ============================================================
//  DER ZWILLING LÖST · VERWALTUNG (A6, 24.12.2026 ; Chef 23:08) — `nachweis`, `termin` (nur Papiere), `ja`, `antwort`, `abwesend`. PUR : die Knöpfe ; die Türen stehen in u-verwaltung-tueren.js. Vertrag : vertrag.js.
//  Regel des Chefs für Anträge : genehmigt wird nur, wenn die Person, die entscheiden darf, es entschieden hat. Ihr Druck IST diese Entscheidung ; die Tür prüft das Recht je Art noch einmal.
//  Dinge : « dokument:<id> », « mitarbeiter:<id> », « schicht:… », « kompass:pflicht_vor_einsatz|nachweis_laeuft_ab|ma_nicht_planbar:… », « vorwarnung:<id> » (Frist vor einem fehlenden Nachweis), « abwesenheit:<id> », « antrag:<id> ».
//  Eine Meldung ohne genannte Person (« Abwesenheit zu bearbeiten ») entscheidet nichts blind : der Antrag wird an Ort und Stelle gewählt.
// ============================================================
import { personenZahl, viele } from "./vertrag.js";

export const VERW_TUER = Object.freeze({ ANFORDERN: "vwNachweisAnfordern", DATUM: "vwNachweisDatum", GEPRUEFT: "vwNachweisGeprueft", STUECKE: "vwNachweisStuecke", GENEHMIGEN: "vwAntragGenehmigen", ABLEHNEN: "vwAntragAblehnen", FRAGEN: "vwAntragNachfragen", ANTRAEGE: "vwAntraegeOffen", ERSATZ: "vwErsatzAufgabe", WISSEN: "vwNachweisWissen" });
/** Was die Tür vorher gelesen hat (JUMEAU-1, 25.12.) : { [ding.id]: { an: [[Person, Name]], geprueft? } | { grund } }. Der Knopf nennt die Personen, die wirklich eine Nachricht bekommen. */
const WISSEN = new Map(); export const nachweisWissenSetzen = (je) => { for (const [id, w] of Object.entries(je)) WISSEN.set(id, w); };
const weiss = (d) => WISSEN.get(d.id) || {}, offenAn = (d) => !weiss(d).grund;
const txt = (v) => String(v == null ? "" : v).trim();

/** Ein Ding der Stadt → was es meint ; null : nichts von hier. */
export function verwDing(id) {
  const t = txt(typeof id === "object" && id ? id.id : id); let m;
  if ((m = /^dokument:(.+)$/u.exec(t))) return { art: "dokument", dok: m[1] };
  if ((m = /^mitarbeiter:(.+)$/u.exec(t))) return { art: "person", person: m[1] };
  if ((m = /^schicht:(?:(\d{4}-\d\d-\d\d):)?(\d+)-(\d)$/u.exec(t))) return { art: "schicht", montag: m[1] || "", bi: +m[2], d: +m[3] };
  if ((m = /(?:pflicht_vor_einsatz|nachweis_laeuft_ab|ma_nicht_planbar):(.+)$/u.exec(t))) {
    const r = m[1]; let n; if (r === "gesamt") return { art: "alle" };
    if ((n = /^dokument:([^:|]+):([^:|]+)$/u.exec(r))) return { art: "stueck", person: n[1], typ: n[2] };
    if ((n = /^([^:|]+)\|madokument\|([^:|]+)$/iu.exec(r))) return { art: "dokument", dok: n[2], person: n[1] };
    if ((n = /^([^:|]+)(?::[^:|]+)?$/u.exec(r))) return { art: "person", person: n[1] };
    return null;
  }
  if ((m = /^abwesenheit:(.+)$/u.exec(t))) return { art: "abwesenheit", antrag: m[1] };
  if ((m = /^antrag:([^:]+)$/u.exec(t))) return { art: "antrag", antrag: m[1] };
  return null;
}
/** Ein Vorbote (« morgen: Nachweis fehlt … ») trägt nur eine Nummer ; die Tür liest, welche Meldung dahinter steht. */
const VORBOTE = (d) => /^vorwarnung:/u.test(txt(d.id)) && /nachweis|schein|dokument|papier/iu.test(txt(d.name));
const ist = (...a) => (d) => { const x = verwDing(d); return !!x && a.includes(x.art); };
const NACHWEIS = (d) => VORBOTE(d) || ist("dokument", "person", "schicht", "stueck", "alle")(d), EINZELN = (d) => VORBOTE(d) || ist("dokument", "stueck")(d), ANTRAG = ist("abwesenheit", "antrag");
/** Eine Meldung über Anträge, ohne den Antrag selbst. */
const MELDUNG = (d) => !ANTRAG(d) && !NACHWEIS(d) && (/abwesenheit_offen|tausch_offen|antrag_offen/u.test(d.id) || (/abwesenheit|urlaub|krankmeldung|schichttausch|tauschantrag/iu.test(txt(d.name)) && !/tank|kraftstoff/iu.test(txt(d.name))));
/** Die Person steht an der Zeile oder in ihrer Kennung ; fehlt sie bei einer einzigen, sagt der Knopf keine Personenzahl (0). */
const leute = (n, dinge) => personenZahl(dinge.map((d) => (weiss(d).an ? { leute: weiss(d).an.map(([id]) => id) } : d.leute && d.leute.length ? d : (verwDing(d) || {}).person ? { leute: [verwDing(d).person] } : {}))), erst = (dinge) => txt(((dinge[0] && weiss(dinge[0]).an) || [])[0]?.[1] || ((dinge[0] || {}).namen || [])[0]);
const AN = { recht: ["abwesenheit", "antraege"] };

const antraege = (u) => [
  { ...AN, ursache: u, id: `${u}-genehmigen`, haupt: true, einzeln: true, passt: ANTRAG, porte: VERW_TUER.GENEHMIGEN, knopf: (n) => (n === 1 ? "Genehmigen" : `Alle ${n} genehmigen`),
    wirkung: (n) => (n === 1 ? "Du entscheidest: Der Antrag ist genehmigt, die Person bekommt Bescheid. Liegt ein Dokument bei oder gibt es eine Überschneidung, bleibt er offen und du liest warum." : "Du entscheidest: Jeder Antrag, bei dem nichts dagegen spricht, ist genehmigt, und die Personen bekommen Bescheid. Die anderen bleiben offen, mit dem Grund.") },
  { ...AN, ursache: u, id: `${u}-ablehnen`, haupt: false, einzeln: true, passt: ANTRAG, porte: VERW_TUER.ABLEHNEN, eingabe: { art: "text", wort: "Grund" }, knopf: (n) => (n === 1 ? "Ablehnen" : `Alle ${n} ablehnen`), wirkung: (n) => (n === 1 ? "Der Antrag ist abgelehnt. Die Person bekommt deinen Grund." : "Die Anträge sind abgelehnt. Jede Person bekommt deinen Grund.") },
  { ...AN, ursache: u, id: `${u}-nachfragen`, haupt: false, einzeln: true, nurEinzeln: true, passt: ANTRAG, porte: VERW_TUER.FRAGEN, eingabe: { art: "text", wort: "Frage" }, knopf: () => "Nachfragen", wirkung: () => "Die Person bekommt deine Frage. Der Antrag bleibt offen, bis sie antwortet." },
  { ...AN, ursache: u, id: `${u}-wahl-genehmigen`, haupt: true, einzeln: true, nurEinzeln: true, passt: MELDUNG, porte: VERW_TUER.GENEHMIGEN, eingabe: { art: "wahl", wort: "Antrag", quelle: VERW_TUER.ANTRAEGE }, knopf: () => "Antrag genehmigen", wirkung: () => "Du wählst den Antrag und entscheidest. Die Person bekommt Bescheid.", args: (dinge, { eingabe = "" } = {}) => ({ dinge: dinge.map((d) => d.id), wahl: txt(eingabe) }) },
  { ...AN, ursache: u, id: `${u}-wahl-ablehnen`, haupt: false, einzeln: true, nurEinzeln: true, passt: MELDUNG, porte: VERW_TUER.ABLEHNEN, eingabe: [{ id: "antrag", art: "wahl", wort: "Antrag", quelle: VERW_TUER.ANTRAEGE }, { id: "grund", art: "text", wort: "Grund" }], knopf: () => "Antrag ablehnen", wirkung: () => "Du wählst den Antrag. Die Person bekommt deinen Grund.", args: (dinge, { eingabe = {} } = {}) => ({ dinge: dinge.map((d) => d.id), wahl: txt(eingabe && eingabe.antrag), eingabe: txt(eingabe && eingabe.grund) }) },
  { ursache: u, recht: null, id: `${u}-ersatz`, haupt: false, einzeln: true, passt: ist("abwesenheit"), porte: VERW_TUER.ERSATZ, knopf: (n) => (n === 1 ? "Ersatz suchen lassen" : `Für ${n} Abwesenheiten Ersatz suchen lassen`), wirkung: () => "Die Einsatzleitung bekommt eine Aufgabe mit den Schichten dieser Tage. Der Grund der Abwesenheit steht nicht darin." },
];

/** Fehlende und ablaufende Papiere ; bei « Frist kommt erst » dieselben Knöpfe, bevor die Frist da ist. */
const nachweise = (u) => { const VW = { ursache: u, recht: ["verwaltung"] }; return [
  { ...VW, id: `${u}-anfordern`, haupt: true, einzeln: true, passt: (d) => (u === "nachweis" ? NACHWEIS : EINZELN)(d) && offenAn(d), wissen: VERW_TUER.WISSEN, porte: VERW_TUER.ANFORDERN,
    knopf: (n, dinge) => { const p = leute(n, dinge); return p === 0 ? (n === 1 ? "Nachweis anfordern" : `${n} Nachweise anfordern`) : p === 1 ? (n === 1 && !erst(dinge) ? "Nachweis anfordern" : `${erst(dinge) || "1 Person"} den Nachweis anfordern`) : `${p} Personen den neuen Nachweis anfordern`; },
    wirkung: (n, dinge) => (leute(n, dinge) === 1 || (n === 1 && !leute(n, dinge)) ? "Die Person bekommt eine Nachricht aufs Telefon und lädt den neuen Nachweis in ihrer Personalakte hoch." : "Jede Person bekommt eine einzige Nachricht aufs Telefon, in der alle ihre fehlenden Nachweise stehen.") },
  { ...VW, id: `${u}-datum`, haupt: false, einzeln: true, nurEinzeln: true, passt: EINZELN, porte: VERW_TUER.DATUM, eingabe: { art: "tag", wort: "Neu gültig bis" }, knopf: () => "Neues Datum eintragen", wirkung: () => "Der neue Nachweis ist mit diesem Datum eingetragen, noch ohne Datei und noch nicht geprüft." },
  { ...VW, id: `${u}-stueck-datum`, haupt: false, einzeln: true, nurEinzeln: true, passt: ist("person"), porte: VERW_TUER.DATUM, eingabe: [{ id: "stueck", art: "wahl", wort: "Nachweis", quelle: VERW_TUER.STUECKE }, { id: "tag", art: "tag", wort: "Neu gültig bis" }], knopf: () => "Neues Datum eintragen", wirkung: () => "Der gewählte Nachweis ist mit diesem Datum eingetragen, noch ohne Datei und noch nicht geprüft.",
    args: (dinge, { eingabe = {} } = {}) => ({ dinge: dinge.map((d) => d.id), stueck: txt(eingabe && eingabe.stueck), eingabe: txt(eingabe && eingabe.tag) }) },
  { ...VW, id: `${u}-geprueft`, haupt: false, einzeln: true, passt: (d) => ist("dokument")(d) && !weiss(d).geprueft, porte: VERW_TUER.GEPRUEFT, knopf: (n) => (n === 1 ? "Ist geprüft" : `${viele(n, "Nachweis", "Nachweise")} sind geprüft`), wirkung: () => "Der Nachweis zählt ab jetzt als geprüft. Ein abgelaufenes Datum bleibt abgelaufen." },
].filter((l) => u === "nachweis" || l.id !== "termin-stueck-datum"); };

export const LOESUNGEN = Object.freeze([
  ...nachweise("nachweis"), ...nachweise("termin"),
  ...antraege("ja"), ...antraege("antwort"), ...antraege("abwesend"),
].map(Object.freeze));
