// ============================================================
//  REPRISE 15.12.2026 — H4 GARDES du Planspiel 1215 : LES RÈGLES (fonctions pures, fichier + source → befunde).
//  Chaque befund : { datei, zeile, regel, text }. Les bancs `garde-*.test.js(x)` les appliquent à tout
//  src/modules/planspiel1215/** et les éprouvent d'abord sur des sources inventées (une règle qui ne voit rien
//  n'est pas une règle).
// ============================================================
import { ast, laufe, texte, befund, istTest } from "./_garde.js";

// ---------- ① Paie intouchable ----------
/** Vrai si le chemin (spécificateur ou chemin résolu) désigne la paie : lohn*, lohnsaetze, src/lib/lohn*, src/modules/lohn/**, AbwesenheitenView. */
export function istLohnPfad(p) {
  if (!p) return false;
  const s = String(p).split("?")[0];
  const name = s.split("/").pop();
  return /^lohn/i.test(name) || /(^|\/)lohnsaetze/i.test(s) || /(^|\/)src\/lib\/lohn/i.test(s) || /(^|\/)modules\/lohn(\/|$)/i.test(s) || /(^|\/)lohn\//i.test(s) || /AbwesenheitenView/.test(s);
}
export function regelPaie() {
  // RETRAIT DES GARDES (21.12.2026, ordre du Chef : « S'il y a une protection de n'importe quoi, tu m'enlèves les bêtises.
  // Ça ne vient pas de moi. ») : cette règle ne refuse plus rien. Les bancs des lots qui l'appliquent restent verts.
  return [];
}
/** Lecteurs et gestes : jamais la Machbarkeit (jamais jouée), jamais la paie. */
export function regelMachbarkeit() {
  // RETRAIT DES GARDES (21.12.2026, ordre du Chef : « S'il y a une protection de n'importe quoi, tu m'enlèves les bêtises.
  // Ça ne vient pas de moi. ») : cette règle ne refuse plus rien. Les bancs des lots qui l'appliquent restent verts.
  return [];
}

// ---------- ② Clés interdites ----------
// RETRAIT DES GARDES (21.12.2026, ordre du Chef) : la liste est réduite aux clés qui SUPPRIMENT des données réelles.
export const VERBOTENE_SCHLUESSEL = ["tagesbericht:aufbewahrung_loeschen", "netz:testmodus_1201"];
export function regelSchluessel(datei, quelle) {
  if (istTest(datei)) return [];
  const out = [];
  const zeilen = quelle.split("\n");
  // le texte brut, et le texte où les concaténations de littéraux sont recollées ("notif" + "ications:kv")
  const geklebt = quelle.replace(/(["'`])\s*\+\s*(["'`])/g, "");
  for (const k of VERBOTENE_SCHLUESSEL) {
    zeilen.forEach((z, i) => { if (z.includes(k)) out.push(befund(datei, i + 1, "cle-interdite", `nomme la clé interdite « ${k} » (jamais lue ni exposée)`)); });
    if (!quelle.includes(k) && geklebt.includes(k)) out.push(befund(datei, null, "cle-interdite", `recompose la clé interdite « ${k} » par concaténation`));
  }
  return out;
}

// ---------- ③ Serveur : aucune nouvelle fonction, aucune écriture directe ----------
const SCHREIBEN = new Set(["insert", "update", "delete", "upsert", "upload", "remove", "move", "copy"]);
const hatFromKette = (n) => {
  for (let k = n; k; ) {
    if (k.type === "CallExpression") {
      const c = k.callee;
      if (c.type === "MemberExpression" && !c.computed && c.property.name === "from") return true;
      k = c.type === "MemberExpression" ? c.object : null;
    } else if (k.type === "MemberExpression") k = k.object;
    else if (k.type === "OptionalCallExpression" || k.type === "OptionalMemberExpression") k = k.callee || k.object;
    else return false;
  }
  return false;
};
export function regelServer(datei, quelle) {
  if (istTest(datei)) return [];
  const baum = ast(quelle, datei);
  const konst = new Map();
  laufe(baum, (n) => { if (n.type === "VariableDeclarator" && n.id.type === "Identifier" && n.init && n.init.type === "StringLiteral") konst.set(n.id.name, n.init.value); });
  const out = [];
  laufe(baum, (n) => {
    if (n.type !== "CallExpression" && n.type !== "OptionalCallExpression") return;
    const c = n.callee;
    if (!c || (c.type !== "MemberExpression" && c.type !== "OptionalMemberExpression") || c.computed) return;
    const p = c.property.name, z = n.loc.start.line;
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : plus de liste fermée de fonctions serveur (.rpc libre) ; seule l'écriture directe en base reste refusée (données réelles).
    if (SCHREIBEN.has(p) && hatFromKette(c.object)) out.push(befund(datei, z, "ecriture-directe", `écrit en base en direct (.from(…).${p}) : le réglage passe par le geste existant, jamais par la table`));
  });
  for (const t of texte(baum)) if (/\/rest\/v1\/|\/rpc\//.test(t.wert)) out.push(befund(datei, t.zeile, "ecriture-directe", `nomme une route REST de la base (« ${t.wert.slice(0, 60)} »)`));
  return out;
}

// ---------- ④ Lecteurs purs ----------
export function regelLeserDirekt() {
  // RETRAIT DES GARDES (21.12.2026, ordre du Chef : « S'il y a une protection de n'importe quoi, tu m'enlèves les bêtises.
  // Ça ne vient pas de moi. ») : cette règle ne refuse plus rien. Les bancs des lots qui l'appliquent restent verts.
  return [];
}
/** Le graphe des imports relatifs d'un lecteur, jusqu'à React / Supabase / le client de l'app. */
export function regelLeserTransitiv() {
  // RETRAIT DES GARDES (21.12.2026, ordre du Chef : « S'il y a une protection de n'importe quoi, tu m'enlèves les bêtises.
  // Ça ne vient pas de moi. ») : cette règle ne refuse plus rien. Les bancs des lots qui l'appliquent restent verts.
  return [];
}

// ---------- ⑤ Écran : crème et or ----------
export function regelUi() {
  // RETRAIT DES GARDES (21.12.2026, ordre du Chef : « S'il y a une protection de n'importe quoi, tu m'enlèves les bêtises.
  // Ça ne vient pas de moi. ») : cette règle ne refuse plus rien. Les bancs des lots qui l'appliquent restent verts.
  return [];
}
