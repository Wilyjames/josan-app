// ============================================================
//  QM4 · 01.10.2026 — CE QUE LA PORTE DU MITARBEITER LIT DU PLAN.
//
//  POURQUOI CE FICHIER EXISTE. Un fichier de composant n'exporte QUE des
//  composants : c'est la règle de la maison, et elle a un prix quand on
//  l'oublie (le rechargement à chaud cesse de fonctionner pour tout l'écran).
//  Ces deux lectures sont pures, elles ne touchent ni au magasin ni au rendu,
//  et un banc peut les jouer sans monter un écran.
//
//  ELLES NE DEVINENT RIEN. Sans plan lu, sans nom, sans jour, elles rendent le
//  vide — jamais un chantier choisi au hasard : le signalement d'un écart
//  nomme un lieu que la Deutsche Bahn lira.
// ============================================================
import { isoDay, dayDate } from "../../lib/dates.js";
import { weekEinsaetze } from "../../lib/woche.js";

const txt = (v) => String(v == null ? "" : v).trim();

/** Le chantier de SA journée, lu dans le plan que l'hôte tient déjà.
 *  Vide quand le plan n'est pas lu, ou qu'il n'a pas de Schicht ce jour-là. */
export function baustelleDesTages(weeks, name, iso, maId = null) {
  if (!Array.isArray(weeks) || !txt(name) || !txt(iso)) return "";
  const wer = txt(name).toLowerCase();
  const id = txt(maId);
  for (const w of weeks) {
    for (const e of weekEinsaetze(w)) {
      // AUDIT-FIX modB 08.12 (B11) : l'id AVANT le nom (n°152, homonymes) — une case qui porte un maId se juge sur lui ;
      // le nom ne sert qu'aux cases sans id (ou quand l'appelant n'en donne pas).
      if (!e) continue;
      if (id && txt(e.maId)) { if (txt(e.maId) !== id) continue; }
      else if (txt(e.name).toLowerCase() !== wer) continue;
      const d = dayDate(w && w.monday, e.tag);
      if (d && isoDay(d) === txt(iso)) return txt(e.baustelle);
    }
  }
  return "";
}

/** Les chantiers que le plan nomme : la liste de choix, sans doublon. */
export function baustellenListe(weeks) {
  const vus = new Set();
  for (const w of Array.isArray(weeks) ? weeks : [])
    for (const b of (w && w.blocks) || [])
      for (const t of (b && b.titles) || []) if (txt(t)) vus.add(txt(t));
  return [...vus].sort((a, b) => a.localeCompare(b));
}
