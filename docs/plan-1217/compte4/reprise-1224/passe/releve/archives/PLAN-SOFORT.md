# PLAN-SOFORT · tout son passé · 24.12.2026

Première trace 22.12. 13:12, dernière 23.12. 08:03. 29 travaux de code : 27 en ligne dans h176, 1 en ligne sous un autre numéro, 1 pas en ligne. 4 réunions de versions, 0 écrits sur le bus.

Fenêtre fermée avant l’arrêt du 24.12. Personne ne la reprend ; ses restes sont dans `planspiel-direkt-1223/prets/COMPTE-RESTES-1224.md`. Page faite à partir de GitHub et du bus.

## 1. Tout ce qu’elle a fait, dans l’ordre
« en ligne » = dans la production h176 (2cb1d990d49) ; « repris » = même changement, autre numéro ; « pas en ligne » ne veut pas dire « à poser » : voir le § 1 et `../LOTS-PAS-EN-LIGNE.md`.

- 22.12. 13:12 · `27915604d92` · en ligne · h94 sofort p1 : gardes rouges de la réunion corrigées, eslint de plan1222 à zéro
  > - v2Zufuhr : la Tafel lit le constat et le LN sous la personne effective (abgerechnet d'abord), plus sous « gemeldet » (Wortlaut 376/436)
  > - spielNachtrag1222 : le générateur ne met plus les raisons internes en français dans le catalogue
  > - PlanspielTor : ordre des imports ; Plaetze : la raison du portail
  > - hand, motor, ville-autopilot, design : eslint (aides dans des fichiers à part, états remis au rendu)
  > - listes fermées complétées : portails (n301), lecteurs de la Vernetzung, gemeldet, PlanspielTor, compléments d'App.jsx (ma-optionen)
- 22.12. 13:51 · `6b9fbd23d7a` · en ligne · h94 sofort p2 : les listes fermées de v2, zwillingRegler et lib nomment les lots réunis
  > Chaque lecteur neuf du Planspiel est nommé par son chemin exact, sa clé (AUS) et ce qu'il importe ; aucune assertion retirée.
  > - App.jsx et ZwillingModulBand.jsx : compléments nommés mot pour mot (Übernehmen, Wege, « Im Planspiel zeigen »)
  > - registre LAUF_LESER, registre des jobs (deux jobs de migrations pas encore posées, nommés, pas montrés)
  > - REFERENZEN-20.md régénéré par son script
- 22.12. 13:58 · `23ffe0308b9` · en ligne · C4-PLAN-SOFORT p3 : les onze rouges de h94 (liste de COORD4)
  > - plan-stand : vrai défaut, l'étiquette d'une Schicht au plan non envoyé disait l'heure ; elle dit « noch nicht gesendet » (clé AUS : inchangé)
  > - ansicht : vrai défaut d'écran, la liste « Module » débordait à 360 et 390 ; la valeur passe à la ligne sous 30rem
  > - rechte-matrix : engagement1221 compte le poste ouvert par weekEinsaetze, plus aucun import de la paie dans l'hôte
  > - flux-lesen, flux-sinn, planspiel-flux : la ligne exacte d'aujourd'hui (passationNach autour), plus stricte que le motif
  > - schnell : fragment d'appDaten.jsx là où la réunion l'a mis, quatrième source nommée
- 22.12. 14:04 · `dc2f99c3e75` · en ligne · C4-PLAN-SOFORT p4 : premiers rouges de src/__tests__ nés de la réunion
  > - Bescheid, Rechte je Baustelle, Lesejournal : le message d'erreur passe par klartextBreit (clé fehler:klartext_breit AUS : même texte)
  > - ville-terrain : la police commune sans repli écrit à la main
  > - Pilot : référence refaite pour les trois lignes neuves de plan.js ; plan.js de la prod sur cette tête rend l'ancienne référence, 99 sur 99
- 22.12. 14:21 · `ce853bb3bdc` · en ligne · C4-PLAN-SOFORT p4 : morceau 3 de src/__tests__ (boutons, champ du serveur, liste fermée des tailles de la ville, lecteur nommé)
- 22.12. 14:31 · `f33eeee76ef` · en ligne · C4-PLAN-SOFORT p4 : morceaux 4 et 5 de src/__tests__
  > - kalender.js prend le noyau par ses chemins directs : le point d'entrée du noyau n'est plus dans le premier chargement de l'app
  > - NACH de vertretung-pglite : les six migrations du 22.12, dans l'ordre
  > - ANKER-APP-A-POSER.md refait par son générateur
  > - passation de la ville : seul tagText vient de tauschEcht, vérifié ; trois sortes de papiers nommées au mot
- 22.12. 14:37 · `c9acabd0ed5` · en ligne, repris · C4-PLAN-SOFORT p5 : plus de lookbehind dans ville-chiffres (vieux iPhones), compteur de l'oracle vt2609 à jour
- 22.12. 14:37 · `1d701aca3e0` · en ligne · C4-PLAN-SOFORT p5 : plus de lookbehind dans ville-chiffres (vieux iPhones), compteur de l'oracle vt2609 à jour
- 22.12. 14:40 · `7f1fa481f75` · en ligne · C4-PLAN-SOFORT p5 : quatre clés d'appareil de la ville inscrites à la Diagnose après lecture ; carte Echtzeit refaite par son générateur
- 22.12. 14:47 · `f4c1d549d08` · en ligne · EN PAUSE : C4-PLAN-SOFORT p6, inachevé (morceau 8 de src/__tests__)
  > Fait : dix boutons grisés disent leur raison ; neuf lecteurs de state:wa classés ; import en double retiré.
  > Reste rouge : komplemente-1222, titel-normal-ma-1222, ecrans-172-1217, b6bis-wa-leser-garde (un compte de lignes),
  > dossier-audit-3-1219, ville-autopilot-chromium, q9-textes-garde (cinq tailles de Mehrkosten, chez WIRTSCHAFT, et un message brut).
- 23.12. 01:55 · `9f393e7be32` · en ligne · C4-PLAN-SOFORT : fin de p6 sur le socle du direct
  > - tous les boutons grisés disent leur raison ; lecteurs de state:wa classés (App.jsx passe waState à « Übernehmen », ne le lit pas)
  > - compléments nommés de PlanspielTor et ZwillingModulBand : repris tels quels de c2/h94-rouges-1222
  > - tailles de la ville : liste fermée à jour (ville-modi, Mehrkosten, zugang)
- 23.12. 02:27 · `f0755a7f595` · en ligne · C4-PLAN-SOFORT : v2, les trois rouges de la réunion
  > - warum-parcours : la scène lit et retire la marque ?ort= comme la coque, et vérifie qu'elle dit le bon écran
  > - ma-optionen : le complément de MaHeute.jsx (K8) nommé mot pour mot
  > - REFERENZEN-20.md refait par son générateur
- 23.12. 02:36 · `559619d9aa8` · en ligne · C4-PLAN-SOFORT : gardes à jour sur h96
  > - laufend-null : InnenAnsicht est redevenu celui d'avant, la garde compare sans complément
  > - lecteur graph.js de state:wa classé ; la sorte de signal « Krankmeldung » nommée au mot
  > - boutons de « Rechte je Baustelle » : la raison du refus, remise après la réunion
- 23.12. 03:01 · `a7fdc595899` · en ligne · C4-PLAN-SOFORT : NACH, la migration des signaux du direct
- 23.12. 03:34 · `04e90674a2b` · en ligne · C4-PLAN-SOFORT : le banc fiche-app classé lecteur du journal
- 23.12. 03:52 · `19b8ae46953` · en ligne · C4-PLAN-SOFORT : les rouges de src/__tests__, morceaux 9 à 12
  > - planPorten.schreiben devient planSchreiben : le banc-pruefer prenait cette fonction pour une porte inconnue
  > - moteurs-1216-prod, r58-fg-echt : listes fermées complétées, chaque fichier du Planspiel nommé
  > - daumen-ziel : la lecture des Belege (derrière sa clé) reste hors de la scène ; la charger lève
  > - RECETTE-60 : 26 renvois remis sur la ligne du même test
  > - WORTLAUT-ABDECKUNG régénéré
- 23.12. 04:53 · `7709cf9ba85` · en ligne · C4-PLAN-SOFORT : un cycle de la réunion h96 coupé, deux portails inscrits
  > - modell1222/domaenen : WORT et quelle passent dans _quelle.js ; _leer.js et _w3.js ne s'importent plus l'un l'autre
  > - n301 : les deux feuilles de planspielFassung (geste, regeln) inscrites, chacune un <dialog> modal au-dessus du cadre
- 23.12. 04:55 · `f83d6fd1b37` · en ligne · C4-PLAN-SOFORT : les deux lecteurs du direct inscrits dans la liste fermée de la Vernetzung
  > ged.js et ablaufBild.js : lecture et tables générées seulement, gardé par un test de plus.
- 23.12. 05:10 · `3ab95efc37b` · en ligne · C4-PLAN-SOFORT : le relevé des liens deux fois plus vite, résultat identique
  > liens.mjs : les noms comptés en un passage, les lecteurs regardés seulement s'ils peuvent changer la réponse. Même empreinte sur 8538 liens.
- 23.12. 05:19 · `50f0cb28624` · en ligne · C4-PLAN-SOFORT : relevé des liens régénéré, lecteur des prévisions du direct inscrit
- 23.12. 05:40 · `7c46753de81` · en ligne · C4-PLAN-SOFORT : l'hôte du direct par import direct, trois listes fermées complétées
  > - einstieg/host.js : import() à la place d'import.meta.glob ; les scènes Chromium de la V2 s'assemblent de nouveau
  > - dossier-warum (FassungKnopf), zulaessigkeit et chiffres (ged.js) : compléments nommés mot pour mot
- 23.12. 05:41 · `35d29dddd79` · en ligne · C4-PLAN-SOFORT : n301, les deux feuilles du Planspiel ont leur croix ou leur « Schließen », et Échap
- 23.12. 05:55 · `07ec5110e02` · en ligne · C4-PLAN-SOFORT : rouges de la réunion réglés (n301, dossier-warum et voisins), relevé des liens deux fois plus vite
  > - n301 : les deux feuilles de planspielFassung inscrites ; croix ou « Schließen », et Échap, vérifiés par le test
  > - dossier-warum : l'import et <FassungKnopf> nommés mot pour mot ; zulaessigkeit, chiffres, stufe-v1, prognose-echt : lecteurs du direct nommés
  > - einstieg/host.js : import() à la place d'import.meta.glob ; les scènes Chromium s'assemblent de nouveau
  > - domaenen : cycle _w3.js / _leer.js coupé (_quelle.js)
  > - liens.mjs : résultat identique (même empreinte, 8538 liens), registres régénérés
- 23.12. 06:01 · `c5de552843e` · en ligne · C4-PLAN-SOFORT : rouges de src/lib et de la surveillance réglés
  > - migration 20261222188100 (pas encore posée) : la table dit sa classe (« system », jamais effacée) ; son job est inscrit dans register.js
  > - betr.js : les deux prix de la phrase passent par euro()
  > - ged.js, files.js, funk.js : .then(ok, erreur) à la place de .catch, même effet
- 23.12. 06:03 · `a8f7dcb29ab` · en ligne · C4-PLAN-SOFORT : rouges de src/lib et de la surveillance réglés
  > - migration 20261222188100 (pas encore posée) : la table dit sa classe (« system », jamais effacée) ; son job est inscrit dans register.js
  > - betr.js : les deux prix de la phrase passent par euro()
  > - ged.js, files.js, funk.js : .then(ok, erreur) à la place de .catch, même effet
- 23.12. 06:07 · `e89a3835082` · en ligne · C4-PLAN-SOFORT : LAUF 4, les renvois vers dokumentation/repository.js suivent le code (+4 lignes)
- 23.12. 06:17 · `2568eb0cd76` · en ligne · C4-PLAN-SOFORT : LAUF 4, les renvois vers dokumentation/repository.js suivent le code (+4 lignes)
- 23.12. 06:19 · `a558e538c1f` · en ligne · C4-PLAN-SOFORT : la classe des prévisions datées, dans une migration neuve (20261222188300)
  > 20261222188100 est posée : elle redevient identique à celle de a1829afc77b. La neuve ajoute seulement la classe « system ».
  > Banc PGlite : montée, montée deux fois, sortie d'usine, inverse.
- 23.12. 08:03 · `52d9997f94a` · pas en ligne · C4-PLAN-SOFORT : listes fermées de state:wa et de « gemeldet », les Teile de h96b relus et nommés

## 2. Ses branches, dernier état
| Dernier travail | Branche | sha | État |
|---|---|---|---|
| 22.12. 13:12 | c4/sofort-p1-1222 | 27915604d92 | en ligne |
| 22.12. 13:51 | c4/sofort-p2-1222 | 6b9fbd23d7a | en ligne |
| 22.12. 13:58 | c4/sofort-p3-1222 | 23ffe0308b9 | en ligne |
| 22.12. 14:31 | c4/sofort-p4-1222 | f33eeee76ef | en ligne |
| 22.12. 14:37 | c4/sofort-reste-1223 | c9acabd0ed5 | en ligne, repris |
| 22.12. 14:40 | c4/sofort-p5-1222 | 7f1fa481f75 | en ligne |
| 22.12. 14:47 | c4/sofort-p6-1222 | f4c1d549d08 | en ligne |
| 23.12. 06:03 | c4/direkt-h96-essai-1223 | a8f7dcb29ab | en ligne |
| 23.12. 06:07 | c4/direkt-sofort-1223 | e89a3835082 | en ligne |
| 23.12. 08:03 | c4/direkt-sofort-h96b-1223 | 52d9997f94a | pas en ligne, pas dans la file |

