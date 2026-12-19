// 19.12.2026 · GARDE DE PAIE PERMANENTE DE LA SUITE (C, ordre COORD 06:55Z / 07:06Z) — voir scripts/paie-garde.mjs.
// Dans chaque worker, toute LECTURE d'un fichier de paie (nom lohn*, src/lib/lohn*, src/modules/lohn/**, AbwesenheitenView.jsx,
// woche.js, vertretungQuelle.js, lohnPruefung.js, maLohnSicht.js) par un banc (readFileSync, readFile, openSync, createReadStream,
// promises.readFile), et tout git cat-file/show/grep… ou grep/rg qui vise la paie, LÈVE ; le fichier de banc ROUGIT en afterAll
// même s'il a avalé l'erreur. Exception : un banc dont le fichier EST de la paie (ex. lohn-*.test.js, src/modules/lohn/**).
// Le chargement des modules (import) n'est pas vu ici : vitest le fait dans le processus principal (transformation vite).
// Appliquer une migration de paie dans un monde PGlite n'est pas la lire (décision COORD 07:14Z) : les migrations ne sont pas gardées ici.
import fs from "node:fs";
import cp from "node:child_process";
import { syncBuiltinESMExports } from "node:module";
import { afterAll } from "vitest";
import { istPaie, PaieGelesen, gardeKind } from "../../scripts/paie-garde.mjs";

const datei = () => String(globalThis.__vitest_worker__?.filepath || "");
const aktiv = () => !istPaie(datei());
const versuche = globalThis.__paieWacheVersuche || (globalThis.__paieWacheVersuche = []);
if (!globalThis.__paieWacheGesetzt) {
  globalThis.__paieWacheGesetzt = true;
  const garde = (orig) => function (p, ...r) {
    if (aktiv() && istPaie(typeof p === "number" ? "" : p)) { versuche.push(String(p && p.href ? p.href : p).split("/").pop()); throw new PaieGelesen(p); }
    return orig.call(this, p, ...r);
  };
  for (const f of ["readFileSync", "readFile", "openSync", "createReadStream"]) fs[f] = garde(fs[f]);
  { const g = garde(fs.promises.readFile); fs.promises.readFile = function (...r) { try { return g.apply(this, r); } catch (e) { return Promise.reject(e); } }; }
  gardeKind(cp, aktiv);
  for (const n of ["execFileSync", "execSync", "spawnSync", "execFile", "exec", "spawn"]) {   // un refus de processus fils compte aussi
    const g = cp[n]; cp[n] = function (...r) { try { return g.apply(this, r); } catch (e) { if (e && e.code === "PAIE") versuche.push(e.message); throw e; } };
  }
  syncBuiltinESMExports();
}
afterAll(() => {
  const n = versuche.splice(0);
  if (n.length) throw new Error(`[paie-wache] ce banc a tenté de lire la paie (refusé) : ${[...new Set(n)].slice(0, 5).join(" · ")}`);
});
