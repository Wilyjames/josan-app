// ============================================================
//  CE QUE LA PORTE ET LE TÉMOIN PARTAGENT — 24.09.2026.
//
//  Le nom du fichier témoin, et la seule manière de savoir quel paquet un
//  dist/ s'apprête à publier. Séparé de `divergenz.mjs`, qui reste PUR et se
//  mesure au banc sans toucher au disque.
// ============================================================
import fs from "node:fs";
import path from "node:path";

/** À la racine du dépôt, ignoré par git. Jamais dans dist/, qui est refait. */
export const ZEUGE_DATEI = ".deploy-zeuge.json";

/** Le journal des publications de production seule, motif compris. Local. */
export const JOURNAL_DATEI = ".deploy-journal.log";

/** Le `index-<hash>.js` que ce dist publiera, lu dans sa page d'entrée.
 *  On lit la PAGE et non le dossier : c'est elle qui décide quel morceau le
 *  navigateur charge, et c'est elle que `curl` nous rendra en face. */
export function paketAusDist(racine) {
  try {
    const html = fs.readFileSync(path.join(racine, "dist", "index.html"), "utf8");
    const m = html.match(/index-[A-Za-z0-9_-]+\.js/);
    return m ? m[0] : "";
  } catch { return ""; }
}

/** Le témoin, ou null. Un fichier illisible vaut « pas de témoin » : on ne
 *  suppose jamais en faveur de la bascule. */
export function zeugeLesen(racine) {
  try {
    const t = fs.readFileSync(path.join(racine, ZEUGE_DATEI), "utf8");
    const o = JSON.parse(t);
    return o && typeof o === "object" ? o : null;
  } catch { return null; }
}
