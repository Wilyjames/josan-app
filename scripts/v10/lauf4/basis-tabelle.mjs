// ============================================================
//  LAUF 4 · LA TABLE ET LA CLEF QU'UNE PORTE ÉCRIT (lot K4, 12.10.2026).
//
//  POURQUOI. L'essai interdit se joue DEUX FOIS (concept §5, et
//  scripts/v10/lauf4/ecran/verbot.mjs) : par l'interface, puis par la base
//  avec la session du profil sans droit. La seconde moitié a besoin de la
//  requête exacte, et le juge le dit sans détour : « Sans `eingabe.basis`,
//  la moitié base de l'essai est BLOCKED […] : on ne devine pas la table
//  d'une porte. » Mesure du 12.10 sur le lot kontrolle : 503 portes à essai
//  WRONG ACTOR, aucune ne portait sa requête, soit 1 010 des 4 847 reproches
//  du juge.
//
//  CE QUI SE MESURE, ET COMMENT. L'app n'a qu'UNE table : tout l'état passe
//  par `app_state`, une ligne par clef, colonnes `key`, `value`, `version`
//  (src/supabase.js:183, :300, :313, :323). La requête interdite est donc
//  toujours la même forme — un PATCH sur `app_state` filtré par la clef —
//  et la seule inconnue est LA CLEF que la porte écrit. Elle se lit dans la
//  source : les écritures passent par `sSet(<clef>, …)` (1 895 appels) ou
//  `spiegelSchreiben`, et la clef est soit un littéral, soit une constante
//  (`const FUELREQ_KEY = "state:fuelreq"`) du module ou d'un module importé.
//  Ce module lit le CORPS de la fonction de la porte, à partir du fichier que
//  le Gate Sweep nomme, suit une délégation de façade (`return kv.nom(…)`)
//  et rend la clef avec la LIGNE où elle est écrite.
//
//  CE QU'IL NE DEVINE PAS, ET POURQUOI LA RÈGLE A ÉTÉ DURCIE. Une première
//  version rendait, pour une porte qui écrit PLUSIEURS magasins, le premier
//  dans l'ordre de la source : celui de son propre objet, pensait-elle.
//  Confrontée aux 391 requêtes relevées À LA MAIN par le lot K4 sur la tête
//  v2-socle 1f287c523, elle tombait d'accord 326 fois et se trompait 12 fois,
//  toutes sur des modules à plusieurs magasins (unterkunftVertragRepository
//  écrit `state:unterkunft_vertraege`, pas `state:unterkunft`). « Le premier
//  sSet du corps » n'est donc pas une mesure de ce que l'essai doit attaquer :
//  une porte à plusieurs magasins ne rend plus rien, et dit lesquels. Une
//  clef calculée (`CHAT_KONV_KEY(konvId)`), une porte qui écrit par une rpc du
//  serveur, une porte qui n'écrit rien dans la base (un magasin en mémoire) :
//  aucune requête non plus. Sans clef lisible sans ambiguïté, le geste n'a pas
//  de `eingabe.basis`, et le juge a raison de le dire.
//
//  CE QU'IL VAUT, MESURÉ. Confronté aux 391 requêtes relevées à la main par
//  K4 (v2-socle 1f287c523), il tombe d'accord 319 fois, se taît 70 fois, et se
//  trompe 2 fois : `lohnRepository.konditionenSetzen` et
//  `planungRepository.writeWeek` passent par une rpc appelée dans un AUTRE
//  corps que le leur (stammdatenTabellen.js:760, planung.js:506), que la garde
//  rpc de ce module ne voit donc pas ; il y nomme le miroir au lieu de l'appel.
//  Il résout en échange 57 des 121 portes que le relevé à la main n'a pas
//  encore atteintes. CE RELEVÉ-LÀ RESTE L'AUTORITÉ : ce module ne remplit que
//  les fiches qui n'ont pas déjà leur `eingabe.basis`.

// ============================================================
import { readFileSync, existsSync } from "node:fs";
import { dirname, resolve as pfadAuf } from "node:path";
import { RACINE } from "./geste-schema.mjs";
import { istPaie } from "../../lib/paie-pfad.mjs";   // I154l : la paie est sautée AVANT lecture

/** L'unique table de l'app (src/supabase.js:183) et sa colonne de clef. */
export const TABELLE = "app_state";
export const SPALTE = "key";

const TEXT = new Map();
const lies = (datei) => {
  const p = datei.startsWith("/") ? datei : pfadAuf(RACINE, datei);
  if (!TEXT.has(p)) TEXT.set(p, !istPaie(p) && existsSync(p) ? readFileSync(p, "utf8") : null);   // I154l
  return TEXT.get(p);
};

const KONST = new Map();
// I154l (compte 2) — INSTANTANÉ FIGÉ des constantes de clef que des portes HORS paie importent d'un fichier de PAIE.
// Le fichier de paie n'est jamais lu (istPaie, avant lecture) ; la valeur vient des drehbuch/*.kontrolle.json
// versionnés (basis.filter « eq.app:stammdaten » de funktionenRepository, mitarbeiterRepository…). Si un import
// de paie demande une autre constante, elle manque : basisFuer le dit (« aucune écriture… »), rien n'est deviné.
export const PAIE_KONSTANTEN = Object.freeze({
  "src/lib/lohnsaetze.js": Object.freeze({ STAMMDATEN_KEY: "app:stammdaten" }),
});
const relativ = (datei) => { const p = datei.startsWith("/") ? datei : pfadAuf(RACINE, datei); return (p.startsWith(RACINE) ? p.slice(RACINE.length + 1) : p).split("\\").join("/"); };
/** Les constantes de clef d'un fichier, et celles qu'il importe. */
export function konstanten(datei) {
  if (KONST.has(datei)) return KONST.get(datei);
  if (istPaie(datei)) {                                  // I154l : la paie n'est pas lue, sa part est figée
    const m = new Map(Object.entries(PAIE_KONSTANTEN[relativ(datei)] || {}));
    KONST.set(datei, m);
    return m;
  }
  const t = lies(datei) || "";
  const m = new Map();
  KONST.set(datei, m);                                   // avant la récursion : pas de boucle
  for (const x of t.matchAll(/(?:export\s+)?const\s+([A-Za-z0-9_$]+)\s*=\s*["'`]([a-z][a-z0-9_.:-]*)["'`]/gi)) m.set(x[1], x[2]);
  for (const x of t.matchAll(/import\s*\{([^}]+)\}\s*from\s*["'](\.[^"']+)["']/g)) {
    const ziel = pfadAuf(dirname(datei.startsWith("/") ? datei : pfadAuf(RACINE, datei)), x[2]);
    const namen = x[1].split(",").map((s) => s.trim().split(/\s+as\s+/)[0]).filter(Boolean);
    if (!namen.some((n) => /KEY$|SCHLUESSEL$/.test(n)) || !existsSync(ziel)) continue;
    const fremd = konstanten(ziel);
    for (const n of namen) if (!m.has(n) && fremd.has(n)) m.set(n, fremd.get(n));
  }
  return m;
}

/** Les corps des fonctions de ce nom dans ce fichier, lignes numérotées. */
function korpusse(datei, name) {
  const t = lies(datei);
  if (!t) return [];
  const z = t.split("\n");
  const re = new RegExp(`(?:^|[\\s,{])(?:async\\s+)?${name}\\s*[:(]|\\b${name}\\s*=\\s*(?:async\\s*)?\\(`);
  const out = [];
  for (let i = 0; i < z.length; i++) {
    if (!re.test(z[i])) continue;
    let tiefe = 0, begonnen = false;
    const body = [];
    for (let j = i; j < Math.min(z.length, i + 400); j++) {
      body.push({ n: j + 1, l: z[j] });
      for (const c of z[j]) { if (c === "{") { tiefe++; begonnen = true; } else if (c === "}") tiefe--; }
      if (begonnen && tiefe <= 0) break;
    }
    out.push(body);
  }
  return out;
}

const SCHREIBT = /\b(?:sSet|spiegelSchreiben)\s*\(\s*([A-Za-z0-9_$]+|["'`][^"'`]+["'`])/;
const RPC = /\.rpc\s*\(\s*["'`]([a-z_][a-z0-9_]*)["'`]/;
const DELEGIERT = /\b(?:return|await)\s+(?:[A-Za-z0-9_$]+\()?\s*([A-Za-z0-9_$]+)\s*\.\s*([A-Za-z0-9_$]+)\s*\(/;

/**
 * Les clefs qu'écrit la porte `name` du fichier `datei`, suivies au besoin
 * dans le module auquel la façade délègue. Rend { treffer: Map(clef->ligne),
 * dynamisch: Set, delegiert }.
 */
function clefenSuchen(datei, name, tiefe = 0) {
  const treffer = new Map(), dynamisch = new Set(), rpcs = new Set();
  const K = konstanten(datei);
  let delegiert = null;
  for (const body of korpusse(datei, name)) {
    for (const { n, l } of body) {
      const m = SCHREIBT.exec(l);
      if (m) {
        const a = m[1];
        if (/^["'`]/.test(a)) treffer.set(a.slice(1, -1), `${datei}:${n}`);
        else if (K.has(a)) treffer.set(K.get(a), `${datei}:${n}`);
        else dynamisch.add(a);
        continue;
      }
      const rp = RPC.exec(l);
      if (rp) { rpcs.add(rp[1]); continue; }
      const d = !treffer.size && DELEGIERT.exec(l);
      if (d && d[2] === name) delegiert = d[1];
    }
  }
  if (treffer.size || dynamisch.size || rpcs.size || tiefe >= 2 || !delegiert) return { treffer, dynamisch, rpcs, delegiert };
  // la façade délègue : on suit l'import de l'objet (`import { kv } from "./x.js"`)
  const t = lies(datei) || "";
  const imp = new RegExp(`import\\s*\\{[^}]*\\b${delegiert}\\b[^}]*\\}\\s*from\\s*["'](\\.[^"']+)["']`).exec(t)
    || new RegExp(`import\\s+${delegiert}\\s+from\\s*["'](\\.[^"']+)["']`).exec(t);
  if (!imp) return { treffer, dynamisch, rpcs, delegiert };
  const ziel = pfadAuf(dirname(datei.startsWith("/") ? datei : pfadAuf(RACINE, datei)), imp[1]);
  if (!existsSync(ziel)) return { treffer, dynamisch, rpcs, delegiert };
  // toujours des slashes (voir code-anker.mjs:51) : `pfadAuf` (path.resolve)
  // hérite le séparateur de l'OS qui régénère, jamais le citer tel quel.
  const kurz = (ziel.startsWith(RACINE) ? ziel.slice(RACINE.length + 1) : ziel).split("\\").join("/");
  return clefenSuchen(kurz, name, tiefe + 1);
}

/**
 * La requête interdite d'une porte du Gate Sweep. Rend
 *   { basis: { art:"rest", tabelle, methode, filter, quelle, weitere? } }
 * ou { grund } quand la source ne nomme pas une clef unique.
 */
export function basisFuer(tor, { datei } = {}) {
  const name = String(tor).split(".").pop();
  const ort = datei || null;
  if (!ort) return { grund: "aucun fichier de source pour cette porte" };
  const { treffer, dynamisch, rpcs } = clefenSuchen(ort, name);
  // 13.10 : une porte qui passe par une rpc du serveur n'attaque pas la table
  // par son miroir. Deux desaccords sur 321 avec le relevé à la main du lot K4
  // venaient de là (lohnsatz_schreiben, plan_woche_schreiben) : la rpc est la
  // bonne réponse, et son nom se lit, mais ses arguments non. On se taît.
  if (rpcs && rpcs.size) return { grund: `la porte écrit par une rpc du serveur (${[...rpcs].join(", ")}) : la requête interdite est cet appel, et ses arguments se lisent à la main` };
  if (!treffer.size) {
    if (dynamisch.size) return { grund: `la clef se calcule à l'appel (${[...dynamisch].join(", ")}) : la requête ne se construit pas sans la valeur du geste` };
    return { grund: `aucune écriture de magasin lue dans ${ort} (la porte n'écrit pas dans app_state, ou son corps n'a pas été trouvé)` };
  }
  if (treffer.size > 1) {
    return { grund: `la porte écrit ${treffer.size} magasins (${[...treffer.keys()].join(", ")}) : lequel l'essai doit attaquer se lit à la main, pas à l'ordre des lignes` };
  }
  const [[clef, quelle]] = [...treffer];
  return { basis: { art: "rest", tabelle: TABELLE, methode: "PATCH", filter: { [SPALTE]: `eq.${clef}` }, quelle } };
}
