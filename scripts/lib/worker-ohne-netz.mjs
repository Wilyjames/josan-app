// ============================================================
//  Les Workers de calcul de l'app (C2-PLAN-BILD, 23.12.2026) : ni réseau, ni session, ni magasin, et cela par construction, pas par promesse.
//  Dans le bundle d'un Worker seulement :
//   · data/backendFlag.js (la carte des clés, lue au serveur) → lib/schalterKarte.js : même contrat (schalterAn, readFromKarte), la carte vient de la page ;
//   · supabase.js → lib/ohneNetz.js : un appel y échoue en le disant.
//  Sans cela, la première règle importée (lib/entscheidungen.js) amenait tout le magasin et, par ses imports à la demande, l'app entière dans le Worker.
//  L'app elle-même n'est pas touchée. Un Worker qui n'importe aucun des deux (v2/anschluss/laufWorker.js) garde son fichier à l'octet.
// ============================================================
import path from "node:path"; import { fileURLToPath } from "node:url";
const SRC = fileURLToPath(new URL("../../src/", import.meta.url));
export const ERSATZ = Object.freeze({ "data/backendFlag.js": "lib/schalterKarte.js", "supabase.js": "lib/ohneNetz.js" });
export const workerOhneNetz = () => ({
  name: "josan-worker-ohne-netz", enforce: "pre",
  resolveId(id, von) {
    if (!von || !/^\.{1,2}\//.test(id)) return null;
    const ziel = path.relative(SRC, path.resolve(path.dirname(von.split("?")[0]), id.split("?")[0])).split(path.sep).join("/");
    return Object.hasOwn(ERSATZ, ziel) ? path.join(SRC, ERSATZ[ziel]) : null;
  },
});
