// A5, 25.12.2026 : « Verschieb eine Aufgabe », « Lehn eine Aufgabe ab » : Wily zeigt die eigenen Aufgaben als Knöpfe, dann den Tag oder den Grund, statt nur ein Beispiel. PUR.
//  Dazu zwei Antworten des Mitarbeiters auf die offene Karte : « ich möchte tauschen », « material fehlt » und dann « zwei lampen ».
import { antwortBauen } from "./rechnen.js"; import { txt } from "../handelnBueroHilfe.js"; import { berlinTag, berlinTagPlus, anzeigeTag } from "../../../lib/dates.js";

const WT = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"], tagText = (iso) => `${WT[new Date(`${iso}T12:00:00Z`).getUTCDay()]}, ${anzeigeTag(iso)}`;
/** `null` : keine Aufgabe da, dann bleibt die Karte mit ihrem Beispiel. */
/** `auf` : der Tag stand schon im Satz (« die Aufgabe schaff ich erst am Mittwoch ») ; dann reicht ein Tipp auf den Titel. */
export function aufgabeWahl(titel, art, auf = "") {
  const l = [...new Set((titel || []).map(txt).filter((t) => t && !/["„“”»«]/u.test(t)))]; if (!l.length) return null;
  return antwortBauen(art === "ablehnen" ? "Welche Aufgabe willst du ablehnen?" : "Welche Aufgabe willst du verschieben?", { mehr: l.length > 4 ? [`Du hast ${l.length} offene Aufgaben. Du kannst auch den Titel sagen.`] : [], chips: l.slice(0, 4).map((t) => ({ text: t, frage: art === "ablehnen" ? `Lehn die Aufgabe „${t}“ ab` : `Verschieb die Aufgabe „${t}“${auf ? ` auf ${auf}` : ""}` })) });
}
/** Vier Arbeitstage ab morgen, ohne den Tag, an dem sie schon steht. */
export function aufgabeTag(titel, bisher, jetzt) {
  const heute = berlinTag(jetzt), l = []; for (let i = 1; l.length < 4 && i < 9; i += 1) { const t = berlinTagPlus(heute, i), w = new Date(`${t}T12:00:00Z`).getUTCDay(); if (w && w !== 6 && t !== bisher) l.push(t); }
  return antwortBauen("Auf welchen Tag?", { mehr: [`${txt(titel)}: ${bisher ? `steht auf ${anzeigeTag(bisher)}` : "hat noch keine Frist"}`], chips: l.map((t) => ({ text: tagText(t), frage: `Verschieb die Aufgabe „${txt(titel)}“ auf ${anzeigeTag(t)}` })) });
}
const TAUSCH = /^(?:hallo[,\s]+|bitte\s+)?(?:ich|wir)\s+(?:will|wollen|möchte\p{L}*|würde\p{L}*|muss|müssen)\s+(?:gern\p{L}*\s+|bitte\s+|mal\s+)*tauschen(?:\s+(mit\s+\p{L}[\p{L}\s-]{1,40}))?[\s.!]*$/iu;
const KEIN_DING = /\?|^(?:ja|nein|nee|ok|okay|danke|stopp?|halt|abbrechen|zurück|hilfe|wer|was|wann|wo|wie|warum|ich|wir|er|sie|es|mein\p{L}*|morgen|heute|gestern|kein\p{L}*|nicht)(?!\p{L})/iu;
/** « material fehlt » neben der Karte zum Tausch : ein Problem, kein Grund. */
export const eigeneMeldung = (q, x) => /^(?:hier\s+|uns\s+|mir\s+)?(?:fehlt\s+)?(?:das\s+)?material(?:\s+fehlt)?[\s.!]*$/iu.test(txt(q)) && !/material|problem/iu.test(txt(x && x.befehl && x.befehl.titel));
/** Der Satz, der gemeint ist, oder null. `x` : der letzte Eintrag im Gespräch. */
export function maAngabe(roh, x) {
  const q = txt(roh), m = TAUSCH.exec(q); if (m) return { satz: `Ich möchte meine Schicht tauschen${m[1] ? ` ${txt(m[1])}` : ""}` };
  const b = x && x.stand === "offen" ? x.befehl : null; if (!b || !/^Problem melden/u.test(txt(b.titel)) || !/material\s+fehlt|fehlt\s+material/iu.test(JSON.stringify(((b.entwurf || {}).zeilen) || []))) return null;
  const k = q.replace(/[\s.!]+$/u, ""), w = k.split(/\s+/u); if (!k || w.length > 6 || KEIN_DING.test(k) || /(?:^|\s)(?:ist|sind|hat|habe|kommt|kaputt|defekt|krank)(?!\p{L})/iu.test(k)) return null;
  return { satz: `Problem auf der Baustelle: Material fehlt, ${k}`, statt: x };
}
/** Es sind Aufgaben da, aber die Frist hat jemand anderes gesetzt : das sagt Wily, statt ein Beispiel zu zeigen. */
export const aufgabeFremd = () => antwortBauen("Du hast keine Aufgabe, deren Frist du selbst setzt", { mehr: ["Bei den anderen setzt die Frist, wer dir die Aufgabe gegeben hat."], chips: [{ text: "Meine Aufgaben zeigen", frage: "Welche Aufgaben habe ich?" }] });
