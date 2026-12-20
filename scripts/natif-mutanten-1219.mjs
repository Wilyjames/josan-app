// ============================================================
//  K-NATIF-GARDE — CONTRE-ÉPREUVES (mutants) de la garde native et de son outil, écrites dans la branche (R2, K-REVUE-3).
//  À lancer SEULEMENT dans un worktree JETABLE, jamais dans le dépôt de travail :
//    git worktree add --detach <W> HEAD && ln -s "$PWD/node_modules" <W>/node_modules
//    node scripts/natif-mutanten-1219.mjs <W>/scripts/bank-wache.mjs <A|B|C|D|R>      (ou <W>/scripts/natif-ausschluss-1219.mjs T)
//    (cd <W> && BANK_AUSSCHLUSS='…' PAIE_GARDE_JOURNAL=<j> TZ=<UTC|Europe/Berlin> [NATIF_PAKETE=<esbuild+rollup>] \
//       node --import ./scripts/bank-wache.mjs node_modules/.bin/vitest run src/__tests__/natif-garde-1219.test.js --maxWorkers=1)
//    git worktree remove --force <W> && git worktree prune
//  Chaque bloc doit être trouvé EXACTEMENT 1 fois, sinon : « NON PROUVÉ », rc 2, rien n'est écrit. Attendu : banc ROUGE.
//    A : sans le détournement du hook resolve (aucune enveloppe)        → natif-garde rouge (la paie passe)
//    B : sans les greffons (rolldown, esbuild, vite)                     → rouge (l'entrée « paie » passe)
//    C : sans « nach » (lecture par Node)                                → rouge (journal natif-lecture vide)
//    D : sans « vor » chez esbuild seulement                             → rouge (R2 : le greffon de l'appelant sert la paie)
//    R : sans les refus R1 (CLI, binding, experimental, fils natifs)     → rouge (R1)
//    T : outil sans le test du NOM avant lecture                         → natif-ausschluss rouge
//  ÉTAPE 2 (banc natif-bouchon-1219) :
//    N  : sans la décision par nom                                       → rouge (refus au lieu du bouchon)
//    NG : N + B (ni décision ni greffons)                                 → rouge, le TÉMOIN apparaît
//    X  : sans les exports par module                                     → rouge (export manquant)
//    S  : shimMissingExports global remis                                 → rouge (le vrai export manquant neutre est caché)
//    J  : bouchons remis dans le journal des REFUS                        → rouge (N REFUS ≠ 0)
//    W  : builds écrits permis en mode bouchon                            → rouge (K-REVUE-4 D1 a)
//    V  : mode bouchon transmis aux petits-enfants                        → rouge (K-REVUE-4 D1 b)
//    K : throw synchrone remis dans readdir / opendir à callback          → wache-rueckruf rouge (fdir / tinyglobby)
//    E : sans le refus des commandes en CHAÎNE (D6)                      → natif-garde rouge
//    G : service esbuild reconnu par le seul motif du chemin (D7)         → natif-garde rouge (appelant forgé par vm) — esbuild requis
//    H : refus child_process remis en throw synchrone (D8)                → wache-rueckruf rouge
//    L : binaire natif lisible / copiable (R6)                           → natif-garde rouge
//    M : createReadStream refusé en throw synchrone (R10)                → wache-rueckruf rouge
//    U : outil, « bin/vite » non borné (R9)                              → natif-ausschluss rouge
//    Q : commentaires gardés dans les accolades d'import (R12)           → natif-bouchon rouge
//    P : bannière de rollup sans greffon de sortie final (R20)           → natif-bouchon rouge (rollup + terser requis)
// ============================================================
import fs from "node:fs";

const BLOECKE = {
  A: [['      if (w) return { url: `${NATIF_PRAEFIX}${w}?ziel=${encodeURIComponent(u)}`, format: "module", shortCircuit: true };\n', ""]],
  B: [
    ["const rollMit = (o) => ({ ...(o || {}), plugins: rollPlugins(o && o.plugins) });", "const rollMit = (o) => o;"],
    ["const esbMit = (o) => ({ ...(o || {}), plugins: [esbVor(), ...((o && o.plugins) || []), esbNach(o && o.loader)] });", "const esbMit = (o) => o;"],
    ['f({ ...(c || {}), plugins: [rollVor("bank-wache-natif-vite", { enforce: "pre" }), ...(((c && c.plugins) || []))] }, ...r)', "f(c, ...r)"],
  ],
  C: [
    ["  if (i < 0) l.push(rollNach()); else l.splice(i, 0, rollNach());\n", ""],
    ["...((o && o.plugins) || []), esbNach(o && o.loader)]", "...((o && o.plugins) || [])]"],
  ],
  D: [["const esbMit = (o) => ({ ...(o || {}), plugins: [esbVor(), ", "const esbMit = (o) => ({ ...(o || {}), plugins: ["]],
  R: [
    ["      if (u && !vonHuelle) natifModulPruefen(u, ctx.parentURL);   // R1\n", ""],
    ["natifKindPruefen([r[0], Array.isArray(r[1]) ? r[1] : null], ketten(n, r)); ", ""],
    ["natifKindPruefen([r[0]], ketten(n, r)); ", ""],
    ['    if (w === "rolldown-experimental") { api[n] = function () { throw new NatifRefus(`rolldown/experimental.${n}`, "natif-experimental", "scan / dev non enveloppés"); }; continue; }\n', ""],
  ],
  // ÉTAPE 2 (mode bouchon), banc src/__tests__/natif-bouchon-1219.test.js :
  N: [
    ["      if (bouchonModus() && importer && bouchonNachName(source, basis)) { const id = bouchonModul(source, importer); bouchonNotieren(source, gesehen); return { id, moduleSideEffects: false }; }\n", ""],
    ['      if (bouchonModus() && bouchonNachName(a.path, basis)) { bouchonNotieren(a.path, gesehen); return { path: "bouchon", namespace: BOUCHON_NS, sideEffects: false }; }\n', ""],
  ],
  X: [
    ['  const quelle = `${z.join("\\n")}\\n`;', '  const quelle = "export {};\\n";'],
    ['const BOUCHON_CJS = "module.exports = {};\\n";', 'const BOUCHON_CJS = "export {};\\n";'],
  ],
  S: [["const rollMit = (o) => ({ ...(o || {}), plugins: rollPlugins(o && o.plugins) });", "const rollMit = (o) => ({ ...(o || {}), shimMissingExports: true, plugins: rollPlugins(o && o.plugins) });"]],
  J: [["  bouchonZahl++;\n", '  bouchonZahl++; refusJournal("natif-bouchon", base, new Error(`garde native : paie bouchonnée (${base})`));\n']],
  // K-TRAIN-5 22:40Z, banc src/__tests__/wache-rueckruf-1219.test.js : throw SYNCHRONE remis dans readdir / opendir à callback
  K: [['for (const f of ["readdir", "opendir"]) fs[f] = mitRueckruf(fs[f], (d, opt) => pruefeListe(d, opt));', 'for (const f of ["readdir", "opendir"]) { const o = fs[f]; fs[f] = function (d, opt, ...r) { pruefeListe(d, opt); return o.call(this, d, opt, ...r); }; }']],
  // K-REVUE-4 D1 (étape 2) : W sans refus des builds écrits en mode bouchon ; V mode bouchon transmis aux petits-enfants
  W: [["const schreibVerboten = () => bouchonModus();", "const schreibVerboten = () => false;"]],
  V: [["if (process.env.NATIF_MODUS && process.env.BANK_WACHE_WURZEL !== String(process.pid) && String(process.ppid) !== process.env.BANK_WACHE_WURZEL) delete process.env.NATIF_MODUS;", ""]],
  // K-REVUE-3 : D6 (chaîne), D7 (service esbuild), D8 (child_process asynchrone), R6 (binaire lu), R10 (createReadStream), R9 (outil)
  E: [["  for (const c of k) { const m = NATIF_KETTE.exec(c); if (m) throw new NatifRefus(`${m[1]} (commande en chaîne)`, \"natif-kind\", \"processus natif non enveloppé\"); }   // D6\n", ""]],
  G: [['    if (was === "binaire esbuild" && dienst(teile, k)) return;', '    if (was === "binaire esbuild" && /\\/node_modules\\/esbuild\\/lib\\//.test(aufrufer())) return;']],
  H: [['  const istRefus = (e) => e instanceof Error && (e.code === "PAIE" || e.code === "NATIF" || e.code === "PGLITE");', "  const istRefus = () => false;"]],
  L: [
    ["const pruefeLesen = (p) => { if (typeof p === \"number\") return; natifBinPruefen(p); if", "const pruefeLesen = (p) => { if (typeof p === \"number\") return; if"],
    ["const pruefeQuelle = (q) => { natifBinPruefen(q); if", "const pruefeQuelle = (q) => { if"],
  ],
  M: [["  try { pruefeLesen(p); } catch (e) { const s = new Readable({ read() {} }); s.path = brut(p); process.nextTick(() => s.destroy(e)); return s; }", "  pruefeLesen(p);"]],
  // K-REVUE-4 R12 : commentaires gardés dans les accolades d'import → natif-bouchon rouge
  Q: [["const ohneKomm = (x) => x.replace(/\\/\\*[\\s\\S]*?\\*\\//g, \" \").replace(/\\/\\/[^\\n]*/g, \" \");", "const ohneKomm = (x) => x;"]],
  // K-REVUE-4 R20 : sans le greffon de sortie qui remet la bannière de rollup après terser → natif-bouchon rouge (paquets requis)
  P: [[" : { plugins: [...[].concat((o && o.plugins) || []), BANNER_NACH] }", " : {}"]],
  U: [["|createBuilder|bin\\/vite(?:[^a-z]|$)|deno", "|createBuilder|bin\\/vite|deno"]],
  T: [
    ["  if (PAIE_NAME(basis)) return { paie: basis };\n", "  "],
    ["const k = basis + e; if (PAIE_NAME(k)) return { paie: basis }; if", "const k = basis + e; if"],
  ],
};

const [ziel, art] = process.argv.slice(2);
BLOECKE.NG = [...BLOECKE.N, ...BLOECKE.B];
if (!ziel || !Object.hasOwn(BLOECKE, art || "")) { process.stderr.write(`usage : node scripts/natif-mutanten-1219.mjs <fichier> <${Object.keys(BLOECKE).join("|")}>\n`); process.exit(2); }
if (!/\/(?:bank-wache|natif-ausschluss-1219)\.mjs$/.test(ziel) || ziel.startsWith(process.cwd() + "/scripts/")) { process.stderr.write("refus : seulement une copie dans un worktree jetable\n"); process.exit(2); }
let s = fs.readFileSync(ziel, "utf8");
for (const [alt, neu] of BLOECKE[art]) {
  const n = s.split(alt).length - 1;
  if (n !== 1) { process.stdout.write(`NON PROUVÉ : bloc trouvé ${n} fois (mutant ${art})\n`); process.exit(2); }
  s = s.replace(alt, () => neu);
}
fs.writeFileSync(ziel, s);
process.stdout.write(`mutant ${art} : ${BLOECKE[art].length} bloc(s), chacun trouvé 1 fois\n`);
