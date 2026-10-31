// ============================================================
//  LAUF 4 · LA PORTE D'UN GESTE EXISTE-T-ELLE, ET OÙ ? (lot K7, 13.10.2026)
//
//  POURQUOI CE MODULE EXISTE. Un geste nomme sa porte (`tor`) et cite où elle
//  s'écrit (`torOrt`, « fichier:ligne »). La citation est la preuve que le lot
//  a LU la source au lieu de deviner un nom. Mais une ligne est un artefact
//  de l'arbre où on l'a lue : `src/legacy/App.jsx` a glissé de 25 lignes entre
//  ma base et la tête v2-socle 877cbd7c1, et quatre de mes 271 citations sont
//  devenues fausses sans qu'un seul geste ait changé. Un banc qui exige la
//  LIGNE rougit donc à chaque train, et le rouge ne dit rien : la porte est là.
//
//  CE QUE CE MODULE SÉPARE.
//    · LA RÉGRESSION, qui doit rougir : l'écrivain de la porte n'est plus dans
//      le fichier cité (porte renommée, déplacée, supprimée).
//    · LA DÉRIVE, qui ne doit pas rougir : il y est, à une autre ligne. Elle se
//      CORRIGE en une commande, elle ne se juge pas.
//  C'est la règle que la coordination demande pour les 85 assertions de chiffre
//  en dur du LAUF 4, appliquée à une citation : on affirme la chose qu'on veut
//  dire (la porte existe), et le nombre qui dérive devient une donnée qu'on
//  rafraîchit.
//
//  Usage :
//    node scripts/v10/lauf4/torort.mjs                     tout le Drehbuch
//    node scripts/v10/lauf4/torort.mjs --lot woche3        un seul lot
//    node scripts/v10/lauf4/torort.mjs --recaler --lot woche3   réécrit les torOrt
//  Sortie 0 si aucune régression ; 1 sinon (chaque porte absente nommée).
// ============================================================
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { liesDrehbuch, DREHBUCH_DIR, RACINE } from "./geste-schema.mjs";

/** Les noms de porte signés par la maison, et l'écrivain réel de chacun. */
export function signierteNamen(datei = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4", "TORE-AUSSER-REGISTER.json")) {
  try {
    const n = JSON.parse(readFileSync(datei, "utf8"));
    return new Map(((n.namen_signiert || {}).namen || []).map((x) => [x.name, x.schreiber || null]));
  } catch { return new Map(); }
}

/** Le nom qu'on doit trouver dans la source pour une porte donnée. */
export const schreiberVon = (tor, signiert) => String(signiert.get(tor) || tor).split(".").pop();

//  31.10.2026 · FEHLER 91 (#43 6543267558, auflage N1 de K1-PRÜFER-R21) —
//  UNE MENTION N'EST PAS UNE CITATION. Le constat jugeait par `includes` :
//  dans la fenêtre de la ligne citée, puis n'importe où dans le fichier. Un
//  commentaire qui porte le nom de l'écrivain, ou un AUTRE nom qui le contient
//  (« setzen » dans « festsetzen »), suffisait : une porte renommée, déplacée
//  ou supprimée restait verte (mutation MA3 de R21 : torOrt sur la ligne de
//  commentaire mitarbeiterAnlegen.js:23, ⑨ vert). On cherche maintenant la
//  DÉFINITION, hors commentaires. Le jugement ancien reste lisible pour
//  comparer (`{ erwaehnung: true }`, `--erwaehnung`), il n'est plus le défaut.
const rx = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Le motif d'une DÉFINITION de `nom`, ou `null` si `nom` n'est pas un identifiant. */
export function definitionMuster(nom) {
  if (!/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(String(nom || ""))) return null;
  const n = rx(nom);
  return new RegExp([
    `\\b(?:const|let|var|function\\*?|class|async)\\s+${n}\\b`,                          // const n / function n / async n(
    `(?:^|[\\s,{;])(?:static\\s+|get\\s+|set\\s+)*${n}\\s*\\(.*\\)\\s*\\{`,                  // méthode : n(…) {
    `(?:^|[\\s,{;(])["']?${n}["']?\\s*:\\s*(?:async\\s*)?(?:function\\b|\\(|[A-Za-z_$][\\w$]*\\s*=>)`, // n: (…) => / n: function
    `\\b${n}\\s*=\\s*(?:async\\s*)?(?:function\\b|\\(|[A-Za-z_$][\\w$]*\\s*=>|useCallback\\b)`, // n = (…) => / n = useCallback(
    `\\bas\\s+${n}\\b`,                                                               // export { x as n }
    `\\bcase\\s+["'\`]${n}["'\`]\\s*:`,                                                 // branche d'action : case "n":
    `\\b(?:action|aktion|op|type|typ|art)\\s*===?\\s*["'\`]${n}["'\`]`,                    // branche d'action : action === "n"
  ].join("|"));
}
/** La part CODE d'une ligne : une ligne de commentaire ne compte pas, ni la fin `// …`, ni un `/* … *\/` en ligne. */
export function codeTeil(zeile) {
  const t = String(zeile || "").trimStart();
  if (t.startsWith("//") || t.startsWith("*") || t.startsWith("/*")) return "";
  return String(zeile).replace(/\/\*.*?\*\//g, " ").replace(/(^|[\s;,{}()\]])\/\/.*$/, "$1");
}
/** La première ligne (1-based) qui DÉFINIT `nom`, ou -1. */
export function definitionsZeile(zeilen, nom, von = 0, bis = zeilen.length) {
  const def = definitionMuster(nom);
  if (!def) return -1;
  for (let i = Math.max(0, von); i < Math.min(zeilen.length, bis); i++) if (def.test(codeTeil(zeilen[i]))) return i + 1;
  return -1;
}

const TEXT = new Map();
const zeilenVon = (kurz) => {
  if (!TEXT.has(kurz)) {
    const p = join(RACINE, kurz);
    TEXT.set(kurz, existsSync(p) ? readFileSync(p, "utf8").split("\n") : null);
  }
  return TEXT.get(kurz);
};

/**
 * Le constat d'UN geste. Rend
 *   { art: "ok" }                             la citation tombe juste
 *   { art: "derive", zeile }                  l'écrivain est là, à `zeile`
 *   { art: "regression", grund }              il n'est plus dans ce fichier
 *   { art: "sans-citation" | "fichier-absent" | "citation-illisible" }
 * `fenster` est la tolérance autour de la ligne citée (le banc en donnait 4).
 */
export function torOrtPruefen(geste, signiert, { fenster = 3, erwaehnung = false } = {}) {
  if (!geste || !geste.tor) return { art: "ok" };
  const m = /^([^:]+):(\d+)$/.exec(geste.torOrt || "");
  if (!geste.torOrt) return { art: "sans-citation" };
  if (!m) {
    //  31.10.2026 · FEHLER 82 (clauses 5/6) — UNE CITATION SANS LIGNE ÉTAIT UN
    //  CUL-DE-SAC. M16 a repointé `stammdaten.neuerMitarbeiterMitSpur` vers
    //  `src/modules/verwaltung/mitarbeiterAnlegen.js` SANS ligne : le banc
    //  rendait « torOrt illisible : <fichier> » et s'arrêtait là. Rouge, oui,
    //  mais muet — il ne disait ni si la porte est dans ce fichier, ni quelle
    //  ligne citer, ni que le registre signé nomme un AUTRE écrivain. Rien
    //  n'est assoupli : le verdict reste `citation-illisible`, donc rouge. Ce
    //  qui change est ce qu'il dit, et qu'une ligne manquante puisse se
    //  recaler quand l'écrivain est VRAIMENT défini là (`nachtragen`).
    const kurz = String(geste.torOrt).split(":")[0];
    const zeilen0 = zeilenVon(kurz);
    const nom0 = schreiberVon(geste.tor, signiert);
    if (!zeilen0)
      return { art: "citation-illisible",
        grund: `torOrt sans ligne : ${geste.torOrt} — et ce fichier n'est pas dans cet arbre` };
    const defZeile = definitionsZeile(zeilen0, nom0);   // FEHLER 91 : le même motif de définition que la voie avec ligne
    if (defZeile > 0)
      return { art: "citation-illisible", nom: nom0, nachtragen: `${kurz}:${defZeile}`,
        grund: `torOrt sans ligne : ${geste.torOrt} — « ${nom0} » y est défini à la ligne ${defZeile}, cite-la (--recaler)` };
    const erwaehnt = zeilen0.findIndex((l) => l.includes(nom0)) + 1;
    return { art: "citation-illisible", nom: nom0,
      grund: `torOrt sans ligne : ${geste.torOrt} — et « ${nom0} » n'y est pas défini`
        + (erwaehnt > 0 ? ` (seulement mentionné à la ligne ${erwaehnt}) : la citation désigne le mauvais fichier, ou le registre signé nomme un autre écrivain`
          : ` : la citation désigne le mauvais fichier, ou le registre signé nomme un autre écrivain`) };
  }
  const zeilen = zeilenVon(m[1]);
  if (!zeilen) return { art: "fichier-absent", grund: `${m[1]} n'est pas dans cet arbre` };
  const n = +m[2];
  const nom = schreiberVon(geste.tor, signiert);
  const prise = zeilen.slice(Math.max(0, n - 1 - fenster), n + fenster).join("\n");
  // Un nom de porte n'est pas toujours un identifiant : d'autres lots en
  // portent qui contiennent des parenthèses ou deux-points (relevé du 13.10 :
  // « App.jsx:2105, state:anwesen) »). Il n'a pas de définition possible ; on
  // le cherche alors tel quel, comme avant (FEHLER 91 ne change rien pour lui).
  const def = definitionMuster(nom);
  if (!def || erwaehnung) {
    if (prise.includes(nom)) return { art: "ok" };
    let irgendwo = -1, gefunden = -1;
    const alt = def ? new RegExp(`(?:const|let|function|async)\\s+${rx(nom)}\\b|\\b${rx(nom)}\\s*[:(]\\s*(?:async\\s*)?\\(`) : null;
    for (let i = 0; i < zeilen.length; i++) {
      if (gefunden < 0 && alt && alt.test(zeilen[i])) gefunden = i + 1;
      if (irgendwo < 0 && zeilen[i].includes(nom)) irgendwo = i + 1;
    }
    const zeile = gefunden > 0 ? gefunden : irgendwo;
    if (zeile > 0) return { art: "derive", zeile, nom, von: n };
    return { art: "regression", grund: `« ${nom} » n'est plus dans ${m[1]} (cité à la ligne ${n})`, nom };
  }
  // FEHLER 91 : la fenêtre doit contenir la DÉFINITION, hors commentaire.
  if (definitionsZeile(zeilen, nom, n - 1 - fenster, n + fenster) > 0) return { art: "ok" };
  // Ailleurs dans le même fichier ? Seule la définition fait une dérive.
  const zeile = definitionsZeile(zeilen, nom);
  if (zeile > 0) return { art: "derive", zeile, nom, von: n };
  // Plus de définition : régression, même si le nom traîne encore quelque part.
  const erwaehnt = zeilen.findIndex((l) => l.includes(nom)) + 1;
  return { art: "regression", nom,
    grund: erwaehnt > 0
      ? `« ${nom} » n'est pas défini dans ${m[1]} (cité à la ligne ${n}) : seulement mentionné à la ligne ${erwaehnt} (commentaire, appel ou bout d'un autre nom)`
      : `« ${nom} » n'est plus dans ${m[1]} (cité à la ligne ${n})` };
}

/**
 * Tout le Drehbuch, ou un lot. Rend { gesten, ok, ohne, derive: [], fehler: [] }.
 * `ohne` compte les gestes SANS citation : les lots `kontrolle` et `deckung`
 * disent d'où vient leur porte par `herkunft` et non par `torOrt` (mesuré le
 * 13.10 : 3 160 et 386 gestes). Ce n'est pas une faute, c'est une autre
 * convention, et ce module ne la juge pas.
 */
export function torOrteLesen({ dir = DREHBUCH_DIR, lot = null, fenster = 3, erwaehnung = false } = {}) {
  const signiert = signierteNamen();
  const { gesten } = liesDrehbuch(dir);
  const mien = gesten.filter((g) => g.tor && (!lot || String(g.id).endsWith(`#${lot}`)));
  const derive = [], fehler = [], ohne = [];
  let ok = 0;
  for (const g of mien) {
    const r = torOrtPruefen(g, signiert, { fenster, erwaehnung });
    if (r.art === "ok") { ok++; continue; }
    if (r.art === "sans-citation") { ohne.push({ id: g.id, tor: g.tor }); continue; }
    if (r.art === "derive") { derive.push({ id: g.id, tor: g.tor, von: g.torOrt, nach: `${g.torOrt.split(":")[0]}:${r.zeile}` }); continue; }
    fehler.push({ id: g.id, tor: g.tor, art: r.art, grund: r.grund || r.art,
      ...(r.nachtragen ? { nachtragen: r.nachtragen } : {}) });
  }
  return { gesten: mien.length, ok, ohne, derive, fehler };
}

/** Réécrit les `torOrt` qui ont dérivé, lot par lot. Rend le nombre de gestes touchés. */
export function torOrteRecaleren({ dir = DREHBUCH_DIR, lot = null, fenster = 3 } = {}) {
  const { derive, fehler } = torOrteLesen({ dir, lot, fenster });
  //  31.10.2026 · FEHLER 82 — une citation SANS ligne dont l'écrivain est
  //  vraiment défini dans le fichier cité : il n'y a rien à juger, seulement
  //  un nombre à écrire. Celle dont l'écrivain n'y est PAS reste à juger.
  const parId = new Map([...derive.map((d) => [d.id, d.nach]),
    ...fehler.filter((f) => f.nachtragen).map((f) => [f.id, f.nachtragen])]);
  let geschrieben = 0;
  for (const datei of readdirSync(dir).filter((n) => n.endsWith(".json")).sort()) {
    const p = join(dir, datei);
    const d = JSON.parse(readFileSync(p, "utf8"));
    const liste = Array.isArray(d) ? d : d.gesten || [];
    let dran = false;
    for (const g of liste) if (parId.has(g.id)) { g.torOrt = parId.get(g.id); dran = true; geschrieben++; }
    if (dran) writeFileSync(p, `${JSON.stringify(d, null, 1)}\n`);
  }
  return geschrieben;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const arg = (n, d = null) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
  const lot = arg("--lot");
  if (args.includes("--recaler")) {
    const n = torOrteRecaleren({ lot });
    console.log(`LAUF 4 · torOrt : ${n} citation(s) recalée(s)${lot ? ` dans le lot ${lot}` : ""}.`);
    process.exit(0);
  }
  const r = torOrteLesen({ lot, erwaehnung: args.includes("--erwaehnung") });   // FEHLER 91 : --erwaehnung = l'ancien jugement par mention, pour comparer
  for (const d of r.derive) console.log(`  dérive : ${d.id} · ${d.von} devient ${d.nach}`);
  for (const f of r.fehler) console.error(`  ${f.art} : ${f.id} · ${f.grund}`);
  console.log(`LAUF 4 · torOrt : ${r.gesten} geste(s) à porte${lot ? ` dans le lot ${lot}` : ""} ; ${r.ok} citation(s) juste(s), ${r.derive.length} dérivée(s), ${r.fehler.length} régression(s), ${r.ohne.length} sans citation (herkunft).`);
  process.exit(r.fehler.length ? 1 : 0);
}
