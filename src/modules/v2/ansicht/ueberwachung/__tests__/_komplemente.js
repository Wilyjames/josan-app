// ============================================================
//  K-R8 (compte 3, 19.12.2026) — outil des bancs « code d'avant sans sha figé » (réserve A6, 13:14Z).
//  Une liste FERMÉE de compléments [aujourd'hui, avant] décrit TOUT ce que le lot change dans un fichier existant.
//  ① vorher() : le code d'avant = aujourd'hui moins la liste (chaque complément EXACTEMENT une fois).
//  ② diffFremd() : chaque ligne ajoutée ou retirée de `git diff <merge-base HEAD et l'essai> -- <fichier>` doit être un
//     complément connu ; une ligne hors liste (ex. ajoutée en fin de fichier) est rendue comme « fremd ».
//  La réf de l'essai est CALCULÉE à partir du NOM de la branche (jamais un sha) ; absente → null, et le banc dit NON PROUVÉ.
// ============================================================
import { execFileSync } from "node:child_process";

export const ESSAI_REF = "origin/reprise/pose-1218-n-essai";
const ohneNl = (s) => (s.endsWith("\n") ? s.slice(0, -1) : s);

export function vorher(text, liste, name = "?") {
  let t = text;
  for (const [neu, alt] of liste) {
    const n = t.split(neu).length - 1;
    if (n !== 1) throw new Error(`${name} : complément trouvé ${n} fois (attendu 1) : ${neu.slice(0, 60)}`);
    t = t.replace(neu, () => alt);
  }
  return t;
}

// une ligne d'aujourd'hui → la même ligne avant (les compléments qu'elle porte retirés) ; "" = ligne entière ajoutée par le lot
function zeileVorher(zeile, liste) {
  let z = zeile;
  for (const [neu, alt] of liste) { const n = ohneNl(neu); if (z.includes(n)) z = z.replace(n, () => ohneNl(alt)); }
  return z;
}

export function diffFremd(diff, liste) {
  const plus = [], minus = [];
  for (const l of String(diff).split("\n")) {
    if (l.startsWith("+++") || l.startsWith("---")) continue;
    if (l.startsWith("+")) plus.push(l.slice(1));
    else if (l.startsWith("-")) minus.push(l.slice(1));
  }
  const fremd = [], erwartet = [];
  for (const L of plus) {
    if (!liste.some(([neu]) => ohneNl(neu) && L.includes(ohneNl(neu)))) { fremd.push(`+ ${L}`); continue; }
    const v = zeileVorher(L, liste);
    if (v !== "") erwartet.push(v);
  }
  for (const M of minus) { const i = erwartet.indexOf(M); if (i < 0) fremd.push(`- ${M}`); else erwartet.splice(i, 1); }
  for (const r of erwartet) fremd.push(`(ligne d'avant absente) ${r}`);
  return fremd;
}

// diff du fichier depuis le point de départ commun avec l'essai (arbre de travail compris) ; null si la réf est absente
export function essaiDiff(wurzel, datei) {
  const opt = { cwd: wurzel, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] };
  let mb;
  try {
    execFileSync("git", ["rev-parse", "--verify", "-q", `${ESSAI_REF}^{commit}`], opt);
    mb = execFileSync("git", ["merge-base", "HEAD", ESSAI_REF], opt).trim();
  } catch { return null; }
  return execFileSync("git", ["diff", "--no-color", "-U0", mb, "--", datei], { ...opt, maxBuffer: 1 << 26 });
}
