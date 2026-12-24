// ============================================================
//  JOSAN · « WER KANN MORGEN FÜR JORIS EINSPRINGEN? » (S1-FRAGEN, 23.12.2026, clé josan:zwilling_eins_1223 : l'appelant la lit). PUR.
//  Une personne nommée n'est pas une Schicht : Josan cherche la sienne dans le Wochenplan, puis pose la question qu'il connaît.
//   · un jour dit, une Schicht ce jour-là : « Wer kann am … die … in … übernehmen? » ;
//   · un jour dit, sans Schicht : « Hat … am … Schicht? » (il répond non, avec le jour) ;
//   · pas de jour, ou plusieurs Schichten : « Was passiert, wenn … ausfällt? » (toutes ses Schichten ; une seule tromperait).
//  L'appelant vérifie d'abord le droit de lire le plan : la phrase refaite nomme un lieu et une heure.
// ============================================================
import { weekEinsaetze, geplanteSchicht } from "../woche.js";
import { dayDate, isoDay } from "../dates.js";
import { funktionsLabel } from "../funktionen.js";
import { gleicherName } from "../format.js";
import { nameFinden, teile, zeitLesen } from "./wissen/fragen/erkennen.js";

const FUER = /\bf(?:ü|u|ue)r\s+(.+?)\s+(?:einspringen|einspringt|springen|springt|aushelfen|arbeiten|übernehmen)\b|\bspringt\b.*?\bf(?:ü|u|ue)r\s+(.+?)\s+ein\b|\bersatz\s+f(?:ü|u|ue)r\s+(.+?)[?!.\s]*$|\bkann\s+(.+?)\s+(?:ersetzen|vertreten)\b/i;
const WENN = /^(was (?:passiert|geschieht|ist|wäre),? wenn )(.+?)( (?:ausfällt|fehlt|krank wird|krank ist|nicht kommt)[?!.\s]*)$/i;
const ANREDE = new Set(["der", "die", "den", "das", "herr", "herrn", "frau", "kollege", "kollegen", "kollegin"]);
const TAG = new Set(["heute", "morgen", "ubermorgen"]);   // le jour se lit à part (zeitLesen)
const tt = (iso) => iso.split("-").reverse().join(".");

/** @param weeks les semaines du plan, lues ; @param personen les noms de la maison. La phrase telle quelle si elle ne nomme pas une personne seule. */
export function einspringenFuer(text, { weeks = null, personen = [], jetzt = null } = {}) {
  const wenn = WENN.exec(String(text || ""));   // « wenn Falk ausfällt » : le nom entier, sinon un autre calcul répond, sur une autre période
  if (wenn) { const w = teile(wenn[2]).filter((x) => !ANREDE.has(x)), p = nameFinden(w, personen); return p && p.wert && w.every((x) => p.worte.includes(x)) ? `${wenn[1]}${p.wert}${wenn[3]}` : text; }
  const m = FUER.exec(String(text || "")); if (!m || !Array.isArray(weeks)) return text;
  const worte = teile(m[1] || m[2] || m[3] || m[4]).filter((w) => !ANREDE.has(w) && !TAG.has(w)), p = nameFinden(worte, personen); if (!p || !p.wert || !worte.every((w) => p.worte.includes(w))) return text;   // « für Bahnhof Muster » nennt einen Ort, nicht Max Muster
  const z = zeitLesen(text, jetzt), alle = `Was passiert, wenn ${p.wert} ausfällt?`; if (z.genannt !== "tag") return alle;
  const l = weeks.flatMap((w) => weekEinsaetze(w).filter((e) => e && geplanteSchicht(e) && gleicherName(e.name, p.wert) && isoDay(dayDate(w.monday, e.tag)) === z.tag));
  if (!l.length) return `Hat ${p.wert} am ${tt(z.tag)} Schicht?`;
  if (l.length > 1) return alle;
  const e = l[0], uhr = e.von && e.bis ? `von ${e.von} bis ${e.bis} Uhr` : "", f = e.funktion ? funktionsLabel(e.funktion) : "";
  return `Wer kann am ${tt(z.tag)}${uhr ? ` ${uhr}` : ""}${f ? ` die ${f}` : ""} in ${e.baustelle} übernehmen?`;
}
