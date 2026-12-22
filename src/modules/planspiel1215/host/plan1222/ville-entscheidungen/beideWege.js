// ============================================================
//  PLANSPIEL 1222 · AU-6.20 (C2-PS-KONZEPT-ENTSCHEIDUNG-2, avec K10) — UNE COMMANDE, LES DEUX SENS (audit du Chef §6, contrôle 5 ; concept V2 7.7).
//   A : l'équipe demandée reste, avec nos propres personnes ; on cherche le départ le plus proche de la date du client, dans les semaines lues.
//   B : la date reste ; on cherche l'équipe, les moyens et les renforts : chaque changement est RECALCULÉ, jamais supposé.
//  Une impossibilité dit la première contrainte qui bloque et le plus petit changement qui suffit. Un service déjà promis qui se
//  dégrade n'est pas une solution ; avec le contrat lu (I.15c), on dit lequel des deux engage le plus.
//  Moteur : auftrag.js#startPruefen, donné par auftragGang.js (v2/szenario/neueBaustelle.js), sur une copie. PUR : rien n'est réservé.
// ============================================================
import { tagText, UHRZEITEN } from "./auftrag.js";
import { std } from "./dienst.js";
import { gewichtVon, vertragWort, vertragLeser } from "../../vertragsRang1222.js";

const liste = (x) => (Array.isArray(x) ? x : []);
const tageZwischen = (a, b) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86400000);
const kopfVon = (E) => Object.values(E.posten).reduce((a, b) => a + b, 0);
const minutenVon = (E) => { const m = (t) => +t.slice(0, 2) * 60 + +t.slice(3); const [v, b] = E.uhr.split("-").map(m); return kopfVon(E) * E.tage * ((b - v + 1440) % 1440); };
export const MAX_RUNDEN = 4;

/** Ce départ tient-il, sans rien abîmer de ce qui est déjà promis ? */
export const geht = (s) => s.zustand !== "nicht_moeglich" && !s.schlechter.length;

/** La PREMIÈRE contrainte qui bloque : jour après jour, d'abord les personnes, puis le véhicule ; ensuite ce qui est déjà promis. null = rien. */
export function ersteSchranke(s) {
  for (const t of s.team) {
    const leer = t.posten.filter((p) => !p.wer);
    if (leer.length) { const f = leer[0], n = leer.filter((p) => p.code === f.code).length; return { art: "person", tag: t.tag, text: `${t.tag}: ${n} × ${f.funktion} fehlt${f.warum ? `. ${f.warum}` : ""}` }; }
    if (s.autoFehlt.includes(t.tag)) return { art: "fahrzeug", tag: t.tag, text: `${t.tag}: kein Fahrzeug mit Fahrer frei` };
  }
  if (s.schlechter.length) return { art: "zusage", tag: s.tag, text: `Dann leidet, was schon versprochen ist: ${s.schlechter.join("; ")}` };
  return s.zustand === "nicht_moeglich" ? { art: "team", tag: s.tag, text: `${s.tag}: das Team ist nicht gleichzeitig frei` } : null;
}

/** Le contrat des services déjà promis qui souffriraient, face à la nouvelle commande. Contrat non lu ou rien de saisi → "" (rien n'est dit). */
export function wasWiegtMehr(s, E, vertrag) {
  const leser = vertragLeser(vertrag); if (!leser || !s.schlechter.length) return "";
  const alt = liste(s.schlechterIds).map((x) => leser(x.id, x.baustelle)).sort((a, b) => b.gewicht - a.gewicht)[0], neu = gewichtVon({ auftragsart: E.art, vertragsprioritaet: E.prio });
  if (!alt) return "";
  const kopf = `Schon versprochen: ${vertragWort(alt)}. Neuer Auftrag: ${vertragWort(neu)}. `;
  return kopf + (alt.gewicht > neu.gewicht ? "Das Versprochene geht vor." : alt.gewicht < neu.gewicht ? "Der neue Auftrag ist fester zugesagt. Trotzdem entscheidet ein Mensch." : "Beide wiegen gleich. Das entscheidet ein Mensch.");
}

// ------------------------------------------------------------ A · l'équipe reste, la date bouge
/** Les départs à essayer, du plus proche de la date du client au plus lointain. `kandidaten` : [{ iso, … }] */
export const nachNaehe = (kandidaten, wunsch) => [...kandidaten].filter((k) => k.iso !== wunsch).sort((a, b) => Math.abs(tageZwischen(wunsch, a.iso)) - Math.abs(tageZwischen(wunsch, b.iso)) || (a.iso < b.iso ? -1 : 1));

/** `geprueft` : les départs calculés (dans l'ordre de nachNaehe) ; s'arrête au premier qui tient. */
export function wegA(geprueft, wunsch, { alle = 0 } = {}) {
  const ok = geprueft.find(geht), n = geprueft.length;
  if (ok) { const d = tageZwischen(wunsch, ok.iso), t = Math.abs(d);
    return { gefunden: true, start: ok, text: `Mit eigenen Leuten ab ${ok.tag}`, aenderung: `Beginn ${t} ${t === 1 ? "Tag" : "Tage"} ${d > 0 ? "später" : "früher"} als gewünscht`, schranke: null, geprueft: n, alle }; }
  const nah = geprueft[0] || null;
  return { gefunden: false, start: nah, text: n ? `Mit eigenen Leuten an keinem der ${n} geprüften Termine` : "Kein anderer Termin in den gelesenen Wochen", aenderung: null, schranke: nah ? ersteSchranke(nah) : null, geprueft: n, alle };
}

// ------------------------------------------------------------ B · la date reste, l'équipe et les moyens bougent
const externText = (e) => [...e.leute].map(([t, n]) => `${n} × ${t}`).concat(e.fahrzeug ? ["1 Fahrzeug mit Fahrer"] : []).join(" und ");
/**
 * Les changements à essayer à cette date, chacun recalculé par `pruefen(eingabe)`. Générateur : un calcul par tour de la page.
 * → { art, text, minutenWeniger, extern, s } pour chaque changement QUI TIENT.
 */
export function* aenderungenAm(E, pruefen, s0) {
  // ① du renfort : exactement ce qui manque, recalculé ; ce qui manque encore s'ajoute (la combinaison libre peut changer)
  let e = { ...E, posten: { ...E.posten } }, s = s0; const extern = { leute: new Map(), fahrzeug: false };
  for (let i = 0; i < MAX_RUNDEN && !geht(s); i += 1) {
    const vorher = kopfVon(e) + (e.fahrzeug ? 1 : 0), je = new Map();
    for (const t of s.team) { const m = new Map(); for (const p of t.posten) if (!p.wer) m.set(p.code, { n: ((m.get(p.code) || {}).n || 0) + 1, text: p.funktion }); for (const [c, x] of m) if (!je.has(c) || je.get(c).n < x.n) je.set(c, x); }
    for (const [c, x] of je) { e.posten[c] -= x.n; extern.leute.set(x.text, (extern.leute.get(x.text) || 0) + x.n); }
    if (!je.size && s.autoFehlt.length && e.fahrzeug) { e.fahrzeug = false; extern.fahrzeug = true; }
    if (kopfVon(e) + (e.fahrzeug ? 1 : 0) === vorher) break;   // un autre motif bloque : le renfort n'y change rien
    if (!kopfVon(e)) { yield { art: "extern", text: `Alles von außen: ${externText(extern)}`, minutenWeniger: 0, extern: kopfVon(E) + (extern.fahrzeug ? 1 : 0), s: null, ganz: true }; s = null; break; }
    s = pruefen(e); yield null;
  }
  if (s && s !== s0 && geht(s)) yield { art: "extern", text: `Von außen dazu: ${externText(extern)}`, minutenWeniger: 0, extern: [...extern.leute.values()].reduce((a, b) => a + b, 0) + (extern.fahrzeug ? 1 : 0), s };
  // ② une autre heure le même jour, avec nos propres personnes
  for (const uhr of UHRZEITEN) if (uhr !== E.uhr) { const x = pruefen({ ...E, uhr }); yield x && geht(x) ? { art: "uhr", text: `Andere Uhrzeit: ${uhr.replace("-", " bis ")}`, minutenWeniger: 0, extern: 0, s: x } : null; }
  // ③ un jour de moins
  if (E.tage > 1) { const kurz = { ...E, tage: E.tage - 1 }, x = pruefen(kurz); yield x && geht(x) ? { art: "tage", text: `Ein Tag weniger: ${kurz.tage} ${kurz.tage === 1 ? "Tag" : "Tage"}`, minutenWeniger: minutenVon(E) - minutenVon(kurz), extern: 0, s: x } : null; }
}
/** Le plus petit d'abord : les heures du client restent entières, puis le moins d'aide extérieure. */
export const kleinsteZuerst = (L) => L.filter(Boolean).sort((a, b) => a.minutenWeniger - b.minutenWeniger || a.extern - b.extern);

export function wegB(s0, gefunden, wunsch) {
  const L = kleinsteZuerst(gefunden), tag = tagText(wunsch);
  if (geht(s0)) return { gefunden: true, start: s0, text: `Am ${tag} mit eigenen Leuten`, aenderung: "Keine Änderung nötig", schranke: null, andere: [] };
  const b = L[0] || null, dazu = (x) => (x.minutenWeniger ? `${x.text} (${std(x.minutenWeniger)} weniger)` : x.text);
  return { gefunden: !!b, start: s0, text: b ? `Am ${tag}, wenn sich etwas ändert` : `Am ${tag} hilft keine der geprüften Änderungen`, aenderung: b ? dazu(b) : null, schranke: ersteSchranke(s0), andere: L.slice(1).map(dazu) };
}

/** Le déroulé, un calcul par tour : `h`/`basis`/`welt` de la semaine du client ; `wochen` : [{ iso, holen() → { h, welt, basis } }] pour A. */
export function* beideWegeLauf({ E, wunsch, s0, termine, pruefe, vertrag = null }) {
  const B = [];
  if (!geht(s0)) for (const x of aenderungenAm(E, (e) => pruefe(e, wunsch), s0)) { if (x) B.push(x); yield null; }
  if (geht(s0)) { const ja = { gefunden: true, start: s0, text: `Mit eigenen Leuten am ${tagText(wunsch)}`, aenderung: "Keine Änderung nötig", schranke: null, geprueft: 1, alle: termine.length }; yield { a: ja, b: wegB(s0, [], wunsch), wunsch: tagText(wunsch), vertrag: "" }; return; }
  const A = []; let fertig = false;
  for (const k of nachNaehe(termine, wunsch)) { if (fertig) break; const s = pruefe(E, k.iso, k.woche); if (s) A.push(s); fertig = !!s && geht(s); yield null; }
  yield { a: wegA(A, wunsch, { alle: termine.length }), b: wegB(s0, B, wunsch), wunsch: tagText(wunsch), vertrag: wasWiegtMehr(s0, E, vertrag) };
}
