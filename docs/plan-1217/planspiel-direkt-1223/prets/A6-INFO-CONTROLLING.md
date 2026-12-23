# A6-LEITUNG · lot 7 : les trois décisions de COORD4, puis INFO-STANDARD pour Controlling, Statistik, Kosten et la loupe

Branche `c4/app-a6-leitung-1223` @ **6f08ced6477**, base `6e4abeff5d9` (tête de réunion). Aucune migration. Aucun calcul, aucun montant changé.

## Sans clé (erreurs certaines)
| Où | Avant | Maintenant |
|---|---|---|
| DATEV Buchungsstapel | les dépenses sans compte n'étaient dites qu'après l'export | la phrase est là avant et après : « 23 Ausgaben ohne DATEV-Konto, nicht in der Datei », avec la liste exacte et « Konto wählen ». Un mot de la maison (« Material ») reçoit une ligne vide dans les réglages : aucun compte inventé |
| Lohn-Grundlage, CSV et DATEV | rien sur les personnes non libérées | question avant : « 17 Personen sind noch nicht freigegeben », avec les noms. La CSV porte une dernière colonne « Freigegeben » (ja, nein, unbekannt si la lecture tombe). Fichier DATEV et montants inchangés |
| Lohn-Grundlage, papier | en portrait, toutes les colonnes de nombres perdues | en paysage, tout est lisible |
| Kosten-Inventar vers 1024 | 804 de large dans 644 : « Ergebnis » et « Betrag » sortaient du cadre ; bouton figé à 44 pour trois lignes | tout tient dans le cadre, mesuré à 390, 821, 1024, 1230, 1280, 1440 |
| Rentabilität, alarme | « 656 Schichten geleistet », dont 24 seulement planifiées | « geleistet oder geplant » |
| Loupe | Akten ou Dokumente tombés = « Nichts gefunden. » ; liste coupée à 50 sans un mot | les deux sont dits ; une source interdite au profil n'est pas nommée |

`.jw-wert` : les libellés passaient déjà à la ligne (lot de CSS-BUERO). Il restait la hauteur et les colonnes, corrigées ici. `ui:responsive_gesamt` reste éteinte.

## Avec clé, éteintes (fiches dans `docs/schalter/`)
- `controlling:info_standard_1223` : « Was jetzt zählt » sur Rentabilität, Monat & Statistik, Kosten & Erlöse ; deux phrases sur Kosten-Zuordnung.
- `suche:info_standard_1223` : le nombre de résultats et leur sorte.

## Preuve du § 6 (monde inventé, app montée)
1. **Sept réponses par ligne** (Was, Wen/wie viele, Seit wann, Warum, Folge, Was tun/wer, Woher). Lignes choisies par moi, pas tirées au sort.

| Avant | réponses | Maintenant | réponses |
|---|---|---|---|
| Musterstadt Gbf ist rot, aber es gibt keine offene Entscheidung dazu | 2 | 3 Baustellen rot, noch nichts entschieden | 6 (début du Minus : non mesuré, et c'est écrit) |
| Musterstadt Gbf: 1,00 € Erlöse noch nicht gesichert | 2 | 3,00 € fakturiert, noch nicht bezahlt | 7 |
| Testdorf BÜ: Datenqualität 35 % … | 3 | 3 Baustellen ohne Rechnung | 7 |
| 656 Schichten geleistet, aber ohne LN/Rechnung | 3 | même ligne que ci-dessus | |
| 12 Schichten nicht bestätigt (dans « Datenqualität ») | 2 | 6 von 1417 Schichten nicht bestätigt (jusqu'à aujourd'hui) | 7 |
| Kraftstoff geschätzt, keine echten Belege | 2 | Kraftstoff bei 6 Baustellen nur geschätzt | 6 (la date de début n'est que la période) |
| unterkunft · 0,15 €, 2 Buchungen … sicher doppelt | 3 | 3 Kostenposten mehrfach gebucht, davon 3 sicher | 7 |
| 251 Einsätze (+24 noch nicht konstatiert) | 1 | 4 von 204 Einsätzen bis heute nicht bestätigt | 7 |
| 72 von 251 Einsätzen haben noch keine Ist-Zeit | 2 | 21 von 200 Einsätzen ohne bestätigte Ist-Zeit | 7 |
| 27 Wocheneinsätze ohne Zahlungseingang | 1 | 23 von 27 Wocheneinsätzen ohne Rechnungs-Nummer | 7 |

   15 lignes d'alarme deviennent 6 cas, dont 5 visibles.
2. **Nombre = liste** : égal pour les huit cas ouverts (3, 3, 3, 3, 2, 4, 21, 23). 632 geleistet + 24 geplant = les 656 d'avant.
3. **Clics** depuis Rentabilität : ouvrir « Schichten bestätigen » demande un clic ; « Rechnung zuordnen » un clic, comme avant par l'onglet.
4. **Images** : `prets/bilder-A6-INFO/` (1440 et 390).
5. **Ouverture**, clé éteinte puis allumée (ms, 2e et 3e fois) : Rentabilität 832/827 puis 841/839 ; Monat 421/424 puis 431/446 ; Eingegangen 1195/1216 puis 1206/1425 ; Kosten-Zuordnung 884/904 puis 898/1089. Trois mesures par écran : trop peu pour conclure sur les écarts.

## Limites
- La page Wirtschaft et les panneaux « Zwilling » ne sont pas changés. Rentabilität : le Zwilling compte jusqu'à aujourd'hui, le tableau compte aussi les Schichten planifiées, donc deux montants pour une Baustelle (-15.950 et -16.895). Chacun dit sa période, mais c'est difficile à lire.
- La feuille Lohn-Grundlage imprime aussi toute la file « Lohn-Freigabe » (11 pages dans le monde inventé).

## Tests
Série de 2.610 fichiers : 2.316 joués, 294 exclus par les deux listes officielles (serveur, PGlite). Elle a tourné sur `2b3475f661e` ; les corrections d'après ont été rejouées par leurs bancs, pas par toute la série.
- 44 fichiers rouges, rejoués ensemble puis sur la base seule. Six essais étaient à moi (quatre fichiers), corrigés et rejoués : 177 verts.
- Tous les autres rouges restants le sont aussi sur la base `6e4abeff5d9` (37 lignes FAIL là-bas).
- Un rouge venait du lot 5, passé sans être vu : l'Excel de paie a une autre empreinte depuis la mise en page d'impression. Sans cette seule ligne, l'ancienne empreinte revient dans les deux fuseaux : aucune cellule ne change. Empreinte mise à jour, raison écrite dans le banc.
- La liste du CSS critique est renouvelée (`scripts/lib/css-kritisch-1221.gen.json`) : à renouveler aussi après la réunion si la feuille y change encore.

Pas joué : Safari, un vrai téléphone, une vraie imprimante, les 294 fichiers exclus.
