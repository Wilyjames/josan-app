/**
 * M4 · MES CITATIONS DE SOURCE, GARDÉES PAR LEUR TEXTE ET NON PAR LEUR NUMÉRO.
 *
 * LA RAISON, et elle est de K12 : elle disait `aufrufer.mjs:2495`, je disais
 * `:2322`. **Nous avions chacune raison sur NOTRE arbre** — son fichier fait
 * 2 500 lignes, le mien 2 323.
 *
 *   « UN NUMÉRO DE LIGNE SANS SA TÊTE N'EST PAS UNE CITATION :
 *     C'EST UNE MESURE SANS PROVENANCE. »
 *
 * Alors elle n'a pas corrigé le numéro, **elle l'a supprimé** : ses citations
 * portent le FRAGMENT DE TEXTE qu'elles doivent trouver, et sa garde rougit
 * quand le fragment dérive. Un numéro se corrige une fois et dérive encore ; un
 * fragment rougit. **J'ai mesuré que 25 % des citations de la file pointent une
 * façade : c'est la meilleure raison d'adopter sa règle plutôt que de la louer.**
 *
 * Cet outil tient toutes les citations de source dont mes rapports dépendent, et
 * **REFUSE** (`EXIT=1`) dès qu'une seule ne se retrouve plus.
 *
 * USAGE : node citations-de-mes-rapports.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const RACINE = path.join(import.meta.dirname, '..', '..', '..', '..', '..', '..');

/** `{ fichier, texte, pourquoi }` — le texte est cherché TEL QUEL, sans numéro. */
export const CITATIONS = Object.freeze([
  { f: 'scripts/v10/lauf4/banc/aufrufer.mjs', t: 'modus: "objet"',
    p: 'l appel à UN SEUL argument : le defaut de la famille. Sans numero A DESSEIN (2322 ici, 2499 chez K12)' },
  { f: 'scripts/v10/lauf4/banc/pruefer.mjs', t: 'const geschlossen = await zustandNehmen();',
    p: 'la base de M2 est prise JUSTE AVANT l appel : les 82 geschrieben vides concluent' },
  { f: 'scripts/v10/lauf4/banc/pruefer.mjs', t: 'abweichung(geschlossen, nach',
    p: 'le releve de M2 se fait contre le monde clos, qui est le depart de l appel' },
  { f: 'src/modules/fahrgemeinschaft/repository.js', t: "CELUI QUI CONDUIT DOIT L'APPRENDRE",
    p: 'la raison DITE de la condition : les 19 ne sont pas un defaut d app' },
  { f: 'src/modules/fahrgemeinschaft/repository.js', t: 'fg.fahrer.maId !== maId',
    p: 'la cloche va au conducteur et a lui seul : on ne se sonne pas soi-meme' },
  { f: 'src/lib/audit/nichtkonformitaeten.js', t: 'if (r.meldung) await melde(',
    p: 'les 4 portes de l audit ne sonnent que si la mutation declare un meldung' },
  { f: 'src/lib/audit/nichtkonformitaeten.js', t: 'if (an === rolle) continue;',
    p: 'melde() saute le role qui a agi : meme principe que le conducteur' },
  { f: 'src/modules/zeitbefund/repository.js', t: 'NACHTRAG_MONAT_OFFEN',
    p: 'abrechnungNachtragen EXIGE le mois clos : un garde la casserait la correction tardive' },
  { f: 'src/modules/chat/repository.js', t: "LE FIL D'UNE ABTEILUNG SONNE CHEZ ELLE",
    p: 'la raison DITE de la garde du chat' },
  { f: 'src/modules/chat/logic.js', t: 'startsWith("a_")',
    p: 'istAbteilungFaden : les 5 konvId des gestes commencent par d_s_, donc pas d Abteilung' },
  { f: 'src/modules/koordination/repository.js', t: 'if (gleicherRuf) return gleicherRuf;',
    p: 'todoSpeichern sort AVANT l ecriture et avant la cloche sur un clientRequestId deja vu' },
  { f: 'src/modules/koordination/repository.js', t: 'Wortlaut 18.07',
    p: 'la raison DITE des trois conditions de l avis de todoSpeichern' },
  { f: 'src/modules/anschlaege/repository.js', t: 'aktion: "verdraengt"',
    p: 'le seul logEreignis de erstellen journalise l EVICTION, pas la creation : defaut confirme' },
  { f: 'src/modules/datencenter/repository.js', t: 'if (patch && patch.dokumente) await spure(',
    p: 'le journal est ecrit pour UN champ du patch et pour aucun autre' },
  { f: 'src/modules/bestaetigung/repository.js', t: 'async zeileEntfernt(tag, bi, pi, grund = "")',
    p: 'porte POSITIONNELLE : appelee en mode objet elle n atteint jamais sa garde de motif' },
  { f: 'src/modules/notation/logic.js', t: 'R.deltas',
    p: 'regelnSpeichern(r) lit r.deltas : l enveloppe EST l objet attendu, donc hors famille' },
  { f: 'src/modules/dateien/lohnexport.js', t: 'export',
    p: 'la porte des quatre eveils ; son blob est identique dans les deux mesures (condition 3)' },
  { f: 'src/modules/fuhrpark/repository.js', t: 'monatsWache(alt.datum',
    p: 'ereignisLoeschen a bien une garde de mois, dans son CORPS : le defaut est mal nomme' },
  { f: 'src/modules/unterkunft/repository.js', t: 'monatSperrePruefen(z.monat',
    p: 'zahlungLoeschen a bien une garde de mois : le defaut est mal nomme' },
  { f: 'src/modules/ln/rechnungRepository.js', t: 'rechnungMonatVerriegelt',
    p: 'zeitraumZuordnen et bestaetigen ont bien une garde de mois : le defaut est mal nomme' },
  { f: 'src/lib/format.js', t: 'trim()',
    p: 'clean() rend "[object Object]" sur une enveloppe, donc la garde d entree ne part jamais' },
]);

/** LA DÉRIVATION, ET ELLE NE SAIT RIEN DE LA SORTIE.
 *  Rend `{ gardees, retrouvees, derivees }`, où chaque dérivée porte son
 *  fragment et ce qu'elle servait à dire — parce qu'un essai qui rougit sans
 *  nommer ce qui a bougé coûte plus de temps qu'il n'en fait gagner. La forme
 *  est exportée POUR l'essai : un outil qui n'imprime que son verdict ne se
 *  fait attraper par personne, et c'est ce qui a piégé l'extraction de D2.
 *  (La recette du rouge est de K12 ; le fait que mon `it(...)` a le droit de
 *  vivre ICI, à côté de l'outil, est une mesure d'elle aussi : `vite.config.js`
 *  n'a pas d'`include`, donc le défaut de vitest balaie l'arbre, et son
 *  `exclude` ne porte pas `docs/`. Vérifié sur mon propre arbre avant usage.) */
export function verifie() {
  const derivees = [];
  let retrouvees = 0;
  for (const c of CITATIONS) {
    let s;
    try { s = fs.readFileSync(path.join(RACINE, c.f), 'utf8'); }
    catch { derivees.push({ ...c, cause: 'FICHIER ABSENT' }); continue; }
    if (s.includes(c.t)) { retrouvees++; continue; }
    derivees.push({ ...c, cause: 'LA CITATION A DÉRIVÉ' });
  }
  return { gardees: CITATIONS.length, retrouvees, derivees };
}

function main() {
  const r = verifie();
  for (const d of r.derivees) {
    console.log('   \u2718 ' + d.cause + '  ' + d.f);
    console.log('       cherché : ' + JSON.stringify(d.t));
    console.log('       ce qu elle sert à dire : ' + d.p);
  }
  console.log('citations gardées = ' + r.gardees + '   retrouvées = ' + r.retrouvees + '   dérivées = ' + r.derivees.length);
  if (r.derivees.length) {
    console.log('\n*** ROUGE — un rapport de M4 cite une source qui a changé.');
    console.log('    Relis la source AVANT de citer le rapport : la mesure tient peut-être, la citation non. ***');
    process.exitCode = 1;
  } else {
    console.log('\nVERT — les ' + r.retrouvees + ' citations de mes rapports se retrouvent toutes dans la source.');
  }
}
if (import.meta.filename === process.argv[1]) main();
