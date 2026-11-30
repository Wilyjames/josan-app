// ============================================================
//  NETZ ÉTAPE 3 — génère src/lib/zwilling/katalogModelle.gen.json : l'INSTANTANÉ des 48 Abläufe modèles de la
//  prod (export lecture seule du 28.11, `travail/M8/ablaeufe/ablaeufe-prod-20261128.json` sur le bus) réduit à
//  ce que le catalogue unifié lit : ids, version, marque « Ergänzung zur Kette », et par étape { nr, funktion_id,
//  frist_werktage } ; les 17 fonctions { id, abteilung }. AUCUN titre, aucun nom, aucune donnée de paie.
//  Le fichier d'export est PASSÉ en argument (il ne vit pas dans le dépôt) ; rien n'est lu au réseau.
//    node scripts/netz-katalog-generieren.mjs <export.json>            → écrit l'instantané
//    node scripts/netz-katalog-generieren.mjs <export.json> --pruefen  → code 1 si l'instantané est périmé
// ============================================================
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const ZIEL = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "src", "lib", "zwilling", "katalogModelle.gen.json");
const ERGAENZUNG = "Ergänzung zur Kette";

export function katalogModelleInhalt(roh) {
  const sha = crypto.createHash("sha256").update(roh).digest("hex");
  const d = JSON.parse(roh);
  const modelle = [...d.ablaeufe].sort((a, b) => a.id.localeCompare(b.id)).map((a) => ({
    id: a.id, version: a.version, archiviert: !!a.archiviert, ergaenzung: String(a.name || "").includes(ERGAENZUNG),
    schritte: [...a.schritte].sort((x, y) => x.nr - y.nr)
      .map((s) => ({ nr: s.nr, funktion_id: s.funktion_id, frist_werktage: s.frist_werktage })),
  }));
  const funktionen = [...d.funktionen].sort((a, b) => a.position - b.position)
    .map((f) => ({ id: f.id, abteilung: f.abteilung || null }));
  return JSON.stringify({
    _quelle: "GÉNÉRÉ par scripts/netz-katalog-generieren.mjs depuis l'export prod lecture seule du 28.11 (ablaeufe-prod-20261128.json) — ids, fonctions et délais seulement ; ne pas éditer à la main",
    sha256: sha, modelle, funktionen,
  }, null, 2) + "\n";
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const quelle = process.argv.slice(2).find((a) => !a.startsWith("--"));
  if (!quelle) { console.error("usage : node scripts/netz-katalog-generieren.mjs <export.json> [--pruefen]"); process.exit(2); }
  const soll = katalogModelleInhalt(fs.readFileSync(quelle));
  if (process.argv.includes("--pruefen")) {
    const ist = fs.existsSync(ZIEL) ? fs.readFileSync(ZIEL, "utf8") : "";
    if (ist !== soll) { console.error("katalogModelle.gen.json périmé"); process.exit(1); }
    console.log("katalogModelle.gen.json à jour");
  } else { fs.writeFileSync(ZIEL, soll); console.log("écrit", path.relative(process.cwd(), ZIEL)); }
}
