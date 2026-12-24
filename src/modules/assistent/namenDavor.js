// ============================================================
//  JOSAN · VOR ALLEN LESERN: DIE NAMEN DES HAUSES RICHTIG (Z4, 24.12.2026 ; clé `josan:namen_1224`, fiche docs/schalter/josan-namen-1224.md).
//  Le seul endroit qui appelle lib/assistent/namen1224.js : une phrase écrite, dictée ou touchée passe ici une fois, avant les questions, les ordres et la voix.
//  → null : rien à faire (clé éteinte, app du Mitarbeiter, aucun nom à corriger) · { q } : la phrase avec le nom exact, celle que la bulle montre
//    · { e } : plusieurs noms possibles, une réponse à toucher. Rien n'est choisi à la place de la personne.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js"; import { ansichtenVon } from "../../lib/roles.js";
import { NAMEN_SCHALTER, namenRichten } from "../../lib/assistent/namen1224.js";
import { istAuftrag } from "../../lib/assistent/wissen/fragen/erkennen.js";
import { alsBefehl } from "../../lib/assistent/hoeflich1224.js";

export const namenAn = () => { try { return schalterAn(NAMEN_SCHALTER) === true; } catch { return false; } };
const txt = (v) => String(v == null ? "" : v).trim(), liste = (v) => (Array.isArray(v) ? v : []);
/** Ce que le menu de ce profil montre déjà : sans le Wochenplan, ni personne, ni Baustelle, ni Kunde ; sans Fuhrpark ni Fahrten, aucun Fahrzeug ; sans Unterkünfte, aucune maison. */
export const sichtVon = (drole) => { let a = []; try { a = ansichtenVon(drole) || []; } catch { a = []; } const plan = a.includes("plan"); return { personen: plan, baustellen: plan, kunden: plan, fahrzeuge: a.some((x) => /^fz|^fahrgemeinschaft$|^fuel$/.test(x)), haeuser: a.includes("unterkunft") }; };
/** Les noms que l'app a déjà lus pour cette personne ; une liste pas lue est vide, et rien n'en est proposé. */
export function namenDerWelt(welt, drole) {
  const w = welt || {}, d = w.data || {}, sd = d.stammdaten || {}, orte = new Set(), fr = (n) => { const e = w.fragen && w.fragen[n]; return e ? e.wert : null; }, W = w.wissen || {};
  for (const s of liste(d.weeks)) for (const b of liste(s && s.blocks)) for (const t of liste(b && b.titles)) if (txt(t)) orte.add(txt(t));
  const fz = fr("fuhrpark") || W.r_fuhrpark, uk = fr("unterkunft") || { liste: W.r_unterkuenfte }, name = (x) => txt(x && typeof x === "object" ? x.name : x);
  const sicht = sichtVon(drole), alle = { personen: liste(sd.mitarbeiter).filter((m) => m && !m.geloescht).map(name).filter(Boolean), baustellen: [...orte], kunden: liste(sd.kunden).map(name).filter(Boolean),
    fahrzeuge: liste(fz && fz.fahrzeuge).flatMap((v) => [txt(v && v.kennzeichen), txt(v && v.name)]).filter(Boolean), haeuser: liste(uk && uk.liste).map(name).filter(Boolean) };
  return Object.fromEntries(Object.entries(alle).map(([k, l]) => [k, sicht[k] ? l : []]));
}
const WELCHE = { person: "Welche Person", baustelle: "Welche Baustelle", kunde: "Welchen Kunden", fahrzeug: "Welches Fahrzeug", haus: "Welche Unterkunft" };
/** Eine Antwort zum Antippen : wer oder was ist gemeint ? Nichts wird gewählt. */
const frageNach = (kopf, zeilen) => ({ e: { erkannt: true, spracheDerFrage: "de", frage: "wissen:frage_name", parameter: {}, fehlend: [], praezisierung: null, refus: null, verstanden: [], antwort: { art: "wissen", domain: "frage_name", titel: "Name", quelle: "Stammdaten und Wochenplan", gemessen: true, rueckfrage: true, kopf, zeilen } } });
export function namenDavor(q, { welt, kontext, gleich = null } = {}) {
  //  Gesprochen, und zwei Namen des Hauses klingen gleich (« Meier », « Mayer ») : das Ohr kann sie nicht trennen (lib/stimme/hausSprache.js).
  if (gleich && Array.isArray(gleich.namen) && gleich.namen.length > 1 && txt(q).includes(gleich.von)) return frageNach(`„${gleich.von}“: Wen oder was meinst du?`, gleich.namen.map((n) => ({ text: n, ersetzen: txt(q).replace(gleich.von, () => n) })));
  if (!namenAn() || !txt(q) || !(kontext && kontext.drole)) return null;   // l'app du Mitarbeiter ne lit aucun nom : toujours la personne de la session
  let r; try { r = namenRichten(q, namenDerWelt(welt, kontext.drole)); } catch { return null; }
  const m = r.mehrere;
  // Un nom écrit juste mais porté par plusieurs : les questions demandent déjà laquelle ; un ordre, lui, a besoin d'une personne avant de se préparer.
  if (m && (!m.exakt || istAuftrag(q) || alsBefehl(q))) return { e: { erkannt: true, spracheDerFrage: "de", frage: "wissen:frage_name", parameter: {}, fehlend: [], praezisierung: null, refus: null, verstanden: [],
    antwort: { art: "wissen", domain: "frage_name", titel: "Name", quelle: "Stammdaten und Wochenplan", gemessen: true, rueckfrage: true, kopf: m.namen.length === 1 ? `Meinst du ${m.namen[0]}?` : `„${m.von}“: ${(m.felder.length === 1 && WELCHE[m.felder[0]]) || "Wen oder was"} meinst du?`, zeilen: m.saetze } } };
  return r.ersetzt.length ? { q: r.text } : null;
}
