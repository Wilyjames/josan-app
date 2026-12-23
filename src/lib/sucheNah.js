// ============================================================
//  A6 · 23.12.2026 — DIE LUPE VERZEIHT EINEN TIPPFEHLER.
//
//  MESSUNG : « Mustermnn », « Musterstdt » → « Nichts gefunden », la personne ou
//  le chantier existe pourtant. Le moteur (`sucheAlles`) est en sous-chaîne
//  stricte. Ici : SEULEMENT quand il ne trouve rien, le mot tapé est rapproché
//  d'un mot qui existe, et la MÊME recherche repart avec lui.
//  - Aucun droit de plus : les résultats sont ceux de `sucheAlles` pour le mot
//    juste, avec le même `allow`. Un mot qui ne rend rien n'est jamais montré.
//  - Un mot avec un chiffre (A-Nr., téléphone, facture) ne se devine pas.
//  Clé read_from["suche:tippfehler_1223"] = "an" ; absente = AUS = la loupe d'avant.
//  Fiche : docs/schalter/suche-tippfehler-1223.md.
// ============================================================
import { schalterAn } from "../data/backendFlag.js";
import { baustellenIndex } from "./globalSuche.js";

export const TIPPFEHLER_SCHALTER = "suche:tippfehler_1223";
export const tippfehlerAn = () => { try { return schalterAn(TIPPFEHLER_SCHALTER); } catch { return false; } };

const UMSCHRIFT = { "ä": "ae", "ö": "oe", "ü": "ue", "ß": "ss", "ł": "l", "ı": "i" };
const glatt = (s) => String(s || "").toLowerCase().replace(/[äöüßłı]/g, (c) => UMSCHRIFT[c]).normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const erlaubt = (n) => (n < 4 ? 0 : n < 8 ? 1 : 2);

/** Écart entre deux mots (lettre en trop, manquante, fausse, ou deux lettres inversées) ; s'arrête au-delà de `max`. */
export function abstand(a, b, max = 2) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let vor = null, alt = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const neu = [i]; let min = i;
    for (let j = 1; j <= b.length; j++) {
      neu[j] = Math.min(alt[j] + 1, neu[j - 1] + 1, alt[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) neu[j] = Math.min(neu[j], vor[j - 2] + 1);
      if (neu[j] < min) min = neu[j];
    }
    if (min > max) return max + 1;
    vor = alt; alt = neu;
  }
  return alt[b.length];
}

/** Les mots qui existent : personnes, chantiers, articles, écrans du profil. */
function woerter(quellen) {
  const m = new Map(), tt = quellen.uebersetze || ((s) => s);
  const nimm = (t) => { for (const w of String(t || "").split(/[^\p{L}]+/u)) if (w.length >= 4) { const g = glatt(w); if (!m.has(g)) m.set(g, w); } };
  for (const p of (quellen.sd && quellen.sd.mitarbeiter) || []) nimm(p && p.name);
  for (const k of baustellenIndex(quellen.weeks)) nimm(k.titel);
  for (const a of (quellen.material && quellen.material.inventar) || []) nimm(a && a.name);
  for (const s of Array.isArray(quellen.schirme) ? quellen.schirme : []) { nimm(s && s.label); nimm(s && tt(s.label)); }
  return m;
}

/** → { wort, treffer } ou null. À appeler quand la loupe n'a rien trouvé. `suche(wort)` = la recherche de l'appelant, avec ses
 *  sources et ses droits : ce module n'ouvre aucun second chemin vers les données (P040-02). */
export function sucheNah(q, quellen = {}, suche = () => []) {
  const teile = String(q || "").trim().split(/\s+/).filter(Boolean);
  if (!teile.length || teile.length > 4) return null;
  const vorrat = woerter(quellen || {});
  let geaendert = false;
  const wahl = teile.map((t) => {
    const g = glatt(t), max = erlaubt(g.length);
    if (!max || /\d/.test(g)) return [t];
    const nah = [];
    for (const [k, w] of vorrat) {
      if (k.includes(g)) return [t];
      // on tape souvent le DÉBUT d'un mot : le début du mot existant compte autant que le mot entier
      let d = abstand(g, k, max);
      if (d > max && k.length > g.length) d = abstand(g, k.slice(0, g.length), max) + 0.5;
      if (d <= max) nah.push([d, w]);
    }
    if (!nah.length) return [t];
    geaendert = true;
    return nah.sort((x, y) => x[0] - y[0] || x[1].localeCompare(y[1], "de")).slice(0, 3).map((x) => x[1]);
  });
  const kombis = wahl.reduce((l, w) => l.flatMap((k) => w.map((x) => [...k, x])), [[]]).slice(0, 27);
  for (const k of kombis) {
    // deux mots justes dans l'autre ordre (« Mustermann Anna ») : on essaie aussi l'ordre inverse
    for (const f of k.length > 1 ? [k, [...k].reverse()] : [k]) {
      if (!geaendert && f === k) continue;
      const wort = f.join(" "), treffer = suche(wort);
      if (treffer.length) return { wort, treffer };
    }
  }
  return null;
}
