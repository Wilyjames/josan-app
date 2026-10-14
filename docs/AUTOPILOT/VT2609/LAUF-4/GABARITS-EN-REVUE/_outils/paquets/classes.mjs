// LES TROIS CLASSES D'UNE PORTE, MESURÉES SUR LE SOCLE DU JOUR.
// A · LEVÉE : recette au registre, cause sans (iii/iv/v/vi), et aucune valeur interpolée n'est
//     encore une valeur de remplacement. La productrice écrit le gabarit.
// B · CANDIDATE MESURÉE : la recette bute sur une valeur de remplacement, MAIS l'eingabe porte
//     aujourd'hui une clef VISIBLE à l'écran (un nom, un libellé, une date) avec une valeur réelle.
//     C'est exactement ce qui a levé verwaltungRepository.dokumentWiederherstellen (mitarbeiterName)
//     et koordinationRepository.todoStatus (visée par le TEXTE). La productrice RELIT l'écran, puis
//     écrit le gabarit ou rend le motif. Une candidate n'est pas une promesse.
// C · BLOQUÉE : motif, pas d'attribution.
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
const R = process.cwd(); const S = process.argv[2];
const { liesDrehbuch } = await import(pathToFileURL(`${R}/scripts/v10/lauf4/geste-schema.mjs`).href);
const d = await liesDrehbuch();
const gestes = Array.isArray(d) ? d : (d.gestes || d.alle || Object.values(d).flat());
const REMPL = /^\s*[<{].*[>}]\s*$/;
const VISIBLE = /name|titel|label|bezeichn|text|nummer|kennzeichen|baustelle|monat|datum|tag$|typ|fname|wer|woche/i;
const parTor = new Map();
const plat = (o, p = "") => { const r = {}; for (const [k, v] of Object.entries(o || {})) { const c = p ? `${p}.${k}` : k; if (v && typeof v === "object" && !Array.isArray(v)) Object.assign(r, plat(v, c)); else r[c] = v; } return r; };
for (const g of gestes) { if (!g || !g.tor) continue; const e = plat(g.eingabe); const m = parTor.get(g.tor) || { reelles: new Set(), rempl: new Set() }; for (const [k, v] of Object.entries(e)) { if (typeof v === "string" && REMPL.test(v)) m.rempl.add(k); else if (v !== "" && v != null) m.reelles.add(k); } parTor.set(g.tor, m); }
const portes = JSON.parse(readFileSync(`${S}/levee2.json`, "utf8"));
const DUR = new Set(["iii", "v", "vi"]);
const out = portes.map((p) => {
  if (p.levee) return { ...p, classe: "A" };
  const L = (p.cause.match(/\b(i{1,3}|iv|v|vi)\b/g) || []);
  const m = parTor.get(p.tor) || { reelles: new Set(), rempl: new Set() };
  const visibles = [...m.reelles].filter((k) => VISIBLE.test(k) && !m.rempl.has(k));
  const bloquantDur = L.filter((l) => DUR.has(l));
  if (!bloquantDur.length && p.recette && visibles.length) {
    return { ...p, classe: "B", visibles, motif: `l'eingabe porte ${visibles.slice(0, 4).map((k) => "eingabe." + k).join(", ")} avec des valeurs réelles : relire l'écran et viser par là, sinon rendre le motif` };
  }
  return { ...p, classe: "C", visibles };
});
writeFileSync(`${S}/classes.json`, JSON.stringify(out, null, 1));
const c = {}; for (const o of out) c[o.classe] = (c[o.classe] || 0) + 1;
console.log(JSON.stringify(c), "total", out.length);
const parGC = {}; for (const o of out) { parGC[o.groupe] = parGC[o.groupe] || { A: 0, B: 0, C: 0 }; parGC[o.groupe][o.classe]++; }
for (const g of ["V", "IV", "II", "III", "I", "VI"]) console.log(`  ${g} : A ${parGC[g].A} · B ${parGC[g].B} · C ${parGC[g].C}`);
