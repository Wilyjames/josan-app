// A4, 25.12.2026 (Ordre du Chef : « un Auftrag für jeden Knopf ») — WAS DIE FORMULARE KONNTEN UND WILY NICHT : Name, Nummern und Auftragssumme eines Projekts ; Name, Adresse, Kontakt, Eigentümer und Baustelle einer Unterkunft ;
// ein Problem mit einer Fahrt melden. Clé `josan:zwilling_eins_1223`, gerufen von haus.js.
// Die Türen sind die der Bildschirme, mit demselben Recht ; vorher und nachher stehen auf der Karte. Das Zurück : lib/assistent/widerruf1224/haus.js.
import { txt, klein, nein, orteImSatz, RUECKNAHME } from "../handelnBueroHilfe.js"; import { hausIm } from "./haus-unterkunft.js"; import { projektFinden, projektName, nummern } from "./projektHilfe.js"; import { euro, zahlAusDe } from "../../../lib/format.js"; import { ohneRecht } from "./rsLesen.js"; import { antwortBauen } from "./rechnen.js";
const lebend = (l) => (l || []).filter((x) => x && !x.deletedAt && !x.archiviert && !x.geloescht), ohneEnde = (s) => txt(s).replace(/^["„“»«]+|["“”»«]+$/gu, "").replace(/[\s.!]+$/u, "");
/** « Änder beim Projekt X den Namen auf Y » → { wo, feld, wert } */
const RE = (kopf, felder) => new RegExp(`^(?:bitte\\s+)?(?:änder|ändere|setz|trag)\\s+(?:beim|bei\\s+der|bei)\\s+(${kopf}\\s+.+?|${kopf})\\s+(?:den|die|das)\\s+(${felder})(?:\\s+(?:auf|:)\\s*(.*))?$`, "iu");
const PJ_WORT = "namen|projekt-nummer|sap-nummer|share-id|auftragssumme", UK_WORT = "namen|adresse|kontakt|eigentümer|baustelle";
const PJ_RE = RE("projekt", PJ_WORT), UK_RE = RE("unterkunft", UK_WORT);
const PJ_FELD = { namen: ["titel", "Name"], "projekt-nummer": ["pnr", "Projekt-Nr."], "sap-nummer": ["sap", "SAP-Nr."], "share-id": ["shareId", "Share-ID"], auftragssumme: ["erloes", "Auftragssumme (netto)"] };
const UK_FELD = { namen: ["name", "Name"], adresse: ["adresse", "Adresse"], kontakt: ["kontakt", "Kontakt"], eigentümer: ["eigentuemer", "Eigentümer"], baustelle: ["baustelle", "Baustelle"] };
const schritt = (o, porte, x, feld, neu, text) => ({ porte, args: { id: x.id, alt: { [feld]: x[feld] ?? "" }, neu: { [feld]: neu }, profil: o.kontext.drole, schreibRechte: o.kontext.schreibRechte || null }, text });
const frage = (text, mehr, chips = []) => ({ zeilen: [], antwort: antwortBauen(text, { mehr, chips }) });

async function pjDatenLesen(o) {
  const m = PJ_RE.exec(txt(o.satz)), alle = await o.lesen.pjProjekte(); if (!alle) return { halt: "Die Projekte sind nicht gelesen. Es wird nichts geändert." };
  const l = lebend(alle), [feld, name] = PJ_FELD[klein(m[2])], f = projektFinden(m[1], l), roh = ohneEnde(m[3]), satz = (p) => `Änder beim Projekt ${p.pnr || projektName(p)} ${/sap|projekt-|share|summe/iu.test(m[2]) ? "die" : "den"} ${m[2]}${roh ? ` auf ${roh}` : ""}`;
  if (!f.projekt) return frage("Welches Projekt?", ["Es ist noch nichts geändert."], l.slice(0, 4).map((p) => ({ text: projektName(p), frage: satz(p) }))); const p = f.projekt, kopf = [["Projekt", projektName(p)], ...(nummern(p) ? [["Nummer", nummern(p)]] : [])], zeig = (v) => (v == null || v === "" ? "leer" : feld === "erloes" ? euro(v) : txt(v));
  if (!roh) return { zeilen: [...kopf, [`${name} bisher`, zeig(p[feld])]], halt: `Wie lautet der neue Wert? Zum Beispiel: ${satz(p)} auf ${feld === "erloes" ? "120.000 Euro" : feld === "titel" ? "Hanau Nord" : "4711"}` };
  const neu = feld === "erloes" ? zahlAusDe(roh.replace(/\s*(?:€|euro)$/iu, "")) : roh; if (feld === "erloes" && !(neu > 0)) return { zeilen: kopf, halt: "Diesen Betrag kann Wily nicht lesen. Schreib ihn zum Beispiel so: 120.000 Euro" };
  if (String(p[feld] ?? "") === String(neu)) return { zeilen: kopf, halt: "Das steht schon so da.", fertig: true }; const doppelt = feld === "pnr" && l.find((x) => x.id !== p.id && klein(x.pnr) === klein(neu)); if (doppelt) return { zeilen: kopf, halt: `Die Nummer ${neu} gehört schon zu ${projektName(doppelt)}.` };
  return { zeilen: [...kopf, [`${name} bisher`, zeig(p[feld])], [`${name} neu`, zeig(neu)]], offen: feld === "pnr" ? ["Schichten finden ihr Projekt über diese Nummer. Schichten mit der alten Nummer gehören danach nicht mehr dazu."] : ["Am Wochenplan ändert sich nichts."], schritt: schritt(o, "projektAngabe1225", p, feld, neu, `${name} auf ${zeig(neu)} setzen`) };
}
async function ukDatenLesen(o) {
  const m = UK_RE.exec(txt(o.satz)), q = await o.lesen.unterkuenfte(); if (!q) return { halt: "Die Unterkünfte sind nicht gelesen. Es wird nichts geändert." }; const l = lebend(q), [feld, name] = UK_FELD[klein(m[2])], h = hausIm(m[1], q), art = /adresse|baustelle/iu.test(m[2]) ? "die" : "den", roh = ohneEnde(m[3]);
  if (!h.haus) return frage("Welche Unterkunft?", ["Es ist noch nichts geändert."], l.slice(0, 4).map((u) => ({ text: txt(u.name), frage: `Änder bei der Unterkunft ${txt(u.name)} ${art} ${m[2]}${roh ? ` auf ${roh}` : ""}` })));
  const u = h.haus, kopf = [["Unterkunft", txt(u.name)]], alt = txt(u[feld]) || "leer"; if (!roh) return { zeilen: [...kopf, [`${name} bisher`, alt]], halt: `Wie lautet der neue Wert? Zum Beispiel: Änder bei der Unterkunft ${txt(u.name)} ${art} ${m[2]} auf ${feld === "adresse" ? "Bahnhofstraße 1, 12345 Testdorf" : feld === "kontakt" ? "0170 1234567" : "Haus Linde"}` };
  let neu = roh; if (feld === "baustelle") { const [ort] = orteImSatz(roh, o.welt); if (!ort) return { zeilen: kopf, halt: `Die Baustelle „${roh}“ steht nicht im Plan. Schreib sie bitte so wie in der App.` }; neu = ort; }
  if (klein(u[feld]) === klein(neu)) return { zeilen: kopf, halt: "Das steht schon so da.", fertig: true }; if (feld === "name" && l.some((x) => x.id !== u.id && klein(x.name) === klein(neu))) return { zeilen: kopf, halt: `${neu} gibt es schon.` };
  return { zeilen: [...kopf, [`${name} bisher`, alt], [`${name} neu`, neu]], offen: feld === "adresse" ? ["Wer dort wohnt, bekommt die neue Adresse nicht von selbst. Sag danach zum Beispiel: Schreib den Bewohnern die neue Adresse."] : [], schritt: schritt(o, "unterkunftAngabe1225", u, feld, neu, `${name} der Unterkunft auf ${neu} setzen`) };
}

const FGP_RE = /^(?:bitte\s+)?melde\s+ein\s+problem\s+mit\s+der\s+fahrt(?:\s+([^:]+?))?(?:\s*:\s*(.*))?$/iu;
async function fgProblemLesen(o) {
  const m = FGP_RE.exec(txt(o.satz)), was = ohneEnde(m[2]), bei = txt(m[1]), [ort] = orteImSatz(bei, o.welt), zeilen = bei ? [["Fahrt", bei]] : []; if (was.length < 4) return { zeilen, halt: "Was ist das Problem? Zum Beispiel: Melde ein Problem mit der Fahrt nach Hanau: Der Bus springt nicht an" };
  const text = `${bei ? `Fahrt ${ort ? bei.replace(/^nach\s+/iu, "nach ") : bei}: ` : ""}${was[0].toUpperCase()}${was.slice(1)}`; return { zeilen: [...zeilen, ["Problem", `${was[0].toUpperCase()}${was.slice(1)}`]], offen: ["Die Fahrgemeinschaft und die Einsatzleitung sehen die Meldung, bis jemand sie klärt."], schritt: { porte: "fahrtProblemMelden1225", args: { text, profil: o.kontext.drole, schreibRechte: o.kontext.schreibRechte || null }, text: "Das Problem bei der Fahrgemeinschaft melden" } };
}
const PJ = { auftrag: "aufgabe-zuweisen", ansichten: ["projekte"], recht: ["projekte"] }, UK = { auftrag: "aufgabe-zuweisen", ansichten: ["unterkunft"], recht: ["unterkunft"] }, FG = { ansichten: ["fahrgemeinschaft"], recht: ["fahrgemeinschaft"] };
export const A4B_HAUS_GESTEN = Object.freeze([
  { id: "pj_daten", titel: "Projektdaten ändern", ...PJ, re: PJ_RE, passt: () => true, lesen: pjDatenLesen }, { id: "uk_daten", titel: "Unterkunft ändern", ...UK, re: UK_RE, passt: () => true, lesen: ukDatenLesen },
  { id: "fg_problem", titel: "Problem mit einer Fahrt melden", auftrag: "aufgabe-zuweisen", ...FG, re: FGP_RE, passt: () => true, lesen: fgProblemLesen },
]);
const repo = () => import("../../fahrgemeinschaft/repository.js"), rechtFg = (a) => ohneRecht("fahrgemeinschaft", a), fehler = async (f) => { try { return await f(); } catch (e) { return nein("nicht_moeglich", txt(e && e.message) || "Das hat nicht geklappt. Bitte noch einmal versuchen."); } };
export const a4bHausTueren = () => ({
  fahrtProblemMelden1225: (a = {}) => fehler(async () => { const zu = rechtFg(a); if (zu) return zu; const p = await (await repo()).fgProblemRepository.melden({ text: a.text }, a.von); return { ok: true, id: p.id }; }),
  fahrtProblemMelden1225Zurueck: ({ ergebnis, von } = {}) => fehler(async () => { if (!ergebnis || !ergebnis.id) return nein("weg", "Diese Meldung gibt es nicht mehr."); await (await repo()).fgProblemRepository.geklaert(ergebnis.id, von, RUECKNAHME); return { ok: true }; }),
});
