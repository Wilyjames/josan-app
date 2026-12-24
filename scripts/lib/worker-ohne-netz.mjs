// ============================================================
//  Les Workers de l'app (C2-PLAN-BILD, 23.12.2026) : ce qu'ils peuvent faire est fixé à la construction, pas par promesse. Dans le bundle d'un Worker seulement.
//  ① Un Worker de calcul (tous, sauf ②) : ni réseau, ni session, ni magasin, un seul fichier.
//   · data/backendFlag.js (la carte des clés, lue au serveur) → lib/schalterKarte.js : même contrat (schalterAn, readFromKarte), la carte vient de la page ;
//   · supabase.js → lib/ohneNetz.js : un appel y échoue en le disant.
//     Sans cela, la première règle importée (lib/entscheidungen.js) amenait tout le magasin et, par ses imports à la demande, l'app entière dans le Worker.
//  ② Le moteur du Planspiel (motor.worker.js) lit avec la couche de lecture de l'app, en LECTURE SEULE : dans src/supabase.js, `createClient` est celui de
//     arbeiter/klient.js (jeton prêté par la page, jamais renouvelé, aucune écriture, aucun canal). Des modules en morceaux, comme l'app.
//     Un écran (.jsx) demandé par un autre écran n'y entre pas : rien n'est dessiné ici (arbeiter/keinSchirm.js). Demandé par du calcul, il y est : des lectures
//     vivent dans des fichiers d'écran (KanalOrt1221.jsx#rueckzugLesen).
//  L'app elle-même n'est pas touchée. Un Worker qui n'importe aucun de ces fichiers (v2/anschluss/laufWorker.js) garde son fichier à l'octet.
// ============================================================
import path from "node:path"; import { fileURLToPath } from "node:url";
const SRC = fileURLToPath(new URL("../../src/", import.meta.url)), rel = (p) => path.relative(SRC, p).split(path.sep).join("/");
export const ERSATZ = Object.freeze({ "data/backendFlag.js": "lib/schalterKarte.js", "supabase.js": "lib/ohneNetz.js" });
export const LIEST = "modules/planspielFassung/direkt/arbeiter/motor.worker.js", KLIENT = "modules/planspielFassung/direkt/arbeiter/klient.js", SCHIRM = "modules/planspielFassung/direkt/arbeiter/keinSchirm.js";
/** L'entrée du Worker et ses deux aides : elles doivent être là avant tout module de l'app. */
const EINGANG = /motor\.worker\.js|arbeiter\/(huelle|zugang)\.js/;
/** Gros fichiers que le moteur ne demande jamais (relevé du 23.12.) : à part, en un fichier, donc jamais chargés. Tout le reste tient en quelques morceaux, évalué module par module. */
export const NIE = /node_modules\/(jspdf|html2canvas|exceljs|pdfjs-dist|canvg|jsqr|tesseract|dompurify)|planspiel\.gen\.js|registre\/spaet/;
/** START-DIFFERENZ 24.12.2026 : le morceau d'un module vient de SON chemin, plus du remplissage (maxSize). Avant, une dizaine de morceaux portaient le même
 *  nom « motor-teile », et un module ajouté décalait les autres : ~3 Mo rechargés après chaque mise en ligne. Un nom par morceau : le téléphone sait lequel
 *  est l'ancien de l'autre, et ne prend que la différence (scripts/lib/asset-delta.mjs). */
export const MOTOR_TEILE = 8;
export const motorTeil = (id) => { let h = 0; const p = path.relative(path.resolve(SRC, ".."), String(id).split("?")[0].replace(/^\0/, "")).split(path.sep).join("/").replace(/^.*node_modules\//, "nm/"); for (let i = 0; i < p.length; i++) h = (Math.imul(h, 31) + p.charCodeAt(i)) | 0; return "motor-teil-" + ((h >>> 0) % MOTOR_TEILE); };
export const workerOhneNetz = () => {
  let liest = false;
  return {
    name: "josan-worker-ohne-netz", enforce: "pre",
    configResolved(c) { liest = rel(String((c.bundleChain || []).at(-1) || "")) === LIEST; },   // Vite : la chaîne des Workers, le nôtre à la fin
    outputOptions(o) { return liest ? { ...o, format: "es", strictExecutionOrder: true, codeSplitting: { groups: [{ name: "motor-fern", test: (id) => NIE.test(id) && !EINGANG.test(id), priority: 2 }, { name: motorTeil, test: (id) => !EINGANG.test(id), priority: 1 }] } } : { ...o, codeSplitting: false }; },
    resolveId(id, von, opt) {
      if (!von) return null; if (liest && opt && opt.kind === "dynamic-import" && /\.jsx(\?|$)/.test(id) && /\.jsx(\?|$)/.test(von)) return path.join(SRC, SCHIRM);
      const aus = rel(von.split("?")[0]);
      if (liest) return id === "@supabase/supabase-js" && aus === "supabase.js" ? path.join(SRC, KLIENT) : null;
      if (!/^\.{1,2}\//.test(id)) return null;
      const ziel = rel(path.resolve(path.dirname(von.split("?")[0]), id.split("?")[0]));
      return Object.hasOwn(ERSATZ, ziel) ? path.join(SRC, ERSATZ[ziel]) : null;
    },
  };
};
