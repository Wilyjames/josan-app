// ============================================================
//  MESURE M1 (lot verif-anforderungen-2410) — LA PORTE DE LA SEMAINE
//  S'OUVRE-T-ELLE AU LUNDI DE BERLIN ?
//
//  Exigence mesuree (Wortlaut de Wilfrid, 24.10, cite dans
//  src/modules/einsatzsteuerung/planSenden.js l.44-46) : « La confirmation,
//  la notification et meme le fait que la Schicht apparaisse dans le compte
//  du Mitarbeiter : il faut d'abord qu'on appuie sur Plan senden. »
//  Et la regle que la source en tire (l.49-53) : une semaine A VENIR
//  n'existe pour un MA qu'une fois le plan ENVOYE ; une semaine COMMENCEE
//  reste visible meme sans envoi.
//
//  CE SCRIPT NE CORRIGE RIEN. Il lit la tete posee et compte.
//  Les deux `monday` sont les valeurs EXACTES du format de production
//  (packWeek, src/lib/woche.js:437 : `revDate(monday).toISOString()`).
// ============================================================
import { schichtFreigegeben } from "../../src/modules/einsatzsteuerung/planSenden.js";
import { berlinTag } from "../../src/lib/dates.js";

const CAS = [
  { nom: "KW43 (heure d'ete, UTC+2)", monday: "2026-10-18T22:00:00.000Z" },
  { nom: "KW44 (heure d'hiver, UTC+1)", monday: "2026-10-25T23:00:00.000Z" },
];

let rouges = 0, total = 0;
for (const c of CAS) {
  const utc = String(c.monday).slice(0, 10);
  const berlin = berlinTag(c.monday);
  // Le jour COURANT est la veille du lundi de Berlin : la semaine est
  // encore A VENIR, rien n'a ete envoye -> la porte DOIT rester fermee.
  const veille = utc;                     // = dimanche, en UTC comme en Berlin
  const offen = schichtFreigegeben({ tag: "KW", monday: c.monday, name: "Tobias Kern", waState: {}, heute: veille });
  total += 1;
  const attendu = false;
  const ok = offen === attendu;
  if (!ok) rouges += 1;
  console.log(`${c.nom}`);
  console.log(`  monday stocke      : ${c.monday}`);
  console.log(`  jour UTC (slice)   : ${utc}`);
  console.log(`  lundi de Berlin    : ${berlin}`);
  console.log(`  heute (la veille)  : ${veille}  | waState VIDE (aucun envoi)`);
  console.log(`  schichtFreigegeben : ${offen}   attendu ${attendu}  -> ${ok ? "OK" : "ROUGE"}`);
}

// Miroir du meme defaut : entre 00:00 et 02:00 a Berlin, `heute` par defaut
// (new Date().toISOString().slice(0,10)) rend la VEILLE.
const t = new Date("2026-10-26T00:30:00+01:00");   // lundi 00:30 a Berlin
console.log(`\nmiroir 'heute' : instant ${t.toISOString()}`);
console.log(`  jour UTC (slice)  : ${t.toISOString().slice(0, 10)}`);
console.log(`  berlinTag         : ${berlinTag(t)}`);
console.log(`  divergence        : ${t.toISOString().slice(0, 10) !== berlinTag(t) ? "OUI" : "non"}`);

console.log(`\nM1 : ${total - rouges}/${total} cas conformes, ${rouges} ROUGE(S)`);
process.exit(rouges ? 1 : 0);
