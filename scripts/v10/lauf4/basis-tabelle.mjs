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
//  CE QU'IL NE DEVINE PAS. Une porte qui écrit plusieurs magasins rend le
//  PREMIER dans l'ordre de la source — celui de son propre objet — et NOMME
//  les autres, non essayés (`weitere`) : la moitié base prouve alors le refus
//  sur ce magasin-là, et le geste dit lequel. Une clef calculée
//  (`CHAT_KONV_KEY(konvId)`), une porte qui n'écrit rien dans la base (un
//  magasin en mémoire) : aucune requête n'est rendue, et le motif est écrit.
//  Rien n'est inventé : sans clef, le geste n'a pas de `eingabe.basis`.
// ============================================================
import { readFileSync, existsSync } from "node:fs";
import { dirname, resolve as pfadAuf } from "node:path";
import { RACINE } from "./geste-schema.mjs";

/** L'unique table de l'app (src/supabase.js:183) et sa colonne de clef. */
export const TABELLE = "app_state";
export const SPALTE = "key";

const TEXT = new Map();
const lies = (datei) => {
  const p = datei.startsWith("/") ? datei : pfadAuf(RACINE, datei);
  if (!TEXT.has(p)) TEXT.set(p, existsSync(p) ? readFileSync(p, "utf8") : null);
  return TEXT.get(p);
};

const KONST = new Map();
/** Les constantes de clef d'un fichier, et celles qu'il importe. */
export function konstanten(datei) {
  if (KONST.has(datei)) return KONST.get(datei);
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
const DELEGIERT = /\b(?:return|await)\s+(?:[A-Za-z0-9_$]+\()?\s*([A-Za-z0-9_$]+)\s*\.\s*([A-Za-z0-9_$]+)\s*\(/;

/**
 * Les clefs qu'écrit la porte `name` du fichier `datei`, suivies au besoin
 * dans le module auquel la façade délègue. Rend { treffer: Map(clef->ligne),
 * dynamisch: Set, delegiert }.
 */
function clefenSuchen(datei, name, tiefe = 0) {
  const treffer = new Map(), dynamisch = new Set();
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
      const d = !treffer.size && DELEGIERT.exec(l);
      if (d && d[2] === name) delegiert = d[1];
    }
  }
  if (treffer.size || dynamisch.size || tiefe >= 2 || !delegiert) return { treffer, dynamisch, delegiert };
  // la façade délègue : on suit l'import de l'objet (`import { kv } from "./x.js"`)
  const t = lies(datei) || "";
  const imp = new RegExp(`import\\s*\\{[^}]*\\b${delegiert}\\b[^}]*\\}\\s*from\\s*["'](\\.[^"']+)["']`).exec(t)
    || new RegExp(`import\\s+${delegiert}\\s+from\\s*["'](\\.[^"']+)["']`).exec(t);
  if (!imp) return { treffer, dynamisch, delegiert };
  const ziel = pfadAuf(dirname(datei.startsWith("/") ? datei : pfadAuf(RACINE, datei)), imp[1]);
  if (!existsSync(ziel)) return { treffer, dynamisch, delegiert };
  const kurz = ziel.startsWith(RACINE) ? ziel.slice(RACINE.length + 1) : ziel;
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
  const { treffer, dynamisch } = clefenSuchen(ort, name);
  if (!treffer.size) {
    if (dynamisch.size) return { grund: `la clef se calcule à l'appel (${[...dynamisch].join(", ")}) : la requête ne se construit pas sans la valeur du geste` };
    return { grund: `aucune écriture de magasin lue dans ${ort} (la porte n'écrit pas dans app_state, ou son corps n'a pas été trouvé)` };
  }
  const [[clef, quelle], ...andere] = [...treffer];
  const basis = {
    art: "rest", tabelle: TABELLE, methode: "PATCH",
    filter: { [SPALTE]: `eq.${clef}` },
    quelle,
  };
  if (andere.length) basis.weitere = andere.map(([k, q]) => ({ clef: k, quelle: q }));
  return { basis };
}
