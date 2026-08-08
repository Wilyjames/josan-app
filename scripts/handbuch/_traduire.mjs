// Sonde jetable : traduit les termes d'ecran allemands du contenu des notices
// vers les libelles francais de l'application.
//
// Trois precautions, sans quoi le resultat est du mauvais francais :
//  1. les termes les plus longs d'abord, sinon « Leistungsnachweise » serait
//     coupe par « Leistungsnachweis » ;
//  2. la casse : un nom allemand porte toujours une majuscule, un nom commun
//     francais non — sauf lorsqu'il designe un libelle d'ecran, c'est-a-dire
//     entre ** ** ou entre accents graves ;
//  3. l'article qui precede, dont le genre change avec le mot.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import CARTE from "./_carte.json.mjs";

const DIR = resolve(dirname(fileURLToPath(import.meta.url)), "inhalt");

// genre du terme francais, pour l'accord de l'article
const GENRE = {
  "Mission":"f","Missions":"fp","Chantier":"m","Chantiers":"mp","Collaborateur":"m","Collaborateurs":"mp",
  "Demande":"f","Demandes":"fp","Facture":"f","Factures":"fp","Justificatif":"m","Justificatifs":"mp",
  "Justificatif de prestation":"m","Justificatifs de prestation":"mp","Reçu de carburant":"m",
  "Reçus de carburant":"mp","Véhicule":"m","Véhicules":"mp","Matériel":"m","Carburant":"m",
  "Salaire":"m","Logement":"m","Logements":"mp","Covoiturage":"m","Case":"f","Cases":"fp",
  "Confirmation":"f","Confirmations":"fp","Clarification":"f","Clarifications":"fp","Historique":"m",
  "Planning semaine":"m","Centre de données":"m","Complément":"m","Compléments":"mp","Trajet":"m",
  "Trajets":"mp","Stock":"m","Compte":"m","Comptes":"mp","Événement":"m","Événements":"mp",
  "Arrêt maladie":"m","Congés":"mp","Formation":"f","Formations":"fp","Acompte":"m","Acomptes":"mp",
  "Rentabilité":"f","Réalisation":"f","Statistique":"f","Absences":"fp","Majoration":"f","Majorations":"fp",
};
const ART = {
  m:  { "le":"le","la":"le","l'":"l'","un":"un","une":"un","du":"du","de la":"du","ce":"ce","cette":"ce","cet":"cet" },
  f:  { "le":"la","la":"la","l'":"l'","un":"une","une":"une","du":"de la","de la":"de la","ce":"cette","cette":"cette","cet":"cette" },
  mp: { "les":"les","des":"des","ces":"ces" },
  fp: { "les":"les","des":"des","ces":"ces" },
};

const paires = Object.entries(CARTE).filter(([, v]) => v)
  .sort((a, b) => b[0].length - a[0].length);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// positions protegees : ** ** et ` ` designent un libelle d'ecran
function zonesLibelle(s) {
  const z = [];
  for (const re of [/\*\*[^*]+\*\*/g, /`[^`]+`/g])
    for (const m of s.matchAll(re)) z.push([m.index, m.index + m[0].length]);
  return z;
}

let totalRempl = 0;
for (const f of readdirSync(DIR)) {
  if (!f.endsWith(".mjs")) continue;
  const chemin = resolve(DIR, f);
  let s = readFileSync(chemin, "utf8");
  let n = 0;
  for (const [de, fr] of paires) {
    const re = new RegExp(`(^|[^\\wÀ-ÿ-])(${esc(de)})(?![\\wÀ-ÿ-])`, "g");
    s = s.replace(re, (tout, avant, terme, pos) => {
      const dansLibelle = zonesLibelle(s).some(([a, b]) => pos >= a && pos < b);
      let mot = dansLibelle ? fr : fr.charAt(0).toLowerCase() + fr.slice(1);
      n++;
      return avant + mot;
    });
  }
  // accord de l'article : « le mission » -> « la mission »
  for (const [fr, g] of Object.entries(GENRE)) {
    const t = fr.charAt(0).toLowerCase() + fr.slice(1);
    const table = ART[g] || {};
    for (const [avant, apres] of Object.entries(table)) {
      if (avant === apres) continue;
      const re = new RegExp(`\\b${avant} ${esc(t)}\\b`, "g");
      s = s.replace(re, `${apres} ${t}`);
    }
  }
  writeFileSync(chemin, s, "utf8");
  totalRempl += n;
  console.log(String(n).padStart(5), f);
}
console.log(`\n${totalRempl} remplacements`);
