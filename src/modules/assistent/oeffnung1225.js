// ============================================================
//  WILY DENKT WEITER, BEIM ÖFFNEN (S1, 25.12.2026) — Schlüssel `josan:wily_denkt_weiter_1225`. Unter « Eine Sache ist fertig vorbereitet » (wilyBeginnt1225.js) : was die Person gleich gefragt hätte.
//  Was abläuft, was sich seit gestern geändert hat, was von selbst gelaufen ist. Es sind Wilys eigene Antworten auf diese Fragen : dieselben Leser, dieselben Rechte je Profil. Eine Zeile je Frage, der Knopf stellt sie ganz.
//  Wo nichts ist, steht nichts. Gelesen wird einmal, nach der Öffnung, mit einem eigenen kleinen Vorrat ; geschrieben wird nichts.
// ============================================================
import { frageStellen } from "../../lib/assistent/faktenraum.js"; import { formulieren } from "../../lib/assistent/formulierung.js"; import { fragenVorrat } from "./wissen/fragenLaden.js"; import { txt } from "./handelnBueroHilfe.js";

const AB = ["Was läuft ab?", "Was läuft in den nächsten 30 Tagen ab?"], NEU = ["Was ist neu?", "Was hat sich seit gestern geändert?"], PLAN = ["Neu im Plan", "Was hat sich seit gestern im Plan geändert?"], MORGEN = ["Wo fehlt morgen jemand?", "Welche Schichten sind morgen nicht voll besetzt?"], ZUSAGE = ["Wer hat nicht bestätigt?", "Wer hat die Schicht morgen noch nicht bestätigt?"], SELBST = ["Was lief von selbst?", "Was hat der Zwilling heute allein gemacht?"];
/** Je Beruf, was er morgens als Erstes fragt ; am Ende immer, was von selbst gelaufen ist. */
export const OEFFNUNG_FRAGEN = Object.freeze({
  master: [["Was wartet auf mich?", "Was wartet auf mein Ja?"], AB, NEU], chefin: [["Was wartet auf mich?", "Was wartet auf mein Ja?"], AB, NEU], einsatzleiter: [MORGEN, PLAN, AB], teamleiter: [MORGEN, ZUSAGE, NEU], projektmanager: [MORGEN, ["Was endet bald?", "Welche Projekte enden bald?"]],
  verwaltung: [["Offene Anträge", "Welche Anträge sind offen?"], AB, NEU], fuhrpark: [AB, ["In der Werkstatt", "Welche Fahrzeuge sind in der Werkstatt?"], ["Offene Schäden", "Welche Schäden sind offen?"]], fahrgemeinschaft: [["Fahrten ohne Angaben", "Welchen Fahrten fehlt noch etwas?"], ["Fahrten nach dem Plan", "Welche Fahrten muss ich wegen einer Planänderung prüfen?"]],
  unterkunft: [["Wer hat kein Bett?", "Wer hat morgen noch keine Unterkunft?"], ["Verträge", "Welche Mietverträge laufen bald aus?"]], material: [["Was ist knapp?", "Welches Material ist knapp?"], ["Offene Rückgaben", "Welche Rückgaben sind überfällig?"]], lnb: [["Fehlende Nachweise", "Welche Leistungsnachweise fehlen?"], ["Zu prüfen", "Welche Leistungsnachweise muss ich prüfen?"]],
  lohn: [["Fehlende Stunden", "Welche Ist-Zeiten fehlen noch?"], ["Vorschüsse", "Welche Vorschüsse sind offen?"]], qm: [["Überfällige Abweichungen", "Welche Abweichungen sind überfällig?"], AB, NEU], statistiker: [["Auslastung", "Wie ist die Auslastung diese Woche?"], ["Stunden im Vergleich", "Wie viele Stunden diese Woche im Vergleich zur letzten Woche?"]],
});
export const fragenFuerBeruf = (drole) => [...(OEFFNUNG_FRAGEN[drole] || [NEU]), SELBST];
const L = (x) => (Array.isArray(x) ? x : []), LEER = /^(?:kein|nichts|niemand|null\b|0\b|es (?:gibt|ist|sind|wurde|hat sich) (?:kein|nichts)|(?:heute|seit gestern)[^.]*(?:kein|nichts))|nicht gelesen|nicht lesen|keine[nr]? zugriff|gehört nicht zu|\bsteht (?:im verlauf )?kein|\balle (?:\d+|geplanten)[^.]*(?:bestätigt|besetzt|da|vollständig)|: niemand |: (?:kein|nichts)/iu;
/** Die erste Zeile, die etwas sagt. Ein Kopf wie « Das läuft ab, soweit … : » ist keine Zeile. */
export function kernzeile(f) {
  if (!f || f.art === "refus" || f.art === "praezisierung") return null; const l = L(f.saetze).map((s) => txt(s && s.text)).filter(Boolean); if (!l.length || LEER.test(l[0])) return null;
  const gut = l.filter((t) => !LEER.test(t) && !/:$/u.test(t) && !LEER.test(t.replace(/^[^:]{2,30}:\s*/u, ""))); return gut[0] || null;
}
/** → { f } | null. `stellen` und `vorrat` nur für die Bank. */
export async function oeffnung({ kontext, welt, sprache = "de", vorrat = fragenVorrat(), stellen = frageStellen, sagen = formulieren, fragen = null, tag = null } = {}) {
  if (!kontext || !kontext.drole || sprache !== "de") return null; const zeilen = [], chips = [];
  for (const [kurz, q] of fragen || fragenFuerBeruf(kontext.drole)) {
    let e = null; const w = () => ({ ...(welt() || {}), fragen: vorrat.welt, nachgelesen: vorrat.nachgelesen });
    try { for (let i = 0; i < 4; i += 1) { const w0 = w(); e = stellen(q, kontext, w0); if (!e || !e.laedt || !e.laedt.length) break; await vorrat.holen(e.laedt, { drole: kontext.drole, kontoId: kontext.kontoId, person: kontext.person || null, kontext, weeks: (w0.data && w0.data.weeks) || null }, e.frageGelesen); } } catch { e = null; }
    if (!e || !e.erkannt || e.refus || (e.laedt && e.laedt.length)) continue; let z = null; try { z = kernzeile(sagen(e, sprache)); } catch { z = null; } if (!z || zeilen.includes(z)) continue; zeilen.push(z); chips.push({ text: kurz, frage: q });
  }
  return zeilen.length ? { f: { sprache: "de", art: "antwort", kurz: true, saetze: [{ text: "Das ist neu oder wird bald wichtig.", kopf: true }, ...zeilen.map((text) => ({ text }))], gesten: [], vorschlaege: [...chips, ...(tag ? [{ text: "Der ganze Tag", frage: tag }] : [])] } } : null;
}
