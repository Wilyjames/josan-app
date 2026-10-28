// ============================================================
//  EXT-19 · 28.10.2026 — HOTFIX 3.5.2 · LES GESTES QUI RETIRENT DES FICHES.
//
//  La Schrumpf-Wache (20261030250000) refuse toute écriture de
//  `state:dokumente` qui retire des fiches ; seule la RPC
//  `dokumente_entfernen` retire, et seulement les ids qu'elle nomme
//  (storage.js `sEntfernen`). Les gestes qui RETIRENT vraiment passent ici :
//    · `ersetzenMitLoeschGeste` — une geste qui REMPLACE la liste entière
//      (Wiederherstellung d'une sauvegarde, Werksreset) : ce qui manque à la
//      nouvelle liste est retiré d'abord, nommément ; puis la liste s'écrit ;
//    · `mitLoeschGeste` — la cascade « Baustelle löschen » : les fiches
//      qu'ELLE retire sont nommées ; le reste de ses changements s'applique
//      sur la liste relue (les fiches nées entre-temps restent).
//  Toute autre écriture n'a pas le droit de retirer — c'est la Wache.
// ============================================================
import * as speicher from "../storage.js";
import { SCHRUMPF_SCHLUESSEL, fehlendeIds } from "../schrumpfRefus.js";

/** Les bancs remplacent storage.js par une maquette sans `sEntfernen` : on ne la réclame pas. */
const entferner = () => { try { return typeof speicher.sEntfernen === "function" ? speicher.sEntfernen : null; } catch { return null; } };

export async function ersetzenMitLoeschGeste(key, wert) {
  if (SCHRUMPF_SCHLUESSEL.test(String(key || ""))) {
    const sEntfernen = entferner();
    if (sEntfernen) {
      const weg = fehlendeIds(await speicher.sGet(key, []), wert);
      if (weg.length) await sEntfernen(key, weg);
    }
  }
  return speicher.sSet(key, wert);
}

export const LOESCH_IDS = Symbol.for("josan.dokumente.loeschIds");

/** La liste voulue par la cascade, comme valeur-FONCTION de la liste relue : retire les ids
 *  nommés, remplace les fiches que la cascade a changées, garde toutes les autres. */
export function mitLoeschGeste(alt, neu) {
  if (!Array.isArray(alt) || !Array.isArray(neu)) return neu;
  const weg = fehlendeIds(alt, neu);
  const vorher = new Map(alt.filter((d) => d && d.id).map((d) => [d.id, JSON.stringify(d)]));
  const geaendert = new Map(neu.filter((d) => d && d.id && vorher.get(d.id) !== JSON.stringify(d)).map((d) => [d.id, d]));
  if (!weg.length) return neu;
  const wegSet = new Set(weg);
  const f = (frisch) => (Array.isArray(frisch) ? frisch : [])
    .filter((d) => !(d && wegSet.has(d.id)))
    .map((d) => (d && geaendert.has(d.id) ? geaendert.get(d.id) : d));
  f[LOESCH_IDS] = weg;
  return f;
}

/** L'écriture d'une paire de la cascade : les ids nommés partent par la geste, puis la fonction sur la liste relue. */
export async function loeschGesteSchreiben(key, f) {
  const sEntfernen = entferner();
  if (sEntfernen && f && f[LOESCH_IDS] && f[LOESCH_IDS].length) await sEntfernen(key, f[LOESCH_IDS]);
  return speicher.sSeriell(key, async () => speicher.sSet(key, f(await speicher.sGet(key, null))));
}
