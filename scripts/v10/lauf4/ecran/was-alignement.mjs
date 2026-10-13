// ============================================================
//  LAUF 4 · K9 · LE REMÈDE EST-IL MÉCANIQUE OU HUMAIN ? (Wortlaut 540, 541).
//
//  Demandé par la coordination le 13.10, comme dernier inconnu du chemin
//  critique de l'écran : combien de lecteurs seraient appariables si on les
//  alignait sur le vocabulaire des valeurs attendues ? On COMPTE, on ne
//  corrige pas, et on ne corrigera pas depuis ici : ce sont des fichiers du
//  Drehbuch.
//
//    node scripts/v10/lauf4/ecran/was-alignement.mjs
//
//  LA QUESTION QUI DÉCIDE EST L'AMBIGUÏTÉ, PAS LA RESSEMBLANCE. Aligner est
//  mécanique quand il n'y a RIEN À CHOISIR : une seule valeur attendue libre
//  et un seul lecteur libre dans le geste. Dès qu'il faut choisir lequel va
//  avec lequel, aucune machine ne peut le faire sans une règle, et il n'y en a
//  pas : c'est une relecture humaine. Une ressemblance de mots serait une
//  devinette, et une devinette ici fabrique un vert.
// ============================================================
import { liesDrehbuch } from "../geste-schema.mjs";
const { gesten } = liesDrehbuch();

const par = {};   // par corpus (`quelle`)
const bilan = { valeursTotal: 0, dejaChiffrables: 0, mecanique: 0, aChoisir: 0, sansLecteurDuTout: 0, sansValeur: 0 };
const noteParQuelle = (q, clef, n = 1) => { (par[q] = par[q] || { valeurs: 0, deja: 0, mecanique: 0, aChoisir: 0, sansLecteur: 0 })[clef] += n; };

for (const g of gesten) {
  const w = (g.erwartet && g.erwartet.werte) || [];
  const l = g.lesen || [];
  const q = g.quelle || "?";
  if (!w.length) { if (l.some((x) => x.was != null)) bilan.sansValeur++; continue; }
  bilan.valeursTotal += w.length;
  noteParQuelle(q, "valeurs", w.length);
  const lw = l.filter((x) => x.was != null);
  for (const x of w) {
    if (lw.some((y) => String(y.was) === String(x.was))) { bilan.dejaChiffrables++; noteParQuelle(q, "deja"); continue; }
    // les lecteurs encore libres de ce geste : ceux dont le `was` ne va à
    // aucune valeur, plus ceux qui n'ont pas de `was` du tout
    const libres = l.filter((y) => y.was == null || !w.some((z) => String(z.was) === String(y.was)));
    if (!libres.length) { bilan.sansLecteurDuTout++; noteParQuelle(q, "sansLecteur"); continue; }
    // RIEN À CHOISIR : une seule valeur à apparier dans ce geste, et un seul
    // lecteur libre. L'alignement est alors mécanique.
    const valeursLibres = w.filter((z) => !lw.some((y) => String(y.was) === String(z.was)));
    if (valeursLibres.length === 1 && libres.length === 1) { bilan.mecanique++; noteParQuelle(q, "mecanique"); }
    else { bilan.aChoisir++; noteParQuelle(q, "aChoisir"); }
  }
}
console.log(JSON.stringify(bilan, null, 1));
console.log("\nPAR CORPUS :");
const lignes = Object.entries(par).sort((a, b) => b[1].valeurs - a[1].valeurs);
for (const [q, x] of lignes) console.log(`  ${q.padEnd(12)} valeurs ${String(x.valeurs).padStart(5)}  déjà ${String(x.deja).padStart(4)}  mécanique ${String(x.mecanique).padStart(5)}  à choisir ${String(x.aChoisir).padStart(5)}  sans lecteur ${String(x.sansLecteur).padStart(4)}`);

// LA DIFFICULTÉ DU CHOIX, pour que la demande soit proportionnée : choisir
// QUEL LECTEUR pour une seule valeur n'est pas le même travail que marier
// plusieurs valeurs à plusieurs lecteurs.
const dur = { uneValeurPlusieursLecteurs: 0, plusieursValeurs: 0, lecteursMoyens: 0, n: 0 };
for (const g of gesten) {
  const w = (g.erwartet && g.erwartet.werte) || [];
  const l = g.lesen || [];
  if (!w.length || !l.length) continue;
  const lw = l.filter((x) => x.was != null);
  const valeursLibres = w.filter((z) => !lw.some((y) => String(y.was) === String(z.was)));
  if (!valeursLibres.length) continue;
  const libres = l.filter((y) => y.was == null || !w.some((z) => String(z.was) === String(y.was)));
  if (valeursLibres.length === 1 && libres.length === 1) continue;     // mécanique
  if (valeursLibres.length === 1) dur.uneValeurPlusieursLecteurs += 1;
  else dur.plusieursValeurs += valeursLibres.length;
  dur.lecteursMoyens += libres.length; dur.n++;
}
console.log(`\nLA DIFFICULTE DU CHOIX : ${dur.uneValeurPlusieursLecteurs} valeurs n'ont qu'UN candidat de valeur mais plusieurs lecteurs (choisir le lecteur) ; ${dur.plusieursValeurs} sont dans un geste a PLUSIEURS valeurs libres (marier). Lecteurs libres par geste, en moyenne : ${(dur.lecteursMoyens / Math.max(dur.n, 1)).toFixed(1)} sur ${dur.n} gestes.`);
