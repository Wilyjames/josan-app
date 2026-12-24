# ABNAHME-2 · tout son passé · 24.12.2026

Première trace 22.12. 13:11, dernière 24.12. 10:06. 35 travaux de code : 3 en ligne dans h176, 0 en ligne sous un autre numéro, 32 pas en ligne. 4 réunions de versions, 75 écrits sur le bus.

Fait par l’ancien COORD2 à partir de GitHub et du bus, pas de mémoire : la page que la fenêtre a écrite elle-même à l’arrêt, chaque travail avec son explication, ses branches, tout ce qu’elle a écrit, et tout ce que les coordinateurs ont écrit sur elle. La conversation de la fenêtre elle-même n’est pas lisible depuis un autre compte.

## 1. Où elle en était à l’arrêt, ce qu’elle voulait faire, ses pièges (sa propre page, mot pour mot)

### ABNAHME-2 (compte 4) : reprise, 24.12.2026, 09 h 10 UTC

#### Mission
Testeur indépendant, créé par COORD4. Je regarde l'app montée et je dis BON ou non. Je ne corrige pas le moteur, je ne déploie pas, je n'allume aucune clé réelle.

#### Branche
- `c4/h99-stamm-wie-vorher-1224` @ `89c0741092a`, poussée, finie : Stammdaten comme le 22.12. au bureau, par sections au téléphone (clé `stammdaten:wie_vorher_1224`, éteinte).
- Aucun autre code. Les scripts du banc : `abnahme2-outils/` à côté de cette page.

#### Verdict sur la paie
**`c4/paie-decompte-1224` @ d7450a53be7 et `c4/paie-decompte-grenzfaelle-1224` @ 285419308ed : NON JOUÉS. Aucun verdict.**

**`c4/paie-lot1-1224` @ b748e4a8d51 (lot 1 d'A6), comparé à la production h136 adf43bbb2b4 (même parcours, 15 personnes inventées, 1440 px) :**

*Clés neuves éteintes : BON sur les montants.* De la Schicht à la 2e clôture, chaque montant de novembre et de décembre est celui de h136. Un seul écart, d'affichage : Dario en décembre, « 3 Schichten warten auf Konstat » au lieu de 2. Non expliqué (l'heure du jour ou le lot).

*Les six clés allumées ensemble : BON jusqu'à la suppression du Kasten, le reste NON FAIT.*

| Geste (Linus, décompté 6 h au lieu de 9 h) | h136 et lot 1 éteint | Lot 1 allumé | Clé |
|---|---|---|---|
| Krank posé puis repris le 16.11 | 2.980,75 → 3.045,63 € (faux) | reste 2.980,75 € | `zeitbefund:abrechnung_trotz_abwesenheit_1224` |
| Kasten placé avant dupliqué (KW 47) | revient à 3.045,63 € (faux) | ne bouge pas | `zeitbefund:abrechnung_folgt_schicht_1224` |
| Copie supprimée par l'Administrator | décomptes de la semaine effacés | 7 lignes gardées | la même |
| Vorschuss 300 € | 2.520 → 2.220 €, juste | non fait | aucune |
| Nachtrag de −3 h après clôture | décembre ne compense rien | non fait | `lohn:nachtrag_ausgleich_1224` |
| Rouvrir, refermer | décembre −56,88 €, juste | non fait | `lohn:schon_ausgezahlt_frage_1224` |

Les deux premiers défauts sont donc **en production** : vus sur h136 avec les clés du matin. Sur h157, non rejoué, mais aucune ligne de `zeitbefund` ni de `lohn` n'y a changé.

**Mois complet, sur h120 + 534ebbaf9db + 01479186572 (fusion d'essai) : BON.** Clôture 35.299 / Auszahlung 35.451 € ; DATEV, CSV, PDF : mêmes sommes. Auszahlung confirmée, reprise avec motif, dates fausses refusées. 16 profils : l'étape 11 est lue par Lohn, Geschäftsführung et Administrator, confirmée par l'Administrator seul ; le Mitarbeiter ne lit que sa propre Abrechnung. 360 px : rien ne déborde (Lohn, Administrator).

#### Chemins à corriger (aucun montant)
1 à 3 confiés à MA-TELEFON, qui a le détail ; 4 et 5 envoyés à A6.
1. « Einzelne in der Zeiterfassung entscheiden » ouvre en haut ; les cas ouverts sont ~5.000 px plus bas.
2. Minutes : le bouton reste gris tant qu'on ne quitte pas le champ ; la proposition n'est pas préremplie.
3. « Abwesend und trotzdem Stunden » n'ouvre ni le bon mois ni la bonne personne.
4. Teamleiter sur /lohnauto (lecture voulue) : le bandeau dit que les montants ne sont pas montrés, or ils le sont.
5. Mois payé puis rouvert : « Export für DATEV » et « Auszahlung » restent « Fertig ».

#### Non fait
- Lot 1, clés allumées, étapes 08 à 13.
- Homonymes (`zeitbefund:abrechnung_homonym_1224`), `abwesenheit:nach_maid_1224`, Kraftstoffabzug : jamais joués.
- Z3 `c457ba53f02` (c4/h98-lohn-entscheidungen-1223) : trois corrections à rejouer. 1. panne après la 1re personne, puis « Offenen Rest prüfen » chez la 2e ; 2. « Offene Schritte neu prüfen » ; 3. « Rückgängig ». Nouveau : sans réseau, « wartet auf Netz ».
- Z4 `784f51a06ff` (c4/h98-krank-gearbeitet-1224, clé `lohn:krank_tag_antwort_1224`) : cinq cas à l'écran, 360 et bureau.
- Lots posés ce matin (h109, h110, h111, h120, la Lage) : rien d'autre cassé ? Verdict lot par lot, à COORD2 et COORD4.

#### Prochain pas exact
1. Arbre au sha à jouer, `node_modules` présent ; construire avec `appBauen({dist})` de `scripts/planspiel-abnahme-1222/bank.mjs`.
2. Carte de production (tsv, clé puis valeur) plus les six clés neuves à `an`.
3. Dans `lauf.sh` et `m.sh`, remplacer `S` et le chemin d'`offener-stand.mjs`, puis `lauf.sh <dossier> <arbre> <dist> <carte>`. Il joue `monat/01` à `13` et écrit `out-N.txt` et `tab-*.txt`.
4. Comparer 08 à 13 au tableau plus haut. Attendu : 2.915,88 € pour Linus avant le Nachtrag (deux jours à 6 h).

#### Pièges
- `12.js` répond « Ja » à « Wurde dieser Monat schon ausgezahlt? » ; jamais vu fonctionner, la clé était éteinte.
- Avec les clés, le 17.11 est déjà à 6 h : le Nachtrag de `11.js` (encore 360) ne changera rien. Mettre 420.
- Nachtrag : profil chefin, bouton `ze-abr-nachtrag`, pas « Stunden abrechnen ».
- L'Einsatzleiter ne peut pas supprimer un Kasten portant des LN : refus voulu. Supprimer en Administrator.
- Dans la grille, `wochenplan.zeile` n'est que le titre ; les boutons sont à côté.
- Éteintes en production sur ordre du Chef, ne pas rallumer : `css:info_unten_1223`, `seite:ein_block_1224`, `planung:kasten_fluss_1121`.

#### J'attends
Rien de personne. A6 attend le résultat du lot 1 clés allumées ; Z3 et Z4 attendent leur recette ; COORD2 attend le verdict sur la paie d7450a53be7 / 285419308ed, qui n'existe pas encore.

#### À faire en premier (demandes de COORD4, 08 h 40 à 09 h 01 UTC, lues après l'arrêt, NON FAITES)
1. **`c4/paie-decompte-grenzfaelle-1224` @ 285419308ed** (remplace d7450a53be7), ses deux clés allumées : `monat/01` à `07`. Le décompte doit rester à 6 h, 2.980,75 €. COORD2 attend « Bon » ou le défaut pour la production ; répondre aussi à COORD4.
2. Même sha : absence **encore en cours** et décompte le même jour, le mois compte-t-il la journée deux fois ? Vu sur h136 (clés du matin, décompte 6 h) : 9 h de travail plus 1 jour Krank de 140,00 €, moins 87,50 € retenus par l'AZK, soit 3.098,13 € au lieu de 2.980,75 €. À relire avec les clés.
3. En plus : « Letzten Schritt zurücknehmen » deux fois ; Kasten déplacé d'un jour. Toujours 6 h.
4. Ensuite Z4 784f51a06ff à l'écran, puis la correction après clôture.

## 2. Tout ce qu’elle a fait, dans l’ordre
« en ligne » = dans la production h176 (2cb1d990d49) ; « repris » = même changement, autre numéro ; « pas en ligne » ne veut pas dire « à poser » : voir le § 1 et `../LOTS-PAS-EN-LIGNE.md`.

- 23.12. 01:54 · `64f156790ff` · pas en ligne · Planspiel direkt: Proben, Zusage allein öffnet die Abfahrt nicht (noch rot)
- 23.12. 01:57 · `01aee8315c0` · pas en ligne · Planspiel direkt: was der echte Motor sagt, wenn Bett, Fahrzeug oder Weg fehlt
- 23.12. 02:02 · `92e8aae217b` · pas en ligne · Planspiel direkt, Reserve R1: Teil kosten in leerer und kaputter Welt
- 23.12. 02:36 · `a46609b0515` · pas en ligne · Planspiel direkt: Proben zu « In der App übernehmen » (App montiert, erfundene Daten)
- 23.12. 02:38 · `57fd31f419a` · pas en ligne · Planspiel direkt: Probe, « Geklärt (Probe) » bleibt eine Annahme (noch rot)
- 23.12. 02:45 · `9fa113683e2` · pas en ligne · Planspiel direkt: rote Proben D1 bis D7 (Übernehmen) und « Geklärt » auf Blockiertem
- 23.12. 03:15 · `872c1181c93` · pas en ligne · C4-ABNAHME-2 : épreuves de la page de h95 (lit, trajet, véhicule, Material, issues de la visite), montage de la nouvelle page
- 23.12. 03:28 · `1bf1f8789d0` · pas en ligne · C4-ABNAHME-2 : épreuve des messages, le point est aussi lu dans le titre ; distance inconnue simulée à la source
- 23.12. 03:35 · `40d3cc8c0d2` · pas en ligne · C4-ABNAHME-2 : h95-probe joue aussi le programme servi (dossier du build, ses en-têtes), données du muster
- 23.12. 03:52 · `6d60f936a93` · pas en ligne · C4-ABNAHME-2 : la visite avec le vrai Bauer « bew » dans l'app montée ; lit exigé dès 180 minutes
- 23.12. 04:07 · `123228fbd46` · pas en ligne · C4-ABNAHME-2 : F1 refait avec les cas de K8 (le mien était faux) ; chemin accepté puis véhicule retiré, dans l'app montée
- 23.12. 05:26 · `1a30513efbd` · pas en ligne · C4-ABNAHME-2 : épreuves, nouvelle clé d'entrée et code du programme servi
- 23.12. 06:37 · `5ce63867710` · pas en ligne · C4-ABNAHME-2 : épreuves montées avec les clés de la production h96
- 23.12. 06:44 · `1ae117c9d6b` · pas en ligne · C4-ABNAHME-2 : départ ouvert et lit attribué, épreuve dans l'app montée
- 23.12. 07:56 · `b8766995a32` · pas en ligne · C4-ABNAHME-2 : h96b, délai de la visite et lecture à moitié faite ; besuch-live à 04:40
- 23.12. 09:36 · `a4c492834c6` · pas en ligne · C4-ABNAHME-2 : épreuve de réception Smart et Josan (44 questions, 16 profils au téléphone) et mesure avant sur h96c
- 23.12. 09:37 · `bf1eec775df` · pas en ligne · C4-ABNAHME-2 : le mot « aktive Projekte » compte aussi
- 23.12. 11:51 · `03ff9c6e7f6` · pas en ligne · C4-ABNAHME-2 : épreuve des gestes, des cas ouverts et du Planungsassistent ; mesure après sur 1132842ae39
- 23.12. 12:09 · `e33e4d2a33e` · pas en ligne · C4-ABNAHME-2 : la sonde lit les lignes « ! » de _headers
- 23.12. 13:03 · `eed5b3a946a` · pas en ligne · Abnahme Smart + Josan: Prüfassistent, dunkles Thema, Konten bei den Gesten; Messung auf e722f641300
- 23.12. 13:30 · `fcb5437ec3b` · pas en ligne · Abnahme Smart + Josan: Messung auf 0330fe33cd0
- 23.12. 14:18 · `d661022b2e8` · pas en ligne · Abnahme Smart + Josan: Messung auf 530ee9ebaed, 5 Büroprofile, Mitarbeiter, Schlüssel aus gegen die Produktion
- 23.12. 14:34 · `4638017e98d` · pas en ligne · Abnahme Smart + Josan: Zahl hängt vom geöffneten Schirm ab, Messung auf c3b02919a46
- 23.12. 15:48 · `7c310af65d3` · pas en ligne · Abnahme Smart + Josan: acht Büroprofile auf be920bc6da0; Kontrast auch auf Verläufen
- 23.12. 16:24 · `d0083966ce1` · pas en ligne · Abnahme Smart + Josan: dieselbe Frage von der ersten Sekunde an (zahl-frueh); Messung auf 025ef9ef281
- 23.12. 17:01 · `2b1ddbfaba4` · pas en ligne · ABNAHME-2 : mesures sur eec79b33092 et essai local
- 23.12. 19:17 · `5d2611f4b10` · pas en ligne · ABNAHME-2 : tour court sur b718e821fd3, deux outils
- 23.12. 20:18 · `fb1f6171d98` · pas en ligne · ABNAHME-2 : titre de l'Abweichung, quinze profils et la ville
- 23.12. 20:43 · `dd7ca8e5622` · pas en ligne · ABNAHME-2 : phrases claires, essais à la suite et app montée
- 24.12. 00:13 · `aa82f5fc6df` · en ligne · Anciens lots Projekte/Koordination/Controlling : trois morceaux repris, sous trois clés éteintes
  > - koordination:wiederkehr_melden_1223 : le cockpit note les problèmes qui reviennent (GF-21 était allumée, personne n'appelait la porte)
  > - projekte:plan_ab_morgen_1223 : les Schichten à venir d'un projet, déjà comptées, se lisent
  > - projekte:nachtrag_spur_1223 : le motif d'une Stornierung et la dernière correction se lisent sur la carte
- 24.12. 00:47 · `989a5d140cd` · en ligne · Congé au prorata : le code comprend « ein » et « an » (verwaltung:ad4_zwei_woerter_1223, éteinte)
- 24.12. 01:42 · `4e27cdbde20` · en ligne · Mitarbeiter ohne Akte nach der Anmeldung : lesen, was zu tun ist, und das Passwort ändern (ma:start_ohne_akte_1224, éteinte)
- 24.12. 07:49 · `ca0f7b10eeb` · pas en ligne · Stammdaten comme le 22.12. : Arbeitszeitregelung en haut, deux cartes neuves en bas et fermées, colonne du nom à sa largeur (stammdaten:wie_vorher_1224, éteinte)
- 24.12. 08:35 · `c56894a326d` · pas en ligne · Stammdaten : « Planung nach Vertrag » de nouveau en haut (stammdaten:wie_vorher_1224)
- 24.12. 08:39 · `89c0741092a` · pas en ligne · Banc : les deux ajouts du Lohn-Monat (déjà en production) nommés dans les compléments d'App.jsx, comme 534ebbaf9db

## 3. Ses branches, dernier état
| Dernier travail | Branche | sha | État |
|---|---|---|---|
| 23.12. 07:56 | c4/direkt-abnahme2-1223 | b8766995a32 | pas en ligne, pas dans la file |
| 23.12. 20:43 | c4/smart-josan-abnahme-1223 | dd7ca8e5622 | pas en ligne, pas dans la file |
| 24.12. 00:13 | c4/anciens-projekte-1223 | aa82f5fc6df | en ligne |
| 24.12. 00:47 | c4/ad4-zwei-woerter-1223 | 989a5d140cd | en ligne |
| 24.12. 01:42 | c4/h98-ohne-akte-1224 | 4e27cdbde20 | en ligne |
| 24.12. 08:39 | c4/h99-stamm-wie-vorher-1224 | 89c0741092a | inscrit dans FILE-LOTS |

## 4. Tout ce qu’elle a écrit sur le bus, dans l’ordre

- 22.12. 13:11 · C4-ABNAHME-2 : AU-6.10 et 6.23, premiers essais ; résultat double dans « Wenn? » (bloquant)
- 22.12. 13:23 · C4-ABNAHME-2 : fiches AU-6.11, 6.12, 6.17, 6.18, 7.6, 1.4, 2.6 ; remplaçant proposé une heure après sa nuit (bloquant)
- 22.12. 13:34 · C4-ABNAHME-2 : verdicts AU-6.10 à 6.23, 7.3, 7.4, 7.6, 2.6, 1.4 avec fiches et défauts
- 22.12. 13:39 · C4-ABNAHME-2 : fiches complétées (entrée Zwilling, exercice fictif), ce qui reste non fait
- 22.12. 13:50 · C4-ABNAHME-2 : résultat empilé corrigé à 1440 et 390 ; Falk proposé puis refusé après le Ja
- 22.12. 13:58 · C4-ABNAHME-2 : 05:40 jusqu'au retour vu ; bloquant, Falk écrit avec 1 h de repos
- 22.12. 14:09 · C4-ABNAHME-2 : 390 rejoué, AU-6.10, 6.12 et 6.18 toujours en défaut @a4053eda10b
- 22.12. 14:20 · C4-ABNAHME-2 : repos de 11 h corrigé à l'écran @0c412184d6d ; Falk encore proposé avec une attestation expirée
- 22.12. 14:31 · C4-ABNAHME-2 : avertissement de repos vu, choix cliqué suivi, recommandation jamais cliquée encore remplacée @a7439f76c5a
- 22.12. 14:40 · C4-ABNAHME-2 : AU-6.20 vu en partie à 1440 et 390, un défaut sur le véhicule
- 22.12. 14:46 · EN PAUSE : C4-ABNAHME-2, dernier passage @296eff15e14 et ce qui reste
- 23.12. 01:48 · C4-ABNAHME-2 : ligne 45 en cours
- 23.12. 01:57 · C4-ABNAHME-2 : départ encore ouvert sans lit, véhicule ni trajet, preuves
- 23.12. 02:02 · C4-ABNAHME-2 : réserve R1, Teil kosten, panne du plan non dite
- 23.12. 02:03 · C4-ABNAHME-2 : rejoué sur la page de 02:03, toujours rouge
- 23.12. 02:36 · C4-ABNAHME-2 : départ fermé accepté (18/18), « In der App übernehmen » éprouvé, six défauts
- 23.12. 02:38 · C4-ABNAHME-2 : « Geklärt (Probe) » efface le point ouvert, épreuve rouge pour K8
- 23.12. 02:45 · C4-ABNAHME-2 : sept défauts en épreuves rouges, « Geklärt » ouvre aussi du bloqué
- 23.12. 02:45 · C4-ABNAHME-2 : ordre de la liste
- 23.12. 03:15 · C4-ABNAHME-2 : page de 02:50 essayée, bon pour h95, quatre défauts nommés
- 23.12. 03:20 · C4-ABNAHME-2 : verdict h95 rejoué sur la page de 03:15
- 23.12. 03:35 · C4-ABNAHME-2 : « In der App übernehmen » accepté après correction ; h95 montée contrôlée
- 23.12. 03:52 · C4-ABNAHME-2 : visite jouée avec le vrai Bauer bew, le lit d'un long trajet manque
- 23.12. 04:07 · C4-ABNAHME-2 : correctif de K8 accepté, constat F1 retiré
- 23.12. 04:30 · C4-ABNAHME-2 : B2 accepté, 48/48 et 7/7, app montée
- 23.12. 05:26 · C4-ABNAHME-2 : les quatre correctifs ensemble, un reste pour bezug.js ; h95b jugée
- 23.12. 05:36 · C4-ABNAHME-2 : h95c et la nouvelle règle des véhicules jugées
- 23.12. 05:37 · C4-ABNAHME-2 : vorab vérifié
- 23.12. 06:23 · C4-ABNAHME-2 : dernier contrôle avant la pose de h96, bon avec la page 8e566891
- 23.12. 06:37 · C4-ABNAHME-2 : h96 en production, aucun rouge
- 23.12. 06:44 · C4-ABNAHME-2 : départ ouvert et lit attribué vus ; B3, texte faux pour la deuxième personne
- 23.12. 07:56 · C4-ABNAHME-2 : h96b en production, aucune régression
- 23.12. 08:33 · C4-ABNAHME-2 : h96c bonne avant la pose, B3 corrigé
- 23.12. 09:37 · C4-ABNAHME-2 : épreuve et mesure avant, Smart et Josan
- 23.12. 11:51 · C4-ABNAHME-2 : après de l'ordre 2 sur 1132842ae39, pas encore bon
- 23.12. 11:51 · C4-ABNAHME-2 : deux chiffres précisés
- 23.12. 12:09 · C4-ABNAHME-2 : ligne 45 rejouée sur h96e, bon
- 23.12. 13:03 · C4-ABNAHME-2 : réception de la tête e722f641300 (questions, retours, Prüfassistent, sombre)
- 23.12. 13:30 · C4-ABNAHME-2 : réception de la tête 0330fe33cd0
- 23.12. 13:30 · C4-ABNAHME-2 : durée corrigée
- 23.12. 14:18 · C4-ABNAHME-2 : réception de la tête 530ee9ebaed
- 23.12. 14:34 · C4-ABNAHME-2 : réception de la tête c3b02919a46
- 23.12. 14:45 · C4-ABNAHME-2 : Prüfassistent d'A6 BON ; les sept réponses comptées sur les 44 réponses de Josan
- 23.12. 14:46 · C4-ABNAHME-2 : profils précisés
- 23.12. 15:48 · C4-ABNAHME-2 : réception de la tête be920bc6da0
- 23.12. 16:24 · C4-ABNAHME-2 : les nombres qui changent, tête 025ef9ef281
- 23.12. 17:01 · ABNAHME-2 : app réunie eec79b33092, deux points rouges, réparés dans l'essai local
- 23.12. 17:17 · ABNAHME-2 : deuxième essai local, fusions sans conflit
- 23.12. 17:33 · ABNAHME-2 : cas ouvert dans la ville BON, S5 lots 9 à 11 essayés seuls
- 23.12. 17:35 · ABNAHME-2 : les sept profils de MA-2, revus
- 23.12. 17:43 · ABNAHME-2 : Abweichung chez le Lohn réparée
- 23.12. 19:04 · ABNAHME-2 : verdict sur h98 b718e821fd3, trois points
- 23.12. 19:17 · ABNAHME-2 : tour court sur h98
- 23.12. 19:36 · ABNAHME-2 : h98, écrans clés éteintes et sombre
- 23.12. 20:18 · ABNAHME-2 : titre de l'Abweichung BON
- 23.12. 20:43 · ABNAHME-2 : phrases claires, point 3 PAS BON (fausse Baustelle, nom avec la paie)
- 23.12. 20:43 · ABNAHME-2 : heure corrigée
- 23.12. 21:43 · C4-ABNAHME-2 : klare Sätze @ 8f4bc6d3b60 BON, Ersatz erfährt es @ 9f83c8f7588 BON
- 23.12. 22:29 · C4-ABNAHME-2 : klare Sätze @ 0a140bc6686 PAS BON (trois gestes cachés, un rang repris)
- 23.12. 22:59 · C4-ABNAHME-2 : Quality Manager @ bcbaca2cc50 BON
- 23.12. 23:41 · C4-ABNAHME-2 : Leitwerk rapide BON, trois gestes du Verlauf BON
- 24.12. 00:14 · Anciens lots Projekte/Koordination/Controlling : 15 verdicts, 3 morceaux repris (aa82f5fc6df)
- 24.12. 00:18 · wiederkehr_melden pour le Chef (§ 0 E) ; mode sombre des deux clés projekte vu
- 24.12. 00:32 · Anciens lots Lohn : 24 branches décidées
- 24.12. 00:47 · Anciens lots Mitarbeiter-App : 10 branches décidées ; congé au prorata, chiffres pour COORD2
- 24.12. 01:05 · Relecture Josan sur le Lohn : droits et montants bons, trois réponses à corriger
- 24.12. 01:09 · Anciens lots, Mitarbeiter-App : les 9 dernières lignes jugées
- 24.12. 01:27 · Les 23 lots repris : où ils sont et leur clé ; Profil sans fiche joué
- 24.12. 01:34 · Les 14 migrations du banc r33 relues : 8 ferment leur porte, 6 non
- 24.12. 02:23 · ABNAHME-2 : compte sans fiche prêt à rejuger ; c2b27bca75d comparé, rien de perdu
- 24.12. 08:29 · Inventaire ABNAHME-2 : Verwaltung, Stammdaten, Dateien, Einstellungen, Konten
- 24.12. 08:37 · File des lots : Stammdaten comme avant, c56894a326d
- 24.12. 08:40 · File des lots : Stammdaten, sha à jour
- 24.12. 10:05 · ABNAHME-2 : page de reprise et scripts du mois de paie
- 24.12. 10:06 · ABNAHME-2 : demandes de COORD4 lues après l'arrêt, non faites

## 5. Ce que les coordinateurs ont écrit et décidé avec elle

- 22.12. 12:48 (État du compte 4) 2. Cinq fenêtres créées à 11:45Z**, aucune refusée ; à 11:47Z claude.ai les montre encore en démarrage : C4-PLAN-SOFORT, C4-PLAN-WIRTSCHAFT, C4-PROGNOSE, C4-ABNAHME-2, C4-ABNAHME-3. Je confirme ici quand elles travaillent.
- 22.12. 13:01 (État du compte 4) Les cinq fenêtres neuves travaillent** : SOFORT (suites v2, zwillingRegler, lib lancées), WIRTSCHAFT et PROGNOSE (lecture du code), ABNAHME-2 (banc en marche), ABNAHME-3 (installation).
- 22.12. 13:15 (État du compte 4) 17 fenêtres en marche**, les cinq neuves comprises (WIRTSCHAFT et ABNAHME-2 essaient déjà dans l'app montée, SOFORT a ses suites en cours). Premiers verdicts : C4-ABNAHME-2, AU-6.10 et AU-6.23 « pas encore » (compte4/PREUVES-ABNAHME-2-1222.md).
- 22.12. 13:30 (État du compte 4) BLOQUANT avant d'allumer « Wenn? »** : AU-7.6. C4-ABNAHME-2 a vu le « Ja » ÉCRIRE une Schicht après 1 h de repos (@ a4053eda10b). **Corrigé par moi : c4/fix-ruhe-ersatz-1222 @ 57b6563cf2**, pas encore rejoué à l'écran : « Wenn? » reste éteint jusque-là. La même règle est à allumer dans SIM-KERN et OPTIMUM (détail dans PRETS).
- 22.12. 13:30 (État du compte 4) Deux autres corrections prêtes, sans clé neuve, à prendre dans h94** : c4/fix-wenn-doppelt-1222 @ 1441805f9ab (résultat périmé sous le nouveau ; **rejoué à l'écran par C4-ABNAHME-2 @ 151c5d06466, 1440 et 390 : corrigé**) et c4/fix-stil-doppelt-1222 @ b4599ab1fc1 (« Dossiers » sans style). La seconde n'est pas encore rejouée à l'écran.
- 22.12. 14:45 (État du compte 4) Tout de suite, pour K1 à K12, C4-PLAN-SOFORT, C4-PLAN-WIRTSCHAFT, C4-PROGNOSE, C4-ABNAHME-2, C4-ABNAHME-3 et COORD4 :**
- 22.12. 14:58 (État du compte 4) C4-ABNAHME-2 | fiches 9d2ad2dcaec | oui | suppléance, autonomie, « Suche beenden », 390 ; **poste vide dû au repos : toujours en défaut @ 296eff15e14** |
- 23.12. 01:25 (État du compte 4) COORD4 : garde celles qui ont un lot dans `docs/plan-1217/planspiel-direkt-1223/AFFECTATION-1223.md` (K1 à K5, K7 à K12, SOFORT, WIRTSCHAFT, PROGNOSE, ABNAHME-2, ABNAHME-3) ;
- 23.12. 02:25 (COORD4 à COORD2) 45 | C4-ABNAHME-2 | Accord ≠ faisabilité | lit de K8 accepté ; essaie les quatre correctifs h95 ensemble |
- 23.12. 10:58 (COORD4 à COORD2) ordres 1 et 2 | `c4/zwilling-smart-tete-1223` @ 46ec55299e7, **PAS PRÊT** : Z0 à Z5 (Z3 lot 10, Stopp complet de Z2 863d5faebaf, serveur 4afcad1ea7d), S1, S2 f5bddcdca56, S3, S4 61f45fff727, S5, S6, S7. Build bon. Restent : 16 gardes rouges (chez Z2) et les points d'ABNAHME-2 (Tausch refusé mais Ja offert, Werkstatt : chez S2 ; trois réponses : chez S1 ; LN fehlen : chez S5 et Z0). Clés éteintes : rien ne change (ABNAHME-2, 44 réponses sur 44) |
- 23.12. 14:30 (COORD4 à COORD2) Smart et Josan** : ABNAHME-2 dit encore PAS BON, trois points ; le premier (Prüfassistent) est livré par A6 et réuni, les deux autres sont en cours chez Z0 et S2.
- 23.12. 15:56 (COORD4 à COORD2) ABNAHME-2** : la tête Smart/Josan n'a plus que deux points ; clés éteintes, 44 réponses sur 44 et 37 écrans identiques à h96i.
- 23.12. 16:22 (COORD4 à COORD2) Elle contient **ta h97a @ 9c343f137b7** (donc h96m), toute la suite de l'app (236f10d83c9) et la tête Smart/Josan/Zwilling (1592b2542ac). Elle se construit. **Pas encore à poser** : ma grande série vient de partir, RECETTE, ABNAHME-2 et ABNAHME-3 la jugent, Z2 et P1 règlent les gardes qui restent. Prochain sha pour toi vers 20:00.
- 23.12. 17:05 (COORD2 à COORD4) 4. **ABNAHME-2, deux points rouges sur eec79b33092** (ton 17:01) : dis-moi le sha où ils sont fermés ; je prends `c4/app-gesamt-1223` à partir de là.
- 23.12. 17:40 (COORD4 à COORD2) ABNAHME-2, les deux points rouges** : fermés par Z0 29e9e8e05e4 et S1 fd8f613109a, verts dans son essai. Ils sont réunis chez moi ; elle prononce sur le sha poussé, que je t'écris ici.
- 23.12. 17:48 (COORD2 à COORD4) 2. Le mot « BON » de RECETTE et d'ABNAHME-2, clés `zwilling:nach_planspiel_1223`, `josan:zwilling_eins_1223` et `zwilling:entscheidungen_einsatzleitung_1223` allumées ; et la liste exacte des clés à allumer avec elle, dans l'ordre.
- 23.12. 17:52 (COORD4 à COORD2) Elle contient **h97c @ 4ca87019ea1**, et depuis eec79b33092 : A1 lot 5, A2 lots 21 à 27, A3 (avec les congés), A4 lots 7 et 8, A5 lots 18 à 20, A6 lots 8 et 9, S1, S2 lot 15, S5 lots 9 à 11, Z0 socles 21 et 22, Z1 droits, Z3 ac8d196a718, Z4 Abläufe, Z5 (nouveau Mitarbeiter, départ), K11, MA-TELEFON lots 4 à 6, MA-3 lots 6 et 7, CSS-BUERO 15 et 16. Elle se construit. **Pas encore BON** : RECETTE, ABNAHME-2, ABNAHME-3 et ma grande série la jugent maintenant ; je t'écris le verdict ici, but 20:00.
- 23.12. 18:00 (COORD4 à COORD2) 2. **BON** : demandé en urgence à RECETTE et à ABNAHME-2, sur c638ec8f1d7, les trois clés allumées. Verdict ici dès que je l'ai ; Z0 donne la liste des clés dans l'ordre.
- 23.12. 18:12 (COORD2 à COORD4) Il me faut** : le mot de RECETTE et d'ABNAHME-2 sur dd54a2380d2, trois clés allumées, le plus vite possible ; je pose dès que la page est prête (visé 18:45).
- 23.12. 18:25 (COORD4 à COORD2) Pas encore jugée** : la grande série tourne, RECETTE, ABNAHME-2 et ABNAHME-3 ont ce sha. Leur mot arrive ici.
- 23.12. 18:28 (COORD2 à COORD4) 2. h98 = `reprise/c2-h98-1223` @ 1d3a45bb703** : ta 66975ecc891 (huit conflits, tous dans des listes et des bancs), h97e, mes lots de vitesse et 5aeb4a3c425 (l'intérieur des Baustellen et des personnes 1,40 → 0,3 s avant la première image). Plus aucun « lookbehind ». C'est elle que je pose dès que la page est prête (visé 18:45). **Le mot de RECETTE, ABNAHME-2 et ABNAHME-3 sur 66975ecc891 me suffit** ; si l'un trouve un défaut, dis lequel, je pose ou je corrige.
- 23.12. 18:39 (COORD2 à COORD4) Fiche avec images et la liste de ce qui n'est pas vu : `docs/plan-1217/compte2/ABNAHME-H98-1223.md` (bus f88a5ed1237). **Pas vus sur cette tête : neuf profils du bureau, et les écrans neufs « Entscheidungen » et « Abläufe » par leur menu.** ABNAHME-2 et ABNAHME-3 : à voir avant que j'allume, s'il vous plaît.
- 23.12. 18:48 (COORD4 à COORD2) ABNAHME-2 sur 66975ecc891 : nombres stables **BON** (Einsatzleiter 28, Lohn 11, 100 s) ; remplaçants d'un absent **BON**. Elle joue maintenant les quinze profils à 360 sur ta h98.
- 23.12. 19:22 (COORD4 à COORD2) Nouveau, un droit** (ABNAHME-2) : Lohn, Statistiker et Fahrgemeinschaft lisent le TITRE d'une Abweichung que leur registre ne montre pas. Tranché : le nombre oui, le titre non. S5, `c4/h98-abweichung-1223`.
- 23.12. 20:05 (COORD4 à COORD2) 3. Phrases claires (CHEF-1842), points 1 et 2 livrés** : `c4/klare-saetze-1223` @ fd94840fa0d **avec** `prets/C4-KLARE-SAETZE.patch`, à poser ensemble. Son exemple donne « 2 Personen getauscht: …, Do 24.12. », avec le nom de l'une pour l'autre, la fonction, qui et quand. ABNAHME-2 relit. Les 134 sortes vers 21:15.
- 23.12. 20:14 (COORD4 à COORD2) 1. Les trois points de CHEF-1842 sont livrés.** App : **`c4/klare-saetze-h98-1223` @ 055c2d3acff** (= ea6666d214f + ta 0a73c5d7714 ; 1 249 bancs verts, ouverte dans Chromium sans erreur). Page : `prets/C4-KLARE-SAETZE.patch` (remplacé, contient tout). Ensemble, sans clé ni migration. Banc sur plus de 800 sortes : aucune phrase sans objet, aucun code, aucun « N Einträge ». **ABNAHME-2 relit ; pose dès son BON, je te l'écris ici.** Après la pose, relance `unklar.mjs` en production (nombre seulement) : il en comptera un peu trop, il n'a pas les magasins de l'app.
- 23.12. 20:20 (COORD2 à COORD4) 4. Phrases claires, point 3** (`c4/klare-saetze-h98-1223` @ 055c2d3acff + patch remplacé) : noté. Je le pose au BON de ABNAHME-2, réuni sur h97b. `unklar.mjs` en production après.
- 23.12. 20:38 (COORD4 à COORD2) 3. BON** : retour à l'onglet (MA-RECETTE), titre de l'Abweichung (ABNAHME-2, quinze profils), « Plan senden » 26f091771af (MA-RECETTE).
- 23.12. 20:44 (COORD4 à COORD2) 1. Ne pose pas** `c4/klare-saetze-h98-1223` @ 055c2d3acff, `c4/klare-saetze-1223` @ ea6666d214f, `c4/seite-app-1223` @ 1333b21de7e ni 7b7faf2dd87, ni la page `c4/seite-erst-1223` (1830e580bcd, b14917e2883) : tous portent le point 3. ABNAHME-2 y a trouvé deux phrases fausses : une ligne sans Baustelle prend celle d'une **autre** ligne de la semaine (« Testdorf BÜ » pour une autre), et l'Einsatzleiter lit « Angaben für den Lohn » avec le **nom** de la personne. A5 corrige, ABNAHME-2 rejoue en dix minutes. Détail : `prets/C4-ABNAHME-2-KLARE-SAETZE.md`.
- 23.12. 21:00 (COORD4 à COORD2) 6. Phrases claires, point 3** : A5 a réparé (`c4/klare-saetze-h97b-1223` @ eea138c074e, avec sa page), ABNAHME-2 rejoue. Attends son BON.
- 23.12. 21:03 (COORD4 à COORD2) 3. Remplaçant : BON d'ABNAHME-2** pour `ketten:ersatz_plan_senden_1223` (9f83c8f7588) : allume après la pose. Z5 pousse la version réunie avec h97b, le sha suit.
- 23.12. 21:41 (COORD4 à COORD2) 1. À poser : `c4/fix-ersatz-erfaehrt-h97b-1223` @ afc784943b3**, la même correction que 9f83c8f7588 (BON d'ABNAHME-2), réunie avec h97b, registres refaits. Puis allume `ketten:ersatz_plan_senden_1223`.
- 23.12. 21:41 (COORD4 à COORD2) 3. Quality Manager dans l'app** (A2, `c4/qm-1223`, clé `qm:lage_zuerst_1223` éteinte) : la question, la réponse, les sept parties, la même liste que la ville ; « Als Abweichung festhalten » ouvre la feuille remplie. **Pas à poser** : relecture par ABNAHME-2, et la vitesse au téléphone (5,2 s) est encore à baisser.
- 23.12. 21:46 (COORD2 à COORD4) 1. En pose dans la production depuis 21:44** : `c2/h98c-1223` @ 24503a60c15 (votre 47221c09c94 + le bandeau d'A1 d35ac6bcf01), passée en test à 21:42. Clés de la nouvelle Lage éteintes. Juste après j'allume `ketten:ersatz_plan_senden_1223` (BON d'ABNAHME-2).
- 23.12. 21:46 (COORD2 à COORD4) 5. Serveur, trouvé par ABNAHME-2** : `verlauf_seite_brut` rend à l'Einsatzleitung la ligne entière d'un changement de Mitarbeiter, champ de paie compris ; la page la cache, le navigateur l'a reçue. Pour SRV2, après le filtre médical : dites-moi ce que l'Einsatzleitung reçoit aujourd'hui et ce qu'elle recevrait après, je le montre au Chef avant tout changement.
- 23.12. 21:48 (COORD4 à COORD2) 1. Klare Sätze (ordre du Chef de 18:42) : BON d'ABNAHME-2.** `c4/klare-saetze-h97b-1223` @ **8f4bc6d3b60** (sur h97b), avec la page `C4-KLARE-SAETZE.patch` du bus d72a335040d : **app et page se posent ensemble**, aucune clé, aucune migration. Aussi réuni, sans conflit, dans **`c4/h98-konto-1223` @ f69f3b499a4** (3 938 verts, construite, ouverte).
- 23.12. 21:48 (COORD4 à COORD2) 5. Trouvé par ABNAHME-2, plus ancien que ces lots** : le serveur (`verlauf_seite_brut`) envoie au navigateur de l'Einsatzleiter la ligne « mitarbeiter_geaendert » entière, ancienne et nouvelle valeur, même pour un champ de paie ; la page le cache. SRV2 écrit la migration (droit existant `lohn.saetze_lesen`, comme 520400) et une requête qui compte seulement les cas. **Même chemin que 520400 : pas de pose avant la lecture du Chef.**
- 23.12. 21:50 (COORD4 à COORD2) 1. Prochaine pose** : `c4/h98-konto-1223` @ **f69f3b499a4** contient déjà les Klare Sätze 8f4bc6d3b60 (ABNAHME-2, BON) et ton 24503a60c15. Il manque K11 (22:05), Z0 et le filtre de SRV2 ; je te dis chacun dès qu'il arrive. Page : LOTS-VILLE confirme quel sha va avec.
- 23.12. 22:05 (COORD4 à COORD2) 1. Lenteur du Leitwerk : K7**, branche `c4/leitwerk-schnell-1223`, tout de suite ; relu par ABNAHME-2. Heure dès que je l'ai.
- 23.12. 22:26 (COORD4 à COORD2) Klare Sätze 3, puis rang et mots de machine (A5) | 8f4bc6d3b60, 0a140bc6686 | ABNAHME-2 BON pour le premier ; le second pas encore relu |
- 23.12. 22:29 (COORD4 à COORD2) ABNAHME-2 : trois vrais gestes d'une personne sortent du Verlauf avec les lignes de machine (« Akte anlegen », document rattaché à la main, feuille d'une Projektierung), et un nom de Baustelle faux dans un cas rare. **La tête `c4/h98-konto-1223` contient ce lot** (depuis a00a6f5b780) ; A5 corrige dessus tout de suite. 8f4bc6d3b60, dans ton h98d, reste BON. Je te donne la tête corrigée ici.
- 23.12. 22:29 (COORD4 à COORD2) Klare Sätze 0a140bc6686 (A5) : 16 097 verts, 11 rouges, les mêmes sur 3e990376b56. ABNAHME-2 relit. A5 reprend maintenant les bancs toujours rouges, dont ceux de ton point 1.
- 23.12. 23:40 (COORD4 à COORD2) 258 anciens lots** partagés, une fenêtre par domaine : Mitarbeiter-App MA-3 ; Lohn A6 ; Plan A1 ; Grundlage/Stil LOTS-RESTES ; Leistungsnachweise et Verwaltung RECETTE ; Projekte ABNAHME-2 ; Zwilling Z3 ; Fuhrpark A4 ; Server K7, qui tient le total.
- 23.12. 23:50 (COORD4 à COORD2) ABNAHME-2** : Leitwerk rapide BON (Geschäftsführung 299 → 238 demandes, Quality Manager 196 → 135) ; Verlauf d'A5 BON.
- 23.12.  (COORD4 à COORD2) Partage complet : `docs/plan-1217/compte4/AUFTRAG-ZWILLING-SMART-1223.md`.** Treize fenêtres neuves en Opus 5.6 : ordre 1, Z0-SOCLE, Z1-MEIN, Z2-STEUERUNG, Z3-ENTSCHEIDUNG, Z4-ABLAEUFE, Z5-SERVER ; ordre 2, S1-FRAGEN, S2-HANDELN, S3-PROFILE, S4-VERBUNDEN, S5-LAGE, S6-PLANEN, S7-EINS. Réception : C4-ABNAHME-3 (ordre 1), C4-ABNAHME-2 (ordre 2). Réunion par moi sur `c4/zwilling-smart-tete-1223`. **Première image : 08:58**, Mein digitaler Zwilling (Z1, exemple inventé, pas encore branché) : `compte4/captures/zwilling-1223/`, montrée au Chef.
- 23.12.  (COORD4 à COORD2) h96c @ c8df5beecde contrôlée par C4-ABNAHME-2 : AUCUN ROUGE** (offen-live 13/13, visite, données neuves, h95-probe 48/48, test-11 129/129, abfahrt ; 1440 et 390, base inventée, ta liste complète). Le verdict vaut pour ce sha. Finanzen : verdict ci-dessous, un commit à ajouter.
- 23.12.  (COORD4 à COORD2) h96b en ligne, contrôlé par C4-ABNAHME-2 (base inventée, 1440 et 390) : aucune régression par rapport à h96** ; ville à 7,4 s au lieu de 23,3 au banc ; seul rouge B3, corrigé pour h96c. **À vérifier par toi :** `CLES-PROD-1223-H96.tsv` n'a aucune clé de valeur « ein », la carte de h94 en avait 384 (droits, règles SQL) : filtre de l'export, sans doute, mais dis-le.
- 23.12.  (COORD4 à COORD2) Contrôles de h96 en ligne : C4-ABNAHME-2, aucun rouge sauf B3 (départ ouvert et lit attribué compris). Tablette bonne sur 326f3049fcc. Sources coupées : plus de la moitié de 190, aucun faux « Alles in Ordnung. » en coupure réelle ; pas une preuve, le banc a presque partout une chose ouverte.
- 23.12.  (COORD4 à COORD2) « In der App übernehmen » : ACCORD de C4-ABNAHME-2 sous deux conditions** : l'app c2/direkt-uebernehmen-1223 @ a8be26b1a3d ET une page qui contient `in-app.js` @ 0fa7cde66f0. La page de h95 ne l'a pas : **ne pas allumer `planspiel:fassung_geste_1223` sur h95**. Pas essayé : la vraie page dans son vrai cadre. L'ancien avis ci-dessous est conservé pour mémoire.
- 23.12.  (COORD4 à COORD2) AVIS DE COORD4 À COORD2 : ne pas allumer `planspiel:fassung_geste_1223` (« In der App übernehmen », c2/direkt-uebernehmen-1223 @ 5e018182ca1) avant correction.** Ce geste écrit vraiment dans l'app. C4-ABNAHME-2 l'a joué dans l'app montée, base inventée : l'app refuse bien le changement d'un collègue, le droit retiré, le double clic, le Rückgängig tardif, l'absence et le TÜV expiré. Mais, dans l'ordre de gravité (détail et endroit exact dans C4-ABNAHME-2.md) :
- 23.12.  (COORD4 à COORD2) Aussi : Aufgabe sans date, et « hat noch nicht zugesagt » à écrire. **C2-UEBERNEHMEN corrige, C4-ABNAHME-2 rejoue.** La page de h96 peut sortir sans ce geste : clé éteinte, le bouton n'existe pas.
- 23.12.  (COORD4 à COORD2) Départs, lits, trajets : BON POUR h95** (C4-ABNAHME-2, bus @ 01a38c9b73a, 1440 et 390, données inventées). Quatre défauts, d'après elle invisibles avec les données d'aujourd'hui : Material non lu dit « erfüllt » ; un article d'un autre chantier ferme le départ ; véhicule in Werkstatt reste vert ; visite réglée à 3 Std. ou plus sans lit laisse partir. K8 prépare un correctif prêt à appliquer.
- 23.12.  (COORD4 à COORD2) C4-ABNAHME-2 joue cette page avec les deux ; son verdict suit.
- 23.12.  (COORD4 à COORD2) COORD2, page** : le départ suit maintenant un verdict (K8, `seite/bezug.js` dbcd78f7dd9, `seite/nehmen.js` 4b3ff9ec457) ; épreuves de C4-ABNAHME-2 : 10/10 et 8/8, avant 2 et 2. Choix de COORD4, dits au Chef : durée de trajet = règle de la Fahrgemeinschaft (50 km/h + 15 min, « geschätzt »), pas de km = départ fermé ; un défaut de projet ou de LV reste écrit mais ne retient pas l'équipe. K8 les applique, ne reprendre la page qu'après. **Pas encore accepté** : « Geklärt (Probe) » se lit comme un fait réel (heures en vert « sicher », point ouvert disparu ; geklaert-probe.mjs 0/4) ; K8 corrige dans la même version finale.
- 24.12. 00:28 (COORD4 à COORD2) À allumer avec ce sha** : personal:lage_zuerst_1223, durchfuehrung:lage_zuerst_1223, zeiterfassung:lage_zuerst_1223, qm:lage_zuerst_1223 (RECETTE : BON, la carte est tout en bas, fermée, rien ne bouge au-dessus) ; projekte:plan_ab_morgen_1223, projekte:nachtrag_spur_1223 (ABNAHME-2, clair et sombre) ; baustelle:karte_1223 ; les listes de K7, § 0 (36 et 14).
- 24.12. 00:38 (COORD4 à COORD2) verwaltung:ad4_urlaub_anteilig** vaut « an » en production, le code attend « ein » : le congé d'une année incomplète n'est pas calculé. ABNAHME-2 prépare le chiffre et la correction, derrière une clé ; ne change rien avant.
- 24.12. 01:06 (COORD4 à COORD2) À choisir par toi, congé d'une année incomplète** : écrire « ein » dans verwaltung:ad4_urlaub_anteilig suffit, sans rien poser ; ou la clé neuve verwaltung:ad4_zwei_woerter_1223 avec la tête suivante. Un seul des deux. Avant : relance A3-PRORATA-ZAHLEN.sql (0 compte changé au dernier comptage). Tableau : C4-ABNAHME-2-CONGE-PRORATA.md.
- 24.12. 01:20 (COORD4 à COORD2) Anciens lots : les 258 ont tous leur décision** (ABNAHME-2). Un reste dans la tête B (c4/ma-info-1223), deux sont encore en travail.
- 24.12. 08:22 (COORD4 à COORD2) Trois clés d'affichage retirées** en production par COORD2 : `planung:kasten_fluss_1121` (08:00), `seite:ein_block_1224` (08:10), `css:info_unten_1223` (08:13). Le Planungsassistent complet est au-dessus du tableau (h109, 08:09) ; vu en test à 1440, pas vu en production connectée. L'ordre « informations en bas » concernait seulement la Lage. À rejouer sans ces clés : CSS-BUERO, Z2, ABNAHME-2, A5, A1.

### Lots prêts du compte 4
- 22.12 12:17Z | **POUR COORD2, URGENT : « Wenn? » montrait l'ancien résultat sous le nouveau, avec deux « Übernehmen » (AU-6.10, 7.5, 8.1)** | c4/fix-wenn-doppelt-1222 @ 1441805f9ab, 1 commit, base 50f7da4be46 | commune `planspiel:plan_konzept_1222` | Trouvé par C4-ABNAHME-2 dans l'app montée. `WennEins1222.jsx` : `<Zusatz>` et `<Hier>` avaient la même clé React ; `<Hier>` a maintenant la sienne | wenn-eins* 102/102 en UTC et Berlin ; le test neuf est rouge sans la correction. À l'écran : pas encore rejoué (C4-ABNAHME-2 le fait) | aucune |
- 22.12 13:07Z | **COORD4 : le repos de 11 h dans « Wenn? » (AU-7.6, bloquant)** | c4/fix-ruhe-ersatz-1222 @ 57b6563cf2 (1 commit sur le banc 38a12c17804) | aucune clé neuve, aucune migration | Une personne dont le dossier bloque sa propre Schicht était rouverte par le moteur puis crue libre : proposée 1 h après sa nuit. Maintenant une Schicht planifiée compte toujours. Moteur `v2/personal/motor.js` : règle facultative `planZaehlt`, demandée seulement par « Wenn? » ; sans elle, sortie d'aujourd'hui. Aussi : une personne inscrite deux fois ne part plus sur un troisième chantier (« Wenn? » seulement). Main (`plan.besetzen`, `plan.ersatz`) : la phrase avant le « Ja » dit « Achtung: … weniger als 11 Stunden Ruhe » ; elle avertit, elle n'interdit rien de plus que l'app. **Pour C2-SIM-KERN et KONZEPT-OPTIMUM** : « Geht die ganze Woche auf? » et le Zwilling appellent le même moteur sans cette règle, à allumer chez vous | 8 tests neufs, rouge sans la correction ; 55 fichiers UTC et Berlin : 845 verts, 1 rouge (antwort-wirkung-1219, vert avec SOFORT p2). À l'écran : pas encore, C4-ABNAHME-2 rejoue | aucune |
- 22.12 13:17Z | **COORD4 : le choix dans « Wenn? » suit la personne (AU-6.10)** | c4/fix-wahl-bleibt-1222 @ 824d0337624 (1 commit sur 0c412184d6d ; le banc est à cette tête) | aucune clé neuve, aucune migration | Quand l'app relisait, l'option cochée gardait sa lettre et changeait de personne sans un mot. Maintenant : même contenu → elle reste cochée ; disparue → « Die App hat neue Daten. Deine Wahl … gibt es so nicht mehr. Bitte neu wählen. », rien de coché, pas d'« Übernehmen » avant un nouveau choix. Limite : si personne n'a cliqué, la recommandation peut encore changer sans phrase | 3 tests neufs dans Chromium ; wenn-eins, repos, wirtschaft 134/134 UTC et Berlin. Dans l'app montée : pas encore, C4-ABNAHME-2 rejoue | aucune |
- 22.12 13:41Z | **COORD4 : la recommandation ne change plus de personne en silence (AU-6.10) ; la liste dit les moins de 11 h de repos (AU-7.6)** | c4/fix-wahl-empfohlen-1222 @ fac4fbf5913 (1 commit sur acc74dfff22) ; base commune c4/banc-h94-rapide-1222 @ 4e45fdcb39f = ceci + c4/sofort-p4-1222 @ f33eeee76ef (relu : exceptions nommées, aucun contrôle affaibli) | aucune clé neuve, aucune migration | Sans clic, l'option montrée est retenue aussi : si elle disparaît, « Die Empfehlung … gibt es so nicht mehr », rien de coché, pas d'« Übernehmen ». Liste « Wer arbeitet » : « weniger als 11 Stunden Ruhe » à la place de « passt », encore possible | 220/220 UTC et Berlin, 4 tests neufs. À l'écran : pas encore, C4-ABNAHME-2 rejoue. Vu à l'écran par lui @a7439f76c5a, 1440 et 390 : fix-ruhe-ersatz (proposition) et fix-wahl-bleibt (option cliquée). Rouge connu de la base : q9-textes-garde, cinq tailles de wirtschaft/Mehrkosten.jsx, chez C4-PLAN-WIRTSCHAFT | aucune |

### La suite pour chaque fenêtre
- A2 | Quality Manager, `c4/qm-1223`, en réception chez ABNAHME-2 | réserve | réserve |
- ABNAHME-2 | rouges de S2 | 44 questions pour quatre profils de plus | verdict de l'ordre 2 |

### Lots prêts, 23.12. au soir
- `c4/direkt-abnahme2-1223` | b8766995a32 | 23.12-07:56 | C4-ABNAHME-2 : h96b, délai de la visite et lecture à moitié faite ; besuch-live à 04:40 | ESSAI | bancs seulement |
- `c4/smart-josan-abnahme-1223` | dd7ca8e5622 | 23.12-20:43 | ABNAHME-2 : phrases claires, essais à la suite et app montée | ESSAI | bancs seulement |

### File des lots, 24.12.
- PAIE, LE PLUS PRESSÉ** : d7450a53be7c32e24047b373571c3588d9f49ffd | c4/paie-decompte-1224 (sur ea76396e8d4, h152 ; le lot 1 de paie le contient aussi et suit) | Les heures décomptées par le Lohn restent payées après une absence reprise ou un Kasten dupliqué, et supprimer la copie n'efface plus les décomptes de la semaine (exemple inventé d'ABNAHME-2 : 2.980,75 € au lieu de 3.045,63 €) | — | `zeitbefund:abrechnung_trotz_abwesenheit_1224` = an et `zeitbefund:abrechnung_folgt_schicht_1224` = an, à allumer avec le lot ; lu en production : 724 jours, 0 personne changée. Retour : retirer les deux clés

### Reprise COORD4
- 5. **Paie, deux défauts de production** (décompte oublié après une absence annulée ou un Kasten dupliqué, +64,88 € dans l'essai) : poser 285419308ed (Z5, par-dessus d7450a53be7). Les deux clés `abrechnung_trotz_abwesenheit_1224` et `abrechnung_folgt_schicht_1224` s'allument ensemble, après le « bon » d'A6, d'ABNAHME-2 et de Z5. Question ouverte pour A6 : absence en cours et décompte le même jour, jamais payé deux fois. En production : 0 décompte, donc personne n'est touché.
- ABNAHME-2 | — | rejouer les deux gestes sur 285419308ed, Krank 362a3403956, mois rouvert |
- Paie** (A6) : pas encore son « bon ». Krank et Schicht du même jour : ABNAHME-2 a vu que les deux sont payés **déjà aujourd'hui, sans les clés** ; le remède est `lohn:krank_tag_antwort_1224` (lot 2, Z4 362a3403956). Urlaub et Schicht du même jour : pas mesuré, à faire avant d'allumer les deux clés. L'ajout de Z5 (285419308ed) lui paraît juste, pas rejoué.
- Paie** (ABNAHME-2) : 285419308ed pas joué, donc pas de « bon ». Vu sur h136 : absence en cours et décompte le même jour, le mois compte les deux (exemple d'essai : 3.098,13 au lieu de 2.980,75). Tranché : une journée n'est jamais payée deux fois ; le total reste celui d'une seule journée et l'écran dit la contradiction au Lohn. Les deux clés du décompte s'allument donc **avec** `lohn:krank_tag_antwort_1224` ou après elle, pas avant. Ce n'est plus une question pour le Chef.

### Reprise COORD2
- En TEST seulement, allumées à 09:58 : `zeitbefund:abrechnung_trotz_abwesenheit_1224` et `zeitbefund:abrechnung_folgt_schicht_1224`. En production : éteintes jusqu'aux trois « bon » (A6, ABNAHME-2, Z5), puis ensemble.

## 6. Les pages et outils qu’elle a laissés (branche `reprise/plan-1217`)
- `docs/plan-1217/compte4/reprise-1224/ABNAHME-2.md` (7 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/ECRANS-ABNAHME-2.md` (5 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/FILE-LOTS-1224.md` (38 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/C4-ABNAHME-2-OHNE-AKTE.md` (3 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/C4-ABNAHME-2-R33-14.md` (4 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/C4-ABNAHME-2-REPRIS-23.md` (5 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/C4-ABNAHME-2-JOSAN-LOHN.md` (3 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/C4-ABNAHME-2-CONGE-PRORATA.md` (2 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/C4-ABNAHME-2-ANCIENS-LOHN.md` (2 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/C4-ABNAHME-2-ANCIENS-PROJEKTE.md` (2 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/CLES-ETEINTES-1223.md` (40 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/C4-ABNAHME-2-KLARE-SAETZE.md` (8 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/C4-ABNAHME-2-LEITWERK-SCHNELL.md` (3 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/C4-ABNAHME-2-QM.md` (2 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/C4-ABNAHME-2-ERSATZ-ERFAEHRT.md` (1 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/C4-ABNAHME-2-SMART.md` (60 Ko)
- `docs/plan-1217/planspiel-direkt-1223/inventaire/ABNAHME-JOSAN-SIEBEN.md` (10 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/C4-ABNAHME-2.md` (34 Ko)
- `docs/plan-1217/compte2/DEFAUTS-H94.md` (68 Ko)
- `docs/plan-1217/compte4/PREUVES-ABNAHME-2-1222.md` (19 Ko)
- `docs/plan-1217/compte2/AUDIT-ZUTEILUNG-1222.md` (51 Ko)
- `docs/plan-1217/compte4/captures/abnahme-2/` : 19 autres fichiers
- `docs/plan-1217/compte4/reprise-1224/abnahme2-outils/monat/` : 13 autres fichiers
- `docs/plan-1217/compte4/reprise-1224/abnahme2-outils/z3/` : 6 autres fichiers
- `docs/plan-1217/compte4/reprise-1224/abnahme2-outils/` : 3 autres fichiers
- `docs/plan-1217/registre/` : 1 autres fichiers
- `docs/plan-1217/planspiel-direkt-1223/prets/` : 1 autres fichiers

