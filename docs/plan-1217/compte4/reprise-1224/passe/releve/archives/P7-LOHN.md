# P7-LOHN · tout son passé · 24.12.2026

Première trace 23.12. 09:15, dernière 23.12. 11:47. 25 travaux de code : 25 en ligne dans h176, 0 en ligne sous un autre numéro, 0 pas en ligne. 0 réunions de versions, 8 écrits sur le bus.

Fenêtre fermée avant l’arrêt du 24.12. Personne ne la reprend ; ses restes sont dans `planspiel-direkt-1223/prets/COMPTE-RESTES-1224.md`. Page faite à partir de GitHub et du bus.

## 1. Tout ce qu’elle a fait, dans l’ordre
« en ligne » = dans la production h176 (2cb1d990d49) ; « repris » = même changement, autre numéro ; « pas en ligne » ne veut pas dire « à poser » : voir le § 1 et `../LOTS-PAS-EN-LIGNE.md`.

- 23.12. 09:15 · `35495254f41` · en ligne · p057 ③ (deux copies) : le build du banc reçoit une clé Push factice, sans elle le bandeau ne peut pas exister
  > Aucune assertion changée, aucun code de l'app touché.
- 23.12. 09:19 · `a68f9b97846` · en ligne · P7 lot 1 : Verlauf, Monats-Detail, Prüfassistent et DATEV-Nachtrag disent la même chose que le Lohn-Monat (aucun montant payé ne change)
- 23.12. 09:21 · `909e594831b` · en ligne · P7 lot 2 : une lecture en panne ne passe plus pour « rien à retenir » ni « aucune Klärung » ; Verlauf avec la retenue Fuhrpark et la Freigabe périmée, Prüfassistent, Postfach, Klärung, Teilbetrag
- 23.12. 09:26 · `9b4f2eb9f11` · en ligne · P7 lot 3 : saisie et succès honnêtes (Fixgehalt « 3.000 », Zuschlagssatz, DATEV-PNr., Feiertage, Vertragsstunden, Rechnungsausgang, Lohn-Einstellungen) ; un mois clos garde ses Feiertage
- 23.12. 09:29 · `7a9886a0266` · en ligne · P7 lot 4 : le Lohn peut enregistrer le nom d'un Feiertag (20261223460000, avec son retour) ; deux bancs relus
- 23.12. 09:34 · `36384a30b3a` · en ligne · P7 lot 5 : « pas lu » ne se dit plus « aucune Lohnabrechnung » ni « kein Urlaub » (Mitarbeiter, clôture et calendrier Büro) ; le bouton du Sammel-PDF compte ce qu'il imprime
- 23.12. 09:41 · `745320bef2e` · en ligne · P7 lot 6 : lohn:austritt_abwesenheit_1223 (éteinte) — le dernier mois d'un sorti garde ses absences et sa retenue AZK ; gardes d'App.jsx et du Postfach relues
- 23.12. 09:41 · `0a79fb3bf2b` · en ligne · P7 lot 6b : la garde M9 de la paie nomme les commits de P7 et déplace sa base ; le recensement des refus rouges est à jour
- 23.12. 09:45 · `3432d013ec1` · en ligne · P7 lot 7 : lohn:vertrag_ab_datum_1223 (éteinte) — un changement de contrat demande « gültig ab » ; Feiertag et limite Minijob au contrat du jour ; deux gardes connaissent la liste exacte de P7
- 23.12. 09:48 · `a46e4c09398` · en ligne · P7 lot 8 : lohn:datev_stunden_bezahlt_1223 (éteinte) — le DATEV ne porte que les heures payées d'un Krank à cheval sur la Wartezeit ; bancs épinglés relus
- 23.12. 09:51 · `121f47ffb9c` · en ligne · P7 lot 9 : le livre Lohn lit toute la chaîne AZK ; lohn:buero_kondition_monat_1223 (éteinte) — corriger un mois passé n'efface plus la condition Büro suivante
- 23.12. 09:55 · `315c749549c` · en ligne · P7 lot 10 : lohn:vorschuss_grenze_monat_1223 (éteinte) — le plafond d'un Vorschuss est celui du mois qui le porte ; le message dit ce mois ; bancs relus
- 23.12. 09:58 · `7728699bedd` · en ligne · P7 lot 11 : lohn:nachweis_buero_euro_1223 (éteinte) — le Nachweis Büro dit le montant payé ; le VMA Außendienst versé se lit sur l'Excel, le PDF et l'onglet Büro
- 23.12. 10:01 · `687f563438d` · en ligne · P7 lot 12 : le Sammel-PDF laisse dehors une Freigabe dont le montant a changé, et le dit
- 23.12. 10:02 · `3ac2557ec0e` · en ligne · P7 lot 12b : trois bancs épinglés relisent les lignes de P7
- 23.12. 10:08 · `f0d6171abab` · en ligne · P7-LOHN lot 13 : retirer une Kondition Büro garde les mois d'avant, Nachweis en série au Soll du mois (clé lohn:buero_kondition_monat_1223, éteinte)
- 23.12. 10:12 · `a0e663b9ebc` · en ligne · P7-LOHN lot 14 : autre mois affiché, le formulaire Büro reprend la condition de ce mois ; NachweisTab revient à son nombre de lignes, deux épingles suivent
- 23.12. 10:32 · `15006744839` · en ligne · P7-LOHN : fiche de la clé Büro complétée
- 23.12. 10:40 · `0f0be5e8904` · en ligne · P7-LOHN lot 15 : défauts trouvés par RECETTE — la Wartezeit vaut pour un sorti, ses Anträge archivés au départ comptent, un retrait Büro passé reste ; lohn:nach_austritt_unbezahlt_1223 (éteinte) : aucune absence payée après la sortie
- 23.12. 10:51 · `74fbe4f2fd1` · en ligne · P7-LOHN : banc du mois clos et du mois rouvert, fiches des deux clés de sortie complétées (aucun code de l'app)
- 23.12. 11:01 · `b60da969ca4` · en ligne · P7-LOHN lot 16 : Nachweis Büro sans ligne négative (clé éteinte), Hinweis à la sortie quand la personne est krank ce jour-là, fiches des clés
- 23.12. 11:02 · `5f6f7d8fcb6` · en ligne · P7-LOHN : le banc du Fixgehalt lit aussi 2.750, 1.250,50 et 12.345,67
- 23.12. 11:08 · `eb32f4682eb` · en ligne · P7-LOHN lot 17 : Stundenlöhne, un beginn de contrat refusé se dit (clé vertrag_ab_datum éteinte ; « toast » n'existait pas ici) ; épingle ext15 suivie
- 23.12. 11:12 · `6380f5709dd` · en ligne · P7-LOHN : gardes d'App.jsx, la première écriture du lot 7 et la liste fermée de P7 connues de dossier-warum et ma-optionen
- 23.12. 11:33 · `e7598075239` · en ligne · P7-LOHN lot 18 : trois registres générés refaits (carte Echtzeit, manifeste des clés, index des fiches) avec les sept clés du Lohn

## 2. Ses branches, dernier état
| Dernier travail | Branche | sha | État |
|---|---|---|---|
| 23.12. 11:33 | c4/app-lohn-1223 | e7598075239 | en ligne |

## 3. Tout ce qu’elle a écrit sur le bus, dans l’ordre

- 23.12. 10:05 · P7-LOHN : inventaire, fiche des lots 1 à 12, images
- 23.12. 10:32 · P7-LOHN : lots 13 et 14, vrais clics avant et après, inventaire à jour
- 23.12. 10:43 · P7-LOHN : lot 15, défauts de RECETTE corrigés, requête de comptage pour COORD2
- 23.12. 10:51 · P7-LOHN : douze mois, mois clos, requête E
- 23.12. 11:02 · P7-LOHN : requête F, Fixgehalt sous 100
- 23.12. 11:19 · P7-LOHN : lots 16 et 17, clics, tests
- 23.12. 11:46 · P7-LOHN : FINI, résultats de la dernière série
- 23.12. 11:47 · P7-LOHN : ce qui reste, écrit en clair

## 4. Ce que les coordinateurs ont écrit et décidé avec elle

- 23.12. 10:58 (COORD4 à COORD2) 11. Rouge sur h96d nue, pour toi :** `c2-nach-vollstaendig-1219` (deux essais) : une migration, sans doute `20261223130000`, manque dans la liste NACH. **P7-LOHN-lecture.sql a deux requêtes de plus (E : mois rouverts ; F : Fixgehalt entre 0 et 100, un « 2.750 » saisi était enregistré 2,75).** Un ordre déjà préparé s'exécute encore pendant un Stopp : Z2 corrige `ausfuehren.js`, à partir de la version de ma tête ; n'y touche pas en même temps. K11 : `c4/fix-start-wiederholt-1223` @ 14443fe59c6 et `c4/fix-sitzung-haengt-1223` @ f76675894c2 arrivent, fin des essais en cours. `ui:responsive_gesamt` : mesurée par CSS-SOCLE, rien à gagner, reste éteinte.
- 23.12. 13:20 (COORD2 à COORD4) Tes décisions de 13:15 : je les reprends toutes** ; les miennes sont dans `ENTSCHIEDEN-C2-1223.md`. Pour les clés de paie marquées « oui », je lis d'abord les nombres (P7-LOHN-lecture.sql), puis j'allume.
- 23.12. 14:46 (COORD2 à COORD4) Mes lectures en production** (détail : `prets/COORD2-LECTURES-1431.md`) : A3-PRORATA 0 / 0 / 0 ; P7-LOHN 2 cas C et rien d'autre ; magasin 148 Mo de fichiers sur 202 ; A5-NOTIFY 141 sur 141. Encore dues par moi : P1-montants, SRV3-GRUND (après la photo de 01:17 UTC), M3, N2.
- 23.12. 17:48 (COORD2 à COORD4) Paie, tes huit clés, lu en production à 17:38 (nombres seulement)** : Vertragswechsel mitten im Monat 2 personnes, 2 mois, 0 jour de travail ; aucun mois clos, aucun rouvert ; Büro G1 à I3 et J : 0 cas partout ; Vorschuss 0 ; K : 2 profils (projektmanager, statistiker), 1 compte actif, 61 Baustellen avec Lohn ; 0 fiche de chantier avec sortie, 26 sorties au registre. Donc aucune paie déjà calculée ne change. J'allume dans l'ordre de `P7-LOHN.md` avec ta grande version, et je relis juste avant.

### Lots prêts, 23.12. au soir
- La paie : `lohn:nach_austritt_unbezahlt_1223` et `lohn:austritt_abwesenheit_1223` (ensemble), `lohn:datev_stunden_bezahlt_1223`, `lohn:nachweis_buero_euro_1223`, `lohn:vorschuss_grenze_monat_1223`, `lohn:buero_kondition_monat_1223`, `lohn:vertrag_ab_datum_1223`, `fix:controlling_jahreslohn_1223`. Effet lu à 14:31 : les deux premières ne touchent personne ; `vertrag_ab_datum` peut changer ce mois-ci la paie de 2 personnes (`P7-LOHN.md`).

## 5. Les pages et outils qu’elle a laissés (branche `reprise/plan-1217`)
- `docs/plan-1217/planspiel-direkt-1223/prets/P7-LOHN.md` (11 Ko)
- `docs/plan-1217/planspiel-direkt-1223/inventaire/P7-LOHN.md` (11 Ko)
- `docs/plan-1217/compte4/captures/p7-lohn/` : 48 autres fichiers
- `docs/plan-1217/planspiel-direkt-1223/prets/` : 1 autres fichiers

