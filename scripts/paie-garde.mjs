// ============================================================
//  GARDE DE PAIE COMMUNE DES SCRIPTS (C, 19.12.2026, ordre COORD 06:52Z) — aucun outil ne lit la paie.
//  Un chemin de paie est reconnu par son NOM (jamais par son contenu) : lohn*, lohnsaetze*, src/lib/lohn*,
//  src/modules/lohn/**, AbwesenheitenView.jsx, woche.js, vertretungQuelle.js, lohnPruefung.js, maLohnSicht.js
//  (docs/schalter/lohn-* compris, par lohn*).
//  `gardeFs(fs)` rend un objet fs où :
//    · readdirSync ne montre AUCUNE entrée de paie (chaînes ou Dirent), existsSync la dit absente : jamais vue, jamais lue ;
//    · readFileSync / readFile / openSync / createReadStream LÈVENT sur un chemin de paie demandé en dur (jamais une lecture
//      silencieuse) ;
//    · le reste passe tel quel.
//  Contrôle : scripts/paie-garde.wache.mjs (node --import) lève sur toute lecture de paie, quel que soit le module.
// ============================================================
import path from "node:path";

export const PAIE_REGEL = /(^|\/)lohn[^/]*$|(^|\/)src\/lib\/lohn[^/]*$|(^|\/)src\/modules\/lohn(\/|$)|(^|\/)AbwesenheitenView\.jsx$|(^|\/)woche\.js$|(^|\/)vertretungQuelle\.js$|(^|\/)lohnPruefung\.js$|(^|\/)maLohnSicht\.js$/i;

const norm = (p) => String(p && p.href ? new URL(p.href).pathname : p).split(path.sep).join("/");
/** Le chemin (absolu ou relatif) est-il de la paie ? Par le nom seul. */
export const istPaie = (p) => PAIE_REGEL.test(norm(p));

export class PaieGelesen extends Error {
  constructor(p) { super(`garde de paie : lecture refusée (${norm(p).split("/").pop()})`); this.code = "PAIE"; }
}

export function gardeFs(fs) {
  const lesen = (orig) => (p, ...r) => { if (istPaie(p)) throw new PaieGelesen(p); return orig(p, ...r); };
  const readdirSync = (d, opt) => {
    const ein = fs.readdirSync(d, opt);
    return ein.filter((e) => !istPaie(path.join(norm(d), typeof e === "string" ? e : e.name)));
  };
  return {
    ...fs,
    readdirSync,
    existsSync: (p) => !istPaie(p) && fs.existsSync(p),   // un fichier de paie est INVISIBLE (comme absent) : jamais suivi, jamais lu
    readFileSync: lesen(fs.readFileSync),
    readFile: lesen(fs.readFile),
    openSync: lesen(fs.openSync),
    createReadStream: lesen(fs.createReadStream),
    promises: { ...fs.promises, readFile: lesen(fs.promises.readFile), readdir: async (d, opt) => (await fs.promises.readdir(d, opt)).filter((e) => !istPaie(path.join(norm(d), typeof e === "string" ? e : e.name))) },
  };
}

/** Importe un module de l'app (ex. src/lib/roles.js) SANS charger la paie : les hooks (paie-garde.hooks.mjs) remplacent tout module
 *  de paie qu'il importe par un bouchon aux noms déclarés par l'importeur ; une fonction de paie appelée lève. */
let hooksPoses = false;
export async function importOhnePaie(url) {
  if (!hooksPoses) { const { register } = await import("node:module"); register("./paie-garde.hooks.mjs", import.meta.url); hooksPoses = true; }
  return import(url);
}
