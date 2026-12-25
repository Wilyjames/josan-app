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
/** Ce que seule la page fait : dans le moteur, une feuille vide à la place (24.12, Z1). Sans cela, toute l'app de bureau venait avec, jamais exécutée. */
export const NUR_SEITE = Object.freeze({ "modules/planspielFassung/vorbereiten/anstoss.js": "modules/planspielFassung/direkt/arbeiter/keinVorbereiten.js" });
/** L'entrée du Worker et ses deux aides : elles doivent être là avant tout module de l'app. */
const EINGANG = /motor\.worker\.js|arbeiter\/(huelle|zugang)\.js/;
/** Gros fichiers que le moteur ne demande jamais (relevé du 23.12.) : à part, en un fichier, donc jamais chargés. Tout le reste tient en quelques morceaux, évalué module par module. */
export const NIE = /node_modules\/(jspdf|html2canvas|exceljs|pdfjs-dist|canvg|jsqr|tesseract|dompurify)|planspiel\.gen\.js|registre\/spaet/;
/** START-DIFFERENZ 24.12.2026 : le morceau d'un module vient de SON chemin, plus du remplissage (maxSize). Avant, une dizaine de morceaux portaient le même
 *  nom « motor-teile », et un module ajouté décalait les autres : ~3 Mo rechargés après chaque mise en ligne. Un nom par morceau : le téléphone sait lequel
 *  est l'ancien de l'autre, et ne prend que la différence (scripts/lib/asset-delta.mjs). */
export const MOTOR_TEILE = 8;
export const motorTeil = (id) => { let h = 0; const p = path.relative(path.resolve(SRC, ".."), String(id).split("?")[0].replace(/^\0/, "")).split(path.sep).join("/").replace(/^.*node_modules\//, "nm/"); for (let i = 0; i < p.length; i++) h = (Math.imul(h, 31) + p.charCodeAt(i)) | 0; return "motor-teil-" + ((h >>> 0) % MOTOR_TEILE); };
/** Ce qu'il faut pour demander avant que le moteur soit là (arbeiter/vorab.js et ses feuilles) : un petit morceau à lui. Banc : vorab-1224.test.js (tout ce que vorab.js importe est ici). */
export const VORAB = /arbeiter\/(vorab|vorrat|vorratTor|vorratDatum|vorrat\.gen|buendel|gemeinsam|klient|leseRufe\.gen)\.js|direkt\/(kontext|lesesicht|rechte)\.js|src\/lib\/(schalterKarte|akteurKarte|rechteSpeicher|rechteModulKarte|refusVorab1218|leseAufrufe|geraetTeile1224|nurNeues1224)\.js|node_modules\/(@supabase|tslib|iceberg-js)\//;
/** 24.12 (Z1) : portes d'écran qu'un calcul nomme sans les ouvrir : montrer une feuille, dessiner la ville, fabriquer un PDF. Un écran (.jsx) demandé à la demande en est une aussi, sauf KanalOrt1221.jsx : le calcul y lit (rueckzugLesen). */
export const SCHIRM_TUER = /^(?!.*KanalOrt1221\.jsx$).*(?:\.jsx$|node_modules\/react-dom\/|planspiel1215\/host\/(spaet|einstellen\/einfach1222\/montage)\.js$|src\/lib\/dokument\/original\/index\.js$|src\/lib\/zwilling\/loesen\/[^/]+\.js$|src\/modules\/assistent\/)/;   // JUMEAU-2 25.12 : « Jetzt lösen » und Wily sind Gesten, keine Rechnung ; lädt sie doch jemand, kommen sie dann (der Motor wog 5,9 statt 4,2 MB)
/** K7 25.12 : une Geste va chercher de quoi AGIR (ou chercher ses cas) quand elle passe ; la ville lit seulement. Ce qu'elle demande à la demande est froid aussi, quel que soit le fichier : une nouvelle Geste ne pèse plus sur le moteur. */
export const GESTE = /src\/lib\/vernetzung\/wirkung\/[^/]+\.js$/;
/** Ce que le moteur peut atteindre sans passer une porte d'écran. Le reste est « kalt » : même code, dans des morceaux à part, qui ne descendent que si quelqu'un les demande.
 *  Fermé par les imports fixes : rien de chaud n'importe du froid, donc aucun morceau froid ne vient avec un chaud. `infos(id)` : { importedIds, dynamicallyImportedIds }. */
export function warmeModule(start, infos) {
  const warm = new Set(start), offen = [...start];
  while (offen.length) { const von = offen.pop(), i = infos(von); if (!i) continue; for (const id of [...i.importedIds, ...(GESTE.test(von) ? [] : i.dynamicallyImportedIds.filter((x) => !SCHIRM_TUER.test(x)))]) if (!warm.has(id)) { warm.add(id); offen.push(id); } }
  return warm;
}
export const workerOhneNetz = () => {
  let liest = false, warm = null;
  return {
    name: "josan-worker-ohne-netz", enforce: "pre",
    configResolved(c) { liest = rel(String((c.bundleChain || []).at(-1) || "")) === LIEST; },   // Vite : la chaîne des Workers, le nôtre à la fin
    buildEnd() { if (liest) { const ids = [...this.getModuleIds()]; warm = warmeModule(ids.filter((id) => rel(id) === LIEST), (id) => this.getModuleInfo(id)); } },
    outputOptions(o) { return liest ? { ...o, format: "es", strictExecutionOrder: true, codeSplitting: { groups: [   // rolldown nimmt die festen Importe eines Stücks mit : darum zuerst das Warme, zuletzt der Rest ; jedes Stück heißt nach dem Pfad seines Moduls (START-DIFFERENZ), warm « motor-teil-n », kalt « motor-kalt-n »
      { name: "motor-vorab", test: (id) => VORAB.test(id) && !EINGANG.test(id), priority: 4 }, { name: motorTeil, test: (id) => (!warm || warm.has(id)) && !NIE.test(id) && !EINGANG.test(id), priority: 3 },
      { name: "motor-fern", test: (id) => NIE.test(id) && !EINGANG.test(id), priority: 2 }, { name: (id) => motorTeil(id).replace("motor-teil-", "motor-kalt-"), test: (id) => !EINGANG.test(id), priority: 1 }] } } : { ...o, codeSplitting: false }; },
    resolveId(id, von, opt) {
      if (!von) return null; if (liest && opt && opt.kind === "dynamic-import" && /\.jsx(\?|$)/.test(id) && /\.jsx(\?|$)/.test(von)) return path.join(SRC, SCHIRM);
      // K7 25.12 : le calcul n'emploie que deux petites fonctions d'Excel (ln/registerV5.js) ; un écran froid qui demande toute la bibliothèque la faisait entrer entière dans le moteur (0,5 Mo). Il a sa copie.
      if (liest && id === "xlsx" && opt && opt.kind === "dynamic-import") return this.resolve(id, von, { ...opt, kind: "import-statement", skipSelf: true }).then((x) => (x ? { ...x, id: x.id + "?ganz" } : null));
      const aus = rel(von.split("?")[0]);
      if (liest && id === "@supabase/supabase-js") return aus === "supabase.js" ? path.join(SRC, KLIENT) : null;
      if (!/^\.{1,2}\//.test(id)) return null;
      const ziel = rel(path.resolve(path.dirname(von.split("?")[0]), id.split("?")[0]));
      if (liest) return Object.hasOwn(NUR_SEITE, ziel) ? path.join(SRC, NUR_SEITE[ziel]) : null;
      return Object.hasOwn(ERSATZ, ziel) ? path.join(SRC, ERSATZ[ziel]) : null;
    },
  };
};
