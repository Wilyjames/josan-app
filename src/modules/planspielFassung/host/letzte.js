// PLANSPIEL-FASSUNG · HÔTE — la dernière lecture gardée dans la base (table planspiel_fassung, écrite par planspiel_fassung_ablegen : C2-VITESSE-SERVEUR, h95).
//  Rend { d1, d2, d3, gelesen (ms) } (blocs empaquetés, la page les lit tels quels) ou null. Tant que la table n'est pas là : null, la page attend le premier passage.
//  Elle vient de la direction, avec les montants : buehne.js ne la demande que pour un profil qui les voit.
export async function letzteHolen() { return null }
