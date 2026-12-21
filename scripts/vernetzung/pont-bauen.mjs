#!/usr/bin/env node
// ============================================================
//  LOT 56 (18.12.2026, B) — LE PONT : un Ablauf fini À LA MAIN lance ses suites (V7), comme un Ablauf fini par le Zwilling.
//  Écrit src/lib/vernetzung/pont.gen.js depuis la dissection (docs/ablaeufe-1216/dissection/D1…D5.json) et le registre des
//  fins (src/lib/vernetzung/ereignisse.gen.js : ENDE = dernier pas de chaque Ablauf qui a une suite).
//  Pour chaque dernier pas, ses ÉCRIVAINS reconnaissables à un point de passage unique de l'app :
//    · VERLAUF : l'`aktion` de son entrée de Verlauf (lib/verlauf.js · logEreignis) ;
//    · RPC     : le nom de sa fonction serveur (supabase.rpc) ;
//    · REPO    : la méthode de son dépôt (« xRepository.methode »), avec le fichier qui exporte le dépôt.
//  Règle : un écrivain n'est retenu que s'il est EXCLUSIF — aucun autre geste de la dissection ne l'utilise. Sinon un geste
//  du milieu d'un autre Ablauf ferait partir des suites à tort. Jamais la paie : aucun écrivain dont le nom contient « lohn »,
//  aucun dépôt sous src/modules/lohn ni src/lib/lohn* (les suites de paie partent du lanceur V7, plafonnées, avec Ja).
//  Usage : node scripts/vernetzung/pont-bauen.mjs [--check]
// ============================================================
import { gardeFs, importOhnePaie, istPaie } from "../paie-garde.mjs"; import fsRoh from "node:fs"; const fsG = gardeFs(fsRoh); const fs = fsG;
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const GEN = "src/lib/vernetzung/pont.gen.js";
const lies = (f) => fs.readFileSync(path.join(RACINE, f), "utf8");
// Écrivains trop larges : la dissection les donne à un seul geste, mais l'app les appelle à chaque geste du domaine.
const ZU_BREIT = Object.freeze({ "repo:planungRepository.writeWeekZusammengefuehrt": "écrit la semaine entière à chaque geste du plan" });
// LOT 57 : une « fin » qui est un pas de RETOUR (le dernier pas défait un pas d'avant) ne lance pas de suite. Règle : le nom du
// dernier pas dit un retour, l'Ablauf a au moins deux pas, et l'un d'eux n'est pas un retour (un Ablauf d'un seul pas de retour,
// ou tout en retours, a ce retour pour but : il garde ses suites). Le catalogue D1 sera corrigé à part ; la liste est publiée.
const RUECK = /(zurueck|rueckgaengig|aufheben|aufgehoben|wiederherstell|storn|absag|wiederoeffn|widerruf|abbrech|verwerf|ruecknahme|rueckbau|loeschen|entfernen)/i;
const rueckName = (geste) => RUECK.test(String(geste || "").split(".").slice(1).join("."));
export function retourListe(ENDE) {
  const K = new Map(JSON.parse(lies("docs/ablaeufe-1217/KATALOG.json")).ablaeufe.map((a) => [a.id, a]));
  return Object.keys(ENDE).filter((a) => { const st = ((K.get(a) || {}).schritte || []).map((x) => x.geste); return rueckName(ENDE[a]) && st.length >= 2 && st.some((g) => !rueckName(g)); }).sort();
}
const PAIE = { test: (f) => istPaie(f) || /(^|\/)lohn|lohnsaetze/.test(f) };   // GARDE DE PAIE (C 19.12) : la règle commune (PAIE_REGEL, /i : LohnAusgleichHinweis.jsx, maLohnSicht.js…) + l'ancienne

export async function bauen() {
  const { ENDE } = await importOhnePaie(pathToFileURL(path.join(RACINE, "src/lib/vernetzung/ereignisse.gen.js")).href);
  const G = new Map();
  for (const D of ["D1", "D2", "D3", "D4", "D5"]) for (const g of JSON.parse(lies(`docs/ablaeufe-1216/dissection/${D}.json`)).gestes || []) G.set(g.id, g);
  const schreiber = (g) => {
    const s = [];
    for (const e of g.ecrit || []) {
      const c = String(e.cible || "").trim();
      if (e.art === "repository") { const m = c.match(/^([A-Za-z]+Repository)\.([A-Za-z0-9_]+)\b/); if (m) s.push(`repo:${m[1]}.${m[2]}`); }
      if (e.art === "rpc") { const m = c.match(/^([a-z][a-z0-9_]*_[a-z0-9_]+)\b/); if (m) s.push(`rpc:${m[1]}`); }
    }
    for (const x of g.signaux || []) {
      if (x.type !== "verlauf") continue;
      const m = String(x.quoi || "").match(/^([a-z][a-z0-9_.]*[a-z0-9])\b/); if (m && /[_.]/.test(m[1])) s.push(`verlauf:${m[1]}`);
    }
    return [...new Set(s)].filter((x) => !/lohn/i.test(x) && !ZU_BREIT[x]);
  };
  const wer = new Map();
  for (const [id, g] of G) for (const s of schreiber(g)) { if (!wer.has(s)) wer.set(s, new Set()); wer.get(s).add(id); }
  // les fichiers qui exportent chaque dépôt (hors paie, hors bancs) — lus seulement s'ils ne sont pas de la paie
  const dateien = execFileSync("git", ["ls-files", "src"], { cwd: RACINE, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }).split("\n")
    .filter((f) => /\.(js|jsx)$/.test(f) && !/__tests__|\.test\.|\.gen\./.test(f) && !PAIE.test(f));
  const exportVon = new Map();
  const repoNamen = new Set([...wer.keys()].filter((k) => k.startsWith("repo:")).map((k) => k.slice(5).split(".")[0]));
  for (const f of dateien) {
    const t = lies(f);
    for (const n of repoNamen) if (new RegExp(`export const ${n}\\b`).test(t)) { if (!exportVon.has(n)) exportVon.set(n, []); exportVon.get(n).push(f); }
  }
  const T = { verlauf: {}, rpc: {}, repo: {} }; const DATEI = {};
  const RETOUR = new Set(retourListe(ENDE));
  const RANG = { repo: 0, rpc: 1, verlauf: 2 };   // UN seul écrivain par Ablauf (pas de double signal) : dépôt, puis RPC, puis Verlauf
  for (const a of Object.keys(ENDE).sort()) {
    const g = G.get(ENDE[a]); if (!g || RETOUR.has(a)) continue;   // LOT 57 : une fin de retour ne lance rien
    const kandidaten = [];
    for (const s of schreiber(g)) {
      if ([...wer.get(s)].some((id) => id !== ENDE[a])) continue;   // pas exclusif
      const [art, name] = [s.slice(0, s.indexOf(":")), s.slice(s.indexOf(":") + 1)];
      if (art === "repo") { const fs_ = exportVon.get(name.split(".")[0]) || []; if (fs_.length !== 1) continue; }
      kandidaten.push([art, name]);
    }
    kandidaten.sort((x, y) => RANG[x[0]] - RANG[y[0]] || (x[1] < y[1] ? -1 : 1));
    if (!kandidaten.length) continue;
    const [art, name] = kandidaten[0];
    if (art === "repo") DATEI[name.split(".")[0]] = exportVon.get(name.split(".")[0])[0];
    (T[art][name] ||= []).push(a);
  }
  const z = (o) => Object.fromEntries(Object.keys(o).sort().map((k) => [k, [...new Set(o[k])].sort()]));
  const ablaeufe = new Set([...Object.values(T.verlauf), ...Object.values(T.rpc), ...Object.values(T.repo)].flat());
  const lader = Object.keys(DATEI).sort().map((n) => `  ${n}: () => import("${path.posix.relative("src/lib/vernetzung", DATEI[n]).replace(/^(?!\.)/, "./")}"),`).join("\n");
  return `// GÉNÉRÉ par scripts/vernetzung/pont-bauen.mjs — ne pas modifier à la main.
// LOT 56 · le pont : ${ablaeufe.size} Abläufe (sur ${Object.keys(ENDE).length} qui ont une suite) dont la fin faite à la main est reconnue
// à un point de passage unique (Verlauf ${Object.keys(T.verlauf).length}, RPC ${Object.keys(T.rpc).length}, dépôts ${Object.keys(T.repo).length}).
export const PONT_VERLAUF = Object.freeze(${JSON.stringify(z(T.verlauf))});
export const PONT_RPC = Object.freeze(${JSON.stringify(z(T.rpc))});
export const PONT_REPO = Object.freeze(${JSON.stringify(z(T.repo))});
/** Les modules qui exportent les dépôts du pont (chargés seulement clé AN, à l'installation). */
/** LOT 57 : les Abläufe dont la « fin » du catalogue est un pas de retour — jamais de suite (liste pour le catalogue D1). */
export const PONT_RETOUR = Object.freeze(${JSON.stringify([...RETOUR])});
export const PONT_LADER = Object.freeze({
${lader}
});
`;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const neu = await bauen();
  const alt = fs.existsSync(path.join(RACINE, GEN)) ? lies(GEN) : "";
  if (process.argv.includes("--check")) {
    if (alt !== neu) { console.error(`pont : ${GEN} n'est pas à jour (node scripts/vernetzung/pont-bauen.mjs)`); process.exit(1); }
    console.log("pont : à jour");
  } else { fs.writeFileSync(path.join(RACINE, GEN), neu); console.log(`pont : ${GEN} écrit`); }
}
