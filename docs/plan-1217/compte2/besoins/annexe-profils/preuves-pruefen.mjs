// C2-ANNEXE-PROFILS (lot interne I61, 19.12.2026) — contrôle des preuves de ANNEXE-PROFILS.md.
// Pour chaque preuve de preuves.json { fiche, key, klasse, beleg: "fichier:ligne", motiv } :
//   1. le fichier existe (chemin relatif au dépôt) et n'est PAS un fichier de paie (refusé sans être ouvert) ;
//   2. la ligne existe ;
//   3. la ligne contient le motif de garde, mot pour mot.
// Pour chaque preuve (A) : la fiche porte une ligne « **Profil** : … » qui cite ce fichier:ligne (patch 01 appliqué).
// Usage : node docs/plan-1217/compte2/besoins/annexe-profils/preuves-pruefen.mjs [--wurzel <dépôt>] [--ohne-fiche]
//   code 0 : toutes les preuves tiennent ; code 1 : liste des preuves cassées.
//   --ohne-fiche : ne contrôle pas les fiches (avant l'application du patch 01).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
const wi = args.indexOf("--wurzel");
const WURZEL = path.resolve(wi >= 0 ? args[wi + 1] : process.cwd());
const OHNE_FICHE = args.includes("--ohne-fiche");
const HIER = path.dirname(fileURLToPath(import.meta.url));

// paie : jamais ouverte (mêmes chemins que scripts/c2-fichen/pruefen.mjs, plus gehalt/abwesen)
export const LOHN_PFAD = /(^|\/)(lohn[^/]*|AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js)$|(^|\/)src\/modules\/lohn(\/|$)|(^|\/)docs\/schalter\/lohn-|gehalt/i;

export function pruefen(preuves, { wurzel = WURZEL, ohneFiche = false } = {}) {
  const fehler = []; const cache = new Map();
  const lies = (rel) => { if (!cache.has(rel)) cache.set(rel, fs.existsSync(path.join(wurzel, rel)) ? fs.readFileSync(path.join(wurzel, rel), "utf8").split("\n") : null); return cache.get(rel); };
  for (const p of preuves) {
    const k = p.beleg.lastIndexOf(":"); const datei = p.beleg.slice(0, k); const n = Number(p.beleg.slice(k + 1));
    if (LOHN_PFAD.test(datei)) { fehler.push(`${p.beleg} : fichier de paie — refusé, non ouvert`); continue; }
    const L = lies(datei);
    if (!L) { fehler.push(`${p.beleg} : fichier absent (${p.key})`); continue; }
    if (!Number.isInteger(n) || n < 1 || n > L.length) { fehler.push(`${p.beleg} : ligne absente (${L.length} lignes) (${p.key})`); continue; }
    if (!p.motiv || !L[n - 1].includes(p.motiv)) { fehler.push(`${p.beleg} : motif « ${p.motiv} » absent de la ligne (${p.key})`); continue; }
    if (p.klasse === "A" && !ohneFiche) {
      if (LOHN_PFAD.test(p.fiche)) { fehler.push(`${p.fiche} : fiche de paie — refusée`); continue; }
      const F = lies(path.join("docs/schalter", p.fiche));
      const profil = F && F.find((l) => /^\*\*Profil\*\* : /.test(l));
      if (!profil) fehler.push(`${p.fiche} : pas de ligne **Profil** (patch 01 non appliqué ?)`);
      else if (!profil.includes("`" + p.beleg + "`")) fehler.push(`${p.fiche} : la ligne **Profil** ne cite pas ${p.beleg}`);
    }
  }
  return fehler;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { preuves } = JSON.parse(fs.readFileSync(path.join(HIER, "preuves.json"), "utf8"));
  const fehler = pruefen(preuves, { ohneFiche: OHNE_FICHE });
  const z = (k) => new Set(preuves.filter((p) => p.klasse === k).map((p) => p.key)).size;
  if (fehler.length) { console.log(fehler.join("\n")); console.log(`FEHLER : ${fehler.length} preuve(s) cassée(s) sur ${preuves.length}`); process.exit(1); }
  console.log(`OK : ${preuves.length} preuves (A ${z("A")} clés, B ${z("B")} clés) — fichier:ligne présents, motif de garde trouvé${OHNE_FICHE ? "" : ", lignes Profil (A) citées"}`);
}
