// Résout un conflit de fusion par UNION : les deux côtés, HEAD puis l'autre.
import { readFileSync, writeFileSync } from 'node:fs';

const fichier = process.argv[2];
const lignes = readFileSync(fichier, 'utf8').split('\n');
const sortie = [];
let etat = 'normal';
let nb = 0;
for (const l of lignes) {
  if (etat === 'normal' && l.startsWith('<<<<<<< ')) { etat = 'nous'; nb++; continue; }
  if (etat === 'nous' && l === '=======') { etat = 'eux'; continue; }
  if (etat === 'eux' && l.startsWith('>>>>>>> ')) { etat = 'normal'; continue; }
  sortie.push(l);
}
if (etat !== 'normal') { console.error('MARQUEUR ORPHELIN dans ' + fichier); process.exit(2); }
writeFileSync(fichier, sortie.join('\n'), 'utf8');
console.log('UNION ' + fichier + ' — ' + nb + ' conflits fusionnés');
