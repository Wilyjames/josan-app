# ABNAHME-2 : résultats de la nouvelle fenêtre, 24.12.2026 (session du compte de COORD, dès 11:41)

Essai réuni : h176 (2cb1d990d49) + 285419308ed + 7b48407b725, seuls conflits les deux registres engendrés. App construite, données inventées, clés = `passation-coord2/listes/cles.tsv` moins les six éteintes depuis. Montants de Linus : mois sans rien de faux = 2.980,75 € (un jour décompté à 6 h), 2.915,88 € (deux jours).

## 1. Les deux clés du décompte : BON
| Geste | Clés éteintes (= production) | Les deux clés |
|---|---|---|
| Krank posé puis repris | 3.045,63 €, faux | 2.980,75 € |
| Kasten placé avant dupliqué | 3.045,63 €, faux | 2.915,88 €, ne bouge pas |
| Copie supprimée | - | 7 décomptes gardés |
| « Letzten Schritt zurücknehmen » deux fois (16 et 17 en Krank) | 3.045,63 €, faux | 2.915,88 € |

## 2. `lohn:krank_tag_antwort_1224`, cinq cas à l'écran : montants BON
| Cas (18.11.) | Sans Krank | Krank sans réponse | Après la réponse |
|---|---|---|---|
| Hat gearbeitet | 2.760,00 | 2.832,00 | 2.760,00 |
| Hat nicht gearbeitet | 2.760,00 | 2.832,00 | 2.760,00 (Krank payé, Schicht non) |
| Krank gegangen, Ist 2 h | 2.648,00 | 2.776,00 | 2.648,00 (2 h + 6 h) |
| Krank gegangen, sans Ist-Zeit | 2.648,00 | 2.776,00 | 2.776,00, l'écran dit qu'il manque l'Ist-Zeit, mois bloqué |
| Nachtschicht, Ist 3 h, Krank dès le lendemain | 2.536,00 | 2.664,00 | 2.664,00 (3 h + 5 h, plus le jour Krank du 19 ; la Schicht du 19 attend encore sa réponse) |

Avec un jour décompté à 6 h : « Hat gearbeitet » 2.915,88 € ; « krank gegangen » 2.950,88 € (6 h + 2 h). À 360 px : trois boutons entiers, rien ne déborde.

## 3. PAS BON : deux points
1. **Payé deux fois tant que personne n'a répondu**, même avec les trois clés : Linus 3.085,75 € au lieu de 2.980,75 € (production : 3.098,13 €). C'est écrit ainsi dans la fiche ; ce n'est pas ce que COORD4 a tranché. Point bloquant au Prüfassistent, mais « Trotzdem schließen » existe (pas joué).
2. **Le chemin vers la question** : « Abwesend und trotzdem Stunden » ouvre la semaine EN COURS (KW 52) au lieu de novembre (`lohn/pruefassistent.js:340`, but sans weekTag) ; et dans la bonne semaine l'écran dit « Nichts offen » : la question ne se voit qu'après « Alle » (`DurchfuehrungBoard.jsx:104`, le filtre ne garde que les constats « offen »).

## 4. Lot 1 d'A6, a07f4e972b5, étapes 01 à 13
**Clés éteintes : VERT**, montants d'aujourd'hui. **Six clés allumées : BON.**
| Geste | Éteintes | Allumées |
|---|---|---|
| Vorschuss 300 € | 2.520 → 2.220 € | pareil |
| Clôture de novembre | 35.287,88 € (Linus 3.045,63, faux) | 35.158,13 € (Linus 2.915,88) |
| Nachtrag après clôture (17.11., 6 h → 7 h) | décembre ne porte rien | novembre et décembre +17,50 € |
| Rouvrir, « Ja », refermer | pas de question | décembre garde +17,50 € |
| Rouvrir, « Nein », refermer | pas de question | décembre ne porte rien |
| Deux personnes du même nom, décompte de 6 h pour la 1re | les deux perdent 60 € | seule la 1re change |

Texte à corriger : après un Nachtrag, la ligne Brutto dit « Der Folgemonat gleicht den Unterschied aus », la ligne Auszahlung dit « Bitte erklären oder Monat neu abschließen », pour la même somme.

Aussi BON avec les deux clés du décompte : Urlaub posé sur un jour décompté (2.980,75 € avant, pendant, après), ligne du Kasten déplacée. « Kasten déplacé d'un jour » n'existe pas comme geste ; mardi dupliqué sur samedi : montant inchangé, écriture de la copie pas contrôlée.

## 5. Z3 @ 3b4f9b9fa2b : BON à l'écran (360 px, sa série d'essais n'est pas rejouée ici)
Une seule décision à deux ; « Offenen Rest prüfen » chez la 2e personne ; « Offene Schritte neu prüfen » chez la 1re ; « Rückgängig » ; « wartet auf Netz ». Pareil en production, donc pas de ce lot : après « Alles erledigt: 5 Schritte », le cas du TÜV expiré reste « dringend ».

## 6. Z4 75953e7038e (fb87548a0d0 dedans), et zug5 @ 2c6dc1646e3 avec les trois clés
| Linus | Montant |
|---|---|
| Krank le même jour qu'un décompte de 6 h, sans réponse | 2.980,75 € (clés éteintes : 3.098,13 €) |
| Deux jours décomptés, Krank sans réponse | 2.915,88 € |
| « Hat gearbeitet » | 2.915,88 € |
| « Krank gegangen » | 2.950,88 € |

Sans réponse, les cinq cas valent le montant d'avant le Krank ; la question se voit dans « Nur offene », 6 sur 6, à 1440 et 360 px.

**PAS BON : ne pas allumer `lohn:krank_tag_antwort_1224` avant ces deux corrections (Z4).**
1. **Ouvrir le Wochenplan défait la réponse.** Répondu (2.788,00 €, juste), puis l'Einsatzleitung ouvre `/plan/kw47-2026` : la Schicht passe à « noch unsicher », un Planungs-Fall naît, la personne tombe à 2.760,00 € (Krank entier, Schicht non payée). `bestaetigung/absenz.js`, `abwesenheitsKonflikte` ne connaît pas la réponse. Essai : `abnahme2-outils/krank/11.js`.
2. **« ✓ abschlussbereit » avec une question ouverte**, et le mois se ferme vraiment (15 sur 15, sans avertissement). `lohn/logic.js`, lignes 427 et 607 : le jour en question compte 0 heure, une personne sans autre absence est sautée avant `katTage`. Essai d'un Krank de trois jours : alerte ; d'un seul jour : aucune. Avec `&& !(kats || []).some((x) => x && x.krankFrage)` dans la condition, l'alerte revient et le Brutto ne bouge pas.

Les deux clés du décompte restent BON : aucun des deux défauts ne vient d'elles.

## 7. Autres points demandés par COORD
- « Als entschieden markieren » (Unbestätigt, Planungs-Fälle) : BON, Geschäftsführung, 1440 et 360 px. Le Teamleiter voit les cas, sans bouton.
- Stammdaten « Zu den Konditionen » : BON, Teamleiter à 1440 et 360 px (au téléphone, ouvrir « Regeln » d'abord), Geschäftsführung à 1440.
- Teamleiter sur Lohn (automatisch) : PAS BON, le bandeau dit que les montants par personne ne sont pas montrés, or il les voit tous, Grundlohn compris. Vu sur le banc, pas contrôlé en production.

## 8. Clé par clé, zug11 @ 80dd03f9558 (lot 1 final b34fadc1159 dedans), clé Krank éteinte
| Clé | Verdict | Preuve |
|---|---|---|
| `zeitbefund:abrechnung_trotz_abwesenheit_1224` | BON | 2.980,75 € (éteinte 3.098,13 €), joué sur zug5 et lot 1 |
| `zeitbefund:abrechnung_folgt_schicht_1224` | BON | Kasten dupliqué puis copie supprimée : 2.915,88 € |
| `zeitbefund:abrechnung_homonym_1224` | BON | la bonne Alba 2.728 €, l'autre 2.788 € |
| `abwesenheit:nach_maid_1224` | BON | éteinte, l'autre personne tombe à 2.632 € ; allumée, 2.788 € |
| `lohn:nachtrag_ausgleich_1224` | BON | décembre +17,50 € |
| `lohn:schon_ausgezahlt_frage_1224` | BON | « Nein » sur zug11 ; « Ja » sur a07f4e972b5 seulement |
| `lohn:krank_tag_antwort_1224` | PAS BON | section 6 |

Clôture : 35.314,13 / 35.158,13 € (zug5 avec trois clés, zug11 avec six). Après un Nachtrag, Brutto et Auszahlung disent maintenant la même phrase.

## 9. Retenues après clôture, Kraftstoff : BON (lot 1 a07f4e972b5)
- Vorschuss de 120 € déduit après la clôture : tombe en décembre (2.216 → 2.096 €), aussi sur zug5 ; repris : 2.216 €. Novembre ne bouge pas.
- Reprendre une retenue de novembre fermé : refusé avec une phrase claire, rien n'est écrit.
- Kraftstoff : 40 € pour novembre fermé reportés en décembre ; avec 25 € de plus, 2.304 → 2.239 € ; un repris, 2.264 €.

## 10. Reste
- La clé Krank avec le sha corrigé de Z4 : `krank/11.js`, clôture avec une question ouverte, lien du point vers la bonne semaine, « Trotzdem schließen ».
- Tour des écrans fini (`rollen/rundgang.js`, zug11 @ 80dd03f9558, clés de production) : 353 ouvertures, cinq profils, 1440 et 360 px (Verwaltung à 360 seulement). Aucun plantage, aucune page vide, rien ne déborde à 360. « Konten nicht gelesen (HTTP 404) » : le banc n'a pas ce service, pas de conclusion. Chaque écran est ouvert, pas ses gestes.
- Lot 2 de la paie quand A6 le donne.
- Homonymes dans la Zeiterfassung : lignes identiques, on ne voit pas laquelle on décompte (aucun montant faux).

**Piège du banc** : renommer le dossier d'un banc ouvert ne le ferme pas, il continue d'écrire au même endroit. Le fermer avec `ENDE`, puis prendre un nom neuf.

Outils : `start.sh` ouvre le banc, `seq.sh` joue les étapes à la suite, `krank/` les cinq cas. Trois bancs à la fois au plus, jamais avec un build (mémoire).

---

# ABNAHME-2 (compte 4) : reprise, 24.12.2026, 09 h 10 UTC

## Mission
Testeur indépendant, créé par COORD4. Je regarde l'app montée et je dis BON ou non. Je ne corrige pas le moteur, je ne déploie pas, je n'allume aucune clé réelle.

## Branche
- `c4/h99-stamm-wie-vorher-1224` @ `89c0741092a`, poussée, finie : Stammdaten comme le 22.12. au bureau, par sections au téléphone (clé `stammdaten:wie_vorher_1224`, éteinte).
- Aucun autre code. Les scripts du banc : `abnahme2-outils/` à côté de cette page.

## Verdict sur la paie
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

## Chemins à corriger (aucun montant)
1 à 3 confiés à MA-TELEFON, qui a le détail ; 4 et 5 envoyés à A6.
1. « Einzelne in der Zeiterfassung entscheiden » ouvre en haut ; les cas ouverts sont ~5.000 px plus bas.
2. Minutes : le bouton reste gris tant qu'on ne quitte pas le champ ; la proposition n'est pas préremplie.
3. « Abwesend und trotzdem Stunden » n'ouvre ni le bon mois ni la bonne personne.
4. Teamleiter sur /lohnauto (lecture voulue) : le bandeau dit que les montants ne sont pas montrés, or ils le sont.
5. Mois payé puis rouvert : « Export für DATEV » et « Auszahlung » restent « Fertig ».

## Non fait
- Lot 1, clés allumées, étapes 08 à 13.
- Homonymes (`zeitbefund:abrechnung_homonym_1224`), `abwesenheit:nach_maid_1224`, Kraftstoffabzug : jamais joués.
- Z3 `c457ba53f02` (c4/h98-lohn-entscheidungen-1223) : trois corrections à rejouer. 1. panne après la 1re personne, puis « Offenen Rest prüfen » chez la 2e ; 2. « Offene Schritte neu prüfen » ; 3. « Rückgängig ». Nouveau : sans réseau, « wartet auf Netz ».
- Z4 `784f51a06ff` (c4/h98-krank-gearbeitet-1224, clé `lohn:krank_tag_antwort_1224`) : cinq cas à l'écran, 360 et bureau.
- Lots posés ce matin (h109, h110, h111, h120, la Lage) : rien d'autre cassé ? Verdict lot par lot, à COORD2 et COORD4.

## Prochain pas exact
1. Arbre au sha à jouer, `node_modules` présent ; construire avec `appBauen({dist})` de `scripts/planspiel-abnahme-1222/bank.mjs`.
2. Carte de production (tsv, clé puis valeur) plus les six clés neuves à `an`.
3. Dans `lauf.sh` et `m.sh`, remplacer `S` et le chemin d'`offener-stand.mjs`, puis `lauf.sh <dossier> <arbre> <dist> <carte>`. Il joue `monat/01` à `13` et écrit `out-N.txt` et `tab-*.txt`.
4. Comparer 08 à 13 au tableau plus haut. Attendu : 2.915,88 € pour Linus avant le Nachtrag (deux jours à 6 h).

## Pièges
- `12.js` répond « Ja » à « Wurde dieser Monat schon ausgezahlt? » ; jamais vu fonctionner, la clé était éteinte.
- Avec les clés, le 17.11 est déjà à 6 h : le Nachtrag de `11.js` (encore 360) ne changera rien. Mettre 420.
- Nachtrag : profil chefin, bouton `ze-abr-nachtrag`, pas « Stunden abrechnen ».
- L'Einsatzleiter ne peut pas supprimer un Kasten portant des LN : refus voulu. Supprimer en Administrator.
- Dans la grille, `wochenplan.zeile` n'est que le titre ; les boutons sont à côté.
- Éteintes en production sur ordre du Chef, ne pas rallumer : `css:info_unten_1223`, `seite:ein_block_1224`, `planung:kasten_fluss_1121`.

## J'attends
Rien de personne. A6 attend le résultat du lot 1 clés allumées ; Z3 et Z4 attendent leur recette ; COORD2 attend le verdict sur la paie d7450a53be7 / 285419308ed, qui n'existe pas encore.

## À faire en premier (demandes de COORD4, 08 h 40 à 09 h 01 UTC, lues après l'arrêt, NON FAITES)
1. **`c4/paie-decompte-grenzfaelle-1224` @ 285419308ed** (remplace d7450a53be7), ses deux clés allumées : `monat/01` à `07`. Le décompte doit rester à 6 h, 2.980,75 €. COORD2 attend « Bon » ou le défaut pour la production ; répondre aussi à COORD4.
2. Même sha : absence **encore en cours** et décompte le même jour, le mois compte-t-il la journée deux fois ? Vu sur h136 (clés du matin, décompte 6 h) : 9 h de travail plus 1 jour Krank de 140,00 €, moins 87,50 € retenus par l'AZK, soit 3.098,13 € au lieu de 2.980,75 €. À relire avec les clés.
3. En plus : « Letzten Schritt zurücknehmen » deux fois ; Kasten déplacé d'un jour. Toujours 6 h.
4. Ensuite Z4 784f51a06ff à l'écran, puis la correction après clôture.
