// D1 · LECTURE COMPLÉMENTAIRE (18.12, ordre COORD) — fusionne le registre de lecture de D1 (registre-lecture-d1.json, figé)
// avec les registres complémentaires d1-nachlesen-1218-*.json (un par lecteur : -app = V2 pour App.jsx et NachweisPanel,
// -mz = V2-MZ pour les fichiers jamais lus), et calcule les manques qui restent.
// Forme d'un registre complémentaire : { fichiers: { "<chemin>": { lignes, tranches: [[debut, fin, constat], ...] } } } ;
// une plage de paie n'est pas lue : sa tranche dit « paie : B — non lue … ». D1.json n'est pas touché.
//   node docs/ablaeufe-1216/dissection/d1-nachlesen.mjs          → affiche les manques restants
//   node docs/ablaeufe-1216/dissection/d1-nachlesen.mjs --reste  → réécrit d1-reste.json.registre = ces manques (seule voie)
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dateien } from "./d1-inventar.mjs";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const RACINE = path.resolve(HIER, "../../..");
const lies = (p) => JSON.parse(readFileSync(p, "utf8"));

export const NACHLESEN = () => readdirSync(HIER).filter((f) => /^d1-nachlesen-1218-[a-z]+\.json$/.test(f)).sort();

// V2-MZ (18.12, ordre COORD) : un registre complémentaire ne porte JAMAIS un fichier de paie (non ouvert : il reste au
// RESTE avec « paie : B ») — la fusion refuse ; et --reste refuse un manque NOUVEAU (absent du RESTE figé actuel).
export const PAIE = /(^|\/)lohn[^/]*$|\/lohn\/|lohnsaetze|AbwesenheitenView\.jsx$|(^|\/)woche\.js$|vertretungQuelle\.js$|lohnPruefung\.js$/;
export function paieFichiers() {
  const out = [];
  for (const n of NACHLESEN()) for (const f of Object.keys(lies(path.join(HIER, n)).fichiers || {})) if (PAIE.test(f)) out.push(`${n} : ${f}`);
  return out;
}

/** Le registre de D1 + les registres complémentaires : tranches mises bout à bout, `lignes` = celui du complément s'il le dit. */
export function registreFusion() {
  const paie = paieFichiers(); if (paie.length) throw new Error(`fichier de paie dans un registre complémentaire (paie : B) : ${paie.join(" ; ")}`);
  const R = structuredClone(lies(path.join(HIER, "registre-lecture-d1.json")).fichiers);
  for (const n of NACHLESEN()) for (const [f, e] of Object.entries(lies(path.join(HIER, n)).fichiers || {})) {
    const z = R[f] || (R[f] = { lignes: e.lignes, tranches: [] });
    if (Number.isInteger(e.lignes)) z.lignes = e.lignes;
    z.tranches = [...z.tranches, ...(e.tranches || [])];
  }
  return R;
}

/** Les manques du registre fusionné, dans la forme du banc d1-dissection (même texte, même ordre). */
export function manques() {
  const R = registreFusion(); const fautes = [];
  for (const f of dateien()) {
    const s = readFileSync(path.join(RACINE, f), "utf8"); const n = s.split("\n").length - (s.endsWith("\n") ? 1 : 0);
    const e = R[f]; if (!e) { fautes.push(`${f} absent`); continue; }
    if (e.lignes !== n) fautes.push(`${f} lignes ${e.lignes} ≠ ${n}`);
    let att = 1;
    for (const [d, fin, c] of [...e.tranches].sort((a, b) => a[0] - b[0])) {
      if (d > att) fautes.push(`${f} ${att}-${d - 1} sautées`);
      if (!c || String(c).trim().length < 12 || /^(ok|rien|idem|r\.a\.s\.?|-)$/i.test(String(c).trim())) fautes.push(`${f} ${d}-${fin} sans constat`);
      att = Math.max(att, fin + 1);
    }
    if (att <= n) fautes.push(`${f} ${att}-${n} sautées`);
  }
  return fautes;
}

/** Les plages marquées paie (non lues) : comptées à part, jamais présentées comme lues. */
export function paieNonLue() {
  const out = [];
  for (const n of NACHLESEN()) for (const [f, e] of Object.entries(lies(path.join(HIER, n)).fichiers || {}))
    for (const [d, fin, c] of e.tranches || []) if (/^paie : B/.test(String(c))) out.push(`${f} ${d}-${fin}`);
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const m = manques();
  if (process.argv.includes("--reste")) {
    const p = path.join(HIER, "d1-reste.json"); const raw = readFileSync(p, "utf8"); const j = JSON.parse(raw);
    // Un trou « sautées » qui RÉTRÉCIT (contenu dans un trou du RESTE, même fichier) n'est pas nouveau : c'est la lecture qui avance.
    const plage = (x) => { const r = /^(.*) (\d+)-(\d+) sautées$/.exec(x); return r ? { f: r[1], a: +r[2], b: +r[3] } : null; };
    const dedans = (x) => { const p = plage(x); return !!p && (j.registre || []).some((y) => { const q = plage(y); return q && q.f === p.f && q.a <= p.a && p.b <= q.b; }); };
    const neu = m.filter((x) => !(j.registre || []).includes(x) && !dedans(x));
    if (neu.length) { console.error(`manque(s) NOUVEAU(X), absent(s) du RESTE figé — rien n'est écrit :\n${neu.join("\n")}`); process.exit(1); }
    j.registre = m; writeFileSync(p, JSON.stringify(j, null, 1) + "\n");
    console.log(`d1-reste.json : registre = ${m.length} manque(s)`);
  } else { for (const x of m) console.log(x); console.log(`${m.length} manque(s) ; paie non lue : ${paieNonLue().length} plage(s)`); }
}
