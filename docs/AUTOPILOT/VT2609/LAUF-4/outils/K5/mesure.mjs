// K5 · mesures pour le compte rendu : gestes structurés par jour et par profil,
// portes appelées, gestes non jouables, gestes sans porte.
import { readFileSync } from "node:fs";
import { join } from "node:path";
const REPO = process.argv[2];
const DIR = join(REPO, "docs/AUTOPILOT/VT2609/LAUF-4/drehbuch");
const TAGE = ["2026-11-26", "2026-11-27", "2026-11-28", "2026-11-29", "2026-11-30", "2026-12-01", "2026-12-02"];
const PROF = ["master", "gf", "teamleiter", "einsatzleiter", "lohn", "verwaltung", "material", "fuhrpark", "kraftstoff", "unterkunft", "fahrgemeinschaft", "statistiker", "lnb", "projektmanager", "qm", "mitarbeiter"];
const Q = JSON.parse(readFileSync(join(REPO, "docs/AUTOPILOT/VT2609/DREHBUCH-14-TAGE.json"), "utf8"));
const GS = JSON.parse(readFileSync(join(REPO, "src/diagnose/gate-sweep.json"), "utf8"));
const SW = new Map(GS.tore.map((t) => [t.porte, t]));
const alle = [];
const tab = {};
for (const t of TAGE) {
  const g = JSON.parse(readFileSync(join(DIR, `${t}.v3.json`), "utf8")).gesten;
  alle.push(...g);
  tab[t] = {};
  for (const x of g) tab[t][x.akteur.profil] = (tab[t][x.akteur.profil] || 0) + 1;
}
const out = [];
out.push(`| Profil | ${TAGE.map((t) => t.slice(8, 10) + "." + t.slice(5, 7)).join(" | ")} | Total |`);
out.push(`|---|${TAGE.map(() => "---:").join("|")}|---:|`);
for (const p of PROF) {
  const z = TAGE.map((t) => tab[t][p] || 0);
  out.push(`| ${p} | ${z.join(" | ")} | ${z.reduce((a, b) => a + b, 0)} |`);
}
const sum = TAGE.map((t) => Object.values(tab[t]).reduce((a, b) => a + b, 0));
out.push(`| **Total** | ${sum.join(" | ")} | ${sum.reduce((a, b) => a + b, 0)} |`);
console.log(out.join("\n"));
// prose par jour
const prosa = TAGE.map((t) => { const d = Q.tage.find((x) => x.datum === t); return Object.values(d.profile).reduce((a, l) => a + l.length, 0); });
console.log("\nprose par jour", prosa.join(", "), "=", prosa.reduce((a, b) => a + b, 0));
// portes
const tore = new Map();
let lesen = 0, hors = 0, imSweep = 0;
for (const g of alle) {
  if (g.tor === null) { lesen++; continue; }
  if (g.torImSweep === false) hors++; else imSweep++;
  tore.set(g.tor, (tore.get(g.tor) || 0) + 1);
}
console.log(`\nportes : ${imSweep} gestes sur une porte du Sweep, ${hors} sur une écriture hors Sweep, ${lesen} lectures ; ${tore.size} portes distinctes`);
const schreib = [...tore.keys()].filter((t) => SW.has(t) && SW.get(t).schreibend).length;
console.log(`portes distinctes du Sweep : ${[...tore.keys()].filter((t) => SW.has(t)).length} (dont ${schreib} d'écriture sur 502)`);
const lst = [...tore.entries()].sort((a, b) => b[1] - a[1]);
console.log(lst.map(([t, n]) => `${t} ${n}${SW.has(t) ? "" : " (hors Sweep)"}`).join("\n"));
const nb = alle.filter((g) => g.banc && g.banc.spielbar === false);
const ne = alle.filter((g) => g.ecran && g.ecran.spielbar === false);
console.log(`\nnon jouables : banc ${nb.length}, écran ${ne.length}`);
const introuvable = alle.filter((g) => [g.banc, g.ecran].some((s) => s && s.spielbar === false && /introuvable/i.test(s.motif || "")));
console.log(`porte introuvable : ${introuvable.length}`);
for (const g of introuvable) console.log(`  ${g.herkunft} · ${g.id} · ${(g.banc && g.banc.motif) || (g.ecran && g.ecran.motif)}`);
const refus = alle.filter((g) => g.erwartet && g.erwartet.ergebnis === "refus").length;
console.log(`refus attendus : ${refus}`);
const ketten = {};
for (const g of alle) if (g.kette) ketten[g.kette] = (ketten[g.kette] || 0) + 1;
console.log("chaînes :", JSON.stringify(ketten));
const kon = {};
for (const g of alle) for (const k of g.kontrollen || []) kon[k] = (kon[k] || 0) + 1;
console.log("contrôles :", JSON.stringify(kon));
const deckt = new Set(alle.flatMap((g) => g.deckt || []));
const fn = [...deckt].filter((d) => d.startsWith("funktion:")).length;
const tor = [...deckt].filter((d) => d.startsWith("tor:")).length;
console.log(`deckt distincts : ${deckt.size} (funktion ${fn}, tor ${tor})`);
