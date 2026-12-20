// 19.12.2026 · GARDE DE PAIE PERMANENTE DE LA SUITE (C, ordre COORD 06:55Z / 07:06Z) — voir scripts/paie-garde.mjs.
// Dans chaque worker, toute LECTURE d'un fichier de paie (nom lohn*, src/lib/lohn*, src/modules/lohn/**, AbwesenheitenView.jsx,
// woche.js, vertretungQuelle.js, lohnPruefung.js, maLohnSicht.js) par un banc (readFileSync, readFile, openSync, createReadStream,
// promises.readFile), et tout git cat-file/show/grep… ou grep/rg qui vise la paie, LÈVE ; le fichier de banc ROUGIT en afterAll
// même s'il a avalé l'erreur. Exception : un banc dont le fichier EST de la paie (ex. lohn-*.test.js, src/modules/lohn/**).
// Le chargement des modules (import) n'est pas vu ici : vitest le fait dans le processus principal (transformation vite).
// Appliquer une migration de paie dans un monde PGlite n'est pas la lire (décision COORD 07:14Z) : C 1219d (COORD2 11:58Z) — une migration *lohn* n'est lue QUE dans anwendenOhneLesen (le texte va au moteur) ; toute autre lecture est refusée.
import fs from "node:fs";
import cp from "node:child_process";
import { syncBuiltinESMExports } from "node:module";
import path from "node:path";
import { afterAll } from "vitest";
import { istPaie, istPaieEng, istPaieMigration, PaieGelesen, gardeKind, istPglitePfad, PgliteRefus, pgliteHooksSetzen, PAIE_TOUT } from "../../scripts/paie-garde.mjs";

const datei = () => String(globalThis.__vitest_worker__?.filepath || "");
const aktivLesen = () => !PAIE_TOUT && !istPaieEng(datei());   // C3 K-PAIE-TOUT : en mode tout permis (3 variables + wache paie-exec), la LECTURE et le listage de la paie sont permis ; git/grep/rg restent gardés (aktiv)
const aktiv = () => !istPaieEng(datei());   // C2 1219e : exemption « banc de paie » sur l'ANCIENNE règle étroite (la règle large l'étendrait à tout banc *lohn* = affaiblissement) ; les refus de lecture, eux, suivent istPaie (large)
// la garde vaut pour les fichiers DU DÉPÔT : un faux arbre de banc (mkdtemp, noms de paie factices) n'est pas de la paie
const WURZEL = process.cwd();
const imRepo = (p) => { try { const r = path.resolve(String(p && p.href ? new URL(p.href).pathname : Buffer.isBuffer(p) ? p.toString() : p)); return r === WURZEL || r.startsWith(WURZEL + path.sep); } catch { return true; } };
const versuche = globalThis.__paieWacheVersuche || (globalThis.__paieWacheVersuche = []);
if (!globalThis.__paieWacheGesetzt) {
  globalThis.__paieWacheGesetzt = true;
  const garde = (orig) => function (p, ...r) {
    if (typeof p !== "number" && istPglitePfad(p)) { versuche.push("PGlite (n°46)"); throw new PgliteRefus(p, "pglite-lecture"); }   // n°46 : toujours, banc de paie compris
    if (aktivLesen() && typeof p !== "number" && imRepo(p) && (istPaie(p) || (istPaieMigration(p) && globalThis[Symbol.for("paie-garde.anwenden")] !== true))) { /* C 1219d (COORD2 11:58Z) : une migration *lohn* n'est lue que pour être APPLIQUÉE (anwendenOhneLesen) */  versuche.push(String(p && p.href ? p.href : p).split("/").pop()); throw new PaieGelesen(p); }
    return orig.call(this, p, ...r);
  };
  for (const f of ["readFileSync", "readFile", "openSync", "createReadStream"]) fs[f] = garde(fs[f]);
  // CACHER aux parcours (décision COORD 07:38Z) : un dossier listé ne montre aucune entrée de paie ; existsSync dit vrai sur le
  // nom (les gardes d'import voient le fichier) ; seule la LECTURE lève. Un banc de paie voit tout.
  const dirStr = (d) => (d && d.href ? new URL(d.href).pathname : Buffer.isBuffer(d) ? d.toString() : String(d));
  const eintragPfad = (d, e) => (typeof e === "string" ? path.join(dirStr(d), e) : Buffer.isBuffer(e) ? path.join(dirStr(d), e.toString())
    : e && typeof e.name === "string" ? path.join(String(e.parentPath || e.path || dirStr(d)), e.name) : dirStr(d));
  const ohne = (d, ein) => (aktivLesen() && imRepo(dirStr(d)) ? ein.filter((e) => !istPaie(eintragPfad(d, e))) : ein);
  { const o = fs.readdirSync; fs.readdirSync = function (d, ...r) { const ein = o.call(this, d, ...r); return Array.isArray(ein) ? ohne(d, ein) : ein; }; }
  { const o = fs.promises.readdir; fs.promises.readdir = async function (d, ...r) { const ein = await o.call(this, d, ...r); return Array.isArray(ein) ? ohne(d, ein) : ein; }; }
  { const o = fs.readdir; fs.readdir = function (d, ...r) { const cb = r.pop(); return o.call(this, d, ...r, (err, ein) => cb(err, Array.isArray(ein) ? ohne(d, ein) : ein)); }; }
  { const g = garde(fs.promises.readFile); fs.promises.readFile = function (...r) { try { return g.apply(this, r); } catch (e) { return Promise.reject(e); } }; }
  { const o = fs.open; fs.open = function (p, ...r) { if (typeof p !== "number" && istPglitePfad(p)) { versuche.push("PGlite (n°46)"); throw new PgliteRefus(p, "pglite-lecture"); } return o.call(this, p, ...r); }; }
  { const o = fs.promises.open; fs.promises.open = function (p, ...r) { if (typeof p !== "number" && istPglitePfad(p)) { versuche.push("PGlite (n°46)"); return Promise.reject(new PgliteRefus(p, "pglite-lecture")); } return o.call(this, p, ...r); }; }
  pgliteHooksSetzen();   // n°46 : résolution « @electric-sql/pglite… » refusée dans ce worker (import natif d'une dépendance externalisée, require)
  gardeKind(cp, aktiv, { verstecken: true });
  for (const n of ["execFileSync", "execSync", "spawnSync", "execFile", "exec", "spawn"]) {   // un refus de processus fils compte aussi
    const g = cp[n]; cp[n] = function (...r) { try { return g.apply(this, r); } catch (e) { if (e && e.code === "PAIE") versuche.push(e.message); throw e; } };
  }
  syncBuiltinESMExports();
}
afterAll(() => {
  const n = versuche.splice(0);
  if (n.length) throw new Error(`[paie-wache] ce banc a tenté de lire la paie (refusé) : ${[...new Set(n)].slice(0, 5).join(" · ")}`);
});
