// AUDIT-1111 · AV-03 / AV-04 / AV-05 (M2) — LE REJEU D'UN GESTE À DEUX CLÉS.
//
// `dokumentSpeichern`, `dokumentEndgueltigLoeschen` et `dokumentPruefen` écrivent
// state:personalakte D'ABORD, puis state:verwaltung. Une Kollision sur la seconde
// fait rejouer le geste ENTIER (lib/storage.js, `mitWiederholung`), avec les MÊMES
// arguments. Au rejeu, la Personalakte porte déjà l'écriture du premier passage, et
// la question « qu'est-ce qui a changé ? » recevait une mauvaise réponse :
//  AV-03 : le fichier remplacé ne faisait plus tomber l'ancien « geprüft » ;
//  AV-04 : la purge Art. 17 ne trouvait plus de `dateiId`, le binaire restait au magasin ;
//  AV-05 : le nouveau contrôle (même statut, autre note) passait pour un double clic.
//
// La règle : ce que le geste lit de l'Akte pour décider, il le lit UNE fois, au
// premier passage. La note est rangée sous l'objet d'arguments du geste (le même
// objet revient à chaque rejeu, voir `seriellesRepository`). Elle est oubliée quand
// le geste rend sa réponse ; après une faute, la garder est juste aussi : un nouvel
// envoi du MÊME objet relit l'Akte d'avant ce geste, que la faute ait écrit ou non.
// Un argument qui n'est pas un objet n'a pas de mémoire : on relit, comme avant.
// Ce fichier est NEUF parce que repository.js est cité par numéro de ligne.

const ersteLesung = new WeakMap();

/** Rend ce que `lesen()` a rendu au PREMIER passage du geste `ruf`. */
export function ersterPassage(ruf, lesen) {
  if (!ruf || typeof ruf !== "object") return lesen();
  if (!ersteLesung.has(ruf)) ersteLesung.set(ruf, lesen());
  return ersteLesung.get(ruf);
}

/** Le geste a rendu sa réponse : on oublie sa première lecture. Rend `wert`. */
export function gesteFertig(ruf, wert) {
  if (ruf && typeof ruf === "object") ersteLesung.delete(ruf);
  return wert;
}
