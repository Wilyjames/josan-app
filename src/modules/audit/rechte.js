// ============================================================
//  QM2 · 01.10.2026 — LES TROIS DOMAINES DU REGISTRE DES ÉCARTS, NOMMÉS.
//
//  LA LOI QUI FAIT EXISTER CE MODULE. Wortlaut 286 tranche le profil du
//  Qualitätsmanager et donne au concept force de loi pour tout le reste ;
//  Wortlaut 287 en fixe la limite exacte, « il propose, il n'ordonne pas ».
//  C'est de là que viennent les trois domaines ci-dessous et pas d'ailleurs :
//  le registre écrit, il ne commande personne. Sans cette ligne, le module
//  figurait au document de couverture dans « le code sans loi » — du code
//  qu'aucune parole de Wilfrid ne rattache à une demande.
//
//  POURQUOI ILS VIVENT ICI ET PAS DANS L'ÉCRAN. Deux raisons qui vont dans le
//  même sens : ce sont des noms de DROIT et non un morceau d'affichage, et un
//  fichier de composant n'exporte que des composants — la règle de la maison,
//  payée le 01.10 sur `NUR_SUIVI_ROLLEN` de la paie.
//
//  CE N'EST PAS UNE SECONDE MATRICE. Ces trois constantes ne portent AUCUNE
//  liste de profils : elles ne font que nommer les domaines que `roles.js`
//  définit. Qui a le droit se demande toujours à `darfSchreiben`, jamais ici.
//  Le jour où une liste serait recopiée dans ce fichier, elle divergerait au
//  premier changement de la matrice, et le banc de l'écran la refuse.
//
//  LES TROIS, ET POURQUOI TROIS. Trois actes n'engagent pas la même chose :
//  SIGNALER est ouvert à tous les profils, parce que la lettre de la Deutsche
//  Bahn nomme le signalement d'un collaborateur et la réclamation d'un client
//  parmi ses sept origines ; ÉVALUER ET MESURER est la matière du
//  Qualitätsmanagement ; CLORE reste aux trois décideurs, parce que clore est
//  une décision et que le Qualitätsmanagement ne donne pas d'ordre.
// ============================================================

/** Les trois domaines de la matrice, nommés une fois pour tout le module. */
export const NK_BEREICH = Object.freeze({
  melden: "nichtkonformitaet_melden",
  bearbeiten: "nichtkonformitaet",
  abschluss: "nichtkonformitaet_abschluss",
});
