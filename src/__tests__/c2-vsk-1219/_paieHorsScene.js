// ============================================================
//  I170c (compte 2, 19.12.2026) — le greffon I163i « paie-hors-scene » (82a63e2866, besoins/I163i/rolldown-paie), RECOPIÉ À L'OCTET
//  hors de mod-gemeinsam-1111/_chromium.js : sur la prod 21309d3a82, _chromium.js n'a pas encore jsonAlsModul et le patch I163i
//  n'y entre pas. Même API de greffon pour vite (createServer) et rolldown : resolveId AVANT toute lecture, transform sur les
//  appelants non-paie, load en garde (paieZaehler.geladen doit rester 0). Pour vite, l'appelant le pose avec enforce: "pre".
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
// PAIE_NAME : copie à l'octet de docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs l. 18 sur la tête f6a860c6f8 (absente de la prod 21309d3a82).
const PAIE_NAME = /(^|\/)lohn[^/]*$|(^|\/)lohnsaetze[^/]*$|^src\/modules\/lohn\/|^src\/lib\/lohn|(^|\/)(AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js|maLohnSicht\.js)$/;

/** I163i (BESOIN C1, compte 2, 19.12) — LA PAIE HORS DU PAQUET CHROMIUM. rolldown est natif : ses lectures de fichiers ne
 *  passent pas par node:fs et le surveillant (paie-garde.wache.mjs) ne les voit pas. Ce greffon décide AVANT toute lecture :
 *  à `resolveId`, le chemin demandé (importeur + spécificateur, calcul de chaînes, aucun accès disque) est testé par
 *  PAIE_NAME || /(^|\/)lohn/i ; s'il répond, il devient le module virtuel « \0paie-hors-scene:<chemin> », et rolldown ne
 *  résout ni ne lit jamais le vrai fichier. Le module virtuel exporte les SEULS noms que les appelants importent, relevés
 *  dans le code des appelants non-paie (`transform`), jamais dans le fichier de paie :
 *   · une pose de lecteur (…Quelle, …Setzen, …Leser) appelée avec des fonctions : ne fait rien ;
 *   · kontoProfile, istLohnRecht, lohnEntscheidAn : les réponses neutres de la recette BUEHNE-KERN (profil seul, aucun droit
 *     de paie, décision de paie éteinte) ;
 *   · tout autre nom : une ATTRAPPE — appelée, elle lève « banc : appel de paie » ; lue comme valeur, elle vaut "" (texte, CSS)
 *     et une liste vide (itération) ; aucune valeur de paie n'existe dans le paquet.
 *  Compteur : paieZaehler.ersetzt (chemins remplacés), paieZaehler.geladen (paie arrivée jusqu'à `load` : DOIT rester 0 ;
 *  sinon le greffon lève « banc : paie chargée »). Le vrai build (vite) n'est pas touché. */
const PAIE_LOHN = /(^|\/)lohn/i;
const PAIE_POSE = /(Quelle|Setzen|setzen|Leser)$/;
const PAIE_NEUTRAL = { kontoProfile: "(d) => [String(d == null ? \"\" : d)]", istLohnRecht: "() => false", lohnEntscheidAn: "() => false" };
const PAIE_V = "\0paie-hors-scene:";
export const paieZaehler = { ersetzt: new Set(), geladen: 0, namen: new Map() };
const posix = (p) => String(p || "").split("\\").join("/");
const repoRel = (abs) => posix(path.relative(process.cwd(), abs));
export const istPaiePfad = (rel) => PAIE_NAME.test(rel) || PAIE_LOHN.test(rel);
function paieZiel(src, von) {
  if (!src || src.startsWith("\0") || !von || von.startsWith("\0")) return null;
  const s = posix(src).split("?")[0];
  let abs;
  if (s.startsWith(".")) abs = path.resolve(path.dirname(von), s);
  else if (s.startsWith("/")) abs = s;
  else if (s.startsWith("src/")) abs = path.resolve(process.cwd(), s);
  else return null;   // paquet npm : jamais de la paie
  const rel = repoRel(abs);
  if (rel.startsWith("..") || !istPaiePfad(rel)) return null;
  return /\.(m?js|jsx)$/.test(rel) ? rel : `${rel}.js`;
}
const IMPORT_RE = /(?:import|export)\s*(?:type\s+)?(\{[^}]*\}|\*\s*as\s+\w+|\w+(?:\s*,\s*\{[^}]*\})?)\s*from\s*["']([^"']+)["']/g;
function namenAus(klausel) {
  const n = new Set();
  const block = /\{([^}]*)\}/.exec(klausel);
  if (block) for (const t of block[1].split(",")) { const m = /^\s*(\w+)/.exec(t); if (m && m[1] !== "type") n.add(m[1]); }
  const vorne = /^\s*(\w+)\s*(,|$)/.exec(klausel);
  if (vorne && !klausel.trim().startsWith("{")) n.add("default");
  return n;
}
function paieModul(rel) {
  const namen = [...(paieZaehler.namen.get(rel) || [])].sort();
  const zeilen = ['const __A = (n) => { const f = function (...a) { if (/(Quelle|Setzen|setzen|Leser)$/.test(n) && a.length && a.every((x) => typeof x === "function" || x == null)) return undefined; throw new Error("banc : appel de paie (" + ' + JSON.stringify(rel) + ' + " · " + n + ")"); }; f.toString = f.valueOf = () => ""; f[Symbol.iterator] = function* () {}; return f; };'];
  for (const n of namen) {
    const wert = PAIE_NEUTRAL[n] || `__A(${JSON.stringify(n)})`;
    zeilen.push(n === "default" ? `export default ${wert};` : `export const ${n} = ${wert};`);
  }
  return zeilen.join("\n");
}
export const paieHorsScene = {
  name: "paie-hors-scene",
  transform(code, id) {   // les appelants NON-paie : on relève les noms qu'ils importent d'un module de paie
    if (id.startsWith("\0") || id.includes("/node_modules/") || !/\.(m?js|jsx)$/.test(id) || istPaiePfad(repoRel(id))) return null;
    for (const m of code.matchAll(IMPORT_RE)) {
      const rel = paieZiel(m[2], id);
      if (!rel) continue;
      if (!paieZaehler.namen.has(rel)) paieZaehler.namen.set(rel, new Set());
      for (const n of namenAus(m[1])) paieZaehler.namen.get(rel).add(n);
    }
    return null;
  },
  resolveId(src, von) { const rel = paieZiel(src, von); if (!rel) return null; paieZaehler.ersetzt.add(rel); return PAIE_V + rel; },
  load(id) {
    if (id.startsWith(PAIE_V)) return { code: paieModul(id.slice(PAIE_V.length)), moduleType: "js" };
    if (!id.startsWith("\0") && istPaiePfad(repoRel(id.split("?")[0]))) { paieZaehler.geladen++; throw new Error(`banc : paie chargée (${repoRel(id)})`); }
    return null;
  },
};
/** `PAIE_ZAEHLER=1` : après chaque assemblage, le compteur sur stderr — « [paie-hors-scene] N remplacés, M chargés ». */
export const paieZaehlerText = () => `[paie-hors-scene] ${paieZaehler.ersetzt.size} remplacés, ${paieZaehler.geladen} chargés`;
/** I170c — RELEVÉ PRÉALABLE pour le serveur vite (dev) : un module est servi dès qu'un PREMIER appelant le demande, avant que les
 *  autres appelants soient transformés ; le module virtuel n'aurait alors que les noms du premier (vu : « woche.js does not provide
 *  an export named 'unpackWeek' »). Ici, AVANT de démarrer le serveur, on parcourt <wurzel>/src : chaque chemin est testé par
 *  istPaiePfad (PAIE_NAME || /(^|\/)lohn/i) AVANT toute lecture — un fichier ou dossier de paie n'est jamais ouvert ; les autres
 *  fichiers .js/.jsx/.mjs donnent, par le même IMPORT_RE, les noms qu'ils importent d'un module de paie. */
export function paieNamenVorab(wurzel) {
  const geh = (absDir) => {
    for (const e of fs.readdirSync(absDir, { withFileTypes: true })) {
      if (e.name === "node_modules" || e.name.startsWith(".")) continue;
      const abs = path.join(absDir, e.name);
      if (istPaiePfad(posix(path.relative(wurzel, abs)))) continue;   // AVANT lecture
      if (e.isDirectory()) { geh(abs); continue; }
      if (!/\.(m?js|jsx)$/.test(e.name)) continue;
      const code = fs.readFileSync(abs, "utf8");
      for (const m of code.matchAll(IMPORT_RE)) {
        const rel = paieZiel(m[2], abs);
        if (!rel) continue;
        if (!paieZaehler.namen.has(rel)) paieZaehler.namen.set(rel, new Set());
        for (const n of namenAus(m[1])) paieZaehler.namen.get(rel).add(n);
      }
    }
  };
  geh(path.join(wurzel, "src"));
  return paieZaehler.namen.size;
}
