# Inventaire des Anforderungen de le propriétaire, du lundi 28.09 au mercredi 01.10.2026

Écrit le 01.10.2026 vers 13h40 par la fenêtre 1, sur l'ordre « fais l'inventaire de toutes mes Anforderungen depuis lundi ». Soixante-dix clauses du Wortlaut, de la 218 à la 292, confrontées à deux choses mesurées et non supposées : les commits qui citent chaque clause, et le paquet que la production sert à cette heure.

Ce que « en production » veut dire ici : le paquet `index-CH87GOqt.js`, construit depuis `cc63a545`, mis en ligne par la fenêtre 2 à midi sur ordre de le propriétaire, lu trois fois sur les trois hôtes et comparé octet pour octet à son build. Ce que « à déployer » veut dire : fusionné et poussé sur `v2-socle` après `cc63a545`, donc dans la prochaine bascule, que la fenêtre 6 porte sur l'ordre « déploie quand c'est vert ». Tête au moment de cet inventaire : `74cd35f4`.

## 1. Le résumé en cinq lignes

Les dix-huit updates du concept de professionnalisation (clause 219) sont toutes dans le code ; dix-sept sont en production, la dix-huitième (update 14, les Stammdaten ligne par ligne) attend la prochaine bascule.

Sur les sept concepts donnés le 30.09, trois sont livrés et en production pour leur premier palier (LN digital, Postfach, Datencenter K0 et K1), un est livré pour sa part exécutable et attend la bascule (le registre des non-conformités et l'Audit-Probe de la lettre DB), un a changé de nature sur ton mot d'aujourd'hui (la lettre DB devient une carte de réformes, non commencée), un est revenu à ses sept dimensions et en a cinq livrées (smart), et un est en cours dans une fenêtre (le profil Qualitätsmanager).

Ce qui est fait et en production : 44 clauses tenues dans le paquet servi.

Ce qui est fait et attend la bascule : 12 livraisons fusionnées après `cc63a545`.

Ce qui n'a pas été touché : les missions S7, S8, L5, L3b, L6, B1, B3, K2, K3, la carte des réformes R1 à R17, et vingt-deux des trente-sept décisions déléguées, qui sont tranchées mais pas encore posées dans le code.

## 2. Clause par clause

Les colonnes : la clause et ce qu'elle ordonne en quelques mots ; son état ; la preuve ou le reste. L'état est l'un de ces cinq mots : PROD (fait, en production), BASCULE (fait, fusionné, attend le déploiement), EN COURS (commencé, avec son degré), PAS TOUCHÉ, ou RÈGLE (une règle de travail tenue par la procédure, qui ne se déploie pas).

| Clause | Ce qu'elle ordonne | État | Preuve, ou ce qui reste |
| --- | --- | --- | --- |
| 218 | Les PDF sont de nouveau permis | PROD | Les six Abbildungen du LN et les manuels, 39acac5a et suivants, tirés et poussés le 29.09 |
| 219 | Le concept de professionnalisation, dix-huit updates | PROD sauf une | Updates 1 à 13 et 15 à 18 en production (voir `UPDATES-18-ETAT.md`) ; l'update 14 est BASCULE (agent F3, fusionné ec1a1a7d, sa ligne d'hôte posée d06bb165) ; l'update 10 reste une règle que rien n'appelle à l'écran des Konditionen, décision 43 |
| 220 | ATWS, le nombre de Box à côté de la quantité | PROD | Update 15, dans le modèle F1/F2 du 29.09 |
| 221 | Les deux mondes au même niveau, à tous les étages | RÈGLE | Tenue par la chaîne et par `schema-vergleich.mjs` depuis ce midi ; la fenêtre 3 a trouvé et corrigé une divergence de trois tables aujourd'hui |
| 222 | Le Lohn-Manager réajuste les heures, tout écart tracé | PROD | E4 câblé 8d1a2a52, agent I1 fusionné |
| 223 | Les onze règles ouvertes reçoivent leur réponse | PROD | Les réponses du 29.09 sont dans `src/lib/lohn` et ses bancs |
| 224 | Six réponses, six règles (Helfer, plafonds, Unterkunft) | PROD | F2 fusionné 0e301cf1 ; le plafond par nuit reste « aucun », décision 33 |
| 225 | Les Stammdaten de production : le bloc fait foi | PROD | 00ad1b30 sous banc ; les 64 lignes inconnues du bloc restent une décision (F3 ③) |
| 226 | Update 17, la saisie des heures de chantier centralisée | PROD | Z1 à Z4, ccc1979c |
| 227 | Update 17 bis, le Büro-Kalender par exception | PROD | Z5, 33934918 |
| 228 | Le rendu premium pour tout ce qui est livré | PROD, partiellement | La revue du 30.09 et ses neuf défauts corrigés ; les quatre points du 270 sont PROD pour deux, BASCULE pour deux ; la retenue de la clause est levée par la 265 |
| 229 | Les fonctions sont nachweisfest, gabarit neuf | PROD | c1fb9c80 ; la branche `hotfix-229-nachweis` (70b997d6) reste à juger |
| 230 | Les trois manuels Cockpit sont la spécification du LN | PROD | 2207d356, et le remplissage dans `lnw.js` |
| 231 | Le Schicht-Detail est la source de tous les documents | PROD, en refonte | 2207d356 ; la fenêtre 6 restructure Schicht-Detail et Kasten sur ton ordre d'aujourd'hui, EN COURS dans son arbre |
| 232 | Gate Sweep et Seitenabdeckung à 100 % | RÈGLE, tenue | Gate Sweep 583 portes, zéro rouge ; couverture par ancre 469 sur 469 ; registre des écrans 24, 494 ancres, 131 recettes |
| 233 | « GS/SR » n'existe pas, la colonne est GSM-R | PROD | 5e1f74db |
| 234 | « Art der Arbeit » sert à la Baustellenkontrolle | PROD | 3c419edc |
| 235 | Une Baustelle engendre sa Checkliste | PROD | 18420d55 |
| 236 | La Baustellenkontrolle sur pression d'un bouton | PROD | 7013bd51 ; la QM-Freigabe de la Kontrolle est PROD (5bea7e2e) |
| 237 | Un LN par Baustelle pour son Leistungszeitraum | PROD | 973fa587, moteur L1 |
| 238 | Le LN InfraGO corrigé par le propriétaire | PROD | 3e261e69 |
| 239 | FWD et FSG, la remarque prend le débordement | PROD | 3fd8085b |
| 240 | Le point 12 des manuels retiré | PROD | 3fd8085b |
| 241 | La planification des Schichten, clause en cinq points | PROD | W5 reprise 4 fusionnée 808cf5a3, « 241 à 262 câblée et prouvée » |
| 242 | « Abgerechnet als » vide vaut « wie gemeldet » | PROD | 2375d12e |
| 243 | Le bouton « Akte anlegen » pour tout le monde | PROD, à vérifier à l'écran | Dans la plage W5 241 à 262 ; aucun commit ne cite le numéro et le libellé exact du bouton n'apparaît pas tel quel dans le code, donc cette ligne demande une preuve d'écran avant d'être tenue pour vraie |
| 244 | Le dépôt du brouillon de la Checkliste au Postfach | PROD | Plage W5 241 à 262 |
| 245 | Le nom du Mitarbeiter vient de « abgerechnet als » | PROD | cbcb853b, sous banc |
| 246 | Une Checkliste par A-Nummer, sur tous ses jours | PROD | c9d831a8 |
| 247 | La Betra se prend dans le Schicht-Detail | PROD | Plage W5 241 à 262 |
| 248 | Tout document préparé sort (PDF, impression, WhatsApp, app) | PROD | 67f3246f |
| 249 | Aucune saisie ne refuse lettre par lettre | PROD | 219a6437, dix-sept champs |
| 250 | Les huit réponses du 29.09 au soir | PROD pour sept | 609e4d73 et suivants ; la sauvegarde complète (réponse 8) est en pause par la 261 |
| 251 | « In der App senden » ouvert à tous | PROD | 9eeb760c |
| 252 | L'envoi ouvert à tous, sous toutes ses formes | PROD | 3b6c4649 |
| 254 | La Checkliste prend tout du plan, le Kasten dit l'Eigentum | PROD, en refonte | b88d9bd4 ; la fenêtre 6 reprend l'Eigentum au Kasten sur ton ordre d'aujourd'hui, EN COURS |
| 255 | Un document part au Sakra de la Schicht ou à qui de droit | PROD | Plage W5 ; `lnwEmpfaenger` et `dokumentEmpfaenger` |
| 256 | L'annexe Personal se lit dans l'ordre du temps | PROD | Plage W5 |
| 257 | Le type du LN se déduit du Kunde, sinon on choisit | PROD | 9c5e16dd |
| 258 | Tout document se voit en PDF avant d'être téléchargé | PROD | 808cf5a3 ; prouvé à l'écran par la fenêtre 4 (Bericht-Leser) |
| 259 | La liste de tous les Mitarbeiter par fonction (W7) | PROD | 3a958887, agent I2 |
| 260 | On signe dans l'app, et toujours aussi sur le papier | PROD | Treize commits ; les zones de signature, la Sakra depuis sa Mappe (M1) ; le nom du signataire corrigé e2d89715 |
| 261 | L'abonnement Supabase continue, la sauvegarde en pause | RÈGLE | Tenue ; l'annulation du 01.10 a retiré la sauvegarde automatique, voir décision 4 |
| 262 | Le statut du matériel se saisit dans le panneau de planification | PROD | 50888d3c |
| 263 | Le LN digital, cinq points | PROD pour le palier 1, BASCULE pour le palier 2 | L2 et M1 en production ; L4 (libération, versions distribuées, contrat de complétude) fusionné d5482535 et ses lignes d'hôte 7b99a769, BASCULE ; L5 (mode client) et le hors ligne PAS TOUCHÉ. Preuve d'écran sur staging : L2 PROUVÉ aujourd'hui (18 sur 18) ; M1 ② ③ ④ SANS MESURE (voir §4) |
| 264 | L'Einsatzleiter a accès à tout ce qui concerne le matériel | PROD | d88dba59 et la vue « material » |
| 265 | Tout ce qui est vert se déploie en staging et en production | RÈGLE, tenue deux fois aujourd'hui | 04h13 (98efbcb1) et midi (cc63a545) ; la prochaine est chez la fenêtre 6 |
| 266 | Le Leistungsnachweis-Postfach, trié par jour, semaine, mois, année | PROD pour les paliers 1 et 2 | Agent L3 fusionné 0b15c484 ; les paliers §7 à §13 (L3b) PAS TOUCHÉ ; une convergence 680e50ed en BASCULE |
| 267 | Le Datencenter, source unique | PROD pour K0 et K1 | K0 et K1 fusionnés et en production ; la lecture du schéma, l'outil de comparaison des mondes et les deux moitiés des décisions 27 et 30 en BASCULE ; K2 et K3 PAS TOUCHÉ, bloqués par la décision ① de la fenêtre 3 (pas de bascule de lecture tant que les tables sont vides) |
| 268 | L'application smart, sept dimensions | EN COURS, cinq sur sept livrées | S1 et S2 PROD ; S3 (chaîne de remplacement), S4 (Kompass et « Nicht erhalten ») et S5 (Audit-Probe, registre R13, Nachweis-Paket) BASCULE ; S6 (mémoire d'expérience) EN COURS, agent en vol ; S7 (Machbarkeit) et S8 (Faktenraum) PAS TOUCHÉ. Les dix dimensions ajoutées le soir du 30.09 sont retirées par la 290 |
| 269 | La revue Unterkunft et Tankgeld, exigences nouvelles | PROD | Fenêtre 2, e0f9a0ea et suivants, prouvé à l'écran sur staging (40 sur 40) |
| 270 | Les quatre décisions de la revue premium | PROD pour deux, BASCULE pour deux | Les onglets sur une ligne et le bouton de fichier sont PROD ; les libellés entiers de la barre mobile et la QM-Freigabe prouvés à l'écran ; la table de l'Audit-Probe à 375 px en BASCULE (80df3ab2) |
| 271 | Deux ajouts au concept Unterkunft et Tankgeld | PROD | f84b46d1 |
| 272 | Le temps de trajet n'est pas payé comme temps de travail | PROD | 9adbb709 |
| 273 | Quatre décisions Unterkunft et Tankgeld | PROD | af2ecd35 |
| 274 | Les versions 1 font foi | RÈGLE, tenue | Appliquée aujourd'hui contre la fenêtre 1 elle-même (clause 290) |
| 275 | Tout est commité et poussé pour la reprise | PROD | c7139103 |
| 276 | Tous les concepts du 30.09 s'exécutent | EN COURS | Voir 263, 266, 267, 268, 277 ; le script des vagues réduit par la 290 |
| 277 | Les concepts continuent, le Tagesbericht est retiré | EN COURS | Le concept Qualitätsmanager mené à son terme et tranché (286, 287) ; la mission QM1 EN COURS dans la fenêtre 5, matrice d'abord, non fusionnée |
| 278 | Une seule fenêtre exécute les premiers messages | RÈGLE, tenue | Cette fenêtre |
| 279 | Les fenêtres voisines se rouvrent | FAIT | Quatre fenêtres rouvertes, une cinquième (Schicht-Detail) ouverte par le propriétaire |
| 280 | Les deux registres se régénèrent, agents permis | FAIT | Registres régénérés à chaque fusion ; vingt-deux portes retrouvées par la fenêtre 3 |
| 281 | Les agents coupés repartent | FAIT | L3, I1, I2 relancés, livrés, fusionnés, en production |
| 285 | Les agents repartent sans attendre, selon la mémoire | RÈGLE, tenue | Deux à la fois aujourd'hui, jamais sous 500 Mo |
| 286 | Le profil Qualitätsmanager tranché | EN COURS | Les sept réponses inscrites ; QM1 en cours dans la fenêtre 5 |
| 287 | Le QM propose, atterrit sur postfach, la file | EN COURS | Même mission |
| 288 | Rien à envoyer à la DB, les réformes de l'app | PAS TOUCHÉ, et laissé sur ton mot | La carte R1 à R17 a reçu ton oui puis ton « non laisse la db c est pas urgent » (clause 295) : personne ne la relance tant que tu ne la redemandes pas ; les quatre défauts trouvés par la fenêtre 5 restent le premier matériau le jour où elle revient |
| 289 | Trente-sept décisions déléguées | EN COURS, quinze sur trente-sept posées ou sans objet | Posées : 49 (title du menu), 27 et 30 (couche du Datencenter, BASCULE), 48 (conservation, déjà ainsi par G4), 56 et 57 (aucun code), 52 renversée par la mesure. Sans code à écrire : 33, 34, 24, 25, 45, 53. Restent à poser : 21, 22, 23, 26, 28, 29, 31, 32, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 46, 47, 50, 51, 54, 55, dont six chez la fenêtre 2 (Unterkunft et le repère ⛽) après sa vérification |
| 290 | Retour aux sept dimensions | FAIT | Quatre missions marquées abandonnées |
| 291 | La fenêtre 1 gère tout et exécute tout | EN COURS | Cet inventaire en fait partie |
| 292 | Les trois points se corrigent | EN COURS | Voir §4 |

Les numéros 253, 282, 283 et 284 n'existent pas dans le registre (283 est réservé par la fenêtre 3).

## 3. Ce qui est en production, et ce qui attend la bascule

En production à cette heure, `cc63a545`, paquet `index-CH87GOqt.js` : tout ce que la colonne « État » marque PROD, les quatre migrations du matin posées par ta main (ausgangsdokumente, zeitbefunde, ln_postfach_abschluesse, dokumentregister), et la chaîne push posée sur le STAGING par ta main à 13h30, pas encore en production.

Attend la bascule, dans l'ordre où c'est arrivé sur `v2-socle` après `cc63a545` : les quatre rouges de la chaîne fermés (une classe de style, cinq cloches de la chaîne de remplacement qui portaient un code à la place d'une phrase, sept ancres doublées, deux recettes mal visées) ; S3, S4, S5, G1, L4 et ses lignes d'hôte ; F3 et sa ligne d'hôte ; la couche du Datencenter avec les décisions 27 et 30 et l'outil de comparaison des mondes ; les trois dernières sources de l'Audit-Probe et l'instrument de cascade réparé (dix-huit bancs ne gardaient aucune règle visée par une ancre) ; le correctif des pastilles du menu de la fenêtre 6 (elles comptaient des lignes, pas des cas) ; la décision 49 ; les sondes et rapports de staging du jour ; les clauses 286 à 292 et les deux documents de décisions.

## 4. Les trois points de la clause 292, où ils en sont

M1, les trois gestes de la Sakra. La préparation est semée sur B01 Frankfurt (p-saat-lnw, 7 sur 7). Lu sur le sol : la semaine 40 du staging n'avait de Schichten que le lundi, donc une Schicht du mercredi a été posée sur B01 par la puce du jour et « Team vom Vortag » (p-saat-schicht-heute, 8 sur 8 : M03 Camille Perrin et M05 Lukas Brandt). M1 rejoué : les deux Mappes mesurent leur Schicht du jour et ne trouvent AUCUN document (état « lu et vide » pour les huit personnes). Il reste donc une seule condition non remplie, et elle est connue : le document semé porte la période du Leistungszeitraum de B01, qui commence le 24.09, et sa fin n'est pas lue ; si elle s'arrête avant le 01.10, la Mappe ne le montrera jamais, et il faut un semis sur une Baustelle dont le Leistungszeitraum couvre le jour. C'est la prochaine lecture, dès que la mémoire de la machine le permet (524 Mo libres à cette heure, onze processus node).

La preuve d'écran en production. La fenêtre 2 en est empêchée par sa session (« Interfere With Workloads ») et ne l'a pas contournée. La fenêtre 1 l'essaiera en lecture seule par le profil de couloir quand le navigateur et la mémoire seront libres ; si sa garde la refuse aussi, cela reste à toi.

La chaîne push. Posée sur le STAGING par ta main à 13h30, les douze fonctions relues, l'horloge aussi. Il reste la production, par la même porte, et c'est ta main. La fenêtre 3 jouera `schema-vergleich.mjs` derrière.

## 5. Ce qui n'a pas été touché

Les missions écrites et jamais lancées : S7 (Machbarkeit prüfen), S8 (Faktenraum et assistant), L5 (mode client), L3b (Postfach §7 à §13), L6 (hors ligne), B1 (les portes de dokumentAblage hors du corpus du balayage), B3 (qualis sans marque de non-lu), K2 et K3 (bloqués par la décision ① du Datencenter). La mission B2 (migrations-wache) est EN COURS, agent lancé par la fenêtre 3 sur ton ordre.

La carte des réformes R1 à R17 contre l'app (clause 288).

Vingt-deux des trente-sept décisions déléguées, tranchées et écrites mais pas encore posées dans le code (§2, ligne 289).

Les deux branches `hotfix-229-nachweis` et `hotfix-249-abgerechnet`, prêtes depuis le 29 et le 30.09, jamais jugées.

## 6. Ce qui attend un mot de toi, et rien d'autre

La commande de production pour la chaîne push. Le mot pour la carte R1 à R17 à la fenêtre 3. La preuve d'écran en production si les deux sessions la refusent. Et les quatre questions d'application de la lettre DB qui restent des questions : R3 bloque ou avertit, le porteur du plan d'audit, la période de référence du § 3 ArbZG et le § 14, qui peut saisir une non-conformité.
