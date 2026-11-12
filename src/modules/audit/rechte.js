// ============================================================
//  QM2 · 01.10.2026 — LES TROIS DOMAINES DU REGISTRE DES ÉCARTS, NOMMÉS.
//
//  LA LOI QUI FAIT EXISTER CE MODULE. Wortlaut 286 tranche le profil du
//  Qualitätsmanager et donne au concept force de loi pour tout le reste ;
//  Wortlaut 287 en fixe la limite exacte, « il propose, il n'ordonne pas ».
//  C'est de là que viennent les trois domaines ci-dessous et pas d'ailleurs :
//  le registre écrit, il ne commande personne. Sans cette ligne, le module
//  figurait au document de couverture dans « le code sans loi » — du code
//  qu'aucune parole de le propriétaire ne rattache à une demande.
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
//
//  ============================================================
//  07.10.2026 · Q4 — UN QUATRIÈME, ET IL ÉTAIT LA PIÈCE MANQUANTE.
//
//  le propriétaire : « Les abweichungen doivent etre egalement envoyer au
//  Einsatzlleiter...il les recoit et les bearbeiten sous le controle du
//  Qualitätsmanager. »
//
//  CE QUI MANQUAIT, MESURÉ. L'Einsatzleitung recevait le fait et ne pouvait
//  rien en faire : elle n'a que `nichtkonformitaet_melden`, le droit de
//  SIGNALER. Tout le traitement — la mesure, sa déclaration — vivait sous
//  `nichtkonformitaet`, qui ne nomme que master, chefin, teamleiter et qm.
//  Elle lisait donc un écart sur son chantier sans la moindre porte, et le
//  Qualitätsmanager se retrouvait à porter une correction qui n'est pas la
//  sienne — contre le §1 de son concept, « le service compétent définit et
//  réalise la réponse métier », et contre la clause 287, « il propose, il
//  n'ordonne pas ».
//
//  TROIS ACTES, TROIS MAINS, et le quatrième domaine ne porte que le milieu :
//  CONSTATER et qualifier (gravité, wesentlich, les cinq pourquoi) restent au
//  Qualitätsmanagement sous `nichtkonformitaet` ; TRAITER — poser la mesure
//  immédiate, décrire la mesure avec son responsable et son délai, déclarer
//  la correction faite — passe sous `nichtkonformitaet_massnahme`, que
//  l'Einsatzleitung reçoit ; ACCEPTER, c'est-à-dire vérifier l'efficacité,
//  revient au Qualitätsmanagement, et c'est exactement le « sous le contrôle
//  du Qualitätsmanager » de l'ordre. CLORE ne bouge pas.
//
//  POURQUOI UN DOMAINE NEUF ET NON L'ÉLARGISSEMENT DE `nichtkonformitaet` :
//  élargir aurait donné d'un seul coup l'évaluation et la vérification, donc
//  permis à celui qui déclare une correction de la juger lui-même. Le
//  registre signale déjà ce cas au lieu de l'interdire (les quatre yeux de
//  `wirksamkeitPruefen`), et c'est bien ; mais l'ouvrir en grand par
//  commodité le rendrait ordinaire.
// ============================================================

/** LE GESTE QUI POINTE SANS ORDONNER — le domaine nommé, jamais une liste.
 *
 *  Wortlaut 287 fixe la limite du profil : « il propose, il n'ordonne pas ».
 *  Le Nachfassen EST cette limite rendue concrète : il relance celui qui doit
 *  décider, il s'inscrit au Verlauf, et il ne touche pas à l'état de la
 *  demande. §0 bis l.280 (22.10, 21 h 05, le propriétaire) : « il dois lire pour
 *  pouvoir voir ce qui n a pas ete vite repondu et pointer cela pour que ca
 *  soit rapidemnt fait ».
 *
 *  Comme les quatre ci-dessous, cette constante ne porte AUCUN profil : qui a
 *  le droit se demande à `darfSchreiben`, jamais ici. */
export const QM_BEREICH = Object.freeze({ nachfassen: "nachfassen" });

/** Les quatre domaines de la matrice, nommés une fois pour tout le module. */
export const NK_BEREICH = Object.freeze({
  melden: "nichtkonformitaet_melden",
  bearbeiten: "nichtkonformitaet",
  massnahme: "nichtkonformitaet_massnahme",
  abschluss: "nichtkonformitaet_abschluss",
});
