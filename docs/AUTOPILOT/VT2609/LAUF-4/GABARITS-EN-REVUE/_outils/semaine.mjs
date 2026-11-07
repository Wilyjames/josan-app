// node semaine.mjs <tor>... : le jour où le geste est joué tombe-t-il dans la semaine que porte eingabe.tag ?
import { pathToFileURL } from "node:url";
const R = process.cwd();
const { liesDrehbuch, DREHBUCH_DIR } = await import(pathToFileURL(`${R}/scripts/v10/lauf4/geste-schema.mjs`).href);
const { gesten } = liesDrehbuch(DREHBUCH_DIR);
const dans = (tag, jour) => {
  const m = /^(\d{2})\.(\d{2})-(\d{2})\.(\d{2})\.(\d{2})$/.exec(String(tag || ""));
  if (!m) return null;
  const an = 2000 + Number(m[5]);
  const bis = new Date(Date.UTC(an, Number(m[4]) - 1, Number(m[3])));
  // le début peut être l'année précédente (chevauchement de décembre)
  let von = new Date(Date.UTC(an, Number(m[2]) - 1, Number(m[1])));
  if (von > bis) von = new Date(Date.UTC(an - 1, Number(m[2]) - 1, Number(m[1])));
  const d = new Date(`${jour}T00:00:00Z`);
  return d >= von && d <= bis;
};
for (const tor of process.argv.slice(2)) {
  console.log(`### ${tor}`);
  for (const g of gesten.filter((x) => x.tor === tor)) {
    const tag = g.eingabe && (g.eingabe.tag || g.eingabe.woche);
    if (!tag) continue;
    const jour = String(g.id).slice(0, 10);
    const r = dans(tag, jour);
    console.log(`  ${r === null ? "?" : r ? "OK " : "ÉCART"} joué ${jour} · semaine « ${tag} » · ${g.id.slice(11, 60)}`);
  }
}
