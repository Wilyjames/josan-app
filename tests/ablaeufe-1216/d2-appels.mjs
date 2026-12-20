// DISSECTION-2 (16.12.2026) — l'extracteur canonique des appels d'écriture du
// périmètre D2. Il relit le code réel (git ls-files, hors tests) et rend chaque
// ligne qui contient un appel candidat à l'écriture : primitive KV (sSet,
// sEntfernen, dualSchreiben, sSeriell), Supabase (.rpc, rpc("…"), insert,
// upsert, update, delete(), upload, functions.invoke), plan (updateWeek,
// writeWeek*), journal (logEreignis), cloches (notificationsRepository.*) et
// tout appel de méthode d'un repository (xRepository.y / xRepo.y).
// Lecture seule : rien n'est écrit, rien n'est importé du code de l'app.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

export const PERIMETRE = ["tagesbericht", "projektierung", "projekte", "ln", "anschlaege", "bautagebuch", "dokumentation", "notation"]
  .map((m) => `src/modules/${m}/`);

export const MOTIF = /\bsSet\(|\bsEntfernen\(|\bdualSchreiben\(|\bsSeriell\(|\.rpc\(|\brpc\("|\.(?:insert|upsert)\(|\.update\((?!\))|\.delete\(\)|\.upload\(|functions\.invoke\(|\bupdateWeek\(|\bwriteWeek\w*\(|\blogEreignis\(|\b\w+(?:Repository|Repo)\.\w+\(/g;

export const EXCLUS_PAIE = ["src/modules/dokumentation/buecher/lohn.js", "src/modules/tagesbericht/vertretungQuelle.js"];   // 16.12 (Chefin) : vertretungQuelle.js rejoint la paie exclue, non ouvert

const estTest = (f) => /\.test\.|__tests__\/|\.spec\./.test(f);
const estCode = (f) => /\.(?:js|jsx|mjs|ts|tsx)$/.test(f);

export function fichiers(racine = process.cwd()) {
  const out = execFileSync("git", ["ls-files", ...PERIMETRE], { cwd: racine, encoding: "utf8" });
  return out.split("\n").filter((f) => f && estCode(f) && !estTest(f) && !EXCLUS_PAIE.includes(f)).sort();   // la paie exclue n'est jamais ouverte
}

/** [{ ref: "fichier:ligne", appels: ["sSet(", …] }] — les lignes de commentaire pur sont écartées. */
export function appels(racine = process.cwd()) {
  const res = [];
  for (const f of fichiers(racine)) {
    const lignes = readFileSync(`${racine}/${f}`, "utf8").split("\n");
    lignes.forEach((l, i) => {
      const t = l.trim();
      if (t.startsWith("//") || t.startsWith("*") || t.startsWith("/*")) return;
      const m = [...l.matchAll(MOTIF)].map((x) => x[0]);
      // définitions locales « function rpc(name… » : pas un appel
      const vrais = m.filter((x) => !(x === 'rpc("' && /function\s+rpc\(/.test(l)));
      if (vrais.length) res.push({ ref: `${f}:${i + 1}`, appels: [...new Set(vrais)] });
    });
  }
  return res;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const a = appels();
  if (process.argv[2] === "--json") console.log(JSON.stringify(a));
  else for (const x of a) console.log(`${x.ref}\t${x.appels.join(" ")}`);
}

/** Périmètre de lecture : tout fichier de code non-test, la paie exclue (non ouverte). */
export function fichiersLecture(racine = process.cwd()) {
  const out = execFileSync("git", ["ls-files", ...PERIMETRE], { cwd: racine, encoding: "utf8" });
  return out.split("\n").filter((f) => f && /\.(?:jsx?|mjs|cjs|ts|tsx|sql)$/.test(f) && !estTest(f) && !EXCLUS_PAIE.includes(f)).sort();
}
