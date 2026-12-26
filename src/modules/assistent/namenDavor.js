// ============================================================
//  JOSAN · VOR ALLEN LESERN: DIE NAMEN DES HAUSES RICHTIG (Z4, 24.12.2026 ; clé `josan:namen_1224`, fiche docs/schalter/josan-namen-1224.md).
//  Le seul endroit qui appelle lib/assistent/namen1224.js : une phrase écrite, dictée ou touchée passe ici une fois, avant les questions, les ordres et la voix.
//  → null : rien à faire (clé éteinte, app du Mitarbeiter, aucun nom à corriger) · { q } : la phrase avec le nom exact, celle que la bulle montre
//    · { e } : plusieurs noms possibles, une réponse à toucher. Rien n'est choisi à la place de la personne.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js"; import { ansichtenVon } from "../../lib/roles.js";
import { NAMEN_SCHALTER, namenRichten } from "../../lib/assistent/namen1224.js";
import { gehoertRichten } from "../../lib/assistent/gehoert1225.js";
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
/** Personen und Baustellen, die ein übersetzter Satz nicht anfasst (lib/assistent/pfaelzisch1225.js). Nichts davon wird gezeigt. */
export const hausNamen = (w) => { const d = (w && w.data) || {}, n = (l) => liste(l).map((x) => txt(x && typeof x === "object" ? x.name : x)); return [...n((d.stammdaten || {}).mitarbeiter), ...n(((w || {}).ma || {}).stamm), ...liste(d.weeks).flatMap((s) => liste(s && s.blocks).flatMap((b) => liste(b && b.titles).map(txt)))].filter(Boolean); };
const WELCHE = { person: "Welche Person", baustelle: "Welche Baustelle", kunde: "Welchen Kunden", fahrzeug: "Welches Fahrzeug", haus: "Welche Unterkunft" };
/** Eine Antwort zum Antippen : wer oder was ist gemeint ? Nichts wird gewählt. */
const frageNach = (kopf, zeilen) => ({ e: { erkannt: true, spracheDerFrage: "de", frage: "wissen:frage_name", parameter: {}, fehlend: [], praezisierung: null, refus: null, verstanden: [], antwort: { art: "wissen", domain: "frage_name", titel: "Name", quelle: "Stammdaten und Wochenplan", gemessen: true, rueckfrage: true, kopf, zeilen } } });
/** Zwei Lesarten eines gesprochenen Satzes : eine Frage, zwei Knöpfe, sonst nichts auf dem Schirm. Die Wörter groß, die auf dem Knopf sonst falsch aussähen. */
const GROSS = /(^|[^\p{L}])(fuhrpark|qualitätsmanagement|einsatzleitung|leistungsnachweise|projekte|projektmanager|teamleiter|fahrgemeinschaft|materialwirtschaft|verwaltung|lohnbuchhaltung|geschäftsführung|kraftstoff|zwilling|engpass|bedingungen|fahrten|fall|fälle|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|woche|monat|baustellen?|schicht(?:en)?|nachtschicht|frühschicht|plan|wochenplan|fahrzeuge?|bus|einsatz|urlaub|stunden|überstunden|rechnung(?:en)?|umsatz|kosten|aufgaben?|anträge|urlaubsanträge|berichte|tagesberichte|leistungsnachweise|leute|mitarbeiter|team|unterkunft|unterkünfte|führerschein|tüv|lohn|geld|feierabend|treffpunkt|nachrichten|material|lager|konflikte|probleme|pause|hotel|uhr|euro)(?![\p{L}])/gu;
const schoen = (t) => { const s = txt(t).replace(GROSS, (g, vor, w) => vor + (w === "tüv" ? "TÜV" : w[0].toUpperCase() + w.slice(1))); return /^(wer|wo|was|wie|wann|welche[rsnm]?|hat|ist|habe|sind|mit|gibt)/i.test(s) && !/[?.!]$/.test(s) ? `${s}?` : s; };
/** Ein gehörter Satz, wie ihn die Stadt zeigt (planspielFassung/stadtStimme/) : verhörte Wörter gerichtet, die Wörter des Hauses groß, eine Frage mit Fragezeichen. */
export const gehoertLesbar = (t) => schoen(gehoertRichten(txt(t)));
const lesarten = (l, gehoert, schlecht = false) => { const kopf = schlecht ? "Ich habe dich nicht gut verstanden. Meinst du …?" : "Ich bin nicht sicher. Meinst du …?", v = l.map((n, i) => ({ art: "frage", text: i && gehoert ? `Nein, wie gehört: „${n}“` : n, ersetzen: n }));
  return { ...frageNach(kopf, v), f: { sprache: "de", art: "refus", ohneWort: true, gesten: [], saetze: [{ schluessel: "meinst_du", werte: null, text: kopf, kopf: true }], vorschlaege: v } }; };
/** App des Mitarbeiters : « Ich will einen Schaden melden » fand keine Karte (« Wo arbeite ich morgen? » stand da). Erst was, dann die richtige Karte. */
const SCHADEN = /^(?:(?:ich|wir) (?:will|wollen|möchte|möchten|muss|müssen) )?(?:(?:einen|ein|den|nen) )?(?:schaden|defekt) (?:zu )?(?:melden|gemeldet)[.!?]*$|^(?:ich habe|wir haben|es gibt) (?:einen|nen) (?:schaden|defekt)[.!]*$/i;
export function namenDavor(q, { welt, kontext, gleich = null } = {}) {
  //  Gesprochen, und zwei Namen des Hauses klingen gleich (« Meier », « Mayer ») : das Ohr kann sie nicht trennen (lib/stimme/hausSprache.js).
  if (gleich && Array.isArray(gleich.namen) && gleich.namen.length > 1 && txt(q).includes(gleich.von)) return frageNach(`„${gleich.von}“: Wen oder was meinst du?`, gleich.namen.map((n) => ({ text: n, ersetzen: txt(q).replace(gleich.von, () => n) })));
  //  Der Satz ist nur wahrscheinlich (josan:stimme_akzent_1225, lib/stimme/hausSatz.js) : beide Lesarten zum Antippen, nichts wird gewählt.
  if (gleich && Array.isArray(gleich.meinst) && gleich.meinst.length === 2) return lesarten(gleich.meinst.map(schoen), gleich.gehoert, gleich.schlecht === true);
  if (kontext && !kontext.drole && SCHADEN.test(txt(q))) return frageNach("Was ist kaputt?", [{ text: "Das Auto", ersetzen: "Das Auto ist kaputt" }, { text: "Ein Gerät", ersetzen: "Das Gerät ist kaputt" }]);
  if (!namenAn() || !txt(q) || !(kontext && kontext.drole)) return null;   // l'app du Mitarbeiter ne lit aucun nom : toujours la personne de la session
  let r; try { r = namenRichten(q, namenDerWelt(welt, kontext.drole)); } catch { return null; }
  const m = r.mehrere;
  // Un nom écrit juste mais porté par plusieurs : les questions demandent déjà laquelle ; un ordre, lui, a besoin d'une personne avant de se préparer.
  if (m && (!m.exakt || istAuftrag(q) || alsBefehl(q))) return { e: { erkannt: true, spracheDerFrage: "de", frage: "wissen:frage_name", parameter: {}, fehlend: [], praezisierung: null, refus: null, verstanden: [],
    antwort: { art: "wissen", domain: "frage_name", titel: "Name", quelle: "Stammdaten und Wochenplan", gemessen: true, rueckfrage: true, kopf: m.namen.length === 1 ? `Meinst du ${m.namen[0]}?` : `„${m.von}“: ${(m.felder.length === 1 && WELCHE[m.felder[0]]) || "Wen oder was"} meinst du?`, zeilen: m.saetze } } };
  const rein = r.text.replace(/(\([^()]+\))(?:\s+\1)+/gu, "$1"); return r.ersetzt.length && rein !== q ? { q: rein } : null;   // S5 25.12 : ein zweites Lesen hängt « (Übung) » nicht noch einmal an
}
