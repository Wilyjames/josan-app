# Les 17 lignes à nommer à la main, nommées

K3, 13.10.2026. Les dix-sept que mon oracle ne pouvait pas trancher et qu'aucun instrument ne nommait. Lues une par une. Une seule des dix-sept est non jugeable avant le rejeu du banc.

## Les dix-sept, par ce qu'il faut faire

**Trois sont une correction d'attendu pure, et la plus petite est un TIRET.**

- `fahrgemeinschaftenRepository.mitfahrtAbsagen`, 06.12 : l'attendu dit « Grund ist Pflicht **-** eine Absage wird nie stumm ausgesprochen. » et l'app dit « Grund ist Pflicht **—** … ». **Le même texte, au tiret près** : l'attendu porte un trait d'union là où l'app écrit un cadratin.
- `lnRepository.entfernen`, 14.12 : l'attendu est « Grund ist Pflicht (src/modules/ln/repository.js:294) ». L'app dit « Grund ist Pflicht ». La référence de source a été collée **dans** le texte attendu.
- `bueroRepository.eintragen`, 27.11 : l'attendu est en prose française, « le mois d'octobre est clos : la saisie est refusée et le motif nommé », et l'app dit « Büro-Monat 2026-10 ist geschlossen. » Même garde, même mois, autre langue.

**Deux sont des plantages de porte**, déjà comptés parmi les quatorze : `unterkunftRepository.belegen` le 01.12 et le 02.12 rendent « Cannot destructure property 'maId' of 'undefined' ». La porte a été appelée sans son argument ; aucune garde n'a parlé.

**Quatre font la MÊME erreur de montage, et c'est une règle réutilisable.** Les quatre attendent le verrou de lecture seule (`MA_ANSICHT_SPERRWORT`, « Nur-Ansicht, im Namen des Mitarbeiters wird hier nichts gespeichert ») et les quatre obtiennent un refus de champ manquant arrivé avant : `zeitbefundRepository.istSetzen` obtient « Ist-Zeiten gehören zu einer Schicht », `fuhrparkRepository.panneMelden` obtient « Fahrzeug wählen », `materialRepository.nichtErhaltenMelden` obtient « Ohne Ausrüstung kann nichts als nicht erhalten gemeldet werden », `sonstigeAntraegeRepository.antragStellen` obtient « Art wählen ». **Le verrou de lecture seule siège APRÈS la validation d'entrée** : pour l'éprouver, l'entrée doit être complète. Quatre portes, quatre jours, un seul malentendu.

**Six attendent le verrou du mois et obtiennent « il n'y a rien à faire ».** `kraftstoffRepository.lohnabzugVorschlagen` obtient « Keine offene Differenz », `verwaltungRepository.uebertragVerfallAufheben` « Für dieses Jahr ist kein Verfall gebucht », `dokumentEndgueltigLoeschen` « Erst entfernen, dann endgültig löschen », `dokumentWiederherstellen` « Dokument ist nicht entfernt », `todoRepository.aufgabeErinnerungenZuruecknehmen` « Für diese Aufgabe steht keine Erinnerung offen », et `zeitbefundRepository.istSetzen` le 03.12 « ohne Schicht gibt es keine Stunden ». L'objet sur lequel le verrou devait mordre n'existe pas. **Cinq de ces six portent en plus un trou de patron** `{monat}` ou `{k}` : elles demandent donc deux correctifs, le montage et l'interpolation.

**Une est un refus de champ arrivé avant la garde de collision** : `verwaltungRepository.kostenSpeichern` attend « version périmée : la collision est nommée » et obtient « Kategorie wählen ».

**Une est deux codes différents**, et c'est la seule non jugeable avant le rejeu : `dokumentregisterRepository.ficheZuruecknehmen` attend le code `ohne_wurzel` et obtient `ohne_grund`. Le motif manquait, donc la garde de la racine n'a pas été atteinte.

## La trouvaille, mesurée sur les 424 entières : neuf lignes rouges pour la typographie

En vérifiant le tiret de la ligne 13, j'ai normalisé les tirets de toute longueur, les espaces, les guillemets et les références de source collées, puis comparé attendu et obtenu sur les 424.

**Quatre lignes sont IDENTIQUES après cette normalisation**, et cinq de plus ont un texte contenu dans l'autre, soit **neuf lignes** où la garde est la bonne, le message est le bon, et la comparaison échoue sur un caractère ou une annotation. Trois des quatre identiques sont un trait d'union contre un cadratin ; la quatrième est une référence de source dans l'attendu. Les quatre portes : `lohnRepository.freigabeZuruecknehmen`, `sonstigeAntraegeRepository.checkinKorrigieren`, `fahrgemeinschaftenRepository.mitfahrtAbsagen`, `lnRepository.entfernen`.

**Le remède est une décision et pas un correctif**, et elle n'est pas à moi : soit le comparateur normalise les tirets, les espaces et les annotations avant de comparer, et ces neuf tombent d'un coup sans que personne n'écrive un attendu ; soit les neuf attendus se corrigent un par un. La première ferme neuf lignes en une ligne de code et en fermerait d'autres à l'avenir ; la seconde laisse le juge sévère au caractère. Je mesure, je ne tranche pas.
