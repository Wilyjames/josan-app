// ============================================================
//  MA-1 · 23.12.2026 — INFO-STANDARD (ordre du Chef) : une ligne dit ce qui attend, jusqu'à quand, et ce qui se passe sinon.
//  Seulement ce que l'app sait : la première Schicht sans réponse, qui vérifie l'Ist et depuis quand, la fonction en toutes lettres.
//  Pur. Banc : src/__tests__/ma1-arbeit-1223/ma1-info-1223.test.jsx
// ============================================================
import { tt } from "../../../i18n.js";
import { berlinTag, berlinTagPlus } from "../../../lib/dates.js";
import { funktionsCode, funktionsName } from "../../../lib/funktionen.js";

const gut = (d) => { const x = d instanceof Date ? d : d ? new Date(d) : null; return x && !isNaN(x) ? x : null; };
const beginn = (u) => { const m = /(\d{1,2})[:.](\d{2})/.exec(String(u || "")); return m ? `${m[1].padStart(2, "0")}:${m[2]}` : ""; };
/** « heute », « morgen », « Mo. 28.12. » */
export function tagWort(d, jetzt = new Date()) {
  const x = gut(d); if (!x) return "";
  const t = berlinTag(x), h = berlinTag(jetzt);
  return t === h ? tt("heute") : t === berlinTagPlus(h, 1) ? tt("morgen") : x.toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit", timeZone: "Europe/Berlin" }).replace(",", "");
}
/** La première des Schichten sans réponse : [{ tag: Date, uhrzeit }] → « Die erste: morgen, 07:00. Ohne deine Antwort … ». */
export function antwortFrist(schichten = [], jetzt = new Date()) {
  const e = schichten.filter((s) => s && gut(s.tag)).sort((a, b) => gut(a.tag) - gut(b.tag) || beginn(a.uhrzeit).localeCompare(beginn(b.uhrzeit)))[0];
  if (!e) return "";
  const u = beginn(e.uhrzeit);
  return `${tt(schichten.length === 1 ? "Beginn:" : "Die erste:")} ${tagWort(e.tag, jetzt)}${u ? `, ${u}` : ""}. ${tt("Ohne deine Antwort weiß die Einsatzleitung nicht, ob du kommst.")}`;
}
/** L'Ist déclaré : « Einsatzleitung prüft deine Zeit · seit heute ». */
export function istPrueft(rec, jetzt = new Date()) {
  const seit = tagWort((rec && ((rec.meldung && rec.meldung.ts) || rec.ts)) || null, jetzt);
  return tt("Einsatzleitung prüft deine Zeit") + (seit ? ` · ${tt("seit")} ${seit}` : "");
}
/** « Du bist Sicherungsposten (100 SI) » ; fonction inconnue : le texte tel quel. */
export function funktionSatz(funktion) {
  const f = String(funktion || "").trim(); if (!f) return "";
  const n = String(funktionsName(funktionsCode(f)) || "").replace(/^\d+\s+/, "");
  return n ? `${tt("Du bist")} ${n} (${f})` : f;
}
/** Les numéros de la feuille : un numéro absent ne montre pas « — » ; au Sakra, qui en a besoin pour le Leistungsnachweis, il est dit. */
export const nummern = (m, binSakra = false) => [["SAP-Nr.", m.sap], ["Share-ID", m.shareId], ["A-Nr.", m.anr]].filter(([l, v]) => v || (binSakra && l !== "A-Nr."));

/** Unter den Nummern : fehlt eine, wer sie einträgt (Wochenplan : die Einsatzleitung) und was hilft, wenn es eilt ; sonst null. `nummern` = [[Name, Wert]]. */
export const nummernSatz = (nummern) => { const n = (nummern || []).filter(([, v]) => !v).length;
  return !n ? null : n === 1 ? "Die fehlende Nummer trägt die Einsatzleitung ein. Brauchst du sie jetzt, frag im Team nach." : "Beide Nummern trägt die Einsatzleitung ein. Brauchst du sie jetzt, frag im Team nach."; };
