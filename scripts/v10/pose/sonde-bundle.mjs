// LECTURE SEULE : un monde sert-il MON build du train 17, et ce build porte-t-il
// les deux familles de marqueurs du train ? La reference n est pas ecrite en dur : elle est LUE
// dans dist/ de l arbre de pose a l instant du controle, morceau par morceau.
// Usage : node sonde-bundle-train9.mjs staging|produktion|beide
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
const ARBRE = "C:/Users/wilfr/AppData/Local/Temp/josan-train2";
const MONDES = {
  staging: "https://josan-app-staging.josan-cockpit.workers.dev",
  produktion: "https://josan-cockpit.de",
};
const quels = !process.argv[2] || process.argv[2] === "beide" ? Object.keys(MONDES) : [process.argv[2]];
for (const q of quels) if (!MONDES[q]) throw new Error(`monde inconnu : ${q}`);

// LES MARQUEURS DU TRAIN 11. Deux familles, et la seconde est la raison d etre
// de cette sonde ce soir : elle prouve que la FUSION n a pas perdu les sept
// commits que la fenetre KW44 avait deja poses en production.
const MARQUEURS = [
  //  les trains precedents
  "Alle Eingeplanten haben den Plan erhalten",
  "Die Kaskade hat die Tabellen erreicht: ",
  "Für dich liegt ein Übergabeprotokoll im Fahrzeugpostfach",
  "Faits et décision",
  "Von diesem Mitarbeiter liegt hier nichts Offenes.",
  //  LE TRAIN 17 : aucune phrase neuve, le changement est comportemental.
  //  On epingle des LITTERAUX de chaine — ils survivent au minifieur, pas les
  //  identifiants (lecon du train 14). A/B mesure : 0 avant la pose, >0 apres.
  "ukz-ent-", "ukv-neu-", "ukv-ende-", "ukz-neu-",
];

const dist = path.join(ARBRE, "dist", "assets");
const fichiers = fs.readdirSync(dist).filter((f) => f.endsWith(".js"));
// On ne devine aucun nom de morceau : on prend TOUS les .js servis et on cherche
// chaque marqueur la ou il vit en local. Un lot peut changer de morceau d un
// build a l autre, le role ne doit pas etre devine.
const local = new Map();
for (const f of fichiers) {
  const buf = fs.readFileSync(path.join(dist, f));
  local.set(f, { octets: buf.length, md5: createHash("md5").update(buf).digest("hex"), texte: buf.toString("utf8") });
}
const porteurs = new Map();
for (const m of MARQUEURS) {
  const ou = fichiers.filter((f) => local.get(f).texte.includes(m));
  if (!ou.length) throw new Error(`marqueur ABSENT du build LOCAL : « ${m} » — le build ne porte pas ce lot, rien a sonder`);
  porteurs.set(m, ou);
}
const CIBLES = [...new Set([...porteurs.values()].flat())].sort();
const entree = fichiers.filter((f) => /^index-[A-Za-z0-9_-]+\.js$/.test(f));
if (entree.length !== 1) throw new Error(`dist/ porte ${entree.length} morceaux d entree`);
if (!CIBLES.includes(entree[0])) CIBLES.push(entree[0]);
console.log(`build LOCAL : ${fichiers.length} morceaux .js, ${MARQUEURS.length}/${MARQUEURS.length} marqueurs presents.`);
console.log(`morceaux a controler sur le monde (${CIBLES.length}) :`);
for (const f of CIBLES) console.log(`   ${f}  ${local.get(f).octets} octets  md5 ${local.get(f).md5}`);

let rouges = 0;
for (const monde of quels) {
  const base = MONDES[monde];
  console.log(`\n=== ${monde} (${base}) ===`);
  try {
    const h = await fetch(`${base}/?x=${Date.now()}`, { headers: { "cache-control": "no-cache" }, signal: AbortSignal.timeout(30000) });
    const html = await h.text();
    const m = html.match(/assets\/(index-[A-Za-z0-9_-]+\.js)/);
    if (!m) { console.log(`ROUGE : index.html ${h.status} ne nomme aucun assets/index-*.js`); rouges++; continue; }
    if (m[1] !== entree[0]) { console.log(`ROUGE : index.html sert ${m[1]}, le build local est ${entree[0]}`); rouges++; continue; }
    console.log(`   index.html nomme bien ${m[1]}`);
    const servi = new Map();
    for (const f of CIBLES) {
      const r = await fetch(`${base}/assets/${f}`, { signal: AbortSignal.timeout(60000) });
      if (!r.ok) { console.log(`   ROUGE : ${f} repond ${r.status}`); rouges++; continue; }
      const buf = Buffer.from(await r.arrayBuffer());
      const md5 = createHash("md5").update(buf).digest("hex");
      const ok = buf.length === local.get(f).octets && md5 === local.get(f).md5;
      if (!ok) { rouges++; console.log(`   ${f} : ${buf.length} octets, md5 ${md5} : DIFFERENT du build local`); }
      else console.log(`   ${f} : CONFORME au build local`);
      servi.set(f, buf.toString("utf8"));
    }
    let manquants = 0;
    for (const [marqueur, ou] of porteurs) {
      const trouve = ou.filter((f) => servi.has(f) && servi.get(f).includes(marqueur));
      if (trouve.length !== ou.length) { manquants++; console.log(`   ROUGE marqueur « ${marqueur} » : attendu dans ${ou.join(", ")}, trouve dans ${trouve.join(", ") || "aucun"}`); }
    }
    if (manquants) rouges++;
    else console.log(`   les ${MARQUEURS.length} marqueurs du train 17 sont dans ce que ce monde SERT.`);
  } catch (e) { console.log(`ROUGE : ${String(e.message).slice(0, 160)}`); rouges++; }
}
console.log(rouges === 0 ? "\nVERT : chaque monde controle sert mon build du train 17, les deux familles de marqueurs compris." : `\nROUGE : ${rouges}`);
process.exit(rouges === 0 ? 0 : 1);
