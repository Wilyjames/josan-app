// PLANSPIEL-FASSUNG, DIRECT · BAUER « vorab » → Z_vorab (C2-SIM-KERN, 23.12.2026). Script d'origine : bauer/vorab.mjs.
// L'état de départ (61 questions, 40 s de calcul pour 106 personnes) ne se calcule plus ici : le Worker de la page le fait avec Z_kern, question par question,
// montre chaque réponse dès qu'elle est prête et laisse passer un clic devant (seite/rechner.js : vorabFolge ; seite/stand.js : R.neu à chaque nouvelle lecture).
// Vide veut dire « le Worker le prépare » : jamais une réponse calculée sur d'anciennes données. Égalité : seite/abnahme/rechner-worker.mjs.
export const teil = { name: 'vorab', braucht: ['Z_kern'], liefert: ['Z_vorab'], tabellen: [], async rechne() { return { Z_vorab: {} } } }
