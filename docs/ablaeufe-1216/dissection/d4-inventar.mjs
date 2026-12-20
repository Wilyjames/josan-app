// ============================================================
//  DISSECTION-4 · inventaire des appels d'écriture (lecture du code réel).
//
//  Rend, pour le périmètre D4, CHAQUE ligne de code qui écrit ou appelle
//  un écrivain, trouvée par grep (familles ci-dessous). Le banc
//  tests/ablaeufe-1216/d4-dissection.test.js exige que chacune de ces
//  lignes figure dans D4.json (gestes[].appels, gestes[].signaux[].ou,
//  techniques[].appels ou nonEcritures[].appels). Rien ne doit manquer.
//
//  Usage : node docs/ablaeufe-1216/dissection/d4-inventar.mjs [--json]
//  Ne lit PAS la paie (lohn*, Lohn*, AbwesenheitenView.jsx, /lohn/) : exclue.
// ============================================================
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

export const MODULE = ["verwaltung", "statistik", "notifications", "chat", "datencenter", "dateien",
  "antraege", "smart", "audit", "todo", "verlauf", "stammdaten", "arbeitsunfall", "anforderungen",
  "pflichten", "papierkorb", "postfachDomaenen", "zeitbefund", "zeitMeldung", "rechte", "konto",
  "mitteilungen", "assistent", "rueckgaengig", "suche", "navigation", "pwa", "tutorial",
  "tutorial-integriert", "demo", "schale", "phasec", "abschluss", "gemeinsam", "kennzahlenSchirm",
  "cockpitMetier"];
export const PERIMETRE = MODULE.map((m) => `src/modules/${m}/`);

export const HORS = /(\.test\.|\.spec\.|__tests__|__mocks__|AbwesenheitenView\.jsx|(^|\/)[lL]ohn[^/]*$|\/lohn\/)/;

export function dateien() {
  const out = execFileSync("git", ["ls-files", ...PERIMETRE], { cwd: RACINE, encoding: "utf8" });
  return out.split("\n").filter((f) => f && /\.(m?js|jsx|ts|tsx)$/.test(f) && !HORS.test(f)).sort();
}
export function pausiert() {   // fichiers de paie présents dans le périmètre : notés « exclus (paie) », jamais ouverts
  const out = execFileSync("git", ["ls-files", ...PERIMETRE], { cwd: RACINE, encoding: "utf8" });
  return out.split("\n").filter((f) => f && /\.(m?js|jsx|ts|tsx)$/.test(f) && !/(\.test\.|\.spec\.|__tests__|__mocks__)/.test(f) && HORS.test(f)).sort();
}

// Verbes de repository qui LISENT : un appel `xRepository.liste(` ne change rien.
// Tout autre verbe compte comme écrivain jusqu'à preuve du contraire (preuve rangée
// dans nonEcritures avec sa raison).
export const LESE_VERBEN = new Set(["liste", "list", "lesen", "uebersicht", "readWeek", "listWeeks",
  "leitstand", "istGeschlossen", "praesenzLesen", "alle", "lesungen", "dossierStand", "fuerMitarbeiter",
  "offeneFaelleAlle", "meldungenVomTyp", "quellen", "zeiger", "statusList", "abteilungPosteingang",
  "nachtraege", "regardJe", "lohnabzuege", "get", "laden", "lade", "holen", "hole", "suche", "suchen"]);

const FAMILIEN = [
  ["kv", /\bsSet\(|\bsEntfernen\(|\bsSeriell\(|\bdualSchreiben\(|\bkvSetzen\(|\bsetKv\(|window\.storage\.(set|delete|remove)\(/],
  ["supabase", /\.rpc\(|\.insert\(|\.update\(|\.upsert\(|functions\.invoke\(|auth\.(updateUser|signOut|signInWith\w*|signUp|resetPasswordForEmail)\(|\.upload\(/],
  ["delete", /\.delete\(/],
  ["table", /(?<![A-Za-z])\.from\(\s*["'`]/],
  ["reseau", /\bfetch\(/],
  ["navigateur", /(localStorage|sessionStorage)\.(setItem|removeItem|clear)\(|indexedDB\.(open|deleteDatabase)\(/],
  ["befehl", /\bbefehlDefinieren\(|\bauftragAusfuehren\(|\bbefehlAusfuehren\(/],
  ["verbe", /(?<![A-Za-z])(schreiben|speichern|[a-z]\w*(?<!darf\w*)(Schreiben|Speichern)|onSave|useMutation|mutate)\(/],
];

export function inventar() {
  const treffer = [];
  const repoRe = /\b[a-zA-Z]+(Repository|Repo)\.([a-zA-Z]+)\(/g;
  for (const f of dateien()) {
    const zeilen = readFileSync(path.join(RACINE, f), "utf8").split("\n");
    zeilen.forEach((z, i) => {
      const fam = [];
      for (const [n, re] of FAMILIEN) if (re.test(z)) fam.push(n);
      for (const m of z.matchAll(repoRe)) if (!LESE_VERBEN.has(m[2])) { fam.push("repository"); break; }
      if (fam.length) treffer.push({ ort: `${f}:${i + 1}`, familien: [...new Set(fam)], code: z.trim().slice(0, 160) });
    });
  }
  return treffer;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const t = inventar();
  if (process.argv.includes("--json")) console.log(JSON.stringify(t, null, 1));
  else { for (const x of t) console.log(`${x.ort}\t${x.familien.join(",")}\t${x.code}`); console.error(`${t.length} Treffer ; ${dateien().length} fichiers ; paie exclue : ${pausiert().length}`); }
}
