// ============================================================
//  MESURE M4 (lot verif-anforderungen-2410) — LA PLANIFICATION EST-ELLE
//  SILENCIEUSE JUSQU'A L'APPUI SUR « PLAN SENDEN » ?
//
//  Exigence (planSenden.js l.5-11, 1er ordre du 24.10) : « le einsatzleiter
//  doit pouvoir modifier son plan confortablement... et quand il finit il
//  clique sur ce bouton et tout le monde recoit le planning. »
//
//  DEUX LECTURES, AUCUNE CORRECTION :
//   A. les gestes d'ECRITURE DU PLAN qui appellent encore `melde(
//      schichtZuweisungNotif(...))` — comptes dans la source de App.jsx ;
//   B. ce que la SEULE digue (le filtre de `melde`, App.jsx:8904, juge
//      `schichtFreigegeben`) laisse passer, selon la semaine.
// ============================================================
import { readFileSync } from "node:fs";
import { schichtFreigegeben } from "../../src/modules/einsatzsteuerung/planSenden.js";

const APP = readFileSync("src/legacy/App.jsx", "utf8");
const zeilen = APP.split("\n");

// --- A. les gestes qui sonnent a l'ecriture du plan ---
const gestes = [];
zeilen.forEach((l, i) => {
  if (l.includes("melde(") && l.includes("schichtZuweisungNotif(")) gestes.push(i + 1);
});
console.log(`A. gestes d'ecriture du plan qui appellent melde(schichtZuweisungNotif) : ${gestes.length}`);
console.log(`   App.jsx lignes : ${gestes.join(", ")}`);
const still = (APP.match(/zuweisungStill|planStille/g) || []).length;
console.log(`   occurrences de zuweisungStill / planStille dans App.jsx : ${still}`);

// --- B. la digue de melde (App.jsx:8904) ---
const digue = zeilen.findIndex((l) => l.includes("schichtFreigegeben({tag:w2.tag"));
console.log(`\nB. la digue : App.jsx:${digue + 1} — elle juge par schichtFreigegeben, SANS argument \`heute\``);

const CAS = [
  { nom: "semaine EN COURS (lundi de Berlin deja passe)", monday: "2026-10-18T22:00:00.000Z", heute: "2026-10-21" },
  { nom: "semaine A VENIR, format production, le DIMANCHE", monday: "2026-10-25T23:00:00.000Z", heute: "2026-10-25" },
  { nom: "semaine A VENIR, format production, le SAMEDI", monday: "2026-10-25T23:00:00.000Z", heute: "2026-10-24" },
];
let passe = 0;
for (const c of CAS) {
  const r = schichtFreigegeben({ tag: "KW", monday: c.monday, name: "Anna Muster", waState: {}, heute: c.heute });
  if (r) passe += 1;
  console.log(`   ${r ? "PASSE " : "RETENU"}  ${c.nom}  (heute=${c.heute})`);
}
console.log(`\nM4 : ${gestes.length} gestes de planification sonnent toujours a l'ecriture ;`);
console.log(`     la digue en retient ${CAS.length - passe} cas sur ${CAS.length} — elle en laisse PASSER ${passe},`);
console.log(`     dont la semaine EN COURS (aucun envoi exige) et le dimanche d'avant la semaine a venir.`);
process.exit(passe > 1 || still === 0 ? 1 : 0);
