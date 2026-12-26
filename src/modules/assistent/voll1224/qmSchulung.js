// WILY UND DIE SCHULUNGEN (Z3, 24.12.2026 ; ordre du Chef : tout bouton de l'app peut être dit). Clé `josan:zwilling_eins_1223`, appelé par projekt.js. « Schulung anlegen » reste dans handelnBueroDritte.js.
// Entfernen (Papierkorb), zurückholen, bezahlt / wieder offen, gültig bis, Pflicht für. La porte est celle de l'écran « Schulungen » (verwaltung/repository.js) : mois clos, motif et droit y sont jugés.
import { txt, klein, nein, RUECKNAHME, maVon, homonym, tagLesen, TAGWORT } from "../handelnBueroHilfe.js"; import { personenImSatz } from "../handelnEmpfaenger.js";
import { anzeigeTag } from "../../../lib/dates.js"; import { funktionsCode, funktionsLabel } from "../../../lib/funktionen.js";
import { teilen, ohneEnde, enthaelt } from "./projektHilfe.js";

const L = (x) => (Array.isArray(x) ? x : []), LEER = /^(?:der|die|das|den|dem|des|ein|eine|für|über|von|vom|zu|zur|zum|mit|am|im|in|bis|ist|als|wieder|wurde|wird|gilt|gültig|gueltig|bezahlt|offen|nicht|pflicht|alle|schulung|schulungen|unterweisung|unterweisungen|papierkorb|aus|nummer|nr|setz|mach|markier|hol|lösch|lösche|entfern|entferne|streich|nimm|zurück|weg|raus|bitte)$/u;
const worte = (s) => klein(s).split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 3 && !LEER.test(w));
const verw = async () => (await import("../../verwaltung/repository.js")).verwaltungRepository; const beginn = (s) => txt(s.von || s.datum).slice(0, 10);
const nennen = (welt) => { const je = new Map(maVon(welt).map((m) => [m.id, m.name])); return (s) => [txt(s.thema), s.mitarbeiterId ? je.get(s.mitarbeiterId) || "Person nicht gefunden" : "Gruppe", anzeigeTag(beginn(s))].filter(Boolean).join(", "); };
/** Une Schulung : la personne et les mots du thème, la date si elle est dite ; plusieurs : « Nummer 2 ». */
export async function schulung(o, kopf, bsp, { korb = false, passt = () => true, leer = "Diese Schulung gibt es nicht." } = {}) {
  const alle = await o.lesen.qmSchulungen(); if (!alle) return { halt: "Die Schulungen sind nicht gelesen. Es wird nichts geändert." }; const { personen, mehrdeutig } = personenImSatz(kopf, maVon(o.welt)); if (mehrdeutig.length) return { halt: homonym(mehrdeutig) };
  const p = personen.length === 1 ? personen[0] : null, nenn = nennen(o.welt), tag = (new RegExp(`\\b(?:vom|am)\\s+(${TAGWORT})`, "iu").exec(kopf) || [])[1], iso = tag ? tagLesen(tag, o.jetzt) : null; let l = L(korb ? alle.korb : alle.liste).filter((s) => s && passt(s)); if (!l.length) return { halt: leer };
  if (p) l = l.filter((s) => s.mitarbeiterId === p.maId); if (iso && l.some((s) => beginn(s).slice(5) === iso.slice(5))) l = l.filter((s) => beginn(s).slice(5) === iso.slice(5));
  const namen = p ? klein(p.name).split(/\s+/u) : [], w = worte(kopf).filter((x) => !namen.includes(x) && !/^\d+$/u.test(x)); if (w.length) { const z = l.map((s) => ({ s, n: w.filter((x) => enthaelt(txt(s.thema), x)).length })), m = Math.max(0, ...z.map((x) => x.n)); l = m ? z.filter((x) => x.n === m).map((x) => x.s) : []; }
  if (!l.length) return { halt: `Diese Schulung gibt es nicht${korb ? " im Papierkorb" : ""}. ${bsp}` }; l = [...l].sort((a, b) => beginn(b).localeCompare(beginn(a))); const nr = /\b(?:nummer|nr\.?)\s*(\d{1,2})\b/iu.exec(kopf);
  if (l.length === 1) return { s: l[0], nenn }; if (nr && l[Number(nr[1]) - 1]) return { s: l[Number(nr[1]) - 1], nenn };
  return { halt: `Welche Schulung meinst du? ${bsp}`, zeilen: l.slice(0, 5).map((s, i) => [`Nummer ${i + 1}`, nenn(s)]).concat(l.length > 5 ? [["Weitere", String(l.length - 5)]] : []) };
}
const S = (o, porte, args, text) => ({ porte, args: { ...args, profil: o.kontext.drole }, text });

async function wegLesen(o) {
  const bsp = "Zum Beispiel: Lösch die Schulung Erste Hilfe von Max Muster: doppelt eingetragen"; const { kopf, text } = teilen(o.satz); const r = await schulung(o, kopf, bsp); if (r.halt) return r; const grund = ohneEnde(text), zeilen = [["Schulung", r.nenn(r.s)], ["Grund", grund || "fehlt"]];
  if (!grund) return { halt: `Warum soll sie weg? ${bsp}`, zeilen }; return { zeilen, offen: ["Sie liegt danach im Papierkorb. Kosten zählen dann nicht mehr mit."], schritt: S(o, "schulungEntfernen", { id: r.s.id, grund }, "Die Schulung in den Papierkorb legen") };
}
async function holLesen(o) {
  const bsp = "Zum Beispiel: Hol die Schulung Erste Hilfe von Max Muster zurück"; const { kopf, text } = teilen(o.satz); const r = await schulung(o, kopf, bsp, { korb: true, leer: "Im Papierkorb liegt keine Schulung." }); if (r.halt) return r;
  return { zeilen: [["Schulung", r.nenn(r.s)], ["Entfernt, weil", txt(r.s.geloeschtGrund) || "nicht eingetragen"]], schritt: S(o, "schulungZurueckholen", { id: r.s.id, grund: ohneEnde(text) || "Wieder gebraucht" }, "Die Schulung aus dem Papierkorb zurückholen") };
}
async function zahlLesen(o) {
  const zu = /\b(?:nicht|noch\s+nicht|un)\s*bezahlt\b|\boffen\b/iu.test(o.satz) ? "offen" : "bezahlt", bsp = "Zum Beispiel: Die Schulung Erste Hilfe von Max Muster ist bezahlt"; const { kopf } = teilen(o.satz); const wort = zu === "bezahlt" ? "schon bezahlt" : "schon als offen eingetragen";
  const r = await schulung(o, kopf, bsp, { passt: (s) => (s.bezahlt === "bezahlt") !== (zu === "bezahlt"), leer: `Alle Schulungen sind ${wort}.` }); if (r.halt) return r;
  return { zeilen: [["Schulung", r.nenn(r.s)], ["Zahlung", zu]], offen: ["Nach Lexoffice geht nichts."], schritt: S(o, "schulungAendern", { id: r.s.id, neu: { bezahlt: zu }, alt: { bezahlt: r.s.bezahlt || "offen" } }, zu === "bezahlt" ? "Die Schulung als bezahlt eintragen" : "Die Zahlung wieder auf offen setzen") };
}
const BIS = new RegExp(`\\bbis\\s+(?:zum\\s+)?(${TAGWORT})`, "iu");
async function gueltigLesen(o) {
  const bsp = "Zum Beispiel: Die Schulung Erste Hilfe von Max Muster gilt bis 31.12.2027"; const satz = txt(o.satz).replace(/[.!]+$/u, "").replace(/\bbis\s+(?:zum\s+)?ende\s+(20\d\d)\b/iu, "bis 31.12.$1"), m = BIS.exec(satz), bis = m ? tagLesen(m[1], o.jetzt) : null; const r = await schulung(o, satz.replace(BIS, " "), bsp); if (r.halt) return r; const alt = txt(r.s.ablaufAm).slice(0, 10) || null, zeilen = [["Schulung", r.nenn(r.s)], ["Gültig bis", bis ? anzeigeTag(bis) : "fehlt"], ...(alt ? [["Bisher", anzeigeTag(alt)]] : [])];
  if (!bis) return { halt: `Bis wann gilt sie? ${bsp}`, zeilen }; if (bis === alt) return { halt: "Das steht schon so in der App.", zeilen }; return { zeilen, schritt: S(o, "schulungAendern", { id: r.s.id, neu: { ablaufAm: bis }, alt: { ablaufAm: alt } }, "Das Datum eintragen, bis wann die Schulung gilt") };
}
async function pflichtLesen(o) {
  const bsp = "Zum Beispiel: Die Schulung Erste Hilfe ist Pflicht für alle"; const satz = txt(o.satz).replace(/[.!]+$/u, ""), m = /\b(?:keine\s+pflicht(?:\s+mehr)?|nicht\s+mehr\s+pflicht|pflicht\s+(?:für|fuer)\s+(.+?)|pflicht)(?=$|\s+(?:setzen|machen|eintragen))/iu.exec(satz); const kein = !!m && /^(?:keine|nicht)/iu.test(m[0]), wen = m ? ohneEnde(m[1] || "") : "", code = wen && !/^alle\b/iu.test(wen) ? funktionsCode(wen) : null; const neu = kein ? null : !wen || /^alle\b/iu.test(wen) ? "alle" : code;
  const r = await schulung(o, m ? satz.replace(m[0], " ") : satz, bsp); if (r.halt) return r; const wort = (p) => (!p ? "nein" : p === "alle" ? "alle im Plan" : funktionsLabel(p)), alt = txt(r.s.pflichtFuer) || null, zeilen = [["Schulung", r.nenn(r.s)], ["Pflicht für", neu === undefined || (!kein && !neu) ? "nicht verstanden" : wort(neu)], ["Bisher", wort(alt)]];
  if (!kein && !neu) return { halt: `Für wen ist sie Pflicht: alle oder eine Funktion? ${bsp}`, zeilen }; if (neu === alt) return { halt: "Das steht schon so in der App.", zeilen };
  return { zeilen, offen: neu ? ["Wem diese Unterweisung dann fehlt, steht bei den Schulungen."] : [], schritt: S(o, "schulungAendern", { id: r.s.id, neu: { pflichtFuer: neu }, alt: { pflichtFuer: alt } }, neu ? "Die Schulung als Pflicht eintragen" : "Die Pflicht wieder wegnehmen") };
}

const SCH = "(?:schulung|unterweisung|lehrgang)", G = (id, titel, re, lesen) => ({ id, titel, auftrag: "aufgabe-zuweisen", ansichten: ["schulungen"], recht: ["verwaltung"], re, lesen });
export const SCHULUNG_GESTEN = Object.freeze([
  G("sch-hol", "Schulung zurückholen", new RegExp(`^(?:bitte\\s+)?(?:hol|stell)\\S*\\s+(?:.*\\s)?${SCH}\\b.*\\b(?:zurück|wieder\\s*her(?:stellen)?|aus\\s+dem\\s+papierkorb)`, "iu"), holLesen),
  G("sch-weg", "Schulung entfernen", new RegExp(`^(?:bitte\\s+)?(?:lösch|loesch|entfern|streich)\\S*\\s+(?:.*\\s)?${SCH}\\b|^(?:bitte\\s+)?nimm\\s+(?:.*\\s)?${SCH}\\b.*\\b(?:raus|weg)(?=[\\s:.!]|$)`, "iu"), wegLesen),
  G("sch-pflicht", "Pflicht einer Schulung", new RegExp(`^(?!.*\\?)(?:bitte\\s+)?(?:(?:setz|mach|trag)\\S*\\s+)?(?:die\\s+|eine\\s+)?${SCH}\\b.*\\bpflicht\\b`, "iu"), pflichtLesen),
  G("sch-gilt", "Schulung gültig bis", new RegExp(`^(?!.*\\?)(?:bitte\\s+)?(?:(?:setz|trag)\\S*\\s+)?(?:die\\s+)?${SCH}\\b.*\\b(?:gilt|gültig|läuft)\\b.*\\bbis\\b`, "iu"), gueltigLesen),
  G("sch-bezahlt", "Schulung bezahlt", new RegExp(`^(?!.*\\?)(?:bitte\\s+)?(?:(?:setz|mach|markier|trag)\\S*\\s+)?(?:die\\s+)?${SCH}\\b.*\\b(?:bezahlt|unbezahlt|offen)\\b`, "iu"), zahlLesen),
]);
export const SCHULUNG_LESEN = Object.freeze({ qmSchulungen: async () => { try { const u = await (await verw()).uebersicht(); return u && !u.ohneWert && Array.isArray(u.schulungen) ? { liste: u.schulungen, korb: L(u.schulungenPapierkorb) } : null; } catch { return null; } } });

const fehler = (e) => nein("abgelehnt", txt(e && e.message) || "Die Verwaltung hat das nicht angenommen.");
/** Écrit seulement si l'Schulung porte encore ce que la carte montrait. */
async function aendern({ id, neu, war }) {
  try {
    const r = await verw(), s = L((await r.uebersicht()).schulungen).find((x) => x && x.id === id); if (!s) return nein("weg", "Diese Schulung ist nicht mehr da.");
    for (const [k, v] of Object.entries(war)) if ((txt(s[k]).slice(0, k === "ablaufAm" ? 10 : undefined) || (k === "bezahlt" ? "offen" : "")) !== txt(v)) return nein("geaendert", "Diese Schulung wurde inzwischen geändert. Es wird nichts überschrieben.");
    await r.schulungSpeichern({ ...s, ...neu }); return { ok: true, id };
  } catch (e) { return fehler(e); }
}
export function schulungTueren() {
  const weg = async (id, grund, wer) => { try { const r = await (await verw()).schulungLoeschen(id, { grund, akteur: wer }); return r && r.schon ? nein("weg", "Diese Schulung ist nicht mehr da.") : { ok: true, id }; } catch (e) { return fehler(e); } };
  const hol = async (id, grund, wer, profil) => { try { await (await verw()).schulungWiederherstellen({ id, grund, akteur: wer, drole: profil }); return { ok: true, id }; } catch (e) { return fehler(e); } };
  return {
    schulungEntfernen: ({ id, grund, von: wer } = {}) => weg(id, grund, wer), schulungEntfernenZurueck: ({ id, von: wer, profil } = {}) => hol(id, RUECKNAHME, wer, profil),
    schulungZurueckholen: ({ id, grund, von: wer, profil } = {}) => hol(id, grund, wer, profil), schulungZurueckholenZurueck: ({ id, von: wer } = {}) => weg(id, RUECKNAHME, wer),
    schulungAendern: ({ id, neu, alt } = {}) => aendern({ id, neu, war: alt }), schulungAendernZurueck: ({ id, neu, alt } = {}) => aendern({ id, neu: alt, war: neu }),
  };
}
