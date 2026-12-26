// ============================================================
//  DER ZWILLING LÖST · VERWALTUNG (A6, 24.12.2026 ; Chef 23:08) — `nachweis`, `termin` (nur Papiere), `ja`, `antwort`, `abwesend`. PUR : die Knöpfe ; die Türen stehen in u-verwaltung-tueren.js. Vertrag : vertrag.js.
//  Regel des Chefs für Anträge : genehmigt wird nur, wenn die Person, die entscheiden darf, es entschieden hat. Ihr Druck IST diese Entscheidung ; die Tür prüft das Recht je Art noch einmal.
//  Dinge : « dokument:<id> », « mitarbeiter:<id> », « schicht:… », « kompass:pflicht_vor_einsatz|nachweis_laeuft_ab|ma_nicht_planbar:… », « vorwarnung:<id> » (Frist vor einem fehlenden Nachweis), « abwesenheit:<id> », « antrag:<id> ».
//  Eine Meldung ohne genannte Person (« Abwesenheit zu bearbeiten ») entscheidet nichts blind : der Antrag wird an Ort und Stelle gewählt.
// ============================================================
import { personenZahl, viele } from "./vertrag.js";

export const VERW_TUER = Object.freeze({ ANFORDERN: "vwNachweisAnfordern", DATUM: "vwNachweisDatum", GEPRUEFT: "vwNachweisGeprueft", STUECKE: "vwNachweisStuecke", GENEHMIGEN: "vwAntragGenehmigen", ABLEHNEN: "vwAntragAblehnen", FRAGEN: "vwAntragNachfragen", TAGE: "vwAntragTage", ANTRAEGE: "vwAntraegeOffen", FREI: "vwAntraegeFrei", ERSATZ: "vwErsatzAufgabe", WISSEN: "vwWissen" });
/** Wer nur vorschlägt und keine Aufgabe zuweist : dieselbe Liste wie koordination/logic.js NUR_VORSCHLAG_ROLLEN (die Probe hält beide gleich ; jene Datei wäre hier zu schwer). */
export const NUR_VORSCHLAG = Object.freeze(["qm"]);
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
/** Was die Tür `vwWissen` vorher gelesen hat (sie schreibt nichts) : wen es betrifft, und welcher Schritt hier nur abgelehnt würde. Ein Knopf, der sicher nein sagt, wird nicht gezeigt ; die Tür prüft beim Druck trotzdem noch einmal. */
const WISSEN = new Map();
export function verwWissenSetzen(je) { if (!je) return WISSEN.clear(); for (const [id, w] of Object.entries(je)) WISSEN.set(id, w); }
const geht = (schritt, ...a) => (d) => a.some((f) => f(d)) && !((WISSEN.get(d.id) || {}).zu || []).includes(schritt);
/** Ein Vorbote (« morgen: Nachweis fehlt … ») trägt nur eine Nummer ; die Tür liest, welche Meldung dahinter steht. */
const VORBOTE = (d) => /^vorwarnung:/u.test(txt(d.id)) && /nachweis|schein|dokument|papier/iu.test(txt(d.name));
const ist = (...a) => (d) => { const x = verwDing(d); return !!x && a.includes(x.art); };
const NACHWEIS = (d) => VORBOTE(d) || ist("dokument", "person", "schicht", "stueck", "alle")(d), EINZELN = (d) => VORBOTE(d) || ist("dokument", "stueck")(d), ANTRAG = ist("abwesenheit", "antrag");
/** Eine Meldung über Anträge, ohne den Antrag selbst. */
const MELDUNG = (d) => !ANTRAG(d) && !NACHWEIS(d) && (/abwesenheit_offen|tausch_offen|antrag_offen/u.test(d.id) || (/abwesenheit|urlaub|krankmeldung|schichttausch|tauschantrag/iu.test(txt(d.name)) && !/tank|kraftstoff/iu.test(txt(d.name))));
/** Wen es wirklich betrifft : An einer Schicht hängt die ganze Mannschaft, der Nachweis fehlt aber oft nur einer Person ; der Satz der Zeile nennt sie. Nennt er niemand und sind es mehrere, zählt der Knopf niemand. null : nicht bekannt. */
const gemeint = (dinge) => { const alle = []; for (const d of dinge || []) { const w = (WISSEN.get(d.id) || {}).namen; if (w && w.length) { alle.push({ namen: w }); continue; } const n = d.namen || []; if (ist("schicht")(d) || n.length > 1) { const g = n.filter((x) => `${d.grund || ""} ${d.name || ""}`.includes(x)); if (!g.length && n.length !== 1) return null; alle.push({ namen: g.length ? g : n }); } else alle.push(n.length ? { namen: n } : { leute: d.leute, namen: [] }); } return alle; };
const leute = (n, dinge) => { const g = gemeint(dinge); return g && (personenZahl(g) || n); }, erst = (dinge) => txt((((gemeint(dinge) || [])[0] || {}).namen || [])[0]);
const AN = { recht: ["abwesenheit", "antraege"], wissen: VERW_TUER.WISSEN };

const GRUND = "Grund, wenn du willst";
/** Ein Tausch, ein Gespräch, « Sonstiges » : ohne Grund sagt die Tür nein (ohneGrund.js). Dann verspricht das Feld nicht « wenn du willst ». */
const mussGrund = (dinge) => (dinge || []).some((d) => (WISSEN.get(d.id) || {}).grundNoetig === true);
const antraege = (u) => [
  { ...AN, ursache: u, id: `${u}-genehmigen`, haupt: true, einzeln: true, passt: geht("genehmigen", ANTRAG), porte: VERW_TUER.GENEHMIGEN, knopf: (n) => (n === 1 ? "Genehmigen" : `Alle ${n} genehmigen`),
    wirkung: (n) => (n === 1 ? "Du entscheidest: Der Antrag ist genehmigt, die Person bekommt Bescheid. Liegt ein Dokument bei oder gibt es eine Überschneidung, bleibt er offen und du liest warum." : "Du entscheidest: Jeder Antrag, bei dem nichts dagegen spricht, ist genehmigt, und die Personen bekommen Bescheid. Die anderen bleiben offen, mit dem Grund.") },
  { ...AN, ursache: u, id: `${u}-ablehnen`, haupt: false, einzeln: true, passt: geht("ablehnen", ANTRAG), porte: VERW_TUER.ABLEHNEN, eingabe: { art: "text", wort: (dinge) => (mussGrund(dinge) ? "Grund" : GRUND), frei: true }, knopf: (n) => (n === 1 ? "Ablehnen" : `Alle ${n} ablehnen`), wirkung: (n, dinge) => (mussGrund(dinge) ? (n === 1 ? "Der Antrag ist abgelehnt. Die Person bekommt Bescheid, mit deinem Grund." : "Die Anträge sind abgelehnt. Jede Person bekommt Bescheid, mit deinem Grund.") : n === 1 ? "Der Antrag ist abgelehnt. Die Person bekommt Bescheid, mit deinem Grund, wenn du einen schreibst." : "Die Anträge sind abgelehnt. Jede Person bekommt Bescheid, mit deinem Grund, wenn du einen schreibst.") },
  { ...AN, ursache: u, id: `${u}-nachfragen`, haupt: false, einzeln: true, nurEinzeln: true, passt: geht("fragen", ANTRAG), porte: VERW_TUER.FRAGEN, eingabe: { art: "text", wort: "Frage" }, knopf: () => "Nachfragen", wirkung: () => "Die Person bekommt deine Frage. Der Antrag bleibt offen, bis sie antwortet." },
  { ...AN, ursache: u, id: `${u}-andere-tage`, haupt: false, einzeln: true, nurEinzeln: true, passt: geht("tage", ist("abwesenheit")), porte: VERW_TUER.TAGE, eingabe: [{ id: "von", art: "tag", wort: "Erster Tag" }, { id: "bis", art: "tag", wort: "Letzter Tag, leer: nur ein Tag", frei: true }], knopf: () => "Anderes Datum vorschlagen", wirkung: () => "Die Person bekommt die neuen Tage und antwortet mit Ja oder Nein. Der Antrag bleibt offen, bis du entscheidest.", args: (dinge, { eingabe = {} } = {}) => ({ dinge: dinge.map((d) => d.id), von: txt(eingabe && eingabe.von), bis: txt(eingabe && eingabe.bis) }) },
  { ...AN, ursache: u, id: `${u}-wahl-genehmigen`, haupt: true, einzeln: true, nurEinzeln: true, passt: MELDUNG, kann: "vwWahlJaKann", porte: VERW_TUER.GENEHMIGEN, eingabe: { art: "wahl", wort: "Antrag", quelle: VERW_TUER.FREI }, knopf: () => "Antrag genehmigen", wirkung: () => "Du wählst den Antrag und entscheidest. Die Person bekommt Bescheid.", args: (dinge, { eingabe = "" } = {}) => ({ dinge: dinge.map((d) => d.id), wahl: txt(eingabe) }) },
  { ...AN, ursache: u, id: `${u}-wahl-ablehnen`, haupt: false, einzeln: true, nurEinzeln: true, passt: MELDUNG, kann: "vwWahlNeinKann", porte: VERW_TUER.ABLEHNEN, eingabe: [{ id: "antrag", art: "wahl", wort: "Antrag", quelle: VERW_TUER.ANTRAEGE }, { id: "grund", art: "text", wort: GRUND, frei: true }], knopf: () => "Antrag ablehnen", wirkung: () => "Du wählst den Antrag. Die Person bekommt Bescheid, mit deinem Grund, wenn du einen schreibst.", args: (dinge, { eingabe = {} } = {}) => ({ dinge: dinge.map((d) => d.id), wahl: txt(eingabe && eingabe.antrag), eingabe: txt(eingabe && eingabe.grund) }) },
  { ursache: u, recht: null, id: `${u}-ersatz`, darf: (wer) => !NUR_VORSCHLAG.includes(wer.drole), haupt: false, einzeln: true, passt: ist("abwesenheit"), porte: VERW_TUER.ERSATZ, knopf: (n) => (n === 1 ? "Ersatz suchen lassen" : `Für ${n} Abwesenheiten Ersatz suchen lassen`), wirkung: () => "Die Einsatzleitung bekommt eine Aufgabe mit den Schichten dieser Tage. Der Grund der Abwesenheit steht nicht darin." },
];

/** Fehlende und ablaufende Papiere ; bei « Frist kommt erst » dieselben Knöpfe, bevor die Frist da ist. */
/** Das Papier liegt vor und wartet nur auf die Prüfung : prüfen ist die beste Lösung, neu anfordern der andere Weg (A6 25.12 ; der Schirm bot nur « anfordern » an). */
const LIEGT_VOR = (d) => /liegt vor, noch nicht geprüft/u.test(txt(d.grund)) && ist("dokument")(d);
const nachweise = (u) => { const VW = { ursache: u, recht: ["verwaltung"], wissen: VERW_TUER.WISSEN }, auch = (l) => [{ ...l, passt: (d) => !LIEGT_VOR(d) && l.passt(d) }, { ...l, id: `${l.id}-vorlage`, haupt: !l.haupt, passt: (d) => LIEGT_VOR(d) && l.passt(d) }]; return [
  ...auch({ ...VW, id: `${u}-anfordern`, kurz: "Anfordern", haupt: true, einzeln: true, passt: geht("anfordern", u === "nachweis" ? NACHWEIS : EINZELN), porte: VERW_TUER.ANFORDERN,
    knopf: (n, dinge) => { const p = leute(n, dinge); return n > 1 && p && !personenZahl(gemeint(dinge)) ? `${n} Nachweise anfordern` : p === null ? (n === 1 ? "Nachweis anfordern" : "Fehlende Nachweise anfordern") : p === 1 ? (n === 1 && !erst(dinge) ? "Nachweis anfordern" : `${erst(dinge) || "1 Person"} den Nachweis anfordern`) : `${p} Personen den neuen Nachweis anfordern`; },
    wirkung: (n, dinge) => (leute(n, dinge) === 1 ? "Die Person bekommt eine Nachricht aufs Telefon und lädt den neuen Nachweis in ihrer Personalakte hoch." : "Jede Person bekommt eine einzige Nachricht aufs Telefon, in der alle ihre fehlenden Nachweise stehen.") }),
  { ...VW, id: `${u}-datum`, kurz: "Datum eintragen", haupt: false, einzeln: true, nurEinzeln: true, passt: geht("datum", EINZELN), porte: VERW_TUER.DATUM, eingabe: { art: "tag", wort: "Neu gültig bis" }, knopf: () => "Neues Datum eintragen", wirkung: () => "Der neue Nachweis ist mit diesem Datum eingetragen, noch ohne Datei und noch nicht geprüft." },
  { ...VW, id: `${u}-stueck-datum`, kurz: "Datum eintragen", haupt: false, einzeln: true, nurEinzeln: true, passt: ist("person"), porte: VERW_TUER.DATUM, eingabe: [{ id: "stueck", art: "wahl", wort: "Nachweis", quelle: VERW_TUER.STUECKE }, { id: "tag", art: "tag", wort: "Neu gültig bis" }], knopf: () => "Neues Datum eintragen", wirkung: () => "Der gewählte Nachweis ist mit diesem Datum eingetragen, noch ohne Datei und noch nicht geprüft.",
    args: (dinge, { eingabe = {} } = {}) => ({ dinge: dinge.map((d) => d.id), stueck: txt(eingabe && eingabe.stueck), eingabe: txt(eingabe && eingabe.tag) }) },
  ...auch({ ...VW, id: `${u}-geprueft`, haupt: false, einzeln: true, kann: "vwGeprueftKann", passt: geht("pruefen", ist("dokument")), porte: VERW_TUER.GEPRUEFT, knopf: (n) => (n === 1 ? "Ist geprüft" : `${viele(n, "Nachweis", "Nachweise")} sind geprüft`), wirkung: () => "Der Nachweis zählt ab jetzt als geprüft. Ein abgelaufenes Datum bleibt abgelaufen." }),
].filter((l) => u === "nachweis" || l.id !== "termin-stueck-datum"); };

export const LOESUNGEN = Object.freeze([
  ...nachweise("nachweis"), ...nachweise("termin"),
  ...antraege("ja"), ...antraege("antwort"), ...antraege("abwesend"),
].map(Object.freeze));
