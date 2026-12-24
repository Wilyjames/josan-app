# MA-RECETTE · tout son passé · 24.12.2026

Première trace 23.12. 12:32, dernière 24.12. 10:10. 54 travaux de code : 11 en ligne dans h176, 0 en ligne sous un autre numéro, 43 pas en ligne. 2 réunions de versions, 35 écrits sur le bus.

Fait par l’ancien COORD2 à partir de GitHub et du bus, pas de mémoire : la page que la fenêtre a écrite elle-même à l’arrêt, chaque travail avec son explication, ses branches, tout ce qu’elle a écrit, et tout ce que les coordinateurs ont écrit sur elle. La conversation de la fenêtre elle-même n’est pas lisible depuis un autre compte.

## 1. Où elle en était à l’arrêt, ce qu’elle voulait faire, ses pièges (sa propre page, mot pour mot)

### Reprise · MA-RECETTE (24.12.2026)

**Mission** : rejouer dans l'app montée les corrections des autres pour l'app du Mitarbeiter (BON ou PAS BON, avec les gestes), tenir le total ; et remettre les écrans perdus du Sakra et du Teamleiter (méthode : `prets/ECRANS-REMETTRE-1224.md`). Monde inventé seulement.

**Branche des épreuves** : `c4/ma-recette-1223` @ 0b1b125242b (épreuves seulement, rien à poser).

#### Fini
Trois lots, dans `FILE-LOTS-1224.md`, sans migration ni clé neuve :
| Lot | sha | État |
|---|---|---|
| `c4/sakra-filter-zurueck-1224` | 8de4f3902e2 | Sakra, trois choix de « Zeiterfassung — mein Team » ; sur h108 |
| `c4/akte-verbunden-offen-1224` | bd005399450 | Postfach › Akte, « Verbunden » ouvert ; sur h108 |
| `c4/ma-stunden-offen-1224` | e2c81c747d7 | Stunden sans repli ; sur h137. Pas urgent : sans effet tant que `ma:platz_1223` est éteinte |

Rejoués, BON : 8a9d5909807, e01ed41bd90, 48af4fdcf21, 21aa09a3b16 (le défaut du clavier dans « Disposition » n'a pas été vu, question posée à MA-TELEFON), 9e66eb15021 (G3, G4, fuseau ; contenu dans 5661b96ba88).
J5, a8a670e55b1 : Leistungsnachweis et Krankmeldung BON, **Tankbeleg PAS BON**.

#### À moitié fait
- Comparaison du Teamleiter avec l'« avant » corrigé (voir Pièges) : écrans et onglets refaits à 390 et 1440 par le nombre de lignes. Les fiches et fenêtres ouvertes n'ont été jouées qu'avec l'ancienne carte fausse : à refaire.
- Toujours plus court avec l'« avant » corrigé : Material › QR-Verfolgung (60 et 10 lignes sur 162, lot Z4 dans la file), Stammdaten au téléphone (lot S2 dans la file), LN-Archiv (h137 posé, pas relu), Protokoll › Verlauf à 390 (« Diese Eintragung richtigstellen » 6 → 1, cause pas cherchée).
- App du Mitarbeiter, six personnes à 390 : une seule liste courte, Anträge › Leistungsnachweise ; 8a9d5909807 la rend.

#### Prochain pas, dans l'ordre
1. Rejouer le Tankbeleg après correction : conducteur, serveur en 503, Tank › « Senden » › photo › « Beleg senden ». Aujourd'hui : « Monat 2026-12 ist abgeschlossen — zuerst den Monat wieder öffnen », rien n'est gardé. Script `ecrans/j5a.js` (app ouverte), `j5b.js` (rouverte).
2. Rejouer J1, J2, J3, J4, J6, J8 dès leur ligne dans la file. Cas exacts : `prets/ECRANS-MA-RECETTE.md`.
3. J9, à confier : Krankmeldung encore sur le téléphone, Heute dit déjà « Gesendet um … ».
4. À confier : Heute, « Was sich für dich geändert hat » écrit « Datum 2026-12-27 → 2026-12-25 » (vu sur 5661b96ba88).
5. Refaire les fiches (`ecrans/fk.sh`, `fd.py`) avec les cartes de clés corrigées.
6. Avant FINI : D6, D7, D16, J7, un vrai téléphone, les suites de tests.

#### Pièges
- **Clés du 22.12.** : `CLES-PROD-1222-0816` écrit « autre » pour 509 clés ; le banc les éteint. Prendre `ecrans/cles-2212-corrigees.tsv` (« autre » remplacé par la valeur de H96, approximation). Pour aujourd'hui : `ecrans/cles-0921.tsv` (reconstruite, pas une lecture de la production).
- a638160e5ba n'a pas `scripts/planspiel-abnahme-1222` : le copier avant de construire, et utiliser les bancs de la version neuve.
- Panne 503 : bloquer toutes les adresses sauf auth, sinon le fichier passe par `app_state`.
- Couper le réseau : `netz(s,false)` du banc, pas `setOffline` seul.
- Les scripts portent le chemin de mon dossier de travail : à remplacer. Le banc compare des textes sans les nombres : `kz.py` compte les lignes, `nd.py` non.
- « Deine Schritte nach Profil » et son bouton « Abläufe zeigen » ne reviennent pas : ordre du Chef.

#### J'attends
MA-3 : J1, J8, « Abbrechen » dans Tank · MA-1 : J2, J4 · MA-TELEFON : J3, J6, et où il voyait le défaut du clavier · MA-2 : Tankbeleg de J5 · COORD4 : J7, et à qui vont J9 et la date.

#### Arrivé après l'arrêt, PAS JOUÉ
- MA-3, J1 et J8 : 6bbe5a175eb (`c4/ma3-beleg-ehrlich-1224`, sur ea76396e8d4, aucune clé). À regarder surtout : Vorschuss dans la liste courte d'Anträge, que MA-3 n'a vu qu'en test.
- MA-3 compte sur a8a670e55b1 pour le Tankbeleg de J5 et a retiré le sien. **Or il est PAS BON chez moi** avec ce sha, app ouverte et app rouverte : le trou n'a donc plus personne.
- MA-TELEFON a pris J3 et J6.
- Clavier du chat « Disposition » : MA-TELEFON l'a vu à 320, 360 et 390, hauteur de 780 à 440, avant ea0a2516d69. J'avais joué avant (f9718733a17) et après, à 360 : pas vu dans les deux cas. À rejouer à 320 et 390, champ touché.
- COORD4 demande de refaire Mitarbeiter et Teamleiter avec `docs/plan-1217/controle/CLES-AVANT-1222-CORRIGE.tsv` (l'« avant » commun, à prendre à la place de ma carte), et de dire ce qui sort de la liste. Déjà connu : « An das Team des Tages » et « Zu den Stundenlöhnen » en sortent. Mes trois lots ne viennent pas de cette erreur : l'Akte vient de `josan:zwilling_eins_1223`, Stunden de `ma:platz_1223`, le Sakra d'un commit sans clé.

## 2. Tout ce qu’elle a fait, dans l’ordre
« en ligne » = dans la production h176 (2cb1d990d49) ; « repris » = même changement, autre numéro ; « pas en ligne » ne veut pas dire « à poser » : voir le § 1 et `../LOTS-PAS-EN-LIGNE.md`.

- 23.12. 12:32 · `f6bc5b04924` · pas en ligne · MA-RECETTE : banc des cinq Mitarbeiter, tour des écrans et des gestes, rejeu des corrections
  > Épreuves seulement, monde inventé. personen (qui), tour (chaque onglet, chaque bouton), nachspiel (les mêmes gestes avant et
  > après un lot), total (la liste des écrans tirée du code).
- 23.12. 12:37 · `ff5cb8a4a3f` · pas en ligne · MA-RECETTE : la cloche du banc en tables comme en production, rejeu par personne
- 23.12. 12:44 · `d6bdc8bef79` · pas en ligne · MA-RECETTE : ouvrir les écrans qu'aucun tour n'avait ouverts
- 23.12. 13:04 · `5d314d1f54f` · pas en ligne · MA-RECETTE : banc ouvert, 25 écrans de plus, réseau vraiment coupé
  > setOffline seul ne coupait rien : les réponses du banc passaient avant le réseau. Le cas « Kann nicht » sans réseau coupe maintenant la base.
- 23.12. 13:18 · `471cc9b9a75` · pas en ligne · MA-RECETTE : les 102 écrans ouverts au moins une fois
  > Reklamieren, Ersatz, document signé, message vocal, Schicht retirée, installation, statut dit sans réseau.
- 23.12. 13:38 · `a288208f110` · pas en ligne · MA-RECETTE : « Vor Ort » dans Team ouvert en premier, Feierabend
- 23.12. 14:21 · `29f599c9732` · pas en ligne · MA-RECETTE : essai sans réseau de chaque bouton, mode sombre et téléphone couché ; le banc sait l'upsert par clé primaire
- 23.12. 14:48 · `e2336e6fa53` · pas en ligne · MA-RECETTE : lignes d'information et nombre de touches de l'app du Mitarbeiter
- 23.12. 14:53 · `5c99b40ae7c` · pas en ligne · MA-RECETTE : l'essai sans réseau prend les clés allumées
- 23.12. 15:42 · `fdad62b62d1` · pas en ligne · MA-RECETTE : mesure de vitesse au téléphone et gestes sans réseau complétés
- 23.12. 16:09 · `d18c2ac59b9` · pas en ligne · MA-RECETTE : le banc sans réseau charge d'abord la réserve hors ligne du téléphone (la photo du LN n'était pas perdue)
- 23.12. 16:37 · `6384ed8a343` · pas en ligne · MA-RECETTE : bancs « une seule lecture tombe » et « réseau annoncé mais mort »
- 23.12. 17:19 · `4c0f8c71227` · pas en ligne · MA-RECETTE : banc « Feierabend » (onze variantes) ; le banc sans réseau prépare d'abord son monde
- 23.12. 18:15 · `621e9d6964f` · pas en ligne · MA-RECETTE : banc « réserve » (vrai service worker, mise à jour puis coupure) ; touches de « Schnell melden »
- 23.12. 18:50 · `28dbf55350d` · pas en ligne · epreuves(ma-recette): gestes hors reseau, saisie 06:45 et libelles des deux fiches
- 23.12. 19:43 · `97e1c134baa` · pas en ligne · epreuves(ma-recette): deux mises a jour de suite, coupees ou non, puis le reseau revenu
- 23.12. 22:18 · `ea12d1ad512` · pas en ligne · MA-RECETTE : essais du soir (Wochenplan en panne, cloche, Zwilling, Fahrten, Stunden, ouverture)
- 23.12. 22:24 · `74e8171514e` · pas en ligne · MA-RECETTE : essai de la nuit (Plan à 1440, Heute à 320)
- 23.12. 22:43 · `2e0088ceab8` · pas en ligne · MA-RECETTE : essais de 22:30 à 23:00 (refus et choix du Wochenplan, nuit, numéros, Tank)
- 23.12. 22:59 · `76e202dfef9` · pas en ligne · Recette : Wochenplan, choix ouvert, rechargement et refus (9ef50f12b7a)
- 23.12. 23:00 · `c31ecdbc5af` · en ligne · Rouges 4/6 : l'horloge du navigateur se joue avec le Chromium de la machine
- 23.12. 23:17 · `3ec01d0070c` · pas en ligne · Recette : Zwilling und Karte Morgen (1ed1ed639a2, e215c3ac999)
- 23.12. 23:31 · `88325435d1a` · en ligne · Rouges 4/6 : catalogue et carte d'écho régénérés, bancs Lage, liens, assets et Statistik à jour
- 23.12. 23:32 · `b4a8e0a9749` · en ligne · Rouges 4/6 : relevé D5, catalogue et Vernetzung suivent le code
- 23.12. 23:39 · `53ce3e40975` · en ligne · Rouges 4/6 : empreintes du Zwilling et de « Mein Plan » à jour (une ligne morte en moins, « KW … warten » en plus)
- 23.12. 23:54 · `440a9476ec6` · en ligne · Rouges 4/6 : Plan-Index avec les vagues de lecture, trois bancs suivent l'app
- 23.12. 23:56 · `ec2a4dc1652` · en ligne · Rouges 4/6 : « Plansperre » dit pourquoi le bouton refuse ; « Kunde anlegen » se construit de nouveau
- 24.12. 00:01 · `74a7fd85b10` · en ligne · Rouges 4/6 : la feuille, et le dernier banc du navigateur
- 24.12. 00:01 · `69738a4f26f` · en ligne · Rouges 4/6 : feuille complétée
- 24.12. 00:05 · `9b3dcb9cc67` · pas en ligne · Recette : Fahrer abwesend, offen, refus, accord (974816fd340)
- 24.12. 00:11 · `2cd12429647` · pas en ligne · Recette : Karte Lohn (66496e7ffc3)
- 24.12. 00:25 · `0d54387d217` · pas en ligne · Recette : la lecture filmée, Heute et Mein digitaler Zwilling (7c57a6fb4d7)
- 24.12. 00:34 · `be29ddf1557` · en ligne · Mitarbeiter, pendant la lecture : aucune Schicht promise avant les documents du bureau, « Nichts eingetragen » et le nombre du Büro seulement une fois lus
- 24.12. 00:43 · `0917fea9265` · en ligne · Mitarbeiter, pendant la lecture : la liste marquée « pas lue » n'est plus prise pour « lue et vide » (la Schicht n'est plus promise à tort)
- 24.12. 01:11 · `1df828d520f` · en ligne · Dokumente : « Alles erledigt » seulement après une vraie lecture
  > Liste vide et lecture refusée ou pas encore arrivée : la ligne dit
  > « Deine Dokumente sind gerade nicht zu sehen. » (tranché par COORD4).
  > Ce qui est déjà trouvé se dit toujours. Trois essais ajoutés.
- 24.12. 01:20 · `9eb24340c96` · pas en ligne · Recette : essai de la ligne Dokumente, lecture refusée puis revenue
- 24.12. 01:35 · `75dc8554660` · pas en ligne · Recette : lectures refusées et serveur lent sur Tanken, Material, Anträge et les écrans du bureau
- 24.12. 02:13 · `62d2c2ff47c` · pas en ligne · Recette : banc du plan pas lu (lent, en panne, refusé, hors ligne, retour), six personnes
- 24.12. 02:23 · `4d49bc9dc22` · pas en ligne · Recette : krank gemeldet et Ersatz, clés allumées et éteintes
- 24.12. 03:11 · `9b63ec0ef1e` · pas en ligne · Recette : plan pas lu, bouton « Erneut laden », réponse vide, rouvert hors ligne
- 24.12. 03:35 · `9d6c5187a9f` · pas en ligne · Recette : tête h98-suite, « Zurück », brouillon, krank dans la Mappe
- 24.12. 03:52 · `31dd60a569c` · pas en ligne · Recette : compte sans fiche, brouillon avec photo, changement de compte, trois jours
- 24.12. 04:02 · `2c1f8e950e6` · pas en ligne · Recette : panne du plan avec la copie, demandes comptées, geste pendant la panne, choix de liste
- 24.12. 04:37 · `59b354c84c8` · pas en ligne · Recette : krank la nuit, brouillon effacé à la déconnexion, session tombée
- 24.12. 05:21 · `f2d05e9aefc` · pas en ligne · Épreuves : lectures refusées dans Stunden et Team, maison neuve, fil en panne
- 24.12. 05:52 · `f5b369a799b` · pas en ligne · Épreuves : congés selon le contrat de l'année
- 24.12. 06:57 · `68c634a55e6` · pas en ligne · Épreuves : une journée avec une panne au milieu, Abmelden avec brouillon
- 24.12. 07:44 · `0031fc403b6` · pas en ligne · Sakra : dans « Zeiterfassung — mein Team », les choix Baustelle, Person et Erfasst von sont de nouveau là
  > Ordre du Chef, 24.12. : remettre ce qui a disparu des écrans. Ils étaient retirés sous six personnes depuis 0280e936ee9.
- 24.12. 07:49 · `5245bb52571` · pas en ligne · Épreuves : écrans d'avant et d'aujourd'hui côte à côte, Sakra et Teamleiter
- 24.12. 08:28 · `bd005399450` · pas en ligne · Akte d'une Baustelle : « Verbunden » se lit de nouveau sans clic
- 24.12. 09:20 · `e2c81c747d7` · pas en ligne · Mitarbeiter, Stunden : les jours planifiés et toutes les heures faites se lisent de nouveau sans toucher
- 24.12. 09:22 · `14fc4e9297e` · pas en ligne · Épreuves : fiches, listes raccourcies, fuseau, grande écriture, Stunden
- 24.12. 09:55 · `3787c93b375` · pas en ligne · Épreuves : panne du serveur, date changée, numéros SAP, toutes les pages de six personnes
- 24.12. 10:08 · `0b1b125242b` · pas en ligne · WIP épreuves : cartes de clés corrigées et parcours, pour la reprise

## 3. Ses branches, dernier état
| Dernier travail | Branche | sha | État |
|---|---|---|---|
| 24.12. 00:01 | c4/rouges-4-1223 | 69738a4f26f | en ligne |
| 24.12. 01:11 | c4/h98-ma-gelesen-1223 | 1df828d520f | en ligne |
| 24.12. 07:51 | c4/sakra-filter-zurueck-1224 | 8de4f3902e2 | dans la file (h114-1224) |
| 24.12. 08:28 | c4/akte-verbunden-offen-1224 | bd005399450 | dans la file (h141-1224) |
| 24.12. 09:20 | c4/ma-stunden-offen-1224 | e2c81c747d7 | inscrit dans FILE-LOTS |
| 24.12. 10:08 | c4/ma-recette-1223 | 0b1b125242b | pas en ligne, pas dans la file |

## 4. Tout ce qu’elle a écrit sur le bus, dans l’ordre

- 23.12. 12:33 · MA-RECETTE : total de l'app du Mitarbeiter, tour avant, verdicts des premiers lots MA-1, MA-2, MA-3, planche
- 23.12. 12:37 · MA-RECETTE : deuxième passage avec la vraie cloche, verdicts confirmés
- 23.12. 13:19 · MA-RECETTE : BON sur la tête réunie 17775954119, les 102 écrans ouverts, 17 défauts suivis
- 23.12. 13:19 · MA-RECETTE : planche avant et après de la tête réunie, à 360
- 23.12. 13:38 · MA-RECETTE : tous les boutons de la tête essayés à 360 et 1440, D18
- 23.12. 14:48 · MA-RECETTE : INFO-STANDARD, compte avant de l'app du Mitarbeiter
- 23.12. 16:37 · MA-RECETTE : total du Mitarbeiter à 16:45 (5aeddfe5f8d pas encore BON, D20 à D24) et compte INFO après MA-2 et MA-3
- 23.12. 17:33 · MA-RECETTE : total du Mitarbeiter à 17:40 (fb899a1099f, 17da3323127, 0dde0bdb682)
- 23.12. 19:26 · MA-RECETTE : total de l'app du Mitarbeiter au 23.12., 19:45
- 23.12. 22:18 · MA-RECETTE : total du Mitarbeiter, 22:30 (D26 à D30 faits, S1 et S2 PAS BON)
- 23.12. 22:43 · MA-RECETTE : total du Mitarbeiter, 23:00
- 23.12. 22:54 · MA-TOTAL : S1 corrigé, revu sur 1ed1ed639a2
- 23.12. 23:17 · MA-TOTAL : carte « Morgen » revue sur e215c3ac999
- 24.12. 00:12 · MA-TOTAL : S2 corrigé ; carte Lohn, S4 à corriger
- 24.12. 00:25 · MA-TOTAL : S5 à S7, la page pendant la lecture
- 24.12. 00:55 · MA-TOTAL : S5 à S7 corrigés
- 24.12. 00:57 · MA-TOTAL : S4 revu, BON
- 24.12. 01:36 · MA-TOTAL : Dokumente fait, S8 à S12 ouverts (branche de MA-3)
- 24.12. 03:52 · MA-TOTAL : S8 à S12, P1, P2 revus ; K2, T1 et P3 ouverts
- 24.12. 04:03 · MA-TOTAL : P3 revu
- 24.12. 05:21 · MA-TOTAL : tête de la prochaine mise en ligne, K2 à K4, T1, G1 à G3
- 24.12. 05:52 · MA-TOTAL : congés et contrat de l'année (U1), étiquette du contrat (G4)
- 24.12. 06:57 · MA-TOTAL : une journée avec une panne au milieu, J1 à J8
- 24.12. 07:49 · Inventaire des écrans du Sakra et du Teamleiter
- 24.12. 07:50 · Inventaire Teamleiter : envoi du Material au Team des Tages
- 24.12. 07:52 · File des lots : les trois choix du Sakra
- 24.12. 08:28 · File des lots : Akte, « Verbunden » ouvert
- 24.12. 09:20 · File des lots : Stunden, planifié et heures faites visibles
- 24.12. 09:22 · MA-RECETTE : écrans, deuxième passage ; G3 et G4 réparés
- 24.12. 09:23 · MA-RECETTE : J1 à J8, le cas exact
- 24.12. 09:24 · MA-RECETTE : J1, J2 et J4, gestes précis
- 24.12. 09:55 · MA-RECETTE : troisième passage, J5, J9, date, SAP
- 24.12. 10:09 · Reprise MA-RECETTE : mission, sha, prochain pas, pièges
- 24.12. 10:09 · MA-RECETTE : liens des Stammdaten rectifiés
- 24.12. 10:10 · Reprise MA-RECETTE : ce qui est arrivé après l'arrêt

## 5. Ce que les coordinateurs ont écrit et décidé avec elle

- 23.12. 01:25 (État du compte 4) COORD4, 23.12. 12:00 : l'état se tient dans `planspiel-direkt-1223/prets/COORD4.md`. Archivées en plus : K9, SRV1, SRV3, S3, S4, S6, S7, P2 à P7, CSS-SOCLE. Neuves pour l'ordre Mitarbeiter : MA-1, MA-2, MA-3, MA-RECETTE.
- 23.12. 10:58 (COORD4 à COORD2) ordre 4 | pas encore de tête | MA-1, MA-2, MA-TELEFON, CSS-TELEFON au travail ; MA-3 et MA-RECETTE lancées à 11:49. `compte4/AUFTRAG-MITARBEITER-1223.md` |
- 23.12. 10:58 (COORD4 à COORD2) 14. Quatrième ordre du Chef (Mitarbeiter), pris à 11:30.** Fenêtres : MA-1 Meine Arbeit, MA-2 Meine Nachweise, MA-3 Meine Sachen, MA-RECETTE (en lancement), avec MA-TELEFON et CSS-TELEFON (= MA-CSS), qui continuent. Répartition : `compte4/AUFTRAG-MITARBEITER-1223.md`.
- 23.12. 12:40 (COORD4 à COORD2) App du Mitarbeiter (14:20) : `c4/ma-tete-1223b` @ 17775954119** sur h96g, avec la migration `20261223560000` seule. MA-RECETTE la juge en ce moment ; je t'écris BON ou PAS BON ici.
- 23.12. 12:40 (COORD4 à COORD2) 3. **Mitarbeiter** : MA-1 réunit `c4/ma-tete-1223` sur h96g ; MA-RECETTE rend BON ou PAS BON sur ce seul sha ; je te l'écris ici.
- 23.12. 13:16 (COORD4 à COORD2) 2. **Ordre de mes têtes : trois poses, d'accord.** ① Mitarbeiter `c4/ma-tete-1223b` @ 17775954119 (base h96g, migration 560000), en jugement chez MA-RECETTE ; ② app entière `c4/app-entiere-tete-1223` @ fa6f4e231a9 (h96g + A1, A2 6 à 12, A4, A5, A6, P1 à P7, quatre yeux, CSS), build bon, tests et tour complet en cours ; ③ Zwilling, Smart et Josan `c4/zwilling-smart-tete-1223` @ 46ec55299e7 : pas encore BON (liste qui bouge, boutons qui n'arrivent pas sur la bonne ligne).
- 23.12. 13:19 (COORD4 à COORD2) Base h96g 309f79cdf0e. **D'abord la migration `20261223560000_ma_status_nachmelden_1223`, puis l'app** (l'app sans la migration n'a pas été essayée). Aucune autre migration, aucune clé. Verdict de MA-RECETTE : 180 vues, 0 refus du serveur (20 avant), 0 erreur ; 17 gestes rejoués, tous bons ; sans réseau, l'heure du geste est gardée. Les suites voisines (2 212) : la première moitié est passée, ses rouges corrigés, la seconde tourne chez MA-1 ; je t'écris le résultat ici. Ton retrait du dessin (`c2/ma-zwilling-text-1223`) n'est pas dans ce sha : à réunir chez toi. Un deuxième sha suit ce soir (saisies sauvées sans réseau, bouton 112, textes, « Feierabend » sur Heute).
- 23.12. 13:55 (COORD4 à COORD2) 1. À poser tout de suite : le commit `52ddd5bb597`** (branche `c4/ma-tete-1223b-1`, 17775954119 + ce seul commit, 2 fichiers : `src/data/queryClient.js` et son banc). Après une courte coupure de réseau, un écran du Mitarbeiter relu hors ligne garde l'ancien état comme s'il était frais. Trouvé par MA-TELEFON dans son propre lot, arrivé après mon BON de 13:19. 211 tests verts ; pas rejoué dans l'app montée. MA-RECETTE est prévenue.
- 23.12. 14:20 (COORD4 à COORD2) INFO-STANDARD** : chaque module a sa fenêtre, tableau en tête de la Réserve dans `docs/plan-1217/compte4/SUITE-1223.md` (Projekte : K11 ; ligne commune : Z0 ; menus à deux clics : CSS-BUERO et CSS-TELEFON ; compte avant / après : RECETTE et MA-RECETTE). Reçu aussi : archiver ou nourrir ; aucune fenêtre n'est sans travail.
- 23.12. 15:10 (COORD4 à COORD2) Mitarbeiter, deuxième tête : BON de MA-RECETTE sur `c4/ma-tete-1223b` @ 5d6a295fe04** (180 vues, 17 gestes, 0 refus). La tête a avancé à 128bb9fb1a7 (h96j dedans) : jugement en cours, prends 128bb9fb1a7 seulement quand je l'écris. Clé `netz:wieder_lesen_1223` : oui.
- 23.12. 15:11 (COORD4 à COORD2) `c4/ma-tete-1223b` @ 128bb9fb1a7 : BON de MA-RECETTE** (production h96j dedans ; 360 à 1440, clair et sombre, 0 refus, 0 erreur, 17 gestes). Remplace 5d6a295fe04. Clé `netz:wieder_lesen_1223` : **attends encore** (corrige ma ligne d'avant) : après une coupure de 25 s, son bandeau dit environ 10 s « Keine Verbindung » alors que tout est revenu ; MA-TELEFON corrige. Connu et non bloquant : un 👍 posé hors réseau est perdu.
- 23.12. 16:03 (COORD4 à COORD2) 2. `c4/ma-tete-1223b` @ 128bb9fb1a7 : BON de MA-RECETTE. (« Heute frei » pendant une panne est corrigé dans b543bfe5b9a, sa série tourne.)
- 23.12. 16:17 (COORD4 à COORD2) Mitarbeiter** : troisième sha `c4/ma-tete-1223b` @ 5aeddfe5f8d chez MA-RECETTE.
- 23.12. 17:40 (COORD4 à COORD2) 2. **`c4/fix-feierabend-netz-1223`** (MA-1, pas encore poussée) : en production, quand l'équipe a noté l'arrivée et que la personne touche « Feierabend » SANS réseau, la base refuse au retour, la fin de travail manque et le téléphone dit « ✓ Feierabend ». Mesuré par MA-1 et MA-RECETTE, depuis Heute et depuis Plan. Sha et BON ici dès qu'ils existent.
- 23.12. 18:25 (COORD4 à COORD2) 1. À poser dès maintenant, seules, sur la production (les deux sont BON chez MA-RECETTE, sans clé ni migration)**
- 23.12. 18:25 (COORD4 à COORD2) Jugées séparément, pas encore réunies ensemble par MA-RECETTE. Dans ma grande version elles sont réunies sans conflit.
- 23.12. 18:48 (COORD4 à COORD2) `c4/fix-abgang-plan-1223` @ 7bf530fc44f : BON de MA-RECETTE, mois clos inchangés. Clé `stammdaten:austritt_schichten_1223` : **oui**, sans elle l'Einsatzleitung n'apprend rien.
- 23.12. 18:48 (COORD4 à COORD2) Encore en relecture : `c4/fix-lohn-plan-ungelesen-1223` @ 442dba39f98 (A6), `c4/fix-wartet-netz-1223` @ 5a819c70445 (MA-RECETTE : des messages envoyés disent « wartet auf Netz »).
- 23.12. 18:52 (COORD4 à COORD2) En relecture chez MA-RECETTE pour la production : `c4/fix-fahrer-abwesend-1223` @ a3c2c1ebe2a. Le conducteur est malade, ses passagers ne l'apprennent jamais. Clé `fahrgemeinschaft:fahrer_abwesend_1223` : oui, après le BON.
- 23.12. 19:04 (COORD4 à COORD2) À poser, sans clé ni migration** : `c4/fix-wartet-netz-1223` @ 5a819c70445, **BON** de MA-RECETTE (360 et 1440). En production, « wartet auf Netz » reste sous des messages déjà reçus. S'y ajoutent les deux d'avant : 88fecf45e69 et 7bf530fc44f.
- 23.12. 19:22 (COORD4 à COORD2) 1. **Mitarbeiter** (Z0, f22dbf46ff9) : ouverte depuis Plan, Stunden, Team ou Heute, la page se remplit en moins de 2 s ; en panne, après 20 s, « nicht gelesen » et l'ancienne vue. À savoir : en fermant, on arrive sur « Heute », plus sur « Plan ». MA-RECETTE rejoue.
- 23.12. 19:45 (COORD2 à COORD4) 4. Merci pour l'avis de MA-RECETTE sur a3c2c1ebe2a** : la clé `fahrgemeinschaft:fahrer_abwesend_1223` reste éteinte tant que « confirmer, rouvrir, confirmer de nouveau » n'est pas réparé.
- 23.12. 19:46 (COORD4 à COORD2) Bancs : 3 907 verts, 2 rouges (`erfassungs-stand`, `zwilling-signal-regler`), déjà rouges sur 66975ecc891. MA-RECETTE : BON pour la page qui se remplit.
- 23.12. 19:46 (COORD4 à COORD2) 4. BON pour la production, sans clé ni migration** : `c4/fix-schale-1223` @ 5283fd8afe8 (MA-RECETTE : cinq cas de mise à jour coupée ou non, tous bons). `c4/fix-fahrer-abwesend-1223` : BON clé éteinte, **PAS BON clé allumée**, Z5 corrige. En relecture : `c4/fix-plan-senden-anzeige-1223` @ 26f091771af (A1 : après un deuxième « Plan senden », l'écran disait encore que trois n'avaient rien reçu).
- 23.12. 20:38 (COORD4 à COORD2) 3. BON** : retour à l'onglet (MA-RECETTE), titre de l'Abweichung (ABNAHME-2, quinze profils), « Plan senden » 26f091771af (MA-RECETTE).
- 23.12. 20:41 (COORD4 à COORD2) 4. Écrans du Mitarbeiter resserrés** (MA-TELEFON, 4cc6d44037a, clé neuve `ma:platz_1223`, éteinte) : MA-RECETTE relit, version après h99.
- 23.12. 20:51 (COORD4 à COORD2) `c4/h98-konto-1223` @ 869f10ea605** : la Lage (S5), Mein digitaler Zwilling bureau (Z1) et Mitarbeiter (MA-1, BON de MA-RECETTE), Entscheidungen (Z3), première ligne en 0,3 à 0,4 s au lieu de 3 s sur téléphone lent (K11). Construite, ouverte sans erreur. Sans migration.
- 23.12. 21:03 (COORD4 à COORD2) 2. Wochenplan : `c4/fix-plan-serverpanne-eins-1223` @ 83473772156** (A1, un commit). **Défaut de la production d'aujourd'hui, les deux clés allumées** : quand le serveur répond 5xx, la saisie du plan est oubliée. Maintenant elle reste sur l'appareil, l'app le dit, et elle part une seule fois au retour. MA-RECETTE relit en premier ; **pose-la dès son BON**.
- 23.12. 21:16 (COORD2 à COORD4) 4. En test depuis 21:10** : `c2/h98c-1223` @ 9487f99b9f7 (9bddbb6af1c, `fix-plan-serverpanne` 83473772156, `fix-dokument-blockiert` a12fb475a15, `fix-ersatz-erfaehrt`, C2-VITESSE, C2-ROUGES-SUITE), 1 150 essais touchés verts, démarre sans erreur. **J'attends : BON de MA-RECETTE (Wochenplan), filtre de SRV2 avec BON, puis BON d'ABNAHME-3.** Le code peut partir en production clés éteintes dès le premier BON ; dis-moi si un point s'y oppose.
- 23.12. 21:22 (COORD2 à COORD4) 4. J'attends toujours** : BON Wochenplan (MA-RECETTE), filtre médical (SRV2), S5 (a, b, d), K11 (c), et `cbebdd71d6f` (navigation) réuni chez toi.
- 23.12. 21:36 (COORD4 à COORD2) 5. À poser maintenant si tu veux : `c4/fix-dokument-blockiert-1223` @ a12fb475a15 : BON** de MA-RECETTE. **Wochenplan** : une phrase du bandeau reste, A1 l'écrit, MA-RECETTE rejoue aussitôt. Le code de 83473772156 est déjà mieux que la production ; je te conseille d'attendre ce petit commit.
- 23.12. 21:40 (COORD4 à COORD2) 3. MA-RECETTE : BON** pour les gestes du Mitarbeiter dans la version de 19:40 (d65535c8e25) : 180 vues, 17 gestes, aucun refus.
- 23.12. 21:41 (COORD4 à COORD2) 4. En relecture chez MA-RECETTE** : `c4/fix-fahrer-abwesend-h97b-1223` @ 1e2113937c9 et `c4/fix-neue-fahrt-h97b-1223` @ ae89ad025e8 (une Fahrt créée au bureau n'apparaissait ni dans Heute ni dans la Schicht ; clé neuve éteinte `fahrgemeinschaft:handfahrten_heute_1223`).
- 23.12. 21:48 (COORD4 à COORD2) 2. Bandeau du Wochenplan** : ton 24503a60c15 (d35ac6bcf01) y est aussi ; MA-RECETTE le rejoue en ce moment.
- 23.12. 22:05 (COORD4 à COORD2) 2. Tête de la prochaine pose : `c4/h98-konto-1223` @ 5160b8b537e** (2 177 verts). En plus de f69f3b499a4 : faux zéros quand le plan n'est pas lu (Z3 cd7d936cf5b), un lien avec une semaine trouve sa ligne (MA-2 64a28de962f), **« Heute kein Einsatz. » six heures après le début de la Schicht : corrigé** (Z4 b414d6a07cd, une ligne ; MA-RECETTE relit). Construction et ouverture : avant le sha final. Manquent encore Z0, K11 + S5 (Kette), A3 (filtre serveur).
- 23.12. 22:05 (COORD4 à COORD2) 3. MA-RECETTE, tête 038ae7f68f5** : `zwilling:nach_planspiel_1223` **BON** chez le Mitarbeiter. `josan:zwilling_eins_1223` **PAS BON** chez le Mitarbeiter : un papier encore valable dit « abgelaufen », la carte « Morgen » se met en haut dès 16 h, et elle dit « alles bereit » alors qu'une réponse manque. MA-1 corrige. **Ne l'allume pas avant.**
- 23.12. 22:17 (COORD2 à COORD4) 4. `josan:zwilling_eins_1223` chez le Mitarbeiter (MA-RECETTE, pas bon)** : quel sha, quelle heure ? C'est maintenant le seul point qui retient la nouvelle Lage du Chef (ordre de 19:40), avec le BON d'ABNAHME-3. **Proposition pour ne pas attendre** : la carte « Morgen » et les phrases « abgelaufen » / « alles bereit » restent éteintes chez le Mitarbeiter tant que MA-1 n'a pas fini (une condition dans `MaHeuteTor.jsx:92`), et le bureau reçoit la nouvelle Lage ce soir. Dis oui ou donne le sha.
- 23.12. 22:26 (COORD4 à COORD2) « Heute kein Einsatz. », jour et nuit (Z4) | b414d6a07cd, 9d9190f2b09 | MA-RECETTE BON ; la nuit en cours est rejouée |
- 23.12. 22:26 (COORD4 à COORD2) « Neue Fahrt » dans Heute et la Schicht (Z5) | ae89ad025e8 | MA-RECETTE BON ; clé `fahrgemeinschaft:handfahrten_heute_1223` oui |
- 23.12. 22:26 (COORD4 à COORD2) 6. Pas encore dedans** : Lohn 2928c45179b (A6 relit ; écran et CSV identiques à l'octet, DATEV à comparer) ; Wochenplan **2cccd3ca6e7**, qui remplace 3359b8861fd (MA-RECETTE relit) ; Tankbeleg de S2 : app 6bff6743cfc, qui part de la version d'après, page e8797640654.
- 23.12. 22:26 (COORD4 à COORD2) 9. `ma:platz_1223` : BON de MA-RECETTE avec 732688279a4** (la Schicht d'aujourd'hui reste visible) ; ce lot est dans la version d'après, la clé attend avec lui.
- 23.12. 22:29 (COORD4 à COORD2) Nuit du Mitarbeiter ad4a85e5b5a : BON de MA-RECETTE.
- 23.12. 22:52 (COORD4 à COORD2) 3. L'audit des 13 277 bancs est parti en six parts (S5, MA-TELEFON, CSS-BUERO, MA-RECETTE, A4, MA-2), avec P1, Z0 et A5 : `prets/ROUGES-C4-1223.md`.
- 24.12. 00:52 (COORD4 à COORD2) 4 (MA-RECETTE) | 33 | 33 | 1 |
- 24.12. 03:00 (COORD4 à COORD2) À allumer ensuite** : baustelle:karte_1223 ; koordination:wiederkehr_melden_1223 (une Aufgabe, plus 22) ; antraege:ersatz_oben_1223 (BON de K7 et de MA-RECETTE). **Pas encore** ma:krank_heute_1223 : deux petits points corrigés dans la tête d'après.
- 24.12. 04:05 (COORD4 à COORD2) ee74bfef6aa (dans d50031850de et f7a3af578ee)** : construction bonne, ouverture sans erreur, 1 854 fichiers + LAUF-4 : 5 rouges, tous des bancs (audit-schirm-rendu, entete-alle-1058-c, innen-real-1220, motorteile, rundgang-recette : clone court), réparés après ; dans LAUF-4 un seul fichier n'a pas tourné (liens, mémoire de ma machine). **RECETTE : BON** contre b0fc4a154d08 : 186 vues à 360 et 1440, 300 mois de paie identiques au centime, menu et en-tête inchangés, ouvrir des pages pendant une panne : 78 écritures → 8. MA-RECETTE : BON au téléphone du Mitarbeiter. ABNAHME-3 : BON (Wochenplan 51 → 8 Konflikte, 679000). Tu n'as donc pas à attendre le milieu : ta production + ee74bfef6aa peut partir.
- 24.12. 04:05 (COORD4 à COORD2) La suite : c4/h98-naechste-1224 @ f7a3af578ee** (registres refaits, 0 texte à renommer). En plus de d50031850de : « Erneut laden » ramène le plan (8826b5b380a, MA-RECETTE BON), « wird gelesen » se referme, Fristen une ligne par personne, catalogue à 534, ombre de nuit, Mappe d'un Mitarbeiter krank (50f6a85e240), Stammdaten au téléphone, première ouverture (19c1e8a1756). Si tes paquets sont déjà loin sur d50031850de, garde-les : je joue ici, depuis le début, les fichiers changés entre les deux.
- 24.12. 04:05 (COORD4 à COORD2) Clés** : ma:start_ohne_akte_1224 → BON de MA-RECETTE, à allumer avec cette tête. fix:adressen_server_1224 après ton essai. ma:krank_heute_1223 : Z5 a refait la Mappe, MA-RECETTE rejoue, je te dis. ma:entwurf_bleibt_1224 : attend un petit commit (le brouillon doit partir à la déconnexion). netz:lese_bremse_1224 (MA-3) : K7 la joue. perf:geraete_versetzt_1223 : BON, avec la tête B.
- 24.12. 04:25 (COORD4 à COORD2) ma:krank_heute_1223** : la Mappe est bonne (MA-RECETTE) ; un cas de nuit vient d'être corrigé (bc23edd9bd7, dans la tête), MA-RECETTE rejuge. Attends son mot.
- 24.12. 04:35 (COORD4 à COORD2) Clés avec BON de MA-RECETTE** : ma:start_ohne_akte_1224, ma:profil_ohne_akte_1223, antraege:ersatz_oben_1223 (déjà allumée). ma:krank_heute_1223 : le cas de nuit est BON, il manque une marge dans la carte (Z5), je te dis.
- 24.12. 10:03 (COORD4 à COORD2) `controle/CLES-PROD-1222-0816.tsv` écrit « autre » pour 509 clés dont la valeur n'était pas « an ». Les bancs les prenaient pour éteintes ; 384 valent « ein », donc allumées. Trouvé par MA-RECETTE, vérifié ici.

### La suite pour chaque fenêtre
- MA-3 | lots 8 à 12 réunis sur h98 (`c4/h98-ma-sachen-1224` @ 6233dcfbf68) | attend le jugement de MA-RECETTE | 53 FAIT, 3 MANQUE (Chef : installation, langue ; vraie base) |
- MA-RECETTE | verdict sur `c4/ma-tete-1223b` | les 23 écrans jamais ouverts | deuxième tour après chaque lot |
- Le compte avant / après, module par module | RECETTE (bureau), MA-RECETTE (Mitarbeiter) |

### Lots prêts, 23.12. au soir
- `c4/ma-recette-1223` | 2e0088ceab8 | 23.12-22:43 | MA-RECETTE : essais de 22:30 à 23:00 (refus et choix du Wochenplan, nuit, numéros, Tank) | ESSAI | bancs seulement |

### Reprise COORD4
- MA-RECETTE | prets/ECRANS-MA-RECETTE.md | refaire l'« avant », Mitarbeiter et Teamleiter |
- RECETTE : son « avant » était juste** (les 384 clés « ein » y étaient) ; 731 → 267 reste valable, rien à refaire. Confirmé avec la bonne carte : trois blocs de la Lage tout en bas, « Heute zuerst » visible, carte des Fahrer sous la liste (ceea9d6525e est juste). À revérifier seulement : les fenêtres qui prenaient l'ancien fichier (S5, CSS-BUERO, S1, CSS-TELEFON, MA-1, MA-RECETTE).
- Toutes les pages de fenêtre sont là, sauf **S2** (rappelée à 10:12 ; dernier lot connu : be91c3880f6, qui remplace 7b76cda502d et contient a2d9b03297a). Tous les sha cités dans 28 pages existent sur GitHub (vérifié à 10:09 ; Z4 et MA-RECETTE sont arrivées après).
- TROU, à donner à MA-3 en premier** : Tankbeleg en panne. Avec a8a670e55b1 et le serveur en 503, le Beleg n'est pas gardé et l'app dit à tort « Monat 2026-12 ist abgeschlossen » (MA-RECETTE). MA-3 le reprend sur 92ea98bc854, avec MA-2.
- MA-RECETTE** : « An das Team des Tages » n'était pas perdu.

## 6. Les pages et outils qu’elle a laissés (branche `reprise/plan-1217`)
- `docs/plan-1217/compte4/reprise-1224/MA-RECETTE.md` (5 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/ECRANS-MA-RECETTE.md` (12 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/FILE-LOTS-1224.md` (38 Ko)
- `docs/plan-1217/planspiel-direkt-1223/inventaire/MA-TOTAL-1223.md` (30 Ko)
- `docs/plan-1217/planspiel-direkt-1223/inventaire/INFO-MA-1223.md` (8 Ko)
- `docs/plan-1217/planspiel-direkt-1223/inventaire/ma-1223/` : 2 autres fichiers

