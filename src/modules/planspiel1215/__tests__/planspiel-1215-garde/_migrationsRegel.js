// ============================================================
//  C20 (17.12.2026) — H4 GARDE ③, la règle des migrations resserrée sur son intention (décision de la coordination) :
//  le Planspiel n'ajoute AUCUNE fonction serveur et aucune migration n'appelle une fonction du Planspiel.
//  Compte : le nom du fichier, et le mot « planspiel » dans le CODE SQL (création, appel, table, n'importe quel
//  identifiant), corps $$…$$ compris. Ne compte plus : un commentaire (-- ou /* */) ni une donnée ('…').
//  Témoin : garde-serveur-temoin.test.js (un vrai cas reste rouge).
// ============================================================

/** Le SQL sans commentaires ni littéraux '…' (les corps $$…$$ restent du code). */
export function sqlCode(sql) {
  let out = "";
  let i = 0;
  while (i < sql.length) {
    const c = sql[i];
    const n = sql[i + 1];
    if (c === "-" && n === "-") { while (i < sql.length && sql[i] !== "\n") i++; continue; }
    if (c === "/" && n === "*") { const e = sql.indexOf("*/", i + 2); i = e < 0 ? sql.length : e + 2; out += " "; continue; }
    if (c === "'") {
      i++;
      while (i < sql.length) {
        if (sql[i] === "'" && sql[i + 1] === "'") { i += 2; continue; }
        if (sql[i] === "'") { i++; break; }
        i++;
      }
      out += "''";
      continue;
    }
    out += c;
    i++;
  }
  return out;
}

/** Les raisons pour lesquelles une migration vient du Planspiel ; [] = rien. */
export function migrationPlanspiel(datei, sql) {
  const g = [];
  if (/planspiel/i.test(datei)) g.push("nom du fichier");
  const code = sqlCode(sql);
  const m = code.match(/[\w."]*planspiel[\w"]*/gi);
  if (m) g.push(`code SQL : ${[...new Set(m)].slice(0, 5).join(", ")}`);
  return g;
}
