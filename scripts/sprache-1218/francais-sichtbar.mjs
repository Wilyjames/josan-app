// ============================================================
//  SPRACHE 1218 (18.12.2026, fenêtre C) — LE FRANÇAIS VISIBLE À L'ÉCRAN.
//
//  Le Chef veut une interface allemande. PLANSPIEL-3 a trouvé du français dans les déclencheurs du catalogue des
//  Abläufe (« puis »). Ce balayage relève les mots français dans tout texte qu'une vue AFFICHE :
//    · JSX : texte entre balises, expressions enfants, attributs lus par l'utilisateur (title, aria-label,
//      placeholder, alt, label…, et toute prop non technique) ;
//    · appels qui affichent : tt(), t(), alert(), confirm(), prompt(), toast…() ;
//    · objets de libellés : valeurs des clés label, titel, text, hinweis, beschreibung, frage, ausloeser…
//      (dans tout fichier source) ;
//    · catalogues JSON lus par les vues (src/**/*.json hors tests, dont les *.gen.json) : toute valeur texte.
//  EXCLUS : modules que l'app n'importe pas (outils), clés « _… » des JSON (notes du générateur), OHNE(…) (raison
//  écrite dans le code) ; commentaires (le parseur ne les rend pas comme texte), tests (__tests__, *.test.*), fixtures,
//  identifiants (une chaîne sans espace n'est jamais une phrase).
//
//  « Français » : une chaîne d'au moins deux mots qui porte un mot-outil français (puis, avec, pour, dans, sans,
//  aucun, déjà, n'est…) ET (un second mot-outil OU une lettre accentuée française), ou le seul mot « puis ».
//
//  DÉCISIONS (coordination, 18.12 21:31) — ce qui reste dans la liste datée scripts/sprache-1218/bestand.json :
//    · src/diagnose/seiten-abdeckung.json, src/diagnose/gate-sweep.json : tables générées par scripts/v10/kampagne,
//      lues par l'écran technique Diagnose (écran de développement) : laissées en français ;
//    · src/modules/planspiel1215/lesen/fiche.gen.json : zone de PLANSPIEL (liste envoyée) ;
//    · ablaeufeV2_1216.gen.json : traduit à la source (dissections D*.json, accord de B), sans reste. Les 4 signaux
//      que la migration POSÉE 20261217120600 porte en français passent par 20261218530000_vernetzung_folgen_deutsch.sql
//      (UPDATE, coordination 21:44), générée par scripts/vernetzung/ereignisse-bauen.mjs (POSE_120600).
//
//  Usage :  node scripts/sprache-1218/francais-sichtbar.mjs            → fichier:ligne  [contexte]  texte
//           node scripts/sprache-1218/francais-sichtbar.mjs --json     → la liste en JSON
//           node scripts/sprache-1218/francais-sichtbar.mjs --zaehlen  → les totaux par fichier
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createHash } from "node:crypto";
import { parse } from "@babel/parser";
import traverseModule from "@babel/traverse";

const traverse = traverseModule.default || traverseModule;
const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

/** Mots-outils français qu'aucune phrase allemande ne porte (minuscules, sans ponctuation). */
const FR = new Set(["puis", "avec", "pour", "dans", "sans", "aucun", "aucune", "déjà", "deja", "les", "des", "une", "est", "sont",
  "être", "été", "cette", "ces", "leur", "leurs", "qui", "que", "quand", "selon", "chaque", "jamais", "toujours", "encore",
  "ici", "rien", "tout", "tous", "toute", "toutes", "aussi", "mais", "donc", "lorsque", "après", "avant", "depuis", "pendant",
  "entre", "sous", "chez", "votre", "vos", "notre", "nos", "elle", "ils", "elles", "nous", "vous", "pas", "plus", "très",
  "le", "la", "du", "au", "aux", "et", "ou", "où", "sur", "par", "ne", "se", "ce", "il", "on", "un", "de", "en", "son", "sa", "ses",
  "n'est", "c'est", "d'un", "d'une", "l'", "d'", "qu'", "n'", "s'", "j'", "c'"]);
/** Mots que l'allemand partage (« in », « an »…) : jamais comptés. Les mots courts ambigus (« de », « en », « un »,
 *  « on », « sa ») ne comptent qu'avec un second indice. */
const STARK = new Set(["puis", "avec", "pour", "dans", "sans", "aucun", "aucune", "déjà", "être", "été", "cette", "chaque",
  "jamais", "toujours", "encore", "rien", "lorsque", "après", "depuis", "pendant", "chez", "votre", "notre", "très", "selon",
  "n'est", "c'est", "d'un", "d'une", "les", "une", "est", "sont", "qui", "que", "aux", "leur", "leurs", "elle", "nous", "vous", "pas"]);
const AKZENT = /[éèêëàâçùûôîïœÉÈÊÀÇ]/;
const WORT = /[A-Za-zÀ-ÿ'’]+/g;

export function franzoesisch(text) {
  const s = String(text || "").replace(/’/g, "'");
  if (!/\s/.test(s.trim())) return false;   // un identifiant, pas une phrase
  const woerter = (s.toLowerCase().match(WORT) || []).flatMap((w) => {
    const m = /^([ldjcnsq]u?')(.+)$/.exec(w);   // l'heure → « l' » + « heure »
    return m ? [m[1], m[2]] : [w];
  });
  if (woerter.length < 2) return false;
  const stark = woerter.filter((w) => STARK.has(w)).length;
  const schwach = woerter.filter((w) => FR.has(w)).length;
  if (woerter.includes("puis")) return true;
  if (stark >= 2) return true;
  if (stark >= 1 && (schwach >= 3 || AKZENT.test(s))) return true;
  return false;
}

const SICHTBAR_ATTR_TECH = /^(className|class|style|key|id|ref|type|href|src|role|name|value|htmlFor|for|target|rel|method|action|tabIndex|width|height|viewBox|d|fill|stroke|xmlns|as|to|lang|dir|autoComplete|inputMode|pattern|step|min|max|accept|data-.*|on[A-Z].*)$/;
/** Ordre du Chef (DEMANDES-CHEF-1225.md, « App en allemand seulement ») : l'app est allemande, SAUF la réponse à un
 *  blessé, dite dans la langue de la personne. Une seule table, nommée par fichier ET constante ; tout le reste du fichier est lu. */
export const NOTFALL_TABELLE = Object.freeze({ datei: "src/modules/assistent/notfallSprachen1225.js", konstante: "T" });
const LABEL_KEYS = /^(label|labels|titel|title|text|texte|hinweis|hinweise|beschreibung|frage|fragen|antwort|meldung|meldungen|tooltip|placeholder|kurz|untertitel|subtitle|erklaerung|warum|satz|zeile|ausloeser|auslöser|trigger|ueberschrift|überschrift|leer|leertext|fehler|fehlertext|bestaetigung|knopf|knopftext|aktion|aktionText|was|wann|wie|anzeige|beschriftung|caption|message|ziel|schritt|tipp|info|hilfe|lesart|bedeutung|grund|zusammenfassung|summary|description|heading)$/i;
const ZEIGE_FN = /^(tt|t|alert|confirm|prompt|toast\w*|zeigeMeldung|meldungZeigen|setMeldung|setHinweis|setFehler|setFehlerText|setInfo|setToast)$/;

function istAusgeschlossen(rel) {
  return /(^|\/)(__tests__|__mocks__|fixtures)\//.test(rel) || /\.(test|spec)\.[cm]?[jt]sx?$/.test(rel) || /\.stories\./.test(rel);
}

function dateien(dir, endungen, aus = []) {
  const raus = [];
  const geh = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { if (!["node_modules", "dist", ".git"].includes(e.name)) geh(p); continue; }
      if (endungen.some((x) => e.name.endsWith(x))) raus.push(p);
    }
  };
  geh(dir);
  return raus.map((p) => path.relative(RACINE, p).split(path.sep).join("/")).filter((r) => !istAusgeschlossen(r) && !aus.some((a) => r.startsWith(a)));
}

/** Les textes visibles d'un fichier source JS/JSX → [{ zeile, kontext, text }]. */
export function quelleTexte(code, datei = "") {
  let ast;
  try { ast = parse(code, { sourceType: "unambiguous", plugins: ["jsx", "importAttributes", "topLevelAwait"], errorRecovery: true }); }
  catch { return []; }
  const raus = [];
  const nimm = (node, kontext, text) => { if (text && /\S/.test(text)) raus.push({ zeile: node.loc ? node.loc.start.line : 0, kontext, text: String(text).replace(/\s+/g, " ").trim() }); };
  const literalText = (n) => (n.type === "StringLiteral" ? n.value : n.type === "TemplateLiteral" ? n.quasis.map((q) => q.value.cooked).join("…") : null);
  traverse(ast, {
    JSXText(p) { nimm(p.node, "jsx", p.node.value); },
    StringLiteral(p) { pruefe(p); },
    TemplateLiteral(p) { pruefe(p); },
  });
  function pruefe(p) {
    const n = p.node;
    const text = literalText(n);
    if (text == null) return;
    // le contexte le plus proche qui dit « visible »
    let cur = p;
    while (cur && cur.parentPath) {
      const par = cur.parentPath.node;
      if (par.type === "ImportDeclaration" || par.type === "ExportNamedDeclaration" && cur.key === "source" || par.type === "ExportAllDeclaration") return;
      if (par.type === "JSXAttribute") {
        const name = par.name && (par.name.name || (par.name.namespace && par.name.namespace.name));
        if (typeof name === "string" && SICHTBAR_ATTR_TECH.test(name)) return;
        return nimm(n, `attr:${name}`, text);
      }
      if (par.type === "JSXExpressionContainer" && cur.parentPath.parentPath && /^JSX(Element|Fragment)$/.test(cur.parentPath.parentPath.node.type)) return nimm(n, "jsx{}", text);
      if (par.type === "CallExpression" && (cur.listKey === "arguments" || cur.key === "arguments")) {
        const c = par.callee;
        const fn = c.type === "Identifier" ? c.name : c.type === "MemberExpression" && c.property.type === "Identifier" ? c.property.name : "";
        if (ZEIGE_FN.test(fn)) return nimm(n, `${fn}()`, text);
        if (fn === "OHNE") return;   // befehle.js : la raison écrite d'une décision « rien à faire », jamais affichée
        if (/^(console|Error|TypeError|RangeError|require|import|fetch|rpc|from|select|eq|in|is|order|warn|log|debug|error|includes|startsWith|endsWith|replace|split|match|test|querySelector\w*|getItem|setItem|removeItem|addEventListener|removeEventListener)$/.test(fn)) return;
      }
      if (par.type === "ObjectProperty" && datei === NOTFALL_TABELLE.datei && inTabelle(cur, NOTFALL_TABELLE.konstante)) return;
      if (par.type === "NewExpression" || par.type === "ThrowStatement") return;
      if (par.type === "ObjectProperty" && cur.key === "value") {
        const k = par.key.type === "Identifier" ? par.key.name : par.key.type === "StringLiteral" ? par.key.value : "";
        if (/^[A-Z]+$/.test(k) && text.includes("|")) return;   // eine Hörliste (« WANN: "quand|c'est quand" ») : was Wily versteht, nie was er zeigt
        if (LABEL_KEYS.test(k)) return nimm(n, `prop:${k}`, text);
      }
      if (/^(BinaryExpression|SwitchCase|MemberExpression)$/.test(par.type) && cur.key !== "consequent") {
        if (par.type === "BinaryExpression" && /^(===|!==|==|!=)$/.test(par.operator)) return;
      }
      if (/^(FunctionDeclaration|ArrowFunctionExpression|FunctionExpression|Program|ClassMethod|ObjectMethod)$/.test(par.type)) return;
      cur = cur.parentPath;
    }
  }
  return raus;
}

/** Le nœud est-il dans la constante `name` déclarée à la racine du fichier ? */
const inTabelle = (p, name) => { const v = p.findParent((x) => x.isVariableDeclarator()); return !!v && v.node.id.name === name && v.parentPath.parentPath.isProgram(); };

/** Les textes d'un catalogue JSON → [{ zeile, kontext, text }] (la ligne est celle de la valeur dans le fichier). */
export function jsonTexte(roh) {
  const raus = [];
  const zeilen = roh.split("\n");
  // un JSON écrit sur une ligne (minifié) se lit valeur par valeur ; la ligne reste 1
  let obj;
  try { obj = JSON.parse(roh); } catch { return raus; }
  const gesehen = new Set();
  const geh = (v, pfad) => {
    if (typeof v === "string") {
      if (gesehen.has(v)) return; gesehen.add(v);
      const nadel = JSON.stringify(v).slice(0, 60);
      let zeile = 1;
      if (zeilen.length > 1) { const i = zeilen.findIndex((z) => z.includes(nadel)); zeile = i >= 0 ? i + 1 : 1; }
      raus.push({ zeile, kontext: `json:${pfad.slice(-2).join(".")}`, text: v.replace(/\s+/g, " ").trim() });
    } else if (Array.isArray(v)) v.forEach((x, i) => geh(x, [...pfad, String(i)]));
    //  une clé « _… » (_quelle, _regel, _hinweis) est la note du générateur : jamais lue par une vue
    else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) { if (!k.startsWith("_")) geh(x, [...pfad, k]); }
  };
  geh(obj, []);
  return raus;
}

/** Les imports d'un fichier (statiques, dynamiques, export … from) → spécifiants relatifs. */
function importe(code) {
  const raus = new Set();
  const re = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(["'])(\.{1,2}\/[^"']+)\1/g;
  let m;
  while ((m = re.exec(code))) raus.add(m[2]);
  return [...raus];
}
function aufloesen(von, spez, racine) {
  const basis = path.resolve(path.dirname(path.join(racine, von)), spez.split("?")[0]);
  for (const k of [basis, `${basis}.js`, `${basis}.jsx`, `${basis}.mjs`, `${basis}.json`, path.join(basis, "index.js"), path.join(basis, "index.jsx")]) {
    try { if (fs.statSync(k).isFile()) return path.relative(racine, k).split(path.sep).join("/"); } catch { /* suivant */ }
  }
  return null;
}
/** VISIBLE = atteint par l'app : les fichiers que src/main.jsx importe, de proche en proche (imports statiques et
 *  dynamiques). Un module que seuls des outils (scripts/) importent ne s'affiche jamais. */
export function erreichbar(racine = RACINE, start = "src/main.jsx") {
  const gesehen = new Set([start]);
  const offen = [start];
  while (offen.length) {
    const d = offen.pop();
    if (d.endsWith(".json")) continue;
    let code;
    try { code = fs.readFileSync(path.join(racine, d), "utf8"); } catch { continue; }
    for (const spez of importe(code)) {
      const z = aufloesen(d, spez, racine);
      if (z && z.startsWith("src/") && !istAusgeschlossen(z) && !gesehen.has(z)) { gesehen.add(z); offen.push(z); }
    }
  }
  return gesehen;
}

/** Le balayage entier → [{ datei, zeile, kontext, text }]. */
export function balayer(racine = RACINE) {
  const funde = [];
  const app = erreichbar(racine);
  for (const rel of [...app].sort()) {
    const roh = fs.readFileSync(path.join(racine, rel), "utf8");
    const texte = rel.endsWith(".json") ? jsonTexte(roh) : /\.(m?jsx?|tsx?)$/.test(rel) ? quelleTexte(roh, rel) : [];
    for (const t of texte) if (franzoesisch(t.text)) funde.push({ datei: rel, ...t });
  }
  return funde;
}

/** La liste datée (scripts/sprache-1218/bestand.json) : les textes français des catalogues JSON GÉNÉRÉS qui
 *  attendent leur générateur (diagnose, catalogue des Abläufe…). Une signature par texte (fichier + texte) :
 *  le banc refuse tout texte qui n'y est pas. Les sources écrites à la main n'y entrent jamais (0 attendu). */
export const BESTAND_REL = "scripts/sprache-1218/bestand.json";
export const signatur = (f) => createHash("sha1").update(`${f.datei}\u0000${f.text}`).digest("hex").slice(0, 16);
export const istKatalog = (datei) => datei.endsWith(".json");

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  const funde = balayer();
  if (process.argv.includes("--bestand")) {
    const quelle = funde.filter((f) => !istKatalog(f.datei));
    if (quelle.length) { console.error(`REFUS : ${quelle.length} texte(s) français dans des sources écrites à la main — à corriger, pas à ranger :`); for (const f of quelle) console.error(`  ${f.datei}:${f.zeile}  ${f.text.slice(0, 120)}`); process.exit(1); }
    const proDatei = {};
    for (const f of funde) (proDatei[f.datei] = proDatei[f.datei] || new Set()).add(signatur(f));
    const out = { stand: new Date().toISOString().slice(0, 10), werkzeug: "node scripts/sprache-1218/francais-sichtbar.mjs --bestand",
      regel: "Nur generierte Kataloge (JSON) ; die Liste darf nur schrumpfen. Quellen von Hand: 0.",
      dateien: Object.fromEntries(Object.entries(proDatei).sort().map(([d, s]) => [d, [...s].sort()])) };
    fs.writeFileSync(path.join(RACINE, BESTAND_REL), JSON.stringify(out, null, 1) + "\n");
    console.log(`${BESTAND_REL} : ${funde.length} textes dans ${Object.keys(proDatei).length} catalogues`);
  } else if (process.argv.includes("--json")) process.stdout.write(JSON.stringify(funde, null, 1) + "\n");
  else if (process.argv.includes("--zaehlen")) {
    const z = {}; for (const f of funde) z[f.datei] = (z[f.datei] || 0) + 1;
    for (const [d, n] of Object.entries(z).sort((a, b) => b[1] - a[1])) console.log(String(n).padStart(5), d);
    console.log(`${funde.length} textes français visibles dans ${Object.keys(z).length} fichiers`);
  } else {
    for (const f of funde) console.log(`${f.datei}:${f.zeile}  [${f.kontext}]  ${f.text.slice(0, 160)}`);
    console.log(`${funde.length} textes français visibles`);
  }
}
