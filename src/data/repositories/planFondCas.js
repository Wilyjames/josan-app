// ============================================================
//  04.12.2026 · M10-B1 — UNE LECTURE DE FOND N'ARME PAS UNE ÉCRITURE PÉRIMÉE.
//
//  Mode `tables` : chaque lecture de la semaine posait les empreintes du
//  compare-and-swap de la page (`_gelesen`, `_gelesenRoh`, `_k0311Woche`,
//  planung.js), même `readWeek(tag, { basis: false })` (documents Echtzeit,
//  Kraftstoff, cascade Baustelle, relecture temps réel que l'écran n'adopte
//  pas). L'écran gardait l'ancienne semaine, les empreintes disaient la
//  nouvelle : une écriture SIMPLE de l'écran (persistAll : import Excel,
//  cascade) passait pour « rien changé chez le collègue » et défaisait sa
//  saisie, réponse ok. Prouvé en PGlite :
//  src/__tests__/b1/b1-cas-lecture-de-fond-pglite.test.js.
//
//  AN : une lecture `{ basis: false }` rend la semaine mais laisse les
//  empreintes de la page telles qu'elles étaient ; ses propres empreintes sont
//  tenues à part et ne deviennent celles de la page que si l'écran ADOPTE
//  cette semaine (`planBasisUebernehmen`, comme la base W2).
//  INTERRUPTEUR : `read_from["planung:fond_lesen_ohne_cas_1204"] = "an"`.
//  AUS (défaut, carte illisible comprise) = l'app d'hier, rien ne change.
//  Fiche : docs/schalter/planung-fond-lesen-ohne-cas-1204.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const FOND_LESEN_OHNE_CAS_SCHALTER = "planung:fond_lesen_ohne_cas_1204";
const forciert = new Map();
export function fondLesenOhneCasAn() {
  if (forciert.has(FOND_LESEN_OHNE_CAS_SCHALTER)) return forciert.get(FOND_LESEN_OHNE_CAS_SCHALTER);
  try { return schalterAn(FOND_LESEN_OHNE_CAS_SCHALTER) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force, `null` rend la main à la carte. */
export function fondLesenOhneCasSetzen(an) {
  if (an == null) forciert.delete(FOND_LESEN_OHNE_CAS_SCHALTER); else forciert.set(FOND_LESEN_OHNE_CAS_SCHALTER, !!an);
}

/** Les cartes d'empreintes de la page (planung.js les passe : elles y sont privées). */
const ein = (karten, tag) => karten.map((m) => (m.has(tag) ? [m.get(tag)] : null));
const aus = (karten, tag, stand) => karten.forEach((m, i) => { if (stand[i]) m.set(tag, stand[i][0]); else m.delete(tag); });
const gleich = (karten, tag, stand) => karten.every((m, i) => (stand[i] ? m.has(tag) && m.get(tag) === stand[i][0] : !m.has(tag)));

/** Une lecture de fond sur `tags` : `lesen()` s'exécute, ses empreintes sont
 *  mises de côté (`beiseite`), celles de la page sont rendues — sauf si une
 *  autre lecture/écriture les a changées entre-temps (alors on n'y touche pas). */
export async function fondLesen(karten, beiseite, tags, lesen) {
  const vor = new Map(tags.map((t) => [t, ein(karten, t)]));
  const r = await lesen();
  for (const t of tags) {
    const nach = ein(karten, t);
    beiseite.set(t, nach);
    if (gleich(karten, t, nach)) aus(karten, t, vor.get(t));
  }
  return r;
}
/** L'écran adopte la semaine lue en fond : ses empreintes deviennent celles de la page. */
export function fondUebernehmen(karten, beiseite, tag) {
  if (!beiseite.has(tag)) return;
  aus(karten, tag, beiseite.get(tag));
  beiseite.delete(tag);
}
