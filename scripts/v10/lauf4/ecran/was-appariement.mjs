// ============================================================
//  LAUF 4 · K9 · L'APPARIEMENT DU `was`, MESURÉ ET PUBLIÉ (Wortlaut 540, 541).
//
//  Demandé par la coordination le 13.10 : K8 vérifie mes chiffres contre les
//  siens, et ni l'auteur du chiffre ni son relais ne doivent être le
//  vérificateur. Voici donc LA COMMANDE, pour qu'elle se rejoue :
//
//    node scripts/v10/lauf4/ecran/was-appariement.mjs
//
//  Deux comptes différents ne sont pas une erreur quand les règles diffèrent :
//  c'est une DÉFINITION qui manque. La mienne est écrite juste en dessous.
// ============================================================
// Règle : une valeur attendue est CHIFFRABLE si un lecteur du MÊME geste porte
// un `was` ÉGAL au sien, caractère pour caractère. Aucune normalisation, aucune
// ressemblance : c'est `werteVonGelesen` (beweis.mjs) qui compare
// `String(x.was) === String(w.was)`.
import { liesDrehbuch } from "../geste-schema.mjs";
const { gesten } = liesDrehbuch();

let lecteursAvecWas = 0, valeursTotal = 0, valeursChiffrables = 0;
let gestesAvecWasLecteur = 0, gestesAvecAppariement = 0;
const lecteursSansCorrespondance = [];
const valeursSansLecteur = [];
for (const g of gesten) {
  const w = (g.erwartet && g.erwartet.werte) || [];
  const l = g.lesen || [];
  valeursTotal += w.length;
  const lw = l.filter((x) => x.was !== undefined && x.was !== null);
  lecteursAvecWas += lw.length;
  if (lw.length) gestesAvecWasLecteur++;
  let apparie = 0;
  for (const x of w) if (lw.some((y) => String(y.was) === String(x.was))) apparie++;
  valeursChiffrables += apparie;
  if (apparie) gestesAvecAppariement++;
  for (const y of lw) if (!w.some((x) => String(x.was) === String(y.was))) lecteursSansCorrespondance.push({ id: g.id, lecteur: y.was, valeurs: w.map((x) => x.was) });
  if (lw.length && !apparie) for (const x of w) valeursSansLecteur.push({ id: g.id, valeur: x.was, lecteurs: lw.map((y) => y.was) });
}
console.log(JSON.stringify({
  gestes: gesten.length, valeursAttenduesTotal: valeursTotal, lecteursPortantWas: lecteursAvecWas,
  gestesAvecWasLecteur: gestesAvecWasLecteur, gestesAvecAppariement: gestesAvecAppariement,
  valeursChiffrables: valeursChiffrables,
  lecteursAvecWasSansCorrespondance: lecteursSansCorrespondance.length,
}, null, 1));
console.log("\nLES LECTEURS DONT LE `was` NE CORRESPOND A AUCUNE VALEUR (echantillon) :");
for (const x of lecteursSansCorrespondance.slice(0, 8)) console.log(`  ${x.id}\n    lecteur : « ${x.lecteur} »\n    valeurs : ${JSON.stringify(x.valeurs)}`);
// combien de ces couples sont une REGION contre une DONNEE, c'est-a-dire
// aucun mot commun de plus de trois lettres
const motsDe = (s) => new Set(String(s).toLowerCase().split(/[^a-z0-9äöüéè]+/).filter((m) => m.length > 3));
let sansMotCommun = 0, avecMotCommun = 0;
for (const x of lecteursSansCorrespondance) {
  const a = motsDe(x.lecteur);
  const commun = x.valeurs.some((v) => [...motsDe(v)].some((m) => a.has(m)));
  if (commun) avecMotCommun++; else sansMotCommun++;
}
console.log(`\nparmi ces couples : ${avecMotCommun} partagent au moins un mot de plus de trois lettres, ${sansMotCommun} n'en partagent aucun`);

// TROIS FAMILLES DE DESACCORD, pour que la relecture de vocabulaire soit
// mecanique et non une enquete.
let sansValeur = 0, regionOuSource = 0, autre = 0;
const exAutre = [];
for (const x of lecteursSansCorrespondance) {
  if (!x.valeurs.length) { sansValeur++; continue; }
  if (/\b(source|par la|par )\b/i.test(x.lecteur)) { regionOuSource++; continue; }
  autre++;
  if (exAutre.length < 6) exAutre.push(`${x.lecteur}  ≠  ${x.valeurs.join(" / ")}`);
}
console.log(`\nTROIS FAMILLES : ${sansValeur} lecteurs portent un was sur un geste SANS valeur attendue ; ${regionOuSource} nomment une SOURCE ou une region ; ${autre} autre chose.`);
for (const e of exAutre) console.log("  " + e);
