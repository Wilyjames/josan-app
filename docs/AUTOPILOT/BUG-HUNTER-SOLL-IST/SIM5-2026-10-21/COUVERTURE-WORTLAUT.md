# SIM5 · COUVERTURE DU WORTLAUT PAR L'ECRAN

> **Ce fichier est un CALCUL, pas un registre tenu a la main.** Source :
> `scripts/sim5/couverture-wortlaut.mjs`. Ne pas l'editer : relancer l'outil.

Ordre : Wilfrid, 22.10.2026 14h15 — « tout le Wortlaut doit etre seme a l'ecran »

Ecrit le 2026-10-22T17:26:08.671Z. **525 clauses** du registre
(numerotation : scripts/wortlaut-registre.mjs (defaut n°298 : le Wortlaut est le document de Wilfrid, lui seul le numerote) ; les sous-points sous 10 sont ecartes par la regle du registre lui-meme).

## ⚠ La reserve de methode, a lire avant tout chiffre

paket/02-SOLL-144-ETAPES.json ne contient AUCUNE reference de clause (zero « Wortlaut », zero « clause », zero « ANFORDERUNGEN » sur 1,5 Mo). Il n'existe donc aucune clef de jointure clause -> instance. Ce fichier ne nomme JAMAIS une instance unique comme jouant une clause : il rend un ENSEMBLE de candidates par domaine, et ne prononce un manque que sur un fait mecanique.

Et la lecon que la maison a deja payee : le 01.10, le compilateur du Wortlaut a
declare QUATORZE entrees « sans preuve » parce qu'il ne lisait qu'un des deux mots
de la maison. Ici, un faux « personne ne joue cette clause » enverrait un train
semer un ecran deja couvert. Le faux negatif coute donc plus cher que le trou
manque, et aucun manque n'est prononce sur un echec d'appariement lexical.

## Le compte

| verdict | clauses | ce que ca veut dire |
|---|---|---|
| AUCUNE_PREUVE_DU_TOUT | 3 | **la vraie dette** : aucune citation au code, et la couverture calculee ne lui trouve ni Revier ni dossier |
| MODULE_HORS_TRAIN | 23 | citee dans un module reel qu'aucun train SIM5 ne porte — **fait mecanique** |
| AUCUNE_INSTANCE | 0 | son domaine n'a aucune etape au Soll — **fait mecanique** |
| PREUVE_PAR_DOSSIER | 22 | pas de citation dans src, mais un dossier de Revier la cite — **pas un trou** |
| PREUVE_HORS_DU_CODE | 133 | prouvee par une revendication de Revier (clause 491) — **pas un trou** |
| NON_LOCALISABLE_TRONC_COMMUN | 201 | citee dans legacy/lib/components : exercee par BEAUCOUP de chapitres — **l'inverse d'un manque** |
| CANDIDATES_MESUREES | 143 | des etapes de son domaine ont ete mesurees a l'ecran |
| CANDIDATES_NON_MESUREES | 0 | son domaine a des etapes, aucune mesuree a ce jour |

Les trois sources, lues en premiere main : ① citations au code : git grep sur src, vocabulaire « Wortlaut n » et « clause n ». ② revendication de Revier : docs/AUTOPILOT/V10/ZUTEILUNG.json#wortlaut, 290 entrees — lue a la SOURCE, pas dans un markdown genere qui peut etre en retard sur elle. ③ dossiers de Reviere : docs/AUTOPILOT/V10/DOSSIERS/*.md, 76 numeros cites, par zitateInDossiers() du lecteur de la maison (jamais recopie : deux lecteurs, une seule verite).

Trains de mesure lus : origin/sim5/kap-06-planung, origin/sim5/kap-11-fuhrpark, origin/sim5/kap-12-unterkunft, origin/sim5/kap-13-fahrgemeinschaft, origin/sim5/kap-14-material, origin/sim5/kap-15-kraftstoff, origin/sim5/kap-21-qm, origin/sim5/kap-ln, origin/sim5/kap-lohn, origin/sim5/kap-ma.

> **⚠ LES TROIS FAUTES DE CE PROGRAMME, ecrites ici pour qu'elles ne reviennent pas.**
>
> **avant la premiere publication — attrapee a temps.** 215 clauses classees « domaine non rattache » avec la phrase « l'ecran SIM5 ne l'exerce par aucun chapitre », et 173 « sans citation au code » presentees comme un trou. *Pourquoi c'etait faux :* le tronc commun (legacy/lib/components) est exerce par BEAUCOUP de chapitres, pas par aucun ; et la maison compte TROIS sources de preuve la ou ce grep n'en lisait qu'une — elle ne trouve que 3 clauses sans aucune preuve. **CORRIGE avant publication.**
>
> **APRES la premiere publication, et APRES distribution a sept trains.** 43 clauses classees AUCUNE_INSTANCE. Il n'en reste ZERO apres correction : les 43 etaient un defaut de ce programme, pas des trous. *Pourquoi c'etait faux :* le rattachement etape -> domaine lisait le NUMERO dans le nom de la branche de train (sim5/kap-14-material -> 14). Trois branches n'en portent pas — kap-ln, kap-lohn, kap-ma — donc aucune etape ne s'est rattachee aux domaines ln, lohn et ma. La clause 161 l'a revelee : classee sans instance alors que HUIT fichiers la citent, dont un banc qui porte son nom. **CORRIGE — le rattachement se lit desormais dans les TITRES DE CHAPITRE du Soll (table CHAPITRES_DU_DOMAINE, ecrite en clair dans la source).**
> **A RELAYER :** la liste des trous passe de 67 a 24 clauses (3 sans aucune preuve + 21 module hors train). Les 43 distribuees aux sept trains sont a RAPPELER : les envoyer semerait des ecrans deja couverts.
>
> **au troisieme passage, en repondant a la question (1) du coordinateur.** ONZE clauses du bloc 192-217 declarees sans AUCUNE preuve (14 au lieu de 3). Elles sont citees. *Pourquoi c'etait faux :* ce programme avait son PROPRE git grep, faux deux fois en sens contraires : sensible a la CASSE, donc aveugle a « WORTLAUT 517 » en capitales — la forme la plus repandue du depot — et acceptant le TIRET, donc comptant « wortlaut-474 », un nom de fichier de banc, comme une preuve. C'est mot pour mot la lecon H5 du 08.10.2026, ecrite DEUX PARAGRAPHES AU-DESSUS du code que je n'avais pas reutilise. **CORRIGE — plus aucun lecteur a moi : zitateImCode et zitateInDossiers sont ceux de la maison, ZUTEILUNG.json est lu a sa source. Les deux nombres de reference concordent desormais EXACTEMENT avec la couverture calculee de la maison : 3 sans aucune preuve, 133 par revendication de Revier..**
> **A RELAYER :** la liste des trous passe de 24 a 26 clauses : les faux positifs du tiret disparus, deux clauses de plus se revelent sans citation reelle. 3 sans aucune preuve + 23 module hors train.

## Les clauses qu'AUCUN ecran SIM5 n'atteint — la sortie qui compte

Les trois verdicts ci-dessous sont des faits mecaniques croises sur les trois
sources de preuve, pas des appariements lexicaux. C'est la SEULE liste a
distribuer aux trains. Les trois autres verdicts ne sont PAS des trous.

### AUCUNE_PREUVE_DU_TOUT — 3 clauses

| n | clause | modules cites | pourquoi |
|---|---|---|---|
| 523 | LE KRAFTSTOFF A UN DOSSIER PAR MITARBEITER QUI ARCHIVE SA | — | ni citation au code, ni dossier de Revier qui la cite, ni revendication a ZUTEILUNG.json. C'est une vraie dette. |
| 525 | LE MATÉRIEL LOUÉ SE FAIT DANS L'APP ; CHAQUE PROFIL A SON POSTFACH | — | ni citation au code, ni dossier de Revier qui la cite, ni revendication a ZUTEILUNG.json. C'est une vraie dette. |
| 554 | LA SCHICHT DU MITARBEITER DIT LE STATUT DU MATÉRIEL DU JOUR ET SON UNITÉ ; ET UN RENOMMAGE DE FONCTION NE CHAN | — | ni citation au code, ni dossier de Revier qui la cite, ni revendication a ZUTEILUNG.json. C'est une vraie dette. |

### MODULE_HORS_TRAIN — 23 clauses

| n | clause | modules cites | pourquoi |
|---|---|---|---|
| 20 | Le DATENCENTER doit être DYNAMIQUE et SYNCHRONE avec toute l'app : | datencenter | citee dans datencenter, qu'aucun train sim5/kap-* ne porte et qui n'est pas le tronc commun : aucun chapitre SIM5 ne l'exerce par son domaine. |
| 22 | Dans le DATENCENTER, chaque document doit être VISIONNABLE (aperçu à | datencenter | citee dans datencenter, qu'aucun train sim5/kap-* ne porte et qui n'est pas le tronc commun : aucun chapitre SIM5 ne l'exerce par son domaine. |
| 26 | LA RÉPARTITION DES COÛTS EST FAUSSE — IL FAUT UN PANNEAU QUI LA RÈGLE. | statistik | citee dans statistik, qu'aucun train sim5/kap-* ne porte et qui n'est pas le tronc commun : aucun chapitre SIM5 ne l'exerce par son domaine. |
| 27 | MÊME CHOSE POUR LA PSA & LA KLEIDUNG. IL FAUT UN INVENTAIRE DES COÛTS : | statistik, verwaltung | citee dans statistik, verwaltung, qu'aucun train sim5/kap-* ne porte et qui n'est pas le tronc commun : aucun chapitre SIM5 ne l'exerce par son domaine. |
| 31 | UN JUSTIFICATIF DÉPOSÉ PORTE SA BAUSTELLE, ET S'Y RANGE TOUT SEUL | dateien | citee dans dateien, qu'aucun train sim5/kap-* ne porte et qui n'est pas le tronc commun : aucun chapitre SIM5 ne l'exerce par son domaine. |
| 36 | LE BAUSTELLEN-POSTFACH, RESTRUCTURÉ ET EN OSMOSE. | dateien | citee dans dateien, qu'aucun train sim5/kap-* ne porte et qui n'est pas le tronc commun : aucun chapitre SIM5 ne l'exerce par son domaine. |
| 72 | SCHULUNG = PÉRIODE VON–BIS, VERROU PLANNING, KOSTEN AVEC STATUT PAYÉ. | verwaltung | citee dans verwaltung, qu'aucun train sim5/kap-* ne porte et qui n'est pas le tronc commun : aucun chapitre SIM5 ne l'exerce par son domaine. |
| 74 | MEDIZINISCHE UNTERLAGEN : TOUT EST LÖSCHBAR. | verwaltung | citee dans verwaltung, qu'aucun train sim5/kap-* ne porte et qui n'est pas le tronc commun : aucun chapitre SIM5 ne l'exerce par son domaine. |
| 117 | LA SCHULDFRAGE SE TRANCHE À LA MAIN — ÊTRE NOMMÉ N'EST PAS ÊTRE | notation | citee dans notation, qu'aucun train sim5/kap-* ne porte et qui n'est pas le tronc commun : aucun chapitre SIM5 ne l'exerce par son domaine. |
| 119 | LE BARÈME DE NOTATION SE RÈGLE DANS L'APP. Ce qu'un manquement | notation | citee dans notation, qu'aucun train sim5/kap-* ne porte et qui n'est pas le tronc commun : aucun chapitre SIM5 ne l'exerce par son domaine. |
| 165 | LES DOCUMENTS PFLICHT ET LEUR BLOCAGE DU PLANNING : CHAÎNE À | koordination | citee dans koordination, qu'aucun train sim5/kap-* ne porte et qui n'est pas le tronc commun : aucun chapitre SIM5 ne l'exerce par son domaine. |
| 190 | LE PRÜFUNGSSCHEIN FERME PAR FONCTION. Cet ordre renverse la moitié | dokumentation, verwaltung | citee dans dokumentation, verwaltung, qu'aucun train sim5/kap-* ne porte et qui n'est pas le tronc commun : aucun chapitre SIM5 ne l'exerce par son domaine. |
| 192 | DANS MITTEILUNGEN, LES CHATS ARCHIVÉS VONT TOUT EN BAS. Wilfrid, le | chat | citee dans chat, qu'aucun train sim5/kap-* ne porte et qui n'est pas le tronc commun : aucun chapitre SIM5 ne l'exerce par son domaine. |
| 193 | LA DOCUMENTATION SE LIT SUR UNE FEUILLE ET DIT TOUT. Wilfrid, le | dokumentation | citee dans dokumentation, qu'aucun train sim5/kap-* ne porte et qui n'est pas le tronc commun : aucun chapitre SIM5 ne l'exerce par son domaine. |
| 200 | LE n°189 EST RELU, SUR DÉCISION DE WILFRID, ET LE LIVRE PORTE TOUTE | dokumentation | citee dans dokumentation, qu'aucun train sim5/kap-* ne porte et qui n'est pas le tronc commun : aucun chapitre SIM5 ne l'exerce par son domaine. |
| 203 | LE SALARIÉ ÉCRIT À UN SERVICE, LE SERVICE LUI RÉPOND, ET LES ANCIENNES | chat | citee dans chat, qu'aucun train sim5/kap-* ne porte et qui n'est pas le tronc commun : aucun chapitre SIM5 ne l'exerce par son domaine. |
| 217 | LA SORTIE D'USINE, CE QU'ELLE EMPORTE ET CE QU'ELLE LAISSE : DEUX | demo | citee dans demo, qu'aucun train sim5/kap-* ne porte et qui n'est pas le tronc commun : aucun chapitre SIM5 ne l'exerce par son domaine. |
| 244 | LE DÉPÔT DU BROUILLON DE LA CHECKLISTE AU BAUSTELLEN-POSTFACH EST | phasec | citee dans phasec, qu'aucun train sim5/kap-* ne porte et qui n'est pas le tronc commun : aucun chapitre SIM5 ne l'exerce par son domaine. |
| 420 | TOUTES LES BANDES « JOSAN DENKT MIT », DANS CHAQUE MODULE ET POUR CHAQUE PROFIL, SONT REDESSINÉES ET RENDUES C | koordination | citee dans koordination, qu'aucun train sim5/kap-* ne porte et qui n'est pas le tronc commun : aucun chapitre SIM5 ne l'exerce par son domaine. |
| 458 | LA FONCTION VOCALE DU JOSAN-ASSISTENT NE FONCTIONNE PAS ET DOIT ÊTRE | assistent | citee dans assistent, qu'aucun train sim5/kap-* ne porte et qui n'est pas le tronc commun : aucun chapitre SIM5 ne l'exerce par son domaine. |
| 519 | UN MITARBEITER PORTE PLUSIEURS FONCTIONS À LA FOIS, ET SA ZUORDNUNG | diagnose, verwaltung | citee dans diagnose, verwaltung, qu'aucun train sim5/kap-* ne porte et qui n'est pas le tronc commun : aucun chapitre SIM5 ne l'exerce par son domaine. |
| 522 | CORRIGER ET DÉPLOYER. Reçu le 08.10.2026 à 22 h 32. L'objet de la | notifications | citee dans notifications, qu'aucun train sim5/kap-* ne porte et qui n'est pas le tronc commun : aucun chapitre SIM5 ne l'exerce par son domaine. |
| 549 | UNE MODIFICATION D'UN JOUR DU KASTEN SE REPORTE, POSTE PAR POSTE, SUR LES AUTRES JOURS DE LA BAUSTELLE — ET C' | koordination, verlauf | citee dans koordination, verlauf, qu'aucun train sim5/kap-* ne porte et qui n'est pas le tronc commun : aucun chapitre SIM5 ne l'exerce par son domaine. |

## Clause par clause

| n | clause | verdict | domaines | etapes candidates | mesures |
|---|---|---|---|---|---|
| 11 | PLANNER ↔ FUHRPARK : l'EINSATZLEITUNG a ACCÈS au Fuhrpark (Übersicht des voitures). En pla | PREUVE_HORS_DU_CODE | — | — | — |
| 12 | PIED DU TIROIR MOBILE À ALLÉGER : depuis l'ajout de « Profil wechseln », le bas du tiroir  | PREUVE_HORS_DU_CODE | — | — | — |
| 14 | BAUSTELLENBOX SANS LN — TROIS voies, toutes depuis la box : | PREUVE_HORS_DU_CODE | — | — | — |
| 16 | RELIER le Datencenter et la réclamation de LN AU CÔTÉ MITARBEITER et | PREUVE_HORS_DU_CODE | — | — | — |
| 17 | PROPAGATION UNIVERSELLE : dès qu'un LN OU une RECHNUNG est zugeordnet, | CANDIDATES_MESUREES | fuhrpark, kraftstoff, lohn, material | S052 S053 S054 S055 S056 S057 S073 S074 +25 | S052:PASS S053-M01:PASS S053-M02:NOT_RUN S053-M03:PASS S053-M04:NOT_RUN |
| 18 | L'attribution par A-NUMMER porte sur un EINSATZZEITRAUM À PRÉCISER : | CANDIDATES_MESUREES | planung, kraftstoff, lohn, material | S027 S028 S029 S030 S031 S073 S074 S075 +24 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 19 | CRITÈRE EXACT de l'attribution groupée : TOUS les chantiers ayant | CANDIDATES_MESUREES | kraftstoff, material | S073 S074 S075 S076 S077 S068 S069 S070 +2 | S073-M01:DELEGUE_MA S073-M02:DELEGUE_MA S073-M03:DELEGUE_MA S073-M04:DELEGUE_MA S073-M05:DELEGUE_MA |
| 20 | Le DATENCENTER doit être DYNAMIQUE et SYNCHRONE avec toute l'app : | MODULE_HORS_TRAIN | — | — | — |
| 21 | IMPORT DEPUIS LE DATENCENTER : pour remplir un BAUSTELLEN-BOX | PREUVE_HORS_DU_CODE | — | — | — |
| 22 | Dans le DATENCENTER, chaque document doit être VISIONNABLE (aperçu à | MODULE_HORS_TRAIN | — | — | — |
| 23 | Le KRAFTSTOFF-MANAGER a accès COMPLET au FUHRPARK, mais en LECTURE | CANDIDATES_MESUREES | fuhrpark, kraftstoff, material | S052 S053 S054 S055 S056 S057 S073 S074 +8 | S052:PASS S053-M01:PASS S053-M02:NOT_RUN S053-M03:PASS S053-M04:NOT_RUN |
| 24 | LA DIFFÉRENCE DU TANKBELEG SE SOLDE, ET LA DETTE SE REMET À ZÉRO. | CANDIDATES_MESUREES | planung, fuhrpark, kraftstoff, ln | S027 S028 S029 S030 S031 S052 S053 S054 +22 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 25 | LA CONVERSATION AUTOUR DU TANKBELEG DOIT ÊTRE VISIBLE ET RÉPONDABLE | CANDIDATES_MESUREES | kraftstoff, ln, lohn | S073 S074 S075 S076 S077 S084 S085 S086 +28 | S073-M01:DELEGUE_MA S073-M02:DELEGUE_MA S073-M03:DELEGUE_MA S073-M04:DELEGUE_MA S073-M05:DELEGUE_MA |
| 26 | LA RÉPARTITION DES COÛTS EST FAUSSE — IL FAUT UN PANNEAU QUI LA RÈGLE. | MODULE_HORS_TRAIN | — | — | — |
| 27 | MÊME CHOSE POUR LA PSA & LA KLEIDUNG. IL FAUT UN INVENTAIRE DES COÛTS : | MODULE_HORS_TRAIN | — | — | — |
| 28 | SUPPRIMER UNE SCHICHT DEPUIS SA MINIATURE DOIT DEMANDER CONFIRMATION. | PREUVE_HORS_DU_CODE | — | — | — |
| 29 | LE KRAFTSTOFF SAISIT LES ADRESSES PRÉCISES DES BAUSTELLEN. | PREUVE_HORS_DU_CODE | — | — | — |
| 30 | LES NOMS PROPOSÉS DOIVENT CORRESPONDRE À LA FONCTION VOULUE. | PREUVE_HORS_DU_CODE | — | — | — |
| 31 | UN JUSTIFICATIF DÉPOSÉ PORTE SA BAUSTELLE, ET S'Y RANGE TOUT SEUL | MODULE_HORS_TRAIN | — | — | — |
| 32 | LA LEISTUNGSNOTE RESTE INTERNE. Le Mitarbeiter NE DOIT PAS voir sa | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 33 | UN CONGÉ NE TOUCHE PAS AU PLAN SANS L'ACCORD DE L'EINSATZLEITER. | CANDIDATES_MESUREES | lohn, planung | S078 S079 S080 S081 S082 S083 S126 S127 +14 | S078-M01:NOT_RUN S078-M02:NOT_RUN S078-M03:NOT_RUN S078-M04:NOT_RUN S078-M05:NOT_RUN |
| 34 | AUCUNE ZUORDNUNG AUTOMATIQUE N'EST DÉFINITIVE SANS UN HOMME. | CANDIDATES_MESUREES | fahrgemeinschaft, kraftstoff | S064 S065 S066 S067 S073 S074 S075 S076 +1 | S064:BLOCKED_ENV S065-M01:BLOCKED_ENV S065-M02:BLOCKED_ENV S065-M03:BLOCKED_ENV S065-M04:BLOCKED_ENV |
| 35 | AUCUNE FONCTION SANS CODE, NULLE PART. | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 36 | LE BAUSTELLEN-POSTFACH, RESTRUCTURÉ ET EN OSMOSE. | MODULE_HORS_TRAIN | — | — | — |
| 37 | LES MONTANTS SE RÈGLENT DANS L'APP, PAR MITARBEITER. | CANDIDATES_MESUREES | lohn | S078 S079 S080 S081 S082 S083 S126 S127 +9 | S078-M01:NOT_RUN S078-M02:NOT_RUN S078-M03:NOT_RUN S078-M04:NOT_RUN S078-M05:NOT_RUN |
| 38 | LE TEMPLATE VIDE EST LIVRÉ — LE GÉNÉRATEUR N'A PLUS D'EXCUSE. | CANDIDATES_MESUREES | lohn | S078 S079 S080 S081 S082 S083 S126 S127 +9 | S078-M01:NOT_RUN S078-M02:NOT_RUN S078-M03:NOT_RUN S078-M04:NOT_RUN S078-M05:NOT_RUN |
| 39 | SYNCHRONICITÉ, ECHTZEIT, NOTIFICATIONS OPTIMISÉES. | PREUVE_HORS_DU_CODE | — | — | — |
| 40 | LA SUPPRESSION EST UNE CASCADE AUTOMATIQUE, DOCUMENTÉE. | CANDIDATES_MESUREES | planung, unterkunft | S027 S028 S029 S030 S031 S058 S059 S060 +3 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 41 | LA SORTIE D'USINE — à la FIN du chantier, pas avant. | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 42 | LA DÉMO PARTAGÉE, EN LIGNE, BRANCHÉE PAR LE SEUL MASTER. | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 43 | LA GRANDE RECETTE FINALE — DES TESTS ULTRA-PUISSANTS, SANS AGENTS. | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 44 | TOUS LES MODULES : OPTIMISÉS ET RESTRUCTURÉS. | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 45 | UNTERKUNFT, VERSION COMPLÈTE. | CANDIDATES_MESUREES | unterkunft | S058 S059 S060 S061 S062 S063 | S058:BLOCKED_ENV S059-M01:BLOCKED_ENV S059-M02:BLOCKED_ENV S059-M03:BLOCKED_ENV S059-M04:BLOCKED_ENV |
| 46 | L'ÜBERZEIT SE RÈGLE PAR MITARBEITER. | CANDIDATES_MESUREES | lohn | S078 S079 S080 S081 S082 S083 S126 S127 +9 | S078-M01:NOT_RUN S078-M02:NOT_RUN S078-M03:NOT_RUN S078-M04:NOT_RUN S078-M05:NOT_RUN |
| 47 | QUATRE CHANTIERS OUVERTS, COMMANDÉS : | CANDIDATES_MESUREES | kraftstoff, lohn, unterkunft | S073 S074 S075 S076 S077 S078 S079 S080 +20 | S073-M01:DELEGUE_MA S073-M02:DELEGUE_MA S073-M03:DELEGUE_MA S073-M04:DELEGUE_MA S073-M05:DELEGUE_MA |
| 48 | LA MISSION EN 28 BLOCS — LA MÉTHODE DEVIENT LOI. | PREUVE_HORS_DU_CODE | — | — | — |
| 49 | LA CLÔTURE D'UN BLOC RÉPÈTE LE WORTLAUT MOT À MOT. | PREUVE_HORS_DU_CODE | — | — | — |
| 50 | NOUVEAU BLOC 29 — LE PDF DU MITARBEITERVERLAUF UTILISE LE TEMPLATE. | CANDIDATES_MESUREES | lohn | S078 S079 S080 S081 S082 S083 S126 S127 +9 | S078-M01:NOT_RUN S078-M02:NOT_RUN S078-M03:NOT_RUN S078-M04:NOT_RUN S078-M05:NOT_RUN |
| 51 | L'OUVERTURE D'UN BLOC RÉCITE D'ABORD LA DEMANDE, MOT À MOT. | PREUVE_HORS_DU_CODE | — | — | — |
| 52 | PERMISSIONS — TOUS LES MODULES, TOUS LES RÔLES DE L'APP. | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 53 | LES STATUTS DES SCHICHTEN NE SONT PAS TOUCHÉS. | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 54 | BLOC 3 = EXÉCUTER, MAIS SANS TOUCHER AUX STATUTS EUX-MÊMES. | PREUVE_HORS_DU_CODE | — | — | — |
| 55 | LN ET AUSFALLSCHICHTEN — SEUL STORNIERT EST EXCLU DU LN. | CANDIDATES_MESUREES | ln, lohn | S084 S085 S086 S087 S088 S089 S090 S091 +23 | S084:BLOCKED_ENV S085:BLOCKED_ENV S086:BLOCKED_ENV S087:DELEGUE_MA S088:DELEGUE_MA |
| 56 | RAPPEL DISCIPLINAIRE — LE RITUEL D'OUVERTURE N'EST PAS NÉGOCIABLE. | PREUVE_HORS_DU_CODE | — | — | — |
| 57 | UN LEISTUNGSNACHWEIS = PLUSIEURS PDF POSSIBLES. | CANDIDATES_MESUREES | ln | S084 S085 S086 S087 S088 S089 S090 S091 +6 | S084:BLOCKED_ENV S085:BLOCKED_ENV S086:BLOCKED_ENV S087:DELEGUE_MA S088:DELEGUE_MA |
| 58 | NOUVEAU BLOC — JUSTE APRÈS LE BLOC 8 : OPTIMISATION DE CHAQUE MODULE. | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 59 | LE BLOC D'OPTIMISATION VA À LA FIN — AVANT LE BLOC FINAL. | PREUVE_HORS_DU_CODE | — | — | — |
| 60 | LES MENUS D'AVANT SONT RESTAURÉS — LA CONSOLIDATION EST ANNULÉE. | PREUVE_HORS_DU_CODE | — | — | — |
| 61 | LN : PAS DE VORSCHLAG SANS UPLOAD — ZEITRAUM PAR LE SAKRA — | CANDIDATES_MESUREES | ln | S084 S085 S086 S087 S088 S089 S090 S091 +6 | S084:BLOCKED_ENV S085:BLOCKED_ENV S086:BLOCKED_ENV S087:DELEGUE_MA S088:DELEGUE_MA |
| 62 | LA WOCHEN-ÜBERSICHT OFFRE LE FUTUR SANS FIN. | CANDIDATES_MESUREES | planung | S027 S028 S029 S030 S031 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 63 | LES STATUTS REMONTENT AUSSI DANS LES LOHNS. | PREUVE_HORS_DU_CODE | — | — | — |
| 64 | KRANK PAYÉ UNIQUEMENT EN VOLLZEIT — URLAUB 12/24 JOURS. TRÈS IMPORTANT. | CANDIDATES_MESUREES | lohn | S078 S079 S080 S081 S082 S083 S126 S127 +9 | S078-M01:NOT_RUN S078-M02:NOT_RUN S078-M03:NOT_RUN S078-M04:NOT_RUN S078-M05:NOT_RUN |
| 65 | LE NOUVEAU TEMPLATE DE LOHN REMPLACE COMPLÈTEMENT L'ANCIEN. | CANDIDATES_MESUREES | lohn | S078 S079 S080 S081 S082 S083 S126 S127 +9 | S078-M01:NOT_RUN S078-M02:NOT_RUN S078-M03:NOT_RUN S078-M04:NOT_RUN S078-M05:NOT_RUN |
| 66 | UN BLOC DÉDIÉ AUX TEMPLATES/PDF — APRÈS LE MODULE LOHN. | PREUVE_HORS_DU_CODE | — | — | — |
| 67 | ENCHAÎNER TOUS LES BLOCS SANS S'ARRÊTER. | PREUVE_HORS_DU_CODE | — | — | — |
| 68 | NOUVEAU BLOC 27c — GLOBALE DEMO : LE SITE ENTIER, SANS TRACE. | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 69 | MITARBEITERVERLAUF-PDF — REPROCHE PUIS RÉTRACTATION. | PREUVE_HORS_DU_CODE | — | — | — |
| 70 | LE REGISTRE DOKUMENTTYPEN JE FUNKTION DOIT ÊTRE OPTIMISÉ. | PREUVE_HORS_DU_CODE | — | — | — |
| 71 | LES HEURES BÜRO REMONTENT DANS LE NACHWEIS — JOUR APRÈS JOUR. | PREUVE_HORS_DU_CODE | — | — | — |
| 72 | SCHULUNG = PÉRIODE VON–BIS, VERROU PLANNING, KOSTEN AVEC STATUT PAYÉ. | MODULE_HORS_TRAIN | — | — | — |
| 73 | URLAUBSVERWALTUNG : LE DOSSIER PAR MITARBEITER D'ABORD. | PREUVE_HORS_DU_CODE | — | — | — |
| 74 | MEDIZINISCHE UNTERLAGEN : TOUT EST LÖSCHBAR. | MODULE_HORS_TRAIN | — | — | — |
| 75 | LES DOKUMENTTYPEN NE SONT PAS « JE FUNKTION » — UN PFLICHT-DOKUMENT | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 76 | ADRESSE CARBURANT : GENAU — STRASSE + ORT OBLIGATOIRES, DÉPART ET ARRIVÉE. | CANDIDATES_MESUREES | kraftstoff | S073 S074 S075 S076 S077 | S073-M01:DELEGUE_MA S073-M02:DELEGUE_MA S073-M03:DELEGUE_MA S073-M04:DELEGUE_MA S073-M05:DELEGUE_MA |
| 77 | LA SUPPRESSION MANUELLE D'UNE BAUSTELLE DOIT ÊTRE RAPIDE ET FIABLE. | PREUVE_HORS_DU_CODE | — | — | — |
| 78 | LE BLOC 27 (OPTIMISATION DES MENUS) EST SAUTÉ. | PREUVE_HORS_DU_CODE | — | — | — |
| 79 | BLOC 27b PRÉCISÉ : 50 SCÉNARIOS PAR MODULE, CORRIGER JUSQU'À CE QUE ÇA MARCHE. | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 80 | LES SCÉNARIOS DU 27b SIMULENT LES CONDITIONS RÉELLES ET | PREUVE_HORS_DU_CODE | — | — | — |
| 81 | BLOC 27b = TEST GLOBAL + AUDIT EN DÉTAIL DE TOUTE L'APPLICATION. | PREUVE_HORS_DU_CODE | — | — | — |
| 82 | TOUTE ERREUR VUE EST CORRIGÉE AVANT DE CONTINUER. | PREUVE_HORS_DU_CODE | — | — | — |
| 83 | L'AUDIT SE FAIT PAR PROFIL — TOUS LES PROFILS, TOUTES LEURS | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 84 | APRÈS LES PROFILS : 100 SCÉNARIOS « VIE QUOTIDIENNE » EN PLUS. | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 85 | TESTER AUSSI : NOTIFICATIONS, SYNCHRONISATION, CHATS, ETC. | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 86 | LA CAMPAGNE 27b S'ENCHAÎNE SANS S'ARRÊTER, JUSQU'À LA FIN. | PREUVE_HORS_DU_CODE | — | — | — |
| 87 | BUDGET TOKENS SERRÉ — L'AUDIT CONTINUE EN MODE ÉCONOME. | PREUVE_HORS_DU_CODE | — | — | — |
| 88 | LA NUIT DE L'AUDIT : TOUT FINIR PENDANT QUE WILFRID DORT. | PREUVE_HORS_DU_CODE | — | — | — |
| 89 | 100 % DES ANFORDERUNGEN, AUCUNE FONCTION INVISIBLE. | PREUVE_HORS_DU_CODE | — | — | — |
| 90 | L'APP ENTRE EN UTILISATION DEMAIN — TOUT DOIT ÊTRE PRÊT AU RÉVEIL. | PREUVE_HORS_DU_CODE | — | — | — |
| 91 | APRÈS TOUT LE RESTE : 100 SCÉNARIOS « RETRANCHEMENTS » DE PLUS. | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 92 | LA DÉMO RESPECTE TOUTES LES FONCTIONNALITÉS DE L'APP. | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 93 | TOUS LES MENUS : ULTRA BEAUX, TRÈS PROPRES, CHICS — ET MOBILE | PREUVE_HORS_DU_CODE | — | — | — |
| 94 | AUCUNE ACTION SANS SUITE — ET LES NOTIFICATIONS DOIVENT MARCHER, | PREUVE_HORS_DU_CODE | — | — | — |
| 95 | ENSUITE : ENCORE UN AUDIT EN PROFONDEUR — DÉMO ET VERSION | PREUVE_HORS_DU_CODE | — | — | — |
| 96 | URLAUB & VORSCHUSS : VISIBLES DE VERWALTUNG/EINSATZPLANUNG/LOHN — | PREUVE_HORS_DU_CODE | — | — | — |
| 97 | STATISTIK VÉRIFIÉ : TOUS LES KOSTEN REMONTENT, LE FORFAIT JOUE. | PREUVE_HORS_DU_CODE | — | — | — |
| 98 | LE PDF DU NACHWEIS SUIT STRICTEMENT LA VORLAGE FOURNIE. | PREUVE_HORS_DU_CODE | — | — | — |
| 99 | LE VERLAUF A ENFIN SON ÉCRAN. | PREUVE_HORS_DU_CODE | — | — | — |
| 100 | DEUX DÉFAUTS GRAVES DE NOTIFICATIONS, TROUVÉS ET CORRIGÉS (06.08). | PREUVE_HORS_DU_CODE | — | — | — |
| 101 | OUI — LA GLOBALE DEMO EST MULTI-UTILISATEURS ET EN TEMPS RÉEL. | PREUVE_HORS_DU_CODE | — | — | — |
| 102 | LOHNSTEUERKLASSEN 1–6 SELON LA LOI ALLEMANDE — COMPLÉTÉES. | PREUVE_PAR_DOSSIER | — | — | — |
| 103 | ABWESENHEITS-ÜBERSICHT — NOUVEL ÉCRAN + SAISIE BUREAU. | CANDIDATES_MESUREES | lohn | S078 S079 S080 S081 S082 S083 S126 S127 +9 | S078-M01:NOT_RUN S078-M02:NOT_RUN S078-M03:NOT_RUN S078-M04:NOT_RUN S078-M05:NOT_RUN |
| 104 | RÈGLES DE PAIE DES ABSENCES — PANNEAU PAR VERTRAGSART. | PREUVE_HORS_DU_CODE | — | — | — |
| 105 | L'EXCEL N'EST PLUS LA PORTE D'ENTRÉE — L'APP EST LA SOURCE. | PREUVE_HORS_DU_CODE | — | — | — |
| 106 | LA SAISIE QUI S'EFFACE TOUTE SEULE — BUG RÉEL, CORRIGÉ À LA RACINE. | PREUVE_HORS_DU_CODE | — | — | — |
| 107 | LES NUMÉROS DE FACTURATION DANS LE BAUSTELLENKASTEN. | PREUVE_HORS_DU_CODE | — | — | — |
| 108 | PROJEKTE & NACHTRÄGE — LE MODULE, LE PROFIL, LE CONCEPT ACTÉ. | PREUVE_HORS_DU_CODE | — | — | — |
| 109 | L'IST SE CORRIGE À LA MAIN — ET LE MATÉRIEL A SON UNITÉ. | PREUVE_HORS_DU_CODE | — | — | — |
| 110 | LE GROS WARNUNG — LN ET TANKBELEG INEXISTANTS, TANT QUE PAS BEARBEITET. | PREUVE_HORS_DU_CODE | — | — | — |
| 111 | LE REGISTRE FUSIONNE CE QUI VA ENSEMBLE — CLASSEMENT STRICT. | PREUVE_HORS_DU_CODE | — | — | — |
| 112 | LE PROJET PROPOSE SES BAUSTELLEN — ET ACCEPTE LA MAIN. | PREUVE_HORS_DU_CODE | — | — | — |
| 113 | FAHRGEMEINSCHAFT INTELLIGENTE + UNTERKUNFT-IMPAKT. | CANDIDATES_MESUREES | fahrgemeinschaft, unterkunft | S064 S065 S066 S067 S058 S059 S060 S061 +2 | S064:BLOCKED_ENV S065-M01:BLOCKED_ENV S065-M02:BLOCKED_ENV S065-M03:BLOCKED_ENV S065-M04:BLOCKED_ENV |
| 114 | LES VORSCHÜSSE RETOMBENT CHEZ LE LOHN — AVEC ÜBERSICHT. | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 115 | LE VORSCHUSS SE COUPE AU SALAIRE DU 15. | PREUVE_HORS_DU_CODE | — | — | — |
| 116 | STORNIERT = STORNIERT PARTOUT — LES TROUS COMBLÉS. | CANDIDATES_MESUREES | material | S068 S069 S070 S071 S072 | S068:NOT_RUN S069-M01:PASS S069-M02:PASS S069-M03:PASS S069-M04:PASS |
| 117 | LA SCHULDFRAGE SE TRANCHE À LA MAIN — ÊTRE NOMMÉ N'EST PAS ÊTRE | MODULE_HORS_TRAIN | — | — | — |
| 118 | UNE SEULE POLICE DANS TOUTE L'APP. Quatre piles Inter | PREUVE_HORS_DU_CODE | — | — | — |
| 119 | LE BARÈME DE NOTATION SE RÈGLE DANS L'APP. Ce qu'un manquement | MODULE_HORS_TRAIN | — | — | — |
| 120 | ÉCHELLE TYPOGRAPHIQUE + FIN DU CONCEPT D'OPTIMISATION. | PREUVE_HORS_DU_CODE | — | — | — |
| 121 | LES SIX POINTS SONT CÂBLÉS À DES ÉCRANS. | PREUVE_HORS_DU_CODE | — | — | — |
| 122 | LE FUNKTIONSZUSATZ DÉPEND DE L'HOMME, PAS DE LA FONCTION SEULE. | PREUVE_PAR_DOSSIER | — | — | — |
| 123 | §6 EST COMPLET — LES TROIS DERNIERS VOLETS SONT AU GESTE. | PREUVE_HORS_DU_CODE | — | — | — |
| 124 | LE TRANSFERT DANS LE RETOUR GROUPÉ, ET LA CASCADE QUI AGIT. | CANDIDATES_MESUREES | material | S068 S069 S070 S071 S072 | S068:NOT_RUN S069-M01:PASS S069-M02:PASS S069-M03:PASS S069-M04:PASS |
| 125 | LE CONCEPT D'OPTIMISATION EST COUVERT — §7, §9.4, §12. | PREUVE_HORS_DU_CODE | — | — | — |
| 126 | §12 EST À L'ÉCRAN — ET LE VERLAUF DIT ENFIN LES CONSÉQUENCES. | PREUVE_HORS_DU_CODE | — | — | — |
| 127 | §14.3 — LE CONFLIT DE VERSION SE DIT EN CLAIR, ET NE SE PERD | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 128 | LA REVUE QUE JE DEVAIS ET QUE J'AVAIS OUBLIÉE. | PREUVE_HORS_DU_CODE | — | — | — |
| 129 | LES DOUZE POINTS SANS ÉCRAN SONT BRANCHÉS. | CANDIDATES_MESUREES | fuhrpark | S052 S053 S054 S055 S056 S057 | S052:PASS S053-M01:PASS S053-M02:NOT_RUN S053-M03:PASS S053-M04:NOT_RUN |
| 130 | CE QUI EST OUVERT DOIT S'OUVRIR. | PREUVE_HORS_DU_CODE | — | — | — |
| 131 | UNE CLASSE INVENTÉE NE CASSE RIEN — ELLE NE FAIT RIEN. | PREUVE_HORS_DU_CODE | — | — | — |
| 132 | §3.4 — L'EMPREINTE NE CONNAISSAIT NI LA FONCTION NI LA VIRGULE. | PREUVE_HORS_DU_CODE | — | — | — |
| 133 | LA PORTE DE CONFIRMATION RENDAIT INVISIBLE CE QU'ELLE DEVAIT | PREUVE_HORS_DU_CODE | — | — | — |
| 134 | §3.4 — « GANZE WOCHE » NE SIGNE PLUS POUR DEMAIN. | PREUVE_HORS_DU_CODE | — | — | — |
| 135 | §3.4 — APRÈS LA SCHICHT, C'EST QUELQU'UN D'AUTRE QUI ÉCRIT. | CANDIDATES_MESUREES | planung | S027 S028 S029 S030 S031 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 136 | LES TROIS GARDE-FOUS ÉTAIENT ÉCRITS ; DEUX ÉTAIENT CONTREDITS. | CANDIDATES_MESUREES | kraftstoff | S073 S074 S075 S076 S077 | S073-M01:DELEGUE_MA S073-M02:DELEGUE_MA S073-M03:DELEGUE_MA S073-M04:DELEGUE_MA S073-M05:DELEGUE_MA |
| 137 | LES DEUX COMPLÉMENTS, ET LES DEUX DOUBLONS. | CANDIDATES_MESUREES | material | S068 S069 S070 S071 S072 | S068:NOT_RUN S069-M01:PASS S069-M02:PASS S069-M03:PASS S069-M04:PASS |
| 138 | §14.1 — UN ACTE DU MÉTIER FAIT SEPT CHOSES, OU IL N'EXISTE PAS. | PREUVE_HORS_DU_CODE | — | — | — |
| 139 | §14.2 — LA MATRICE DES DROITS TENAIT EN TROIS DOMAINES ; LE RESTE | PREUVE_HORS_DU_CODE | — | — | — |
| 140 | LE DÉFAUT DE CE TRAVAIL-CI, TROUVÉ AU NAVIGATEUR. | PREUVE_HORS_DU_CODE | — | — | — |
| 141 | BLANC SUR BLANC : LE TEXTE EST LÀ, IL NE SE VOIT PLUS. | PREUVE_HORS_DU_CODE | — | — | — |
| 142 | UNE SECTION SANS CORPS COLLE SON CONTENU AU BORD. | PREUVE_HORS_DU_CODE | — | — | — |
| 143 | LE BÜRO EST UNE PAIE COMPLÈTE, ET ELLE NE SE MÉLANGE PAS À CELLE DU | CANDIDATES_MESUREES | lohn | S078 S079 S080 S081 S082 S083 S126 S127 +9 | S078-M01:NOT_RUN S078-M02:NOT_RUN S078-M03:NOT_RUN S078-M04:NOT_RUN S078-M05:NOT_RUN |
| 144 | LE REPORT (UEBERTRAG) VERFAELLT AM 30.03 — TRANCHE PAR WILFRID. | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 152 | FEIERTAG — TROIS CAS, ET LE BÜRO FAIT EXCEPTION. CORRECTION DE | CANDIDATES_MESUREES | lohn | S078 S079 S080 S081 S082 S083 S126 S127 +9 | S078-M01:NOT_RUN S078-M02:NOT_RUN S078-M03:NOT_RUN S078-M04:NOT_RUN S078-M05:NOT_RUN |
| 153 | URLAUB ET KRANKSCHREIBUNG — LE SEUL CONTRAT VOLLZEIT Y A DROIT. | CANDIDATES_MESUREES | lohn | S078 S079 S080 S081 S082 S083 S126 S127 +9 | S078-M01:NOT_RUN S078-M02:NOT_RUN S078-M03:NOT_RUN S078-M04:NOT_RUN S078-M05:NOT_RUN |
| 154 | ÜBERZEIT — TOUJOURS AU COMPTEUR, ET REPORTÉES AU MOIS SUIVANT. | CANDIDATES_MESUREES | lohn | S078 S079 S080 S081 S082 S083 S126 S127 +9 | S078-M01:NOT_RUN S078-M02:NOT_RUN S078-M03:NOT_RUN S078-M04:NOT_RUN S078-M05:NOT_RUN |
| 155 | UNE FACTURE, UN CHANTIER, UNE SEULE AUTORITÉ. | CANDIDATES_MESUREES | ln | S084 S085 S086 S087 S088 S089 S090 S091 +6 | S084:BLOCKED_ENV S085:BLOCKED_ENV S086:BLOCKED_ENV S087:DELEGUE_MA S088:DELEGUE_MA |
| 156 | LA CLÔTURE SUIT LE MOIS CALENDAIRE. Le Monatsabschluss se fait | PREUVE_HORS_DU_CODE | — | — | — |
| 157 | BÜRO — STANDARD, PUIS GRILLE. Deux choses, dans cet ordre. | PREUVE_HORS_DU_CODE | — | — | — |
| 158 | LE RÉGLAGE `ÜZ %` ET LA COLONNE `ÜZ` RESTENT — CE N'EST PAS DU | PREUVE_HORS_DU_CODE | — | — | — |
| 159 | LOHNART DATEV DES ZUSCHLÄGE — FIXES, SAISISSABLES, RANG PAR | CANDIDATES_MESUREES | lohn | S078 S079 S080 S081 S082 S083 S126 S127 +9 | S078-M01:NOT_RUN S078-M02:NOT_RUN S078-M03:NOT_RUN S078-M04:NOT_RUN S078-M05:NOT_RUN |
| 160 | LE RÜCKGABE-RADAR TIENT LES DEUX PROMESSES DE SES ÉCRANS. | CANDIDATES_MESUREES | material | S068 S069 S070 S071 S072 | S068:NOT_RUN S069-M01:PASS S069-M02:PASS S069-M03:PASS S069-M04:PASS |
| 161 | LA GESCHÄFTSFÜHRUNG A VRAIMENT « VOLLER ZUGRIFF (WIE MASTER) ». | CANDIDATES_MESUREES | lohn | S078 S079 S080 S081 S082 S083 S126 S127 +9 | S078-M01:NOT_RUN S078-M02:NOT_RUN S078-M03:NOT_RUN S078-M04:NOT_RUN S078-M05:NOT_RUN |
| 162 | LA MITARBEITER-ANSICHT REGARDE — ELLE N'AGIT JAMAIS AU NOM DU | CANDIDATES_MESUREES | planung, kraftstoff, ln, material | S027 S028 S029 S030 S031 S073 S074 S075 +21 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 163 | LA RELANCE NE SUIT PAS L'HOMME — ELLE SUIT LA DISPOSITION. | CANDIDATES_MESUREES | material | S068 S069 S070 S071 S072 | S068:NOT_RUN S069-M01:PASS S069-M02:PASS S069-M03:PASS S069-M04:PASS |
| 164 | DEUX NOMS POUR DEUX FAITS — LA TUILE REND LE NOM « RÜCKGABE- | CANDIDATES_MESUREES | material | S068 S069 S070 S071 S072 | S068:NOT_RUN S069-M01:PASS S069-M02:PASS S069-M03:PASS S069-M04:PASS |
| 165 | LES DOCUMENTS PFLICHT ET LEUR BLOCAGE DU PLANNING : CHAÎNE À | MODULE_HORS_TRAIN | — | — | — |
| 166 | UN VORSCHLAG DE RETOUR ACCEPTÉ NE FAIT PAS TAIRE L'AVENIR. | CANDIDATES_MESUREES | material | S068 S069 S070 S071 S072 | S068:NOT_RUN S069-M01:PASS S069-M02:PASS S069-M03:PASS S069-M04:PASS |
| 167 | UN GROUPE REPLIÉ PORTE LA COULEUR DE SON ITEM LE PLUS URGENT, | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 168 | LA CLOCHE « BELEGUNG OHNE MITARBEITER-KONTO » SONNE TANT QUE | CANDIDATES_MESUREES | unterkunft | S058 S059 S060 S061 S062 S063 | S058:BLOCKED_ENV S059-M01:BLOCKED_ENV S059-M02:BLOCKED_ENV S059-M03:BLOCKED_ENV S059-M04:BLOCKED_ENV |
| 169 | « HANS MÜLLER » ET « hans müller » SONT LE MÊME HOMME. | CANDIDATES_MESUREES | planung, kraftstoff, lohn, unterkunft | S027 S028 S029 S030 S031 S073 S074 S075 +25 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 170 | PAS DE ZUORDNUNG SANS PERMIS AU DOSSIER — L'ABSENT REFUSE | CANDIDATES_MESUREES | fahrgemeinschaft, fuhrpark | S064 S065 S066 S067 S052 S053 S054 S055 +2 | S064:BLOCKED_ENV S065-M01:BLOCKED_ENV S065-M02:BLOCKED_ENV S065-M03:BLOCKED_ENV S065-M04:BLOCKED_ENV |
| 171 | LA PORTE DU PLANNING EXIGE UN SALARIÉ ENREGISTRÉ. | CANDIDATES_MESUREES | planung | S027 S028 S029 S030 S031 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 172 | LA CLOCHE DE LA DISPOSITION SUIT L'UNION, ET SON TEXTE NOMME | CANDIDATES_MESUREES | material | S068 S069 S070 S071 S072 | S068:NOT_RUN S069-M01:PASS S069-M02:PASS S069-M03:PASS S069-M04:PASS |
| 173 | LE MOT `hoch` PORTE LE DEVOIR D'UN `wichtig`. | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 174 | LA CAMPAGNE COMMENCE PAR UN MITARBEITER-TEST PLANIFIABLE. | PREUVE_PAR_DOSSIER | — | — | — |
| 175 | LES MITARBEITER-TEST SE CRÉENT UNE FOIS, POUR TOUTE LA CAMPAGNE. | PREUVE_HORS_DU_CODE | — | — | — |
| 176 | LE TRANSVERSAL POUSSE LE SCÉNARIO JUSQU'AU BOUT DE SES IMPACTS. | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 177 | LE MOTEUR APPLIQUE LES MIGRATIONS, ET LES ÉPROUVE À L'ÉCRAN. | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 178 | LE CALIBRAGE DU MOTEUR : LE MODÈLE SUIT LA NATURE, LA CHARGE | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 179 | URLAUB ET KRANKSCHREIBUNG COTE BÜRO : LA MÊME RÈGLE QUE LA | PREUVE_HORS_DU_CODE | — | — | — |
| 180 | Q20 TRANCHÉE, BRANCHE (b) : LA PORTE JOUE AUSSI LES ÉCRANS | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 181 | Q19 TRANCHÉE, BRANCHE (b) : LE MOTEUR SE CONNECTE SEUL. Le | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 182 | Q18 TRANCHÉE, AU-DELÀ DES DEUX BRANCHES PROPOSÉES : LA SÉRIE | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 183 | L'ÉPREUVE FINALE DES MIGRATIONS, AVANT LE RESET FINAL. | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 184 | LA VÉRIFICATION DES MIGRATIONS VIT À TROIS ÉTAGES. Précise | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 185 | LA LOI DU POUCE ET LES TABLEAUX DE SAISIE : LA CELLULE N'EST PAS | PREUVE_HORS_DU_CODE | — | — | — |
| 186 | LE MOTEUR NE BLOQUE PLUS : IL TRANCHE, ET LES TESTS CONTINUENT. | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 187 | LE PARALLÉLISME DE LA MESURE : SIX WORKERS, TOUJOURS. | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 188 | UN DOSSIER TROP GROS SE DECOUPE, PAR LA MAIN QUI LE TIENT. | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 189 | LA DOCUMENTATION D'UNE ABTEILUNG. | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 190 | LE PRÜFUNGSSCHEIN FERME PAR FONCTION. Cet ordre renverse la moitié | MODULE_HORS_TRAIN | — | — | — |
| 191 | LA DOCUMENTATION SE LIT À L'ÉCRAN AVANT DE PARTIR. Wilfrid, le | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 192 | DANS MITTEILUNGEN, LES CHATS ARCHIVÉS VONT TOUT EN BAS. Wilfrid, le | MODULE_HORS_TRAIN | — | — | — |
| 193 | LA DOCUMENTATION SE LIT SUR UNE FEUILLE ET DIT TOUT. Wilfrid, le | MODULE_HORS_TRAIN | — | — | — |
| 194 | LES DONNÉES DE DÉMO COUVRENT TOUTE L'APP. Wilfrid, le 11.09.2026 à | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 195 | LA DOCUMENTATION EST LA VIE DE L'APP, PAS SES CHANGEMENTS. Cette | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 196 | LE VERLAUF EST REMIS À ZÉRO. Wilfrid, le 12.09.2026 : « VERLAUF — | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 197 | LES QUINZE DÉCISIONS DU CONCEPT DE DOCUMENTATION SONT PRISES, DANS | CANDIDATES_MESUREES | lohn | S078 S079 S080 S081 S082 S083 S126 S127 +9 | S078-M01:NOT_RUN S078-M02:NOT_RUN S078-M03:NOT_RUN S078-M04:NOT_RUN S078-M05:NOT_RUN |
| 198 | TROIS CHROME À LA FOIS. L'ordre fixe le plafond du pool de | PREUVE_HORS_DU_CODE | — | — | — |
| 199 | LA DÉMO DOCUMENTE TOUTES LES ABTEILUNGEN. Recensé sur la démo avant | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 200 | LE n°189 EST RELU, SUR DÉCISION DE WILFRID, ET LE LIVRE PORTE TOUTE | MODULE_HORS_TRAIN | — | — | — |
| 201 | LA PIÈCE NE DIT PLUS D'OÙ VIENT LE NOM. La documentation nomme les | CANDIDATES_MESUREES | ln | S084 S085 S086 S087 S088 S089 S090 S091 +6 | S084:BLOCKED_ENV S085:BLOCKED_ENV S086:BLOCKED_ENV S087:DELEGUE_MA S088:DELEGUE_MA |
| 202 | LA TAILLE ET LA POLICE D'ÉCRITURE SE RÈGLENT À VOLONTÉ. Neuf crans de | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 203 | LE SALARIÉ ÉCRIT À UN SERVICE, LE SERVICE LUI RÉPOND, ET LES ANCIENNES | MODULE_HORS_TRAIN | — | — | — |
| 204 | LES DEUX DÉFAUTS TROUVÉS PAR LA CONSOLE SONT CORRIGÉS. Ils n'ont été | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 205 | LA PORTE D'ENTRÉE : TROIS LIGNES, ET RIEN QUI ENCOMBRE. Une suite | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 206 | LE CHOIX DE LA POLICE SE VOIT, ET IL PORTE LE THÈME DE LA MAISON. | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 207 | LE RÉGLAGE D'AFFICHAGE NE DESCEND PLUS CHEZ TOUT LE MONDE. | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 208 | LA LANGUE SUIT LA MÊME RÈGLE QUE LA TAILLE ET LA POLICE. Le n°207 | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 209 | LA CAMPAGNE SE TERMINE : CE QUI N'A PAS ÉTÉ JOUÉ SE JOUE, CE QUI A | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 210 | LE SOL DU STAGING EST REMIS À ZÉRO, SUR ORDRE DE WILFRID. C'est le | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 211 | CHAQUE PROCESSUS SA TABLE, ET PLUS AUCUNE COLLISION. Trois phrases | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 212 | LE CHEMIN : SEMER, MIGRER LE STAGING, ÉPROUVER DES DEUX CÔTÉS, PUIS | PREUVE_HORS_DU_CODE | — | — | — |
| 213 | SEMER TOUT CE QUI EST VIDE, PUIS TOUT RENDRE. Deux exigences en une | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 214 | LE SEMIS COUVRE TOUS LES ASPECTS, PAS SEULEMENT CE QU'ON A SOUS LA | PREUVE_HORS_DU_CODE | — | — | — |
| 215 | CHAQUE PROCESSUS A SA MIGRATION, ET AUCUN COULOIR N'EST OUBLIÉ. | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 216 | UNE ATTRIBUTION SE PROUVE PAR UNE SOURCE INDÉPENDANTE, PAS PAR SA | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 217 | LA SORTIE D'USINE, CE QU'ELLE EMPORTE ET CE QU'ELLE LAISSE : DEUX | MODULE_HORS_TRAIN | — | — | — |
| 218 | LES PDF SONT DE NOUVEAU PERMIS. L'ordre du 17.09 visait un concept | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 219 | LE CONCEPT DE PROFESSIONNALISATION COMPLÈTE EST ACCEPTÉ, ET CHAQUE | CANDIDATES_MESUREES | planung, ln, lohn, material, unterkunft | S027 S028 S029 S030 S031 S084 S085 S086 +39 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 220 | ATWS : LE NOMBRE DE BOX À CÔTÉ DE LA QUANTITÉ, ET POUR LES ATWS | CANDIDATES_MESUREES | material | S068 S069 S070 S071 S072 | S068:NOT_RUN S069-M01:PASS S069-M02:PASS S069-M03:PASS S069-M04:PASS |
| 221 | LES DEUX MONDES AU MÊME NIVEAU, TOUJOURS, ET À TOUS LES ÉTAGES. | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 222 | LE LOHN-MANAGER RÉAJUSTE LES HEURES DE TOUT LE MONDE, ET TOUT ÉCART | CANDIDATES_MESUREES | lohn | S078 S079 S080 S081 S082 S083 S126 S127 +9 | S078-M01:NOT_RUN S078-M02:NOT_RUN S078-M03:NOT_RUN S078-M04:NOT_RUN S078-M05:NOT_RUN |
| 223 | LES ONZE RÈGLES OUVERTES REÇOIVENT LEUR RÉPONSE. Ce qui est RÈGLE | CANDIDATES_MESUREES | ln, lohn | S084 S085 S086 S087 S088 S089 S090 S091 +23 | S084:BLOCKED_ENV S085:BLOCKED_ENV S086:BLOCKED_ENV S087:DELEGUE_MA S088:DELEGUE_MA |
| 224 | SIX RÉPONSES, SIX RÈGLES. ① « Helfer » sans autre précision vaut | CANDIDATES_MESUREES | unterkunft | S058 S059 S060 S061 S062 S063 | S058:BLOCKED_ENV S059-M01:BLOCKED_ENV S059-M02:BLOCKED_ENV S059-M03:BLOCKED_ENV S059-M04:BLOCKED_ENV |
| 225 | LES STAMMDATEN DE PRODUCTION : LE BLOC FAIT FOI, LES DIX DE LA TABLE | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 226 | UPDATE 17 : LA SAISIE DES HEURES DE CHANTIER EST CENTRALISÉE. Ce | CANDIDATES_MESUREES | lohn, planung, ln | S078 S079 S080 S081 S082 S083 S126 S127 +28 | S078-M01:NOT_RUN S078-M02:NOT_RUN S078-M03:NOT_RUN S078-M04:NOT_RUN S078-M05:NOT_RUN |
| 227 | UPDATE 17 BIS : LE BÜRO-KALENDER, LA SAISIE PAR EXCEPTION. Ce que | CANDIDATES_MESUREES | lohn | S078 S079 S080 S081 S082 S083 S126 S127 +9 | S078-M01:NOT_RUN S078-M02:NOT_RUN S078-M03:NOT_RUN S078-M04:NOT_RUN S078-M05:NOT_RUN |
| 228 | LE RENDU PREMIUM, POUR TOUT CE QUI EST LIVRÉ ET TOUT CE QUI LE SERA. | CANDIDATES_MESUREES | planung, ln, lohn, material, unterkunft | S027 S028 S029 S030 S031 S084 S085 S086 +39 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 229 | LES FONCTIONS SONT NACHWEISFEST, LE NACHWEIS REÇOIT UN GABARIT NEUF À | CANDIDATES_MESUREES | lohn | S078 S079 S080 S081 S082 S083 S126 S127 +9 | S078-M01:NOT_RUN S078-M02:NOT_RUN S078-M03:NOT_RUN S078-M04:NOT_RUN S078-M05:NOT_RUN |
| 230 | LES TROIS MANUELS COCKPIT DU LEISTUNGSNACHWEIS SONT LA SPÉCIFICATION | CANDIDATES_MESUREES | planung, ln | S027 S028 S029 S030 S031 S084 S085 S086 +11 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 231 | LE SCHICHT-DETAIL EST LA SOURCE DE TOUS LES DOCUMENTS. Ce que | CANDIDATES_MESUREES | planung | S027 S028 S029 S030 S031 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 232 | LE GATE SWEEP ET LE SEITENABDECKUNG À 100 %, POUR TOUT CE QUI EST | CANDIDATES_MESUREES | planung, ln, lohn, material, unterkunft | S027 S028 S029 S030 S031 S084 S085 S086 +39 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 233 | « GS/SR » N'EXISTE PAS : LA COLONNE DU LEISTUNGSNACHWEIS INFRAGO EST | CANDIDATES_MESUREES | ln | S084 S085 S086 S087 S088 S089 S090 S091 +6 | S084:BLOCKED_ENV S085:BLOCKED_ENV S086:BLOCKED_ENV S087:DELEGUE_MA S088:DELEGUE_MA |
| 234 | « ART DER ARBEIT » DANS LE SCHICHT-DETAIL SERT À LA BAUSTELLEN- | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 235 | UNE BAUSTELLE ENGENDRE AUTOMATIQUEMENT SA BAUSTELLEN-CHECKLISTE, UNE | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 236 | LA BAUSTELLENKONTROLLE SE PRÉPARE SUR PRESSION D'UN BOUTON, UNE PAR | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 237 | UN LEISTUNGSNACHWEIS PAR BAUSTELLE, POUR SON LEISTUNGSZEITRAUM. Ce | CANDIDATES_MESUREES | ln | S084 S085 S086 S087 S088 S089 S090 S091 +6 | S084:BLOCKED_ENV S085:BLOCKED_ENV S086:BLOCKED_ENV S087:DELEGUE_MA S088:DELEGUE_MA |
| 238 | LE LEISTUNGSNACHWEIS INFRAGO, CORRIGÉ PAR WILFRID. Ce qu'il ordonne | CANDIDATES_MESUREES | ln | S084 S085 S086 S087 S088 S089 S090 S091 +6 | S084:BLOCKED_ENV S085:BLOCKED_ENV S086:BLOCKED_ENV S087:DELEGUE_MA S088:DELEGUE_MA |
| 239 | FWD ET FSG : LA REMARQUE PREND LE DÉBORDEMENT DU MATÉRIEL, ET | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 240 | LE POINT 12 DES MANUELS FWD ET FSG EST RETIRÉ ; TOUS LES DOCUMENTS | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 241 | LA PLANIFICATION DES SCHICHTEN : LA CLOCHE VA AUX « ABGERECHNET | CANDIDATES_MESUREES | planung | S027 S028 S029 S030 S031 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 242 | « ABGERECHNET ALS » VIDE VAUT « WIE GEMELDET ». Confirmation de la | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 243 | LE BOUTON « AKTE ANLEGEN » S'AFFICHE POUR TOUT LE MONDE. Réponse de | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 244 | LE DÉPÔT DU BROUILLON DE LA CHECKLISTE AU BAUSTELLEN-POSTFACH EST | MODULE_HORS_TRAIN | — | — | — |
| 245 | LE NOM DU MITARBEITER SUR TOUS LES GABARITS VIENT DE LA COLONNE | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 246 | UNE CHECKLISTE PAR A-NUMMER, SUR TOUS SES JOURS, ET LA SECTION DU | CANDIDATES_MESUREES | planung | S027 S028 S029 S030 S031 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 247 | LA BETRA SE PREND TOUJOURS DANS LE SCHICHT-DETAIL. Le | CANDIDATES_MESUREES | planung | S027 S028 S029 S030 S031 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 248 | TOUT DOCUMENT PRÉPARÉ PAR L'APP SORT : TÉLÉCHARGÉ EN PDF, IMPRIMÉ, | CANDIDATES_MESUREES | ln | S084 S085 S086 S087 S088 S089 S090 S091 +6 | S084:BLOCKED_ENV S085:BLOCKED_ENV S086:BLOCKED_ENV S087:DELEGUE_MA S088:DELEGUE_MA |
| 249 | AUCUNE SAISIE NE REFUSE LETTRE PAR LETTRE, NULLE PART DANS L'APP. | CANDIDATES_MESUREES | planung, ln, lohn, material, unterkunft | S027 S028 S029 S030 S031 S084 S085 S086 +39 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 250 | LES HUIT RÉPONSES DU 29.09 AU SOIR. (1) Les migrations en attente | CANDIDATES_MESUREES | planung | S027 S028 S029 S030 S031 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 251 | « IN DER APP SENDEN » EST OUVERT À TOUS LES PROFILS. L'envoi d'un | CANDIDATES_MESUREES | ln | S084 S085 S086 S087 S088 S089 S090 S091 +6 | S084:BLOCKED_ENV S085:BLOCKED_ENV S086:BLOCKED_ENV S087:DELEGUE_MA S088:DELEGUE_MA |
| 252 | L'ENVOI EST OUVERT À TOUT LE MONDE, SOUS TOUTES SES FORMES. | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 254 | LA CHECKLISTE PREND TOUT DU PLAN, ET LE BAUSTELLENKASTEN DIT À QUI | CANDIDATES_MESUREES | planung, material | S027 S028 S029 S030 S031 S068 S069 S070 +2 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 255 | UN DOCUMENT PART AU SAKRA DE LA SCHICHT, OU À QUI DE DROIT, COMME | CANDIDATES_MESUREES | ln | S084 S085 S086 S087 S088 S089 S090 S091 +6 | S084:BLOCKED_ENV S085:BLOCKED_ENV S086:BLOCKED_ENV S087:DELEGUE_MA S088:DELEGUE_MA |
| 256 | L'ANNEXE PERSONAL SE LIT DANS L'ORDRE DU TEMPS. Elle porte les | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 257 | LE TYPE DU LEISTUNGSNACHWEIS SE DÉDUIT DU KUNDE, SINON ON CHOISIT | CANDIDATES_MESUREES | planung, ln | S027 S028 S029 S030 S031 S084 S085 S086 +11 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 258 | TOUT DOCUMENT PRÉPARÉ PAR L'APP SE VOIT EN PDF AVANT D'ÊTRE | CANDIDATES_MESUREES | kraftstoff | S073 S074 S075 S076 S077 | S073-M01:DELEGUE_MA S073-M02:DELEGUE_MA S073-M03:DELEGUE_MA S073-M04:DELEGUE_MA S073-M05:DELEGUE_MA |
| 259 | UNE LISTE DE TOUS LES MITARBEITER CLASSÉS PAR FONCTION, PUIS LA | CANDIDATES_MESUREES | planung | S027 S028 S029 S030 S031 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 260 | ON SIGNE DANS L'APP, ET TOUJOURS AUSSI SUR LE PAPIER. Réponse à | CANDIDATES_MESUREES | unterkunft | S058 S059 S060 S061 S062 S063 | S058:BLOCKED_ENV S059-M01:BLOCKED_ENV S059-M02:BLOCKED_ENV S059-M03:BLOCKED_ENV S059-M04:BLOCKED_ENV |
| 261 | L'ABONNEMENT SUPABASE CONTINUE ; LA SAUVEGARDE COMPLÈTE EST EN PAUSE, | PREUVE_HORS_DU_CODE | — | — | — |
| 262 | LE STATUT DU MATÉRIEL SE SAISIT DANS LE PANNEAU DE PLANIFICATION ET | CANDIDATES_MESUREES | planung | S027 S028 S029 S030 S031 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 263 | LE LN DIGITAL : LE LEISTUNGSNACHWEIS VORBEREITET SE CORRIGE À LA | CANDIDATES_MESUREES | ln | S084 S085 S086 S087 S088 S089 S090 S091 +6 | S084:BLOCKED_ENV S085:BLOCKED_ENV S086:BLOCKED_ENV S087:DELEGUE_MA S088:DELEGUE_MA |
| 264 | L'EINSATZLEITER A ACCÈS À TOUT CE QUI CONCERNE LE MATÉRIEL. Toutes | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 265 | TOUT CE QUI EST FAIT ET VERT SE DÉPLOIE EN STAGING ET EN PRODUCTION, | PREUVE_PAR_DOSSIER | — | — | — |
| 266 | UN LEISTUNGSNACHWEIS-POSTFACH, TRIÉ PAR JOUR, SEMAINE, MOIS OU | CANDIDATES_MESUREES | ln, material | S084 S085 S086 S087 S088 S089 S090 S091 +11 | S084:BLOCKED_ENV S085:BLOCKED_ENV S086:BLOCKED_ENV S087:DELEGUE_MA S088:DELEGUE_MA |
| 267 | LE DATENCENTER EST LA SOURCE UNIQUE DE TOUS LES DOCUMENTS DE TOUTES | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 268 | L'APPLICATION ENTIÈRE EST ORIENTÉE « SMART » : ELLE MITDENKT AVEC | CANDIDATES_MESUREES | fahrgemeinschaft, material, lohn | S064 S065 S066 S067 S068 S069 S070 S071 +18 | S064:BLOCKED_ENV S065-M01:BLOCKED_ENV S065-M02:BLOCKED_ENV S065-M03:BLOCKED_ENV S065-M04:BLOCKED_ENV |
| 269 | LE MODULE UNTERKUNFT EST LIÉ AU CARBURANT : AVANT DE PAYER LE | CANDIDATES_MESUREES | fahrgemeinschaft, kraftstoff, unterkunft | S064 S065 S066 S067 S073 S074 S075 S076 +7 | S064:BLOCKED_ENV S065-M01:BLOCKED_ENV S065-M02:BLOCKED_ENV S065-M03:BLOCKED_ENV S065-M04:BLOCKED_ENV |
| 270 | LES QUATRE DÉCISIONS DE LA REVUE PREMIUM DU 30.09. Pour les trois | CANDIDATES_MESUREES | ln | S084 S085 S086 S087 S088 S089 S090 S091 +6 | S084:BLOCKED_ENV S085:BLOCKED_ENV S086:BLOCKED_ENV S087:DELEGUE_MA S088:DELEGUE_MA |
| 271 | DEUX AJOUTS AU CONCEPT UNTERKUNFT ET TANKGELD, À EXÉCUTER. | CANDIDATES_MESUREES | unterkunft | S058 S059 S060 S061 S062 S063 | S058:BLOCKED_ENV S059-M01:BLOCKED_ENV S059-M02:BLOCKED_ENV S059-M03:BLOCKED_ENV S059-M04:BLOCKED_ENV |
| 272 | LE TEMPS DE TRAJET N'EST PAS PAYÉ COMME TEMPS DE TRAVAIL. La | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 273 | QUATRE DÉCISIONS DU CONCEPT UNTERKUNFT ET TANKGELD, TRANCHÉES SELON | CANDIDATES_MESUREES | unterkunft | S058 S059 S060 S061 S062 S063 | S058:BLOCKED_ENV S059-M01:BLOCKED_ENV S059-M02:BLOCKED_ENV S059-M03:BLOCKED_ENV S059-M04:BLOCKED_ENV |
| 274 | LES VERSIONS 1 FONT FOI, LES VERSIONS 2 SONT REFUSÉES. Un concept | CANDIDATES_MESUREES | planung, ln, material | S027 S028 S029 S030 S031 S084 S085 S086 +16 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 275 | TOUT EST COMMITÉ ET POUSSÉ POUR LA REPRISE DEPUIS L'AUTRE COMPTE. | PREUVE_PAR_DOSSIER | — | — | — |
| 276 | TOUS LES CONCEPTS DONNÉS LE 30.09 S'EXÉCUTENT, ET LE DOSSIER DE | CANDIDATES_MESUREES | ln | S084 S085 S086 S087 S088 S089 S090 S091 +6 | S084:BLOCKED_ENV S085:BLOCKED_ENV S086:BLOCKED_ENV S087:DELEGUE_MA S088:DELEGUE_MA |
| 277 | LES CONCEPTS CONTINUENT, LE TAGESBERICHT EST RETIRÉ. Le concept du | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 278 | UNE SEULE FENÊTRE EXÉCUTE LES PREMIERS MESSAGES, ET C'EST CELLE DE | PREUVE_PAR_DOSSIER | — | — | — |
| 279 | LES FENÊTRES VOISINES SE ROUVRENT. Les quatre fenêtres 2, 3, 4 et 5 | PREUVE_PAR_DOSSIER | — | — | — |
| 280 | LE TRAVAIL REPREND, LES DEUX REGISTRES SE RÉGÉNÈRENT, LES AGENTS SONT | PREUVE_PAR_DOSSIER | — | — | — |
| 281 | LES AGENTS COUPÉS REPARTENT, ET LE PLAN REPREND LÀ OÙ IL S'EST | PREUVE_PAR_DOSSIER | — | — | — |
| 285 | LES AGENTS REPARTENT SANS ATTENDRE QUE LES PRÉCÉDENTS AIENT RENDU. La | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 286 | LE PROFIL QUALITÄTSMANAGER EST TRANCHÉ, ET LE CONCEPT FAIT FOI POUR | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 287 | LE QUALITÄTSMANAGER PROPOSE, IL N'ORDONNE PAS, ET LE CONCEPT TRANCHE | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 288 | IL N'Y A AUCUNE DÉCLARATION À ENVOYER À LA DEUTSCHE BAHN, ET IL N'Y | PREUVE_PAR_DOSSIER | — | — | — |
| 289 | LES TRENTE-SEPT DÉCISIONS SONT PRISES, ÉCRITES, ET CHACUNE DIT SON | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 290 | LE CONCEPT SMART REVIENT À SES SEPT DIMENSIONS, ET C'EST LA VERSION 1 | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 291 | LA FENÊTRE 1 GÈRE TOUT ET EXÉCUTE TOUT, ET ELLE LANCE LES AGENTS | PREUVE_PAR_DOSSIER | — | — | — |
| 292 | LES TROIS POINTS SE CORRIGENT, ET LA FENÊTRE 1 FAIT CE QU'IL FAUT | PREUVE_PAR_DOSSIER | — | — | — |
| 293 | LE BAUSTELLENKASTEN PORTE LE MAXIMUM, LE SCHICHT-DETAIL NE GARDE QUE | CANDIDATES_MESUREES | planung | S027 S028 S029 S030 S031 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 294 | LES PASTILLES DU MENU COMPTENT LES CAS, ET LE TIRET GRIS PERMANENT | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 295 | LA CARTE DES RÉFORMES R1 À R17 N'EST PAS URGENTE ET SE LAISSE. Le | PREUVE_PAR_DOSSIER | — | — | — |
| 296 | LES NEUF MISSIONS ÉCRITES ET JAMAIS LANCÉES SE LANCENT, ET LA CARTE | PREUVE_PAR_DOSSIER | — | — | — |
| 297 | TOUT SE FAIT EN PARALLÈLE, PAR DES AGENTS SONNET 5.5 OU OPUS 5. Les | PREUVE_PAR_DOSSIER | — | — | — |
| 298 | TOUT CE QUI N'A PAS ÉTÉ TOUCHÉ SE FAIT, EN PARALLÈLE, ET LE TRAVAIL | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 299 | UN DEUXIÈME ORDINATEUR PARTAGE LE TRAVAIL, AVEC LE MÊME COMPTE, EN | PREUVE_PAR_DOSSIER | — | — | — |
| 300 | LE PUSH VIT DANS LES DEUX MONDES, ET LES DEUX MONDES SONT | PREUVE_PAR_DOSSIER | — | — | — |
| 301 | TOUTE QUESTION OUVERTE, DANS TOUTES LES FENÊTRES, SE TRANCHE SELON | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 302 | LE PLANCHER DE MÉMOIRE PASSE DE 500 À 200 MO. La clause 285 garde sa | PREUVE_PAR_DOSSIER | — | — | — |
| 303 | LA FENÊTRE 1 COORDONNE TOUTES LES FENÊTRES, ET AUCUNE NE RESTE SANS | PREUVE_PAR_DOSSIER | — | — | — |
| 304 | ON DÉPLOIE DÈS QU'ON PEUT, STAGING ET PRODUCTION, SANS ATTENDRE. La | PREUVE_PAR_DOSSIER | — | — | — |
| 305 | LES PASTILLES DU MENU PORTENT UN NOMBRE, JAMAIS UN TIRET. Le tiret | CANDIDATES_MESUREES | kraftstoff, ln, material, unterkunft | S073 S074 S075 S076 S077 S084 S085 S086 +22 | S073-M01:DELEGUE_MA S073-M02:DELEGUE_MA S073-M03:DELEGUE_MA S073-M04:DELEGUE_MA S073-M05:DELEGUE_MA |
| 306 | L'ASSISTANT DE PLANIFICATION RESTE, SON BARÈME S'ÉLARGIT, ET SES | CANDIDATES_MESUREES | planung | S027 S028 S029 S030 S031 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 307 | TOUT CE QUI EST MODIFIÉ EST RESPONSIVE AU TÉLÉPHONE, LE TEXTE EST | CANDIDATES_MESUREES | unterkunft | S058 S059 S060 S061 S062 S063 | S058:BLOCKED_ENV S059-M01:BLOCKED_ENV S059-M02:BLOCKED_ENV S059-M03:BLOCKED_ENV S059-M04:BLOCKED_ENV |
| 308 | CE QUI PARAÎT SOIXANTE ENDROITS EST UNE LIGNE, ET UN INSTRUMENT LA | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 309 | LE QUALITÄTSMANAGER LIT LE LOHN, SANS L'ÉCRIRE, POUR POUVOIR | CANDIDATES_MESUREES | lohn | S078 S079 S080 S081 S082 S083 S126 S127 +9 | S078-M01:NOT_RUN S078-M02:NOT_RUN S078-M03:NOT_RUN S078-M04:NOT_RUN S078-M05:NOT_RUN |
| 310 | LA SEITEN-ABDECKUNG REND 100 %, LES ÉCRANS NÉS APRÈS L'ABBILDUNG | CANDIDATES_MESUREES | planung, ln, lohn | S027 S028 S029 S030 S031 S084 S085 S086 +28 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 311 | TOUT CE QUI EST NÉ DEPUIS LUNDI 28.09 EST REDESSINÉ, D'URGENCE, À | CANDIDATES_MESUREES | planung, fahrgemeinschaft, ln, lohn, material, unterkunft | S027 S028 S029 S030 S031 S064 S065 S066 +43 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 312 | SEUL CELUI QUI A REÇU OU SIGNÉ LE DOCUMENT LE REND AU MANAGER. La | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 313 | CE QUE L'ÉCRAN DIT D'UN CHAMP SUIT LA VORLAGE DU CHANTIER, ET UN | CANDIDATES_MESUREES | planung | S027 S028 S029 S030 S031 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 314 | LES TROIS VORLAGEN SONT LA LOI DU LEISTUNGSNACHWEIS, ET LE SYSTÈME | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 315 | LA FENÊTRE 1 FAIT TOUT CE QUI RESTE, COMMENCÉ OU NON, EN LE | PREUVE_HORS_DU_CODE | — | — | — |
| 316 | LA LISTE DU RESTE EST L'ORDRE DE TRAVAIL, ENTIÈRE, PARTAGÉE À TOUT | PREUVE_HORS_DU_CODE | — | — | — |
| 317 | LA FENÊTRE 1 TRANCHE TOUTES LES QUESTIONS DE TOUTES LES FENÊTRES. | CANDIDATES_MESUREES | unterkunft | S058 S059 S060 S061 S062 S063 | S058:BLOCKED_ENV S059-M01:BLOCKED_ENV S059-M02:BLOCKED_ENV S059-M03:BLOCKED_ENV S059-M04:BLOCKED_ENV |
| 318 | LES DEUX CHOSES QUE LA FENÊTRE 1 AVAIT DÉCIDÉ DE LAISSER SE | CANDIDATES_MESUREES | fuhrpark | S052 S053 S054 S055 S056 S057 | S052:PASS S053-M01:PASS S053-M02:NOT_RUN S053-M03:PASS S053-M04:NOT_RUN |
| 319 | « FRAGE AN JOSAN » DEVIENT UN MODULE À PART ENTIÈRE, PROFESSIONNEL, | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 320 | L'ASSISTANT COMPREND UNE QUESTION PAR SES MOTS, OÙ QU'ILS SOIENT, | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 321 | LE CONCEPT DU JOSAN-ASSISTENT PASSE EN VERSION 2, ÉCRITE EN | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 322 | LA PRÜFUNG DE L'UNTERKUNFT-ENTSCHEIDUNG TOURNE TOUTE SEULE, EN | CANDIDATES_MESUREES | unterkunft | S058 S059 S060 S061 S062 S063 | S058:BLOCKED_ENV S059-M01:BLOCKED_ENV S059-M02:BLOCKED_ENV S059-M03:BLOCKED_ENV S059-M04:BLOCKED_ENV |
| 323 | LE CONCEPT DU JOSAN-ASSISTENT S'ÉTEND : PLUS DE QUESTIONS, UN CHAMP | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 324 | LA RÉPONSE DE L'ASSISTANT EST CONFORTABLE, ÉCRITE ET VOCALE, ET | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 325 | LE CONCEPT VERSION 4 DU JOSAN-ASSISTENT S'IMPLÉMENTE. Reçu le | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 326 | LA FENÊTRE 1 SÈME ELLE-MÊME LES RECETTES SUR LE STAGING. Reçu le | PREUVE_HORS_DU_CODE | — | — | — |
| 327 | LE JOSAN-ASSISTENT LIT LES DISPONIBILITÉS ET LES FONCTIONS DES | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 328 | LA MISE À JOUR DU PLANUNGSASSISTENT, DEMANDÉE À UNE FENÊTRE, N'EST | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 329 | OUVRIR LE SITE ET TOUT VOIR À L'ÉCRAN. Reçu le 01.10.2026 au soir. | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 330 | TOUT CORRIGER, SANS OUBLIER LA SEITENABDECKUNG NI CE QUI RESTE À | CANDIDATES_MESUREES | ln, unterkunft | S084 S085 S086 S087 S088 S089 S090 S091 +12 | S084:BLOCKED_ENV S085:BLOCKED_ENV S086:BLOCKED_ENV S087:DELEGUE_MA S088:DELEGUE_MA |
| 331 | CE QUI N'A PAS ÉTÉ FAIT SE FAIT. Reçu le 01.10.2026 à 21h54, après le | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 332 | LE PLANUNGSASSISTENT PASSE DANS UNE NOUVELLE DIMENSION. Reçu le | CANDIDATES_MESUREES | planung | S027 S028 S029 S030 S031 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 333 | LE CONCEPT VERSION 2 DU PLANUNGSASSISTENT EST ACCEPTÉ, SANS | CANDIDATES_MESUREES | planung | S027 S028 S029 S030 S031 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 334 | LA SEITENABDECKUNG REND 100 % DE VERT, ABSOLUMENT. Reçu le 01.10.2026 | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 335 | LE SERVEUR SMTP DE LA PRODUCTION SE CORRIGE, POUR QUE LES COURRIELS | PREUVE_HORS_DU_CODE | — | — | — |
| 336 | LA BAUSTELLEN-CHECKLISTE ET LA BAUSTELLENKONTROLLE SE REMPLISSENT SUR | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 337 | LES LEISTUNGSNACHWEISE S'ÉCRIVENT SUR LA VORLAGE OFFICIELLE. Reçu le | CANDIDATES_MESUREES | ln | S084 S085 S086 S087 S088 S089 S090 S091 +6 | S084:BLOCKED_ENV S085:BLOCKED_ENV S086:BLOCKED_ENV S087:DELEGUE_MA S088:DELEGUE_MA |
| 338 | AU TÉLÉPHONE, LE PLANUNGSASSISTENT RESTE EN HAUT, AVANT LE PLANNING, | CANDIDATES_MESUREES | planung | S027 S028 S029 S030 S031 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 339 | QUATRE DÉCISIONS DE WILFRID SUR LES ORIGINAUX, reçues le 02.10.2026 à | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 340 | EN ATTENDANT LA BASCULE, QUATRE CHANTIERS S'OUVRENT. Reçu le | CANDIDATES_MESUREES | planung | S027 S028 S029 S030 S031 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 341 | LE RELEVÉ DE DISTANCE FAIT À L'ÉCRAN S'ENREGISTRE. Reçu le 02.10.2026 | CANDIDATES_MESUREES | planung, unterkunft | S027 S028 S029 S030 S031 S058 S059 S060 +3 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 342 | LES DEUX DÉCISIONS OUVERTES SE TRANCHENT SELON LA PROPOSITION DE LA | PREUVE_HORS_DU_CODE | — | — | — |
| 343 | LE LOT I DU PLANUNGSASSISTENT SE FAIT : LE TÉLÉPHONE, AVEC SON TIROIR, | CANDIDATES_MESUREES | planung | S027 S028 S029 S030 S031 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 344 | AU TÉLÉPHONE, TOUT L'ENSEMBLE EST AU-DESSUS DU PLAN. Reçu le | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 345 | LES DONNÉES DE DÉMONSTRATION SE METTENT À JOUR, POUR TOUS LES UPDATES | CANDIDATES_MESUREES | unterkunft | S058 S059 S060 S061 S062 S063 | S058:BLOCKED_ENV S059-M01:BLOCKED_ENV S059-M02:BLOCKED_ENV S059-M03:BLOCKED_ENV S059-M04:BLOCKED_ENV |
| 346 | CHAQUE PROFIL A SON TUTORIAL, EN HAUT, AVEC DES ANIMATIONS, SUR LES | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 347 | LE CONCEPT DU TUTORIAL, VERSION 1, EST ACCEPTÉ ET SE PROGRAMME. Reçu | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 348 | LE PLAN SE LIT À L'HORIZONTALE, COMME AVANT. Reçu le 02.10.2026 vers | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 349 | LA VERSION DE BUREAU AUSSI. Reçu le 02.10.2026 vers 02h55, juste | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 350 | LES NOMS DE LA DÉMONSTRATION SONT REMPLACÉS PAR DES NOMS INVENTÉS. | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 351 | LES DEUX MANQUES DU TUTORIAL SE CORRIGENT. Reçu le 02.10.2026 vers | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 352 | TOUT CE QUI EST À DÉPLOYER PART EN PRODUCTION, SI TOUT EST VERT. | PREUVE_HORS_DU_CODE | — | — | — |
| 353 | LE MODULE JOSAN-ASSISTENT SE REFAIT : HARMONIEUX, RAFFINÉ, LES TAILLES | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 354 | TOUT SE CORRIGE, ET CE QUI EST VERT BASCULE. Donné le 02.10.2026 vers | PREUVE_HORS_DU_CODE | — | — | — |
| 355 | LA CHAÎNE 13 BASCULE EN PRODUCTION MAINTENANT ; ON CORRIGE PLUS TARD. | PREUVE_HORS_DU_CODE | — | — | — |
| 356 | JOSAN-COCKPIT.DE NE FONCTIONNE PLUS : À CORRIGER TOUT DE SUITE. Reçu | PREUVE_HORS_DU_CODE | — | — | — |
| 357 | LE TUTORIAL NE FONCTIONNE PAS AU TÉLÉPHONE ET N'EST PAS RESPONSIVE. Reçu | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 358 | L'ÉTAT SE CONSIGNE DANS LE FICHIER DE REPRISE. Reçu le 02.10.2026 vers | PREUVE_HORS_DU_CODE | — | — | — |
| 359 | TOUT SE CORRIGE, PUIS ON DÉPLOIE. Reçu le 02.10.2026 vers 05h20 : le | PREUVE_HORS_DU_CODE | — | — | — |
| 360 | LA PAGE D'ACCUEIL DU TUTORIAL AU TÉLÉPHONE EST TROP LAIDE ET FIGÉE. | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 361 | L'AFFICHAGE DU TUTORIAL DOIT ÊTRE PREMIUM, LUXUEUX. Reçu le 02.10.2026 | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 362 | LA FEUILLE EST BELLE ; ON CONTINUE, ON COMMITE, ON DÉPLOIE SUR LES DEUX | PREUVE_HORS_DU_CODE | — | — | — |
| 363 | LE POINT « TUTORIAL » DU MENU DOIT ÊTRE MIEUX PRÉSENTÉ, ET LE NOUVEAU | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 364 | L'AJOUT DU TUTORIAL EN HAUT A DÉTRUIT L'HARMONIE DES MENUS, AU TÉLÉPHONE | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 365 | LA CLÉ PUSH DE PRODUCTION D'ABORD, PUIS SELON LA PROPOSITION. Reçu le | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 366 | LES ROUGES DE LA SUITE SE CORRIGENT EN PARALLÈLE. Reçu le 02.10.2026 | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 367 | LE PROBLÈME SUPABASE (pg_net) PART À L'AUTRE FENÊTRE. Reçu le 02.10.2026 | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 368 | LE CONCEPT SMART, SEPT DIMENSIONS, ENTIÈREMENT PROGRAMMÉ, AVEC LES | CANDIDATES_MESUREES | fahrgemeinschaft, lohn | S064 S065 S066 S067 S078 S079 S080 S081 +13 | S064:BLOCKED_ENV S065-M01:BLOCKED_ENV S065-M02:BLOCKED_ENV S065-M03:BLOCKED_ENV S065-M04:BLOCKED_ENV |
| 369 | UNE CORRECTION VÉRIFIÉE PART EN PRODUCTION SANS ATTENDRE QU'ON LE | PREUVE_HORS_DU_CODE | — | — | — |
| 370 | LES DEUX FENÊTRES SE SYNCHRONISENT : TOUTES LES CORRECTIONS PARTENT | PREUVE_HORS_DU_CODE | — | — | — |
| 371 | LA MISE À JOUR DE L'APP SE FAIT SEULE, SANS QUE PERSONNE L'ACCEPTE. | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 372 | LES TROIS POINTS SE CORRIGENT : LE SECRET DU STAGING, LE POINT | CANDIDATES_MESUREES | planung | S027 S028 S029 S030 S031 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 373 | LE TUTORIAL S'ENRICHIT POUR TOUS LES PROFILS, EN PROFONDEUR, ET SE FAIT | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 374 | LE WOCHENPLAN SE RESTRUCTURE : UNE BAUSTELLE PAR LIGNE, ALIGNÉE SUR | CANDIDATES_MESUREES | planung | S027 S028 S029 S030 S031 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 375 | LES SIX RÉPONSES AU CONCEPT DU WOCHENPLAN EN LIGNES : TOUTES LES | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 376 | LE NOM DE « ABGERECHNET ALS » FAIT TOUT : LA COULEUR DE LA | CANDIDATES_MESUREES | planung, material | S027 S028 S029 S030 S031 S068 S069 S070 +2 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 377 | LES KW 41 ET 42 (SEMAINES DU 05.10 ET DU 12.10.2026) SE PLANIFIENT | CANDIDATES_MESUREES | planung | S027 S028 S029 S030 S031 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 378 | LE REMPLAÇANT S'ÉCRIT EN « ABGERECHNET ALS », « GEMELDET ALS » GARDE | CANDIDATES_MESUREES | planung | S027 S028 S029 S030 S031 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 380 | LE JOSAN-ASSISTENT ET LE CONCEPT SMART PASSENT DANS UNE NOUVELLE | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 381 | LE CONCEPT SMART ET ASSISTANT PREND TOUTES LES FONCTIONS ; ON DOIT | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 382 | LE PLANUNGSASSISTENT ET LE PRÜFASSISTENT ONT CHACUN LEUR SECTION | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 383 | UN ASSISTANT ADAPTÉ À CHAQUE PROFIL : LA QUESTION ENTRE AU §14 DU | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 384 | LES ONZE QUESTIONS DU CONCEPT SMART ET ASSISTANT SONT TRANCHÉES : LA | CANDIDATES_MESUREES | lohn | S078 S079 S080 S081 S082 S083 S126 S127 +9 | S078-M01:NOT_RUN S078-M02:NOT_RUN S078-M03:NOT_RUN S078-M04:NOT_RUN S078-M05:NOT_RUN |
| 385 | LE CONCEPT SMART ET ASSISTANT (VERSION 2, CLAUSES 380 À 384) S'EXÉCUTE | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 386 | QUAND TOUT EST FINI : COMMIT, PUIS DÉPLOIEMENT SUR LES DEUX MONDES, EN | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 387 | CETTE FENÊTRE COORDONNE AUSSI LE TRAVAIL DE TOUTES LES AUTRES : TOUT | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 388 | WILFRID DORT ; LE TRAVAIL CONTINUE JUSQU'À LA FIN SANS LUI. Reçu le | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 389 | LES DEUX ONGLETS WHATSAPP ET BESTÄTIGUNGEN SE RÉPÈTENT, LE MESSAGE EST | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 390 | LE PROFIL VERWALTUNG INVITE LES MITARBEITER, ET EUX SEULS — JAMAIS LES | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 391 | L'INVITATION EST BLOQUÉE APRÈS UN ENVOI GROUPÉ : ELLE DOIT REDEVENIR | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 392 | LES MIGRATIONS SE FONT PAR CETTE FENÊTRE (LE MAGASIN DU WÖRTERBUCH ET | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 393 | LE MODE CLIENT PASSE EN ALLEMAND DÈS QU'IL S'OUVRE ET REVIENT À LA | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 394 | AUCUNE COMMANDE N'EST LAISSÉE À WILFRID : CETTE FENÊTRE CORRIGE TOUT | PREUVE_HORS_DU_CODE | — | — | — |
| 395 | UNE SESSION INACTIVE PENDANT VINGT-CINQ MINUTES SE FERME TOUTE SEULE. | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 396 | LES LOTS Q5, Q6 ET Q7 DU CONCEPT QUALITÄTSMANAGEMENT ENTRENT DANS CE DÉPLOIEMENT-CI, ENSEM | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 397 | LE LECTEUR DE LA DISPO EST ADAPTÉ À « EINSATZPLANUNG DISPO 2026 (3).XLSX », | PREUVE_HORS_DU_CODE | — | — | — |
| 398 | TOUS LES ROUGES SE CORRIGENT EN AMONT DE LA CHAÎNE, PAS APRÈS. | PREUVE_HORS_DU_CODE | — | — | — |
| 399 | LE WOCHENPLAN DISPOSE COMME LE CLASSEUR EXCEL : MINIATURES À ÉCART IDENTIQUE, DE MÊME TAIL | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 400 | LA PORTE VERS FRÜH, SPÄT, NACHT ET « RUND UM DIE UHR » DOIT SE VOIR SANS CHERCHER, ET LE R | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 401 | LA RECHERCHE DU WOCHENPLAN SE FAIT À CÔTÉ DE LA GRILLE, PAS LOIN EN HAUT. | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 402 | LE WOCHENPLAN A UNE NAVIGATION POUR REMONTER EN HAUT ET DESCENDRE TOUT EN BAS SANS TROP FA | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 403 | L'APPLICATION S'ADAPTE À TOUTES LES TAILLES D'ÉCRAN SANS PROBLÈME, TOTALEMENT RESPONSIVE,  | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 404 | UN CLIC SUR UN KASTEN N'OUVRE QUE LE KASTEN DU JOUR CLIQUÉ, PAS LE KASTEN ENTIER AVEC LES  | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 405 | LE MODE SOMBRE EST AMÉLIORÉ ET OPTIMISÉ. | PREUVE_HORS_DU_CODE | — | — | — |
| 406 | FRÜH, SPÄT ET NACHT RESTENT SUR LA MÊME LIGNE DU KASTEN : AUCUNE LIGNE SUPPLÉMENTAIRE POUR | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 407 | L'APPLICATION A UN SYSTÈME DE NAVIGATION TRÈS MODERNE, PROFESSIONNEL ET TRÈS POUSSÉ. | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 408 | LE LN-MANAGEMENT PEUT OUVRIR L'AKTE LUI-MÊME, ET UN GUIDE LUI DIT LES | CANDIDATES_MESUREES | ln | S084 S085 S086 S087 S088 S089 S090 S091 +6 | S084:BLOCKED_ENV S085:BLOCKED_ENV S086:BLOCKED_ENV S087:DELEGUE_MA S088:DELEGUE_MA |
| 409 | LA VERWALTUNG INVITE LES MITARBEITER, ET LE SERVEUR L'ACCEPTE. | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 410 | LA LEISTUNGSNACHWEIS-VORBEREITUNG PREND LE DERNIER ÉTAT MODIFIÉ, D'OÙ QU'IL VIENNE ; TOUT  | CANDIDATES_MESUREES | ln | S084 S085 S086 S087 S088 S089 S090 S091 +6 | S084:BLOCKED_ENV S085:BLOCKED_ENV S086:BLOCKED_ENV S087:DELEGUE_MA S088:DELEGUE_MA |
| 411 | LA COLONNE « BAUSTELLE » DU WOCHENPLAN DISPARAÎT : SES PARAMÈTRES VIVENT DANS LE KASTEN DE | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 412 | LE WOCHENPLAN EST TROP GROSSIER ET TROP LAID SUR L'ÉCRAN DE TRAVAIL : IL DEVIENT STYLÉ ET  | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 413 | DANS LE DÉTAIL D'UNE SCHICHT, UN MATÉRIEL PEUT PORTER PLUSIEURS STATUTS (AUFBAU, VORHALTUN | CANDIDATES_MESUREES | planung | S027 S028 S029 S030 S031 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 414 | KW 41 ET 42 : L'EXCEL FAIT FOI, LE VÉCU EST GARDÉ, ET L'ÉCRITURE A ÉTÉ | PREUVE_HORS_DU_CODE | — | — | — |
| 415 | LA MAQUETTE DU WOCHENPLAN SE CONSTRUIT. Lu comme un feu vert pour | PREUVE_HORS_DU_CODE | — | — | — |
| 416 | LE PROFIL KRAFTSTOFF A UNE ESTIMATION DE LA CONSOMMATION DE CHAQUE MITARBEITER PAR SEMAINE | CANDIDATES_MESUREES | kraftstoff | S073 S074 S075 S076 S077 | S073-M01:DELEGUE_MA S073-M02:DELEGUE_MA S073-M03:DELEGUE_MA S073-M04:DELEGUE_MA S073-M05:DELEGUE_MA |
| 417 | LES HUIT QUESTIONS DU CONCEPT DE NAVIGATION (CLAUSE 407) SONT TRANCHÉES : L'ADRESSE DANS L | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 418 | LE WOCHENPLAN EST LE CENTRE DE L'APPLICATION : ULTRA CHIC, TRÈS RAFFINÉ, TOUS LES OUTILS D | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 419 | LE CONCEPT KRAFTSTOFF (CLAUSE 416) EST TRANCHÉ EN CINQ RÉPONSES, ET « PLUS NUTZUNG » DÉSIG | CANDIDATES_MESUREES | kraftstoff, lohn | S073 S074 S075 S076 S077 S078 S079 S080 +14 | S073-M01:DELEGUE_MA S073-M02:DELEGUE_MA S073-M03:DELEGUE_MA S073-M04:DELEGUE_MA S073-M05:DELEGUE_MA |
| 420 | TOUTES LES BANDES « JOSAN DENKT MIT », DANS CHAQUE MODULE ET POUR CHAQUE PROFIL, SONT REDE | MODULE_HORS_TRAIN | — | — | — |
| 421 | LE WOCHENPLAN MONTE ENCORE D'UN CRAN : PLUS CHIC, PLUS RAFFINÉ, PLUS | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 422 | LES ÉMOJIS DU WOCHENPLAN RESTENT. 🧰 matériel, 🚗 véhicule, ⚠ | PREUVE_HORS_DU_CODE | — | — | — |
| 423 | LA BANDE « JOSAN DENKT MIT » ET, PARTOUT DANS L'APP, LES MÊMES | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 424 | LE BAUSTELLENKASTEN PORTE SES OUTILS. Ce que la clause 374 | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 425 | ENCORE PLUS BEAU. La finition continue au-delà de 421 : un seul | PREUVE_HORS_DU_CODE | — | — | — |
| 426 | LE WOCHENPLAN RAFFINÉ EST ACCEPTÉ PAR WILFRID. La finition des | PREUVE_HORS_DU_CODE | — | — | — |
| 427 | LA PAGE DU DOSSIER DE DÉCISION EST MIEUX DESSINÉE. | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 428 | LE STAGING ET LA PRODUCTION PORTENT LA MÊME VERSION. Reçu le | PREUVE_HORS_DU_CODE | — | — | — |
| 429 | LE STAGING ET LA PRODUCTION SONT IDENTIQUES À 100 %. Reçu le | PREUVE_HORS_DU_CODE | — | — | — |
| 430 | LE MODULE JOSAN-ASSISTANT EST REDESSINÉ : LA POLICE, LES ÉCRITURES, ET | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 431 | CE QUI A ÉTÉ DEMANDÉ N'EST PAS FAIT : LA FENÊTRE S'ARRÊTE ET DEMANDE | PREUVE_HORS_DU_CODE | — | — | — |
| 432 | LE NOM EN KW 42 S'ÉCRIT MAINTENANT EN PRODUCTION : « Demeuni Prado | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 433 | KW 41 ET 42 : SAUVEGARDER, EFFACER COMPLÈTEMENT TOUT CE QUI ÉTAIT LÀ, | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 434 | LE CLASSEUR « Einsatzplanung Dispo 2026 (3).xlsx » DU DOSSIER Downloads, | PREUVE_HORS_DU_CODE | — | — | — |
| 435 | DANS LE WOCHENPLAN, ON PEUT EFFACER UNE BAUSTELLE (UN KASTEN ENTIER) ET | CANDIDATES_MESUREES | planung | S027 S028 S029 S030 S031 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 436 | TOUTES LES INDICATIONS SUR LE MITARBEITER PLANIFIÉ SE FONDENT SUR | CANDIDATES_MESUREES | planung | S027 S028 S029 S030 S031 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 437 | LE PLANUNGSASSISTENT A UNE HAUTEUR NORMALE, QUELLES QUE SOIENT LES | CANDIDATES_MESUREES | kraftstoff | S073 S074 S075 S076 S077 | S073-M01:DELEGUE_MA S073-M02:DELEGUE_MA S073-M03:DELEGUE_MA S073-M04:DELEGUE_MA S073-M05:DELEGUE_MA |
| 438 | TOUT CE QUI RESTE SE FAIT EN UNE FOIS, PAR DES AGENTS LANCÉS EN | PREUVE_HORS_DU_CODE | — | — | — |
| 439 | CE QUE LA COORDINATION FAIT MAINTENANT ET TOUT CE QUI RESTE EST CONFIÉ | PREUVE_HORS_DU_CODE | — | — | — |
| 440 | L'IMPORT DE L'EINSATZPLANUNG DANS L'APP S'ADAPTE AU CLASSEUR | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 441 | AU CRAN 140 % LE MENU DE GAUCHE PERD SA TENUE, ET LA LARGEUR DU MENU | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 442 | PARTOUT DANS L'APP, Y COMPRIS « JOSAN DENKT MIT », UN SYSTÈME DE | CANDIDATES_MESUREES | planung | S027 S028 S029 S030 S031 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 443 | TOUT EST PREMIUM, ULTRA BEAU ET RAFFINÉ. Reçu le 07.10.2026, dans la | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 444 | LE COMPTE MITARBEITER ET LA DISPO SONT REDESSINÉS, EN VERSION MOBILE | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 445 | L'APPLICATION EST CONSACRÉE AU SEIGNEUR JÉSUS-CHRIST, LE DIEU DE | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 446 | LA CONSÉCRATION (445) VIT DANS LES QUATRE FORMES, MAIS RIEN N'EST | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 447 | LE MENU MOBILE EST TROP SERRÉ ET L'APP MITARBEITER SUR MOBILE TROP | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 448 | ON SIGNE DIRECTEMENT DANS L'APP SUR LE LEISTUNGSNACHWEIS, ET CELA DOIT | CANDIDATES_MESUREES | ln | S084 S085 S086 S087 S088 S089 S090 S091 +6 | S084:BLOCKED_ENV S085:BLOCKED_ENV S086:BLOCKED_ENV S087:DELEGUE_MA S088:DELEGUE_MA |
| 449 | LA VERSION DU LEISTUNGSNACHWEIS EST UNIQUEMENT CELLE DU TEMPLATE | CANDIDATES_MESUREES | ln | S084 S085 S086 S087 S088 S089 S090 S091 +6 | S084:BLOCKED_ENV S085:BLOCKED_ENV S086:BLOCKED_ENV S087:DELEGUE_MA S088:DELEGUE_MA |
| 450 | LE « BEIBLATT ZUR VORBEREITUNG » FABRIQUÉ PAR LE SYSTÈME N'A PAS SA | CANDIDATES_MESUREES | ln | S084 S085 S086 S087 S088 S089 S090 S091 +6 | S084:BLOCKED_ENV S085:BLOCKED_ENV S086:BLOCKED_ENV S087:DELEGUE_MA S088:DELEGUE_MA |
| 451 | POUR TROIS CATÉGORIES DE DOCUMENTS, LEISTUNGSNACHWEIS, CHECKLISTE ET | CANDIDATES_MESUREES | ln | S084 S085 S086 S087 S088 S089 S090 S091 +6 | S084:BLOCKED_ENV S085:BLOCKED_ENV S086:BLOCKED_ENV S087:DELEGUE_MA S088:DELEGUE_MA |
| 452 | LES TROIS DOCUMENTS (LEISTUNGSNACHWEIS, CHECKLISTE, BAUSTELLENKONTROLLE) | CANDIDATES_MESUREES | ln | S084 S085 S086 S087 S088 S089 S090 S091 +6 | S084:BLOCKED_ENV S085:BLOCKED_ENV S086:BLOCKED_ENV S087:DELEGUE_MA S088:DELEGUE_MA |
| 453 | LA CHARTE DE L'EXPÉRIENCE : LES AGENTS RECONÇOIVENT L'APP DANS CE | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 454 | LE SYSTÈME DES DOSSIERS EST PROGRAMMÉ EN ENTIER. Reçu le 08.10.2026, | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 455 | TOUT CE QUI MANQUE EST PROGRAMMÉ : LA SEITENABDECKUNG ET LE GATE SWEEP | CANDIDATES_MESUREES | planung | S027 S028 S029 S030 S031 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 456 | AUCUN BLOCAGE SUR UNE DÉCISION À PRENDRE : LA COORDINATION TRANCHE | CANDIDATES_MESUREES | planung | S027 S028 S029 S030 S031 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 457 | RIEN DANS L'APP N'EST LONG À CAUSE DES DONNÉES : UN SYSTÈME DE TAILLE | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 458 | LA FONCTION VOCALE DU JOSAN-ASSISTENT NE FONCTIONNE PAS ET DOIT ÊTRE | MODULE_HORS_TRAIN | — | — | — |
| 459 | LES LISTES DE CHOIX NATIVES NE PARAISSENT PLUS DANS L'APP : UNE | CANDIDATES_MESUREES | fuhrpark, ln, material | S052 S053 S054 S055 S056 S057 S084 S085 +17 | S052:PASS S053-M01:PASS S053-M02:NOT_RUN S053-M03:PASS S053-M04:NOT_RUN |
| 460 | LA GESTION DES AUTORISATIONS DE L'APPAREIL EST REPRISE : APPAREIL | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 461 | LES CLAUSES 458, 459 ET 460 SONT PROGRAMMÉES PAR DES AGENTS. Reçu le | PREUVE_HORS_DU_CODE | — | — | — |
| 462 | LES PROTOKOLLE AUSSI : ON DÉFILE PARTOUT, POUR QUE RIEN NE SOIT TROP | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 463 | IMPORT DE L'EINSATZPLANUNG, TROIS RÈGLES : ① « ABSPERRPOSTEN » EST | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 464 | « HELFER ATWS » ET « ATWS HELFER » NE SONT PAS HIB (375). Reçu le | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 465 | « HELFER ATWS » N'EST NI HIB (375, HILFSBEDIENER) NI 400 (ATWS BED, | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 466 | « HELFER ATWS » ET « ATWS HELFER » SONT ARBEITER, CODE 200 ARB. Reçu | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 467 | L'ARBEITER (200 ARB, 225 ARB W, DONC AUSSI « HELFER ATWS » PAR LA | PREUVE_HORS_DU_CODE | — | — | — |
| 468 | LE LOT A DE LA COUVERTURE EST ANNULÉ : LA DÉCLARATION DB DU 13.10 | PREUVE_HORS_DU_CODE | — | — | — |
| 469 | DANS LE WOCHENPLAN, CHAQUE MINIATURE DE BAUSTELLENKASTEN A LA MÊME | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 470 | LA CHAÎNE 7 PART DÈS QUE LA CHAÎNE 6 EST FINIE. Reçu le 08.10.2026 : | PREUVE_HORS_DU_CODE | — | — | — |
| 471 | LES ROUGES DE LA CHAÎNE 6 SE CORRIGENT ET LA CHAÎNE DÉPLOIE. Reçu le | PREUVE_HORS_DU_CODE | — | — | — |
| 472 | LE LOT H (SEITENABDECKUNG) NE FREINE AUCUN DÉPLOIEMENT : ON NE | PREUVE_HORS_DU_CODE | — | — | — |
| 473 | LA SEITENABDECKUNG VA À 100 % : IMPÉRATIF ET OBLIGATOIRE ; LES ÉCRANS | CANDIDATES_MESUREES | kraftstoff, unterkunft | S073 S074 S075 S076 S077 S058 S059 S060 +3 | S073-M01:DELEGUE_MA S073-M02:DELEGUE_MA S073-M03:DELEGUE_MA S073-M04:DELEGUE_MA S073-M05:DELEGUE_MA |
| 474 | L'APPLICATION EST RESPONSIVE AU TÉLÉPHONE EN MODE VERTICAL. Reçu le | CANDIDATES_MESUREES | planung | S027 S028 S029 S030 S031 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 475 | AU MOMENT DE LA SIGNATURE, LA SAKRA COMME LE BAUÜBERWACHER VOIENT LE | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 476 | LA RESPIRATION DU MENU EST ACCEPTÉE TELLE QUELLE, ET LA CHARTE DU | PREUVE_HORS_DU_CODE | — | — | — |
| 477 | LE SYSTÈME DE NOTIFICATION ET LES MIGRATIONS SONT EXAMINÉS ; SI TOUT | CANDIDATES_MESUREES | planung | S027 S028 S029 S030 S031 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 478 | LA SEITENABDECKUNG N'EST PAS DANS LA CHAÎNE 7 : ELLE PART À PART, PAR | PREUVE_HORS_DU_CODE | — | — | — |
| 479 | LE TEST D'ENTREPRISE DE QUATORZE JOURS EST REPRIS POUR L'APP | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 480 | AUCUNE NOUVELLE DONNÉE N'ENTRE ; LE TEST UTILISE LES SEMIS QUI | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 481 | LE TEST SE PRÉPARE ET SE JOUE PAR DES AGENTS SONNET 5 ET OPUS 5, | PREUVE_HORS_DU_CODE | — | — | — |
| 482 | LES DÉCISIONS DU TEST SE PRENNENT SELON MA PROPOSITION. Reçu le | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 483 | CHAQUE CHAÎNE DÉPLOIE AUSSI EN PRODUCTION, ET LA COORDINATION | PREUVE_HORS_DU_CODE | — | — | — |
| 484 | LA CHAÎNE 8 MET À JOUR LES DONNÉES DE DÉMO POUR TOUTES LES FONCTIONS | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 485 | L'ORDRE DES CHAÎNES : LA CHAÎNE 7 (EN COURS) PORTE LE SOCLE DE LA | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 486 | LE FILM VIDÉO DU MITARBEITER NE FAIT PAS PARTIE DE LA CHAÎNE 7 NI | PREUVE_HORS_DU_CODE | — | — | — |
| 487 | DÈS QUE LA CHAÎNE EST VERTE, ELLE PART EN PRODUCTION. Reçu le | PREUVE_HORS_DU_CODE | — | — | — |
| 488 | LA CHAÎNE 7 BIS SE DÉPLOIE VITE. Reçu le 08.10.2026, application | PREUVE_HORS_DU_CODE | — | — | — |
| 489 | LE COCKPIT : L'EFFET D'ÉCRAN INCURVÉ, PLUS PRÉSENT ET PLUS PREMIUM, SUR LA VERSION ACTUELL | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 490 | LE PLANUNGSASSISTENT S'OUVRE REPLIÉ : TOUS LES JOURS FERMÉS PAR DÉFAUT, LA FLÈCHE LES OUVR | CANDIDATES_MESUREES | planung | S027 S028 S029 S030 S031 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 491 | LE FILM DU MITARBEITER NE VA PAS DANS L'APP : IL EST RETIRÉ DES | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 492 | LE FILM DU MITARBEITER EST À REFAIRE : LES CAPTURES D'ÉCRAN SONT | PREUVE_HORS_DU_CODE | — | — | — |
| 493 | TOUS LES FILMS VIDÉO SE FONT AVEC FABLE 5.1 ; LES CAPTURES SONT | PREUVE_HORS_DU_CODE | — | — | — |
| 494 | LE MENU DU BAS DU TÉLÉPHONE (LA BARRE DES ONGLETS DU MITARBEITER) N EST PAS BON. Reçu le 0 | PREUVE_HORS_DU_CODE | — | — | — |
| 495 | SUR LE TÉLÉPHONE, L'APP DU MITARBEITER A L'AIR TROP SERRÉE ET | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 496 | LE FILM DU MITARBEITER RESTE À LA FENÊTRE DU FILM, QUI CONTINUE | PREUVE_HORS_DU_CODE | — | — | — |
| 497 | LA SEITENABDECKUNG VA À 100 % DE CE QUI PEUT SE JOUER, SELON LA | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 498 | L ÉCRAN MITARBEITER AU TÉLÉPHONE REDESSINÉ (495) EST VALIDÉ PAR WILFRID : « C est top ». R | PREUVE_HORS_DU_CODE | — | — | — |
| 499 | LE FILM N EST DANS AUCUNE CHAÎNE : IL N ENTRE PAS DANS L APP, IL EST REMIS À WILFRID ICI E | PREUVE_HORS_DU_CODE | — | — | — |
| 500 | LA SEITENABDECKUNG NE PEUT PAS ÊTRE À 100 %, PARCE QUE DES RECETTES ONT BESOIN DES SEMIS Q | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 501 | LA CHAÎNE 9 PART TOUT DE SUITE, SANS ATTENDRE LES CAPTURES DU FILM. Reçu le 08.10.2026. La | PREUVE_HORS_DU_CODE | — | — | — |
| 502 | AU TÉLÉPHONE, LES PANNEAUX DE LA DISPO DU WOCHENPLAN VONT EN HAUT, | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 503 | LE FILM DU MITARBEITER REVIENT À LA COORDINATION, QUI LE FAIT FAIRE PAR FABLE 5.1 : LES CA | PREUVE_HORS_DU_CODE | — | — | — |
| 504 | LE FILM : LES CAPTURES EXISTANTES SERVENT, ON Y AJOUTE CE QU IL FAUT POUR QUE LA VIDÉO SOI | PREUVE_HORS_DU_CODE | — | — | — |
| 505 | LE FILM NE SE FAIT PAS PAR UN AGENT FABLE 5.1 : IL SE FAIT ICI, DANS LA FENÊTRE DE COORDIN | PREUVE_HORS_DU_CODE | — | — | — |
| 506 | LE FILM SE FAIT PAR UN AGENT FABLE 5.1 PILOTÉ DEPUIS LA FENÊTRE DE COORDINATION, POUR MÉNA | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 507 | DEUX DÉFAUTS URGENTS SUR LE TÉLÉPHONE : ① LE DÉFILEMENT BUGUE, ON | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 508 | À PARTIR DE MAINTENANT, LE FILM NE SE FAIT QU EN ALLEMAND. Reçu le 08.10.2026, précise 496 | PREUVE_HORS_DU_CODE | — | — | — |
| 509 | LE FILM CONTINUE AVEC UN AGENT OPUS 5, DANS LE MÊME SENS. Reçu le 08.10.2026, précise 506  | PREUVE_HORS_DU_CODE | — | — | — |
| 510 | EN PRODUCTION, SUR LE VRAI COMPTE MITARBEITER, ON NE PEUT TOUJOURS PAS | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 511 | AU BUREAU, DANS LA LNW-VORBEREITUNG, ON NE PEUT PAS SÉLECTIONNER LE | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 512 | LES LISTES DE L'APP RENDENT LEURS LIGNES ÉCRASÉES EN UNE COLONNE | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 513 | LA SIGNATURE DU BAUÜBERWACHER DOIT ÊTRE LA PLUS SIMPLE POSSIBLE ; À | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 514 | LA MARQUE « GEPLANT » SUR LES LIGNES D'UN LEISTUNGSNACHWEIS NE BLOQUE | CANDIDATES_MESUREES | ln | S084 S085 S086 S087 S088 S089 S090 S091 +6 | S084:BLOCKED_ENV S085:BLOCKED_ENV S086:BLOCKED_ENV S087:DELEGUE_MA S088:DELEGUE_MA |
| 515 | SUPPRIMER COMPLÈTEMENT TOUTE LA PLANIFICATION DE LA KW 41 EN | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 516 | EN PRODUCTION, SUR LES VRAIES DONNÉES, IL N'Y A TOUJOURS PAS | CANDIDATES_MESUREES | ln | S084 S085 S086 S087 S088 S089 S090 S091 +6 | S084:BLOCKED_ENV S085:BLOCKED_ENV S086:BLOCKED_ENV S087:DELEGUE_MA S088:DELEGUE_MA |
| 517 | LA SEITENABDECKUNG CONTINUE, PUIS WILFRID TESTE SUR L ÉCRAN. Reçu le 08.10.2026, après 473 | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 518 | L'ÜBERSICHT DU QUALITÄTSMANAGER ENTRE DANS L'INVENTAIRE DU | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 519 | UN MITARBEITER PORTE PLUSIEURS FONCTIONS À LA FOIS, ET SA ZUORDNUNG | MODULE_HORS_TRAIN | — | — | — |
| 520 | LA LISTE DES PRÉFIXES RATTRAPE LE CODE, ET « RÉPARER » DEVIENT UN | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 521 | ON ASSIGNE PLUSIEURS FONCTIONS EN UN SEUL GESTE, PAS UNE PAR CLIC. | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 522 | CORRIGER ET DÉPLOYER. Reçu le 08.10.2026 à 22 h 32. L'objet de la | MODULE_HORS_TRAIN | — | — | — |
| 523 | LE KRAFTSTOFF A UN DOSSIER PAR MITARBEITER QUI ARCHIVE SA | AUCUNE_PREUVE_DU_TOUT | — | — | — |
| 525 | LE MATÉRIEL LOUÉ SE FAIT DANS L'APP ; CHAQUE PROFIL A SON POSTFACH | AUCUNE_PREUVE_DU_TOUT | — | — | — |
| 526 | LE LN SIGNÉ ET RENDU ARRIVE CHEZ LE LN-MANAGER, À UN ÉCRAN QUI LE | CANDIDATES_MESUREES | ln | S084 S085 S086 S087 S088 S089 S090 S091 +6 | S084:BLOCKED_ENV S085:BLOCKED_ENV S086:BLOCKED_ENV S087:DELEGUE_MA S088:DELEGUE_MA |
| 527 | LA KW 42 EST REMPLACÉE PAR L'ONGLET « 12.10.26-18.10.26 » DU CLASSEUR, SELON LES EXIGENCES | CANDIDATES_MESUREES | ln | S084 S085 S086 S087 S088 S089 S090 S091 +6 | S084:BLOCKED_ENV S085:BLOCKED_ENV S086:BLOCKED_ENV S087:DELEGUE_MA S088:DELEGUE_MA |
| 528 | LES SIX NOMS INCOMPLETS DE LA KW 42 SONT RELIÉS À LEUR FICHE, ET UNE FICHE « FRAU VON JURI | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 531 | LA CLOCHE BOUGE QUAND QUELQUE CHOSE ARRIVE ; LA SYNCHRONISATION NE PERD PLUS UNE CLÉ SUR D | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 532 | LES GROS OBJETS PASSENT AUX TABLES MÉTIER, DOMAINE PAR DOMAINE, JAMAIS PAR UNE BASCULE GÉN | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 536 | LA DICTÉE DE L'ASSISTANT DIT OÙ ELLE BLOQUE, ET ELLE SE RATTRAPE QUAND ELLE LE PEUT. Trois | CANDIDATES_MESUREES | material | S068 S069 S070 S071 S072 | S068:NOT_RUN S069-M01:PASS S069-M02:PASS S069-M03:PASS S069-M04:PASS |
| 537 | LA CAMÉRA DU SCAN MATERIAL DIT OÙ ELLE SE LIBÈRE, COMME LA DICTÉE DEPUIS 536. Défaut repér | CANDIDATES_MESUREES | material | S068 S069 S070 S071 S072 | S068:NOT_RUN S069-M01:PASS S069-M02:PASS S069-M03:PASS S069-M04:PASS |
| 538 | DANS UNE RÉPONSE DE L'ASSISTANT, LE NOM D'UNE CARTE N'EST JAMAIS ÉCRASÉ PAR SA PASTILLE. C | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 539 | LE TEST D'ENTREPRISE DE QUATORZE JOURS EST RESTRUCTURÉ ET OPTIMISÉ. Reçu le 11.10.2026. Le | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 540 | TOUT EST REJOUÉ DEUX FOIS, AU BANC ET À L'ÉCRAN, DU PREMIER AU DERNIER JOUR. Reçu le 11.10 | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 541 | LE GATE SWEEP ET LA SEITENABDECKUNG SE REJOUENT ENTIERS À L'ÉCRAN, PAS SEULEMENT AU BANC.  | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 542 | LES SCÉNARIOS METTENT LA TRANSVERSALITÉ AU CENTRE, ET LE TEST SIMULE TROIS SEMAINES DE LA  | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 543 | LA TRANSVERSALITÉ DE CHACUNE DES 765 FONCTIONS EST VÉRIFIÉE ; LE TEST APPREND DE TOUS LES  | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 544 | LE TEST SE CONSTRUIT ET SE JOUE SUR LE CLOUD ET SUR LA MACHINE EN MÊME TEMPS, PAR DES AGEN | PREUVE_PAR_DOSSIER | — | — | — |
| 545 | CHAQUE PROFIL, CHACUN DE SES MODULES, TOUT SON TRAVAIL. Reçu le 11.10.2026. Les seize prof | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 546 | LE CODE D'AUJOURD'HUI FAIT FOI ; LES TESTS PASSÉS SONT DES PISTES, PAS DES ATTENDUS. Reçu  | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 547 | LE TEST VA AU PLUS VITE, AVEC TOUS LES AGENTS QUE LE CLOUD ET LA MACHINE PEUVENT PORTER. R | PREUVE_PAR_DOSSIER | — | — | — |
| 548 | SONNET 5 ET OPUS 5, JAMAIS 5.5 ; ET JE SAIS CE QUE JE LANCE AVEC CHACUN. Reçu le 12.10.202 | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 549 | UNE MODIFICATION D'UN JOUR DU KASTEN SE REPORTE, POSTE PAR POSTE, SUR LES AUTRES JOURS DE  | MODULE_HORS_TRAIN | — | — | — |
| 550 | LES COMPTES MITARBEITER ET LES COMPTES DISPOSITION SONT SÉPARÉS DÈS LA PORTE : L'ONGLET CH | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 551 | LA DÉDICACE DU NOYAU REÇOIT ÉSAÏE 49, 14-26 : LE LOGICIEL EST CONSACRÉ AU SEIGNEUR JÉSUS-C | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 552 | LA SCHICHT QUE LE MITARBEITER REÇOIT PORTE SON MATÉRIEL ET DIT TOUJOURS QUI A LA VOITURE ; | CANDIDATES_MESUREES | planung | S027 S028 S029 S030 S031 | S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL S027:PARTIEL |
| 553 | UN CHANGEMENT DE SIGLE NE DEMANDE JAMAIS UNE NOUVELLE CONFIRMATION : CE QUI A ÉTÉ BESTÄTIG | NON_LOCALISABLE_TRONC_COMMUN | — | — | — |
| 554 | LA SCHICHT DU MITARBEITER DIT LE STATUT DU MATÉRIEL DU JOUR ET SON UNITÉ ; ET UN RENOMMAGE | AUCUNE_PREUVE_DU_TOUT | — | — | — |
| 555 | LE LAGER CALCULE DANS L'UNITÉ DE CHAQUE ARTICLE ET DIT AU LAGERIST CE QUI MANQUE ET CE QUI | CANDIDATES_MESUREES | material | S068 S069 S070 S071 S072 | S068:NOT_RUN S069-M01:PASS S069-M02:PASS S069-M03:PASS S069-M04:PASS |
