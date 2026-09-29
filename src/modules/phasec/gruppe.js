// ============================================================
//  LA GRAPPE DERRIÈRE UNE CLÉ DE CHANTIER — une seule dérivation.
//
//  POURQUOI UN FICHIER À PART. Cette fonction est partagée par l'hôte des
//  écrans de la phase C et par l'onglet LNW du module ln. Elle vivait
//  d'abord dans `PhaseCSchirme.jsx` ; un fichier qui exporte À LA FOIS un
//  composant et une fonction perd le rechargement à chaud de React
//  (`react-refresh/only-export-components`), et le lint de la maison le
//  refuse. Deux copies auraient fini par répondre deux choses le jour où
//  l'une des deux serait corrigée.
//
//  CE QU'ELLE FAIT. Un clic porte une clé de KASTEN (`${week.tag}|${bi}`) :
//  une semaine, un bloc. Un dossier, lui, est une GRAPPE — le même chantier
//  sur toutes ses semaines. Cette fonction fait le pont, avec les mêmes
//  clés d'identité que `baustellenRegister` et `akteSchluessel` : le nom,
//  l'A-Nummer, la Projekt-Nr. JAMAIS le Kunde — deux chantiers du même
//  client ne fusionnent pas (F1).
// ============================================================
import { baustelleAusKey } from "../dateien/logic.js";
import { baustellenRegister } from "../projekte/logic.js";
import { akteSchluessel } from "../../lib/akte.js";

/** La grappe à laquelle appartient le Kasten, ou `null` — jamais `{}` : un
 *  objet vide se serait lu comme « une grappe sans clé », et la Checkliste
 *  aurait affiché un dossier vide au lieu de dire qu'elle n'en a pas. */
export function gruppeAusBaustelleKey(weeks, baustelleKey) {
  const kasten = baustelleAusKey(weeks || [], baustelleKey);
  if (!kasten) return null;
  const ziel = new Set(akteSchluessel({
    baustelle: kasten.title, namen: [], anrs: kasten.anrs || [], pnrs: kasten.pnrs || [],
  }));
  if (!ziel.size) return null;
  // 29.09.2026 — LA GRAPPE N'ÉTAIT JAMAIS TROUVÉE. `baustellenRegister` rend
  // une LISTE de groupes `{ kunde, eintraege }` (un par Kunde). Ce fichier
  // lisait `reg.eintraege` sur cette liste : un champ absent, replié sur
  // `[]`, donc aucune grappe, jamais, pour aucun Kasten. La Checkliste de la
  // phase C disait « keine Akte », l'écran Akte ne rassemblait rien, la
  // Kontrolle recevait `akte: null`, et aucune erreur ne l'avait dit. On lit
  // la liste telle qu'elle est.
  const reg = baustellenRegister({ weeks: weeks || [] });
  const eintraege = (Array.isArray(reg) ? reg : [])
    .flatMap((g) => (g && Array.isArray(g.eintraege) ? g.eintraege : []));
  return eintraege.find((e) => akteSchluessel(e).some((k) => ziel.has(k))) || null;
}
