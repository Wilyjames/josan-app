// ============================================================
//  QUELLEN · 19.12.2026 — A20 (CORRECTIONS-AUDIT, DOSSIER 13-22) : LE DÉTECTEUR DE SOURCES CONTRADICTOIRES.
//  Clé fix:quellen_widerspruch_1219, livrée AUS. Avant : zeitachse.quelleBewerten savait dire « widerspruch » (Schluss
//  aussetzen) mais rien ne posait `widerspruch` : deux sources qui disent deux choses du même fait passaient pour lues.
//  Ici :
//   · widersprueche(lesungen) : pour CHAQUE fait (gegenstand) lu par au moins deux sources, les valeurs qui diffèrent
//     (au-delà de la tolérance pour un nombre) → un constat avec LES DEUX sources, leur valeur et leur heure de lecture
//     (« Stand hh:mm » le jour même, sinon la date ; heure inconnue → « Stand nicht gemessen ») ; jamais de choix
//     silencieux entre les deux, jamais de moyenne ;
//   · mitWiderspruch(quellen, befunde) : les sources en cause reçoivent `widerspruch: true` → quelleBewerten rend
//     « widerspruch » → audit13#schluesseNachQuellen met la conclusion « ausgesetzt » (Abgleich nötig) ;
//   · widerspruchText(befund) : la ligne allemande à afficher.
//  Une source protégée (erlaubt: false) n'est jamais nommée ni montrée : sa valeur n'est pas comparée.
//  Minutes epoch, affichées en Europe/Berlin (kern/zeit.js). PUR : aucune horloge, aucun réseau, aucune écriture.
// ============================================================
import { berlinTeile } from "../kern/zeit.js";

export const QUELLEN_WIDERSPRUCH_SCHLUESSEL = "fix:quellen_widerspruch_1219";
/** Carte read_from passée par l'hôte ; absente ou ≠ "an" → AUS (le détecteur ne rend rien, les sources ne changent pas). */
export const widerspruchAn = (readFrom) => !!readFrom && typeof readFrom === "object" && readFrom[QUELLEN_WIDERSPRUCH_SCHLUESSEL] === "an";

const txt = (v) => (v == null ? "" : String(v)).trim();
const istZahl = (v) => typeof v === "number" && Number.isFinite(v);
const de = (x) => x.toLocaleString("de-DE", { maximumFractionDigits: 2 });

/** « Stand 09:00 » (même jour Berlin que `jetzt`), « Stand 18.12.2026 09:00 » (autre jour), « Stand nicht gemessen ». */
export function standText(minute, jetzt = null) {
  if (!Number.isInteger(minute)) return "Stand nicht gemessen";
  const t = berlinTeile(minute);
  if (Number.isInteger(jetzt) && berlinTeile(jetzt).tag === t.tag) return `Stand ${t.uhr}`;
  const [j, m, d] = t.tag.split("-");
  return `Stand ${d}.${m}.${j} ${t.uhr}`;
}

const wertText = (w) => (w == null ? "nicht gelesen" : istZahl(w) ? de(w) : typeof w === "boolean" ? (w ? "ja" : "nein") : txt(w) || "leer");
const gleich = (a, b, toleranz) => (istZahl(a) && istZahl(b) ? Math.abs(a - b) <= toleranz : JSON.stringify(a) === JSON.stringify(b));

/**
 * @param lesungen [{ gegenstand, quelle, wert, gelesenAm?: minute, erlaubt?: bool, einheit?: string }]
 *                 une lecture sans valeur (wert null/undefined) n'est pas une contradiction (« nicht gelesen ») ;
 * @param o        { toleranz?: nombre (défaut 0), jetzt?: minute, readFrom }
 * @returns [{ gegenstand, a: { quelle, wert, gelesenAm, stand }, b: {…}, text }]  (AUS → [])
 */
export function widersprueche(lesungen = [], { toleranz = 0, jetzt = null, readFrom = null } = {}) {
  if (!widerspruchAn(readFrom)) return [];
  const je = new Map();
  for (const l of Array.isArray(lesungen) ? lesungen : []) {
    if (!l || l.erlaubt === false || l.wert === undefined || l.wert === null) continue;
    const g = txt(l.gegenstand), q = txt(l.quelle);
    if (!g || !q) continue;
    if (!je.has(g)) je.set(g, []);
    je.get(g).push(l);
  }
  const befunde = [];
  for (const [g, liste] of je) {
    // la plus récente lecture de chaque source pour ce fait
    const proQuelle = new Map();
    for (const l of liste) {
      const alt = proQuelle.get(txt(l.quelle));
      if (!alt || (Number.isInteger(l.gelesenAm) && (!Number.isInteger(alt.gelesenAm) || l.gelesenAm > alt.gelesenAm))) proQuelle.set(txt(l.quelle), l);
    }
    const q = [...proQuelle.values()].sort((x, y) => txt(x.quelle).localeCompare(txt(y.quelle)));
    for (let i = 0; i < q.length; i++) for (let k = i + 1; k < q.length; k++) {
      if (gleich(q[i].wert, q[k].wert, toleranz)) continue;
      const seite = (l) => ({ quelle: txt(l.quelle), wert: l.wert, einheit: txt(l.einheit) || null, gelesenAm: Number.isInteger(l.gelesenAm) ? l.gelesenAm : null, stand: standText(l.gelesenAm, jetzt) });
      const b = { gegenstand: g, a: seite(q[i]), b: seite(q[k]) };
      befunde.push({ ...b, text: widerspruchText(b) });
    }
  }
  return befunde;
}

/** « Widerspruch · <fait> : <A> (<Quelle A>, Stand …) ≠ <B> (<Quelle B>, Stand …) · Abgleich nötig » */
export function widerspruchText(befund) {
  const s = (x) => `${wertText(x.wert)}${x.einheit ? ` ${x.einheit}` : ""} (${x.quelle}, ${x.stand})`;
  return `Widerspruch · ${befund.gegenstand}: ${s(befund.a)} ≠ ${s(befund.b)} · Abgleich nötig`;
}

/** Les sources (format zeitachse.quelleBewerten) avec `widerspruch: true` pour celles qu'un constat nomme ; AUS ou aucun constat → les mêmes objets. */
export function mitWiderspruch(quellen = [], befunde = []) {
  const namen = new Set((Array.isArray(befunde) ? befunde : []).flatMap((b) => [b && b.a && b.a.quelle, b && b.b && b.b.quelle]).filter(Boolean));
  if (!namen.size) return quellen;
  return (Array.isArray(quellen) ? quellen : []).map((q) => (q && namen.has(txt(q.name)) && q.erlaubt !== false ? { ...q, widerspruch: true } : q));
}
