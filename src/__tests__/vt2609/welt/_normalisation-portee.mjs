// ============================================================
//  13.10.2026 · LAUF 4 — LA PORTÉE DE LA NORMALISATION, ET SON VETO.
//
//  La coordination a tranché que le comparateur normalisera tirets, espaces, guillemets et
//  références collées avant de comparer les LIBELLÉS, en restant sévère au caractère sur les CODES.
//  Ce script fait deux choses, et la seconde compte plus que la première.
//
//  ① LA PORTÉE : combien d'attendus du Drehbuch ENTIER ne correspondent à un message de l'app que
//     par la typographie. Ce sont les lignes qui passeront du rouge au vert SANS que personne ne
//     corrige rien, et elles doivent être comptées quelque part, sinon on croira qu'un lot les a
//     fermées.
//
//  ② LE VETO : la normalisation n'avale-t-elle QUE de la typographie ? On cherche la COLLISION —
//     deux messages DIFFÉRENTS de l'app qui deviennent identiques après normalisation. S'il en
//     existe une, un geste citant l'un accepterait l'autre, et le juge assoupli ne crierait plus.
//     Une normalisation est un assouplissement du juge, et un juge assoupli ne crie pas.
//
//  La règle de comparaison n'est pas réécrite ici : on appelle `motifPasst` du banc, l'autorité.
// ============================================================
import { readFileSync, readdirSync, statSync } from "node:fs";
import { motifPasst } from "../../../../scripts/v10/lauf4/banc/ergebnis.mjs";

const RACINE = new URL("../../../../", import.meta.url).pathname;
const norm = (s) => String(s || "")
  .replace(/\s*\((?:src|scripts)\/[^)]*\)\s*/g, " ")
  .replace(/[‐-―−-]/g, "-")
  .replace(/[«»„“”"']/g, '"')
  .replace(/\s+/g, " ").trim();

// --- les attendus du Drehbuch entier -----------------------------------------------------------
const D = `${RACINE}docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/`;
const attendus = [];
for (const f of readdirSync(D).filter((x) => x.endsWith(".json"))) {
  const j = JSON.parse(readFileSync(D + f, "utf8"));
  for (const g of j.gesten || []) {
    const e = g.erwartet || {};
    const pousse = (t, ou) => { if (typeof t === "string" && t.trim().length > 12) attendus.push({ id: g.id, tor: g.tor, ou, text: t.trim() }); };
    pousse(e.refus, "erwartet.refus"); pousse(e.motif, "erwartet.motif");
    for (const w of e.werte || []) { pousse(w.wert, "erwartet.werte[].wert"); pousse(w.was, "erwartet.werte[].was"); }
    for (const k of g.kontrollen || []) pousse(typeof k === "string" ? k : k && k.erwartet, "kontrollen[]");
  }
}

// --- les messages de l'app ---------------------------------------------------------------------
// Les littéraux assez longs pour être un message, pris dans src/ hors bancs. On ne devine pas ce
// qu'est un message : on prend tout littéral de plus de douze caractères qui porte une lettre.
const litteraux = new Set();
const lire = (rel) => {
  const abs = RACINE + rel;
  let st; try { st = statSync(abs); } catch { return; }
  if (st.isDirectory()) {
    for (const f of readdirSync(abs)) { if (f === "__tests__" || f === "node_modules") continue; lire(`${rel}/${f}`); }
    return;
  }
  if (!/\.(js|jsx|mjs)$/.test(rel)) return;
  const txt = readFileSync(abs, "utf8");
  for (const m of txt.matchAll(/(["'`])((?:[^\\\n]|\\.){12,240}?)\1/g)) {
    const s = m[2];
    if (/[A-Za-zÄÖÜäöüß]/.test(s) && !/^[\w./-]+$/.test(s) && !/^(?:https?:|\.\/|\.\.\/)/.test(s)) litteraux.add(s);
  }
};
lire("src");

// --- ① la portée ------------------------------------------------------------------------------
const parNorm = new Map();
for (const l of litteraux) {
  const n = norm(l);
  if (!parNorm.has(n)) parNorm.set(n, new Set());
  parNorm.get(n).add(l);
}
const nurTypografie = [];
for (const a of attendus) {
  const n = norm(a.text);
  const gleiche = parNorm.get(n);
  if (!gleiche) continue;
  // Déjà bon au caractère pour l'un des littéraux ? alors rien à gagner.
  if ([...gleiche].some((l) => motifPasst(a.text, l))) continue;
  nurTypografie.push({ ...a, appText: [...gleiche][0] });
}

// --- ② le veto : deux messages DIFFÉRENTS qui deviennent identiques ----------------------------
// Mon extracteur ramasse des FRAGMENTS de source autant que des messages : « "verwaltung", » et
// « "verwaltung", » ne diffèrent que par une espace de bord, et ce ne sont pas des refus. Une
// collision ne compte que si les deux variantes diffèrent APRÈS un simple trim — sinon c'est mon
// outil qui bruite, pas le juge qui risque — et si la chaîne a la forme d'une phrase de l'app.
const phrase = (s) => s.trim().length >= 20 && /[A-Za-zÄÖÜäöüß]/.test(s)
  && /\s/.test(s.trim()) && !/\\["'`]|[{}<>]|\$\{/.test(s) && !/^[\s"',:;]+$/.test(s);
const kollisionen = [...parNorm.entries()].filter(([, s]) => s.size > 1)
  .map(([n, s]) => ({ normalisiert: n, varianten: [...s].filter(phrase) }))
  .filter((k) => k.varianten.length > 1 && new Set(k.varianten.map((v) => v.trim())).size > 1);

console.log("attendus lus dans le Drehbuch entier :", attendus.length);
console.log("littéraux de message lus dans src/   :", litteraux.size);
console.log();
console.log("① PORTÉE — attendus qui ne correspondent QUE par la typographie :", nurTypografie.length);
for (const x of nurTypografie.slice(0, 12)) console.log(`   ${x.tor}\n     attendu : ${x.text.slice(0, 76)}\n     app     : ${x.appText.slice(0, 76)}`);
console.log();
console.log("② VETO — messages de l'app DIFFÉRENTS que la normalisation rendrait identiques :", kollisionen.length);
console.log("   (les paires qui ne différaient que par une espace de bord, ou qui ne sont pas des phrases, sont du bruit de mon extracteur et sont écartées)");
for (const k of kollisionen.slice(0, 12)) {
  console.log("   normalisé :", k.normalisiert.slice(0, 72));
  for (const v of k.varianten) console.log("     variante :", JSON.stringify(v.slice(0, 72)));
}
