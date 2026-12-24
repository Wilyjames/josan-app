import { FRAGEN } from "../../lib/assistent/faktenraum.js";
import { fragenAn } from "../../lib/assistent/wissen/fragen/schalter.js";
import { weekEinsaetze, geplanteSchicht } from "../../lib/woche.js";
import { berlinTag, isoDay, dayDate, isoWeek } from "../../lib/dates.js";

/** BA-07 F2 (11.11.2026) — l'exemple du champ. La première question permise,
 *  sauf `was_fehlt` (la Schicht du Mitarbeiter, Sakra-Mappe) pour un profil
 *  qui n'a pas de Schicht : vu au banc, le Statistiker lisait « Was fehlt für
 *  meine Schicht? ». Seule question permise → elle reste l'exemple. */
export function platzhalterFrageId(liste, drole) {
  const bekannt = (liste || []).filter((id) => FRAGEN[id]);
  const ohneSchicht = drole === "mitarbeiter" ? bekannt : bekannt.filter((id) => id !== "was_fehlt");
  return ohneSchicht[0] || bekannt[0] || null;
}

const txt = (v) => String(v == null ? "" : v).trim(), MONAT = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const GEMERKT = new WeakMap();   // je geladenem Plan einmal : das Feld zeichnet sich bei jedem Buchstaben neu
/** Die nächste geplante Schicht mit Uhrzeit aus dem Plan, den dieses Profil geladen hat ; sonst null. */
function naechsteSchicht(weeks, heute) {
  if (!Array.isArray(weeks)) return null; const alt = GEMERKT.get(weeks); if (alt && alt.heute === heute) return alt.best; let best = null;
  for (const w of weeks) for (const e of w && w.monday ? weekEinsaetze(w) : []) {
    if (!e || !txt(e.name) || !txt(e.baustelle) || !geplanteSchicht(e) || !e.von || !e.bis) continue;
    const iso = isoDay(dayDate(w.monday, e.tag)), k = `${iso} ${e.von}`; if (iso >= heute && (!best || k < best.k)) best = { k, iso, e, w };
  }
  GEMERKT.set(weeks, { heute, best }); return best;
}
/** S1 (24.12.2026, « Chef : ich will nichts Fiktives ») : das Beispiel nennt einen Tag, eine Baustelle und eine Person aus dem Plan, den dieses Profil sieht. Schlüssel josan:zwilling_eins_1223 AUS : der alte Satz.
 *  Ohne Plan : ein Satz ohne Namen, nie ein erfundener. */
export function beispielSatz(id, welt = null) {
  const alt = FRAGEN[id] ? FRAGEN[id].beispiel : ""; if (!fragenAn() || !["wer_kann", "ln_vorbereiten", "tageslage", "vergleich", "simulation"].includes(id)) return alt;
  let w = null; try { w = typeof welt === "function" ? welt() : welt; } catch { w = null; }
  const heute = berlinTag(w && w.jetzt ? new Date(w.jetzt) : new Date()), [, m] = heute.split("-").map(Number);
  if (id === "vergleich") return `Vergleiche ${MONAT[m - 1]} mit ${MONAT[(m + 10) % 12]}`;
  let s = null; try { s = naechsteSchicht((w && w.data && w.data.weeks) || (w && w.weeks), heute); } catch { s = null; }
  if (!s) return { wer_kann: "Wer ist morgen frei?", ln_vorbereiten: "Welche Leistungsnachweise fehlen?", tageslage: "Wer arbeitet heute?", simulation: "Haben wir nächste Woche genug Leute?" }[id];
  const [, mo, t] = s.iso.split("-").map(Number), am = `am ${t}. ${MONAT[mo - 1]}`, uhr = (h) => { const [a, b] = txt(h).split(":"); return +b ? `${+a}:${b}` : String(+a); }, f = /^150|sakra|^sa$/i.test(txt(s.e.funktion)) ? "SA" : "SIPO";
  return { wer_kann: `Wer kann ${am} von ${uhr(s.e.von)} bis ${uhr(s.e.bis)} Uhr in ${txt(s.e.baustelle)} die ${f} machen?`, ln_vorbereiten: `Bereite den LN der KW ${isoWeek(dayDate(s.w.monday, 0))} für ${txt(s.e.baustelle)} vor`,
    tageslage: `Wer arbeitet ${am}?`, simulation: `Was wäre wenn ${txt(s.e.name)} ausfällt?` }[id];
}
