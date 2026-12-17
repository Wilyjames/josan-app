// ============================================================
//  DISSECTION-1 · inventaire des appels d'écriture (lecture du code réel).
//
//  Rend, pour le périmètre D1, CHAQUE ligne de code qui écrit ou appelle
//  un écrivain, trouvée par grep (familles ci-dessous). Le banc
//  tests/ablaeufe-1216/d1-dissection.test.js exige que chacune de ces
//  lignes figure dans D1.json (gestes[].appels, gestes[].signaux[].ou,
//  techniques[].appels ou nonEcritures[].appels). Rien ne doit manquer.
//
//  Usage : node docs/ablaeufe-1216/dissection/d1-inventar.mjs [--json]
//  Ne lit PAS la paie (lohn*, AbwesenheitenView.jsx) : exclue du périmètre.
// ============================================================
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

export const PERIMETRE = [
  "src/legacy/App.jsx", "src/lib/befehle.js", "src/lib/befehle.metier.js",
  ...["einsatzsteuerung", "wochenplan", "dispoteam", "koordination", "bestaetigung",
    "durchfuehrung", "abwesenheit", "ma", "ma-design", "ma-profil", "ma-einreichen",
    "ma-suche", "maHeute", "maB3", "maDesign2", "maTeamB1", "maTeamB2", "maTabbar",
    "maTabbarB2"].map((m) => `src/modules/${m}/`),
];

const HORS = /(\.test\.|\.spec\.|__tests__|__mocks__|AbwesenheitenView\.jsx|(^|\/)lohn[^/]*$|\/lohn\/)/;

export function dateien() {
  const out = execFileSync("git", ["ls-files", ...PERIMETRE], { cwd: RACINE, encoding: "utf8" });
  return out.split("\n").filter((f) => f && /\.(m?js|jsx|ts|tsx)$/.test(f) && !HORS.test(f)).sort();
}

// Lecteurs connus des repositories hors périmètre : un appel `xRepository.liste(` ne
// change rien. Tout autre verbe est compté comme écrivain jusqu'à preuve du contraire
// (la preuve se range dans nonEcritures avec sa raison).
export const LESE_VERBEN = new Set(["liste", "list", "lesen", "uebersicht", "readWeek",
  "listWeeks", "leitstand", "istGeschlossen", "praesenzLesen", "tankbelegZuordnungList",
  "alle", "lesungen", "dossierStand", "fuerMitarbeiter", "offeneFaelleAlle", "meldungenVomTyp"]);

// Setters de App.jsx qui écrivent (définitions l. 1949-2433 : spiegelSchreiben/sSet/
// repository). La paie (setLohn, setLohnAb, setLohnSatz, setMaZusatz) n'est pas lue.
export const APP_SCHREIBER = ["setAntraege", "setHinweise", "setConf", "setMsgs", "setFin",
  "setFuelwk", "setAbschluss", "setQualis", "setRechnreg", "setLnState", "setIst", "setVerf",
  "setPsaq", "setAnwesen", "setDispoProfiles", "setDispoMsgs", "setShowroom", "persistAll",
  "updateWeek", "saveWeekDebounced", "setStammdaten", "updMe", "saveFile", "dateiEntfernen",
  "setMsgsSicht", "mutStumm"];

export const BEFEHLE_METIER = ["schichtAendern", "durchfuehrungAbschliessen",
  "fahrgemeinschaftBestaetigen", "tankAnfrageEinreichen", "materialAusgeben",
  "unterkunftZuordnen", "nachtragEinreichen", "kostenZuordnen", "entscheidungUmsetzen",
  "fahrgemeinschaftAblehnen"];

const FAMILIEN = [
  ["kv", /\bsSet\(|\bsEntfernen\(|\bsSeriell\(|\bdualSchreiben\(|window\.storage\.(set|delete|remove)\(/],
  ["supabase", /\.rpc\(|\.insert\(|\.update\(|\.upsert\(|functions\.invoke\(|auth\.updateUser\(/],
  ["delete", /\.delete\(/],
  ["reseau", /\bfetch\(/],
  ["navigateur", /(localStorage|sessionStorage)\.(setItem|removeItem|clear)\(|indexedDB\.open\(/],
  ["befehl", /\bbefehlDefinieren\(/],
];

export function inventar() {
  const treffer = [];
  const appRe = new RegExp(`(?<![\\w.])(${APP_SCHREIBER.join("|")})\\(`);
  const befRe = new RegExp(`(?<![\\w.])(${BEFEHLE_METIER.join("|")})\\(`);
  const repoRe = /\b[a-zA-Z]+(Repository|Repo)\.([a-zA-Z]+)\(/g;
  for (const f of dateien()) {
    const zeilen = readFileSync(path.join(RACINE, f), "utf8").split("\n");
    zeilen.forEach((z, i) => {
      const fam = [];
      for (const [n, re] of FAMILIEN) if (re.test(z)) fam.push(n);
      if (f === "src/legacy/App.jsx" && appRe.test(z)) fam.push("app-setter");
      if (befRe.test(z) && !/befehlDefinieren\(/.test(z)) fam.push("befehl-aufruf");
      for (const m of z.matchAll(repoRe)) if (!LESE_VERBEN.has(m[2])) { fam.push("repository"); break; }
      if (fam.length) treffer.push({ ort: `${f}:${i + 1}`, familien: [...new Set(fam)], code: z.trim().slice(0, 160) });
    });
  }
  return treffer;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const t = inventar();
  if (process.argv.includes("--json")) console.log(JSON.stringify(t, null, 1));
  else { for (const x of t) console.log(`${x.ort}\t${x.familien.join(",")}\t${x.code}`); console.error(`${t.length} Treffer`); }
}
