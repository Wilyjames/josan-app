# Lohn : les fonctions de calcul justes, pour le Zwilling (A6 → Z4, 23.12.2026)

Règle : personne ne recalcule la paie. On lit, on appelle, on montre. Les noms valent sur `c4/h98-konto-1223`.

| Ce qu'on veut | Fonction à appeler | À ne pas prendre |
|---|---|---|
| Le mois entier (heures, suppléments, Feiertag, Urlaub, Krank, AZK payé, Ausgleich) | `lohn/lohnMonatRezept.js#lohnMonatRechner({ einsaetze, sd, konfig, statusMap, lager })` puis `(monat)`. Par étapes : `monatSchritte1223.js#monatSchritte` + `monatPlatz` | `berechneLohnMonat` avec moins que ses dix entrées : autre montant, sans erreur |
| Les Einsätze qui comptent | `lohnMonatQuelle.js#lohnEinsaetzeAus`, puis `lohnZaehltMarkiert` | les jours du plan bruts |
| Le réglage du mois | `lohnMonatQuelle.js#lohnMonatKonfig` | `state:lohnkonfig` lu tel quel |
| Heures à faire, faites, compte AZK d'une personne | `nachweis.js#nachweisMonat(...).azk`, chaîne : `azkVormonatAuto` | un Soll lu dans le contrat : il change avec l'AZK, la date du contrat et le mois partagé |
| AZK à décider ce mois | `azkAuszahlungMonat.js#azkEntscheidUebersicht` | |
| Retenues et montant versé | `logic.js#mitAbzuegen(res, abzuegeJeMitarbeiter({ antraege, kraftstoff, monat, fuhrpark, sd }))` ; se lit dans `auszahlung` | `brutto - x` écrit à la main |
| Vorschuss : ce qui reste | `antraege/timeline.js#vorschussRest`, `antraege/logic.js#abzugStand` ; retenir : `sonstigeAntraegeRepository.vorschussAbziehen` | |
| Ce qu'on peut encore retenir | `abzugVerfuegbar.js#abzugVerfuegbar` | |
| Kraftstoff | `kraftstoffRepository.lohnabzugBestaetigen` | |
| Mois prêt à fermer ? | `abschluss/logic.js#abschlussPruefung` ; fermer : `abschlussRepository.schliessen` avec `schnappschuss(...)` | |
| Écart d'un mois fermé | `abschluss/logic.js#abweichungZumSchnappschuss` | recalculer un mois fermé et montrer ce chiffre |
| Freigabe | `lohnRepository.freigeben`, tous : `lohnSammelRepository.sammelFreigeben` | écrire `state:lohnfreigabe` |
| DATEV chantier | `logic.js#csvDatev(resA, sd, abschluss, { istFrei })` ; `resA` = après `mitAbzuegen` ; sans Personalnummer : `datevOhnePnr.js#datevOhnePnrListe` | un fichier sans `istFrei` : il paierait des personnes non libérées |
| Paie du Büro (à part) | `buero.js#bueroLohnMonatVoll`, export `bueroCsvDatev` | l'ajouter au mois du chantier : compté deux fois |

## Lu dans `c4/zwilling-lohn-1223` @ 009a8d45492 (lecture seule, rien joué)
- **Bon** : `kette1223/lesen.js` appelle les mêmes fonctions, avec les dix entrées, et ne calcule rien sans ses sources.
- **À ajouter** : une semaine du plan abîmée. L'écran demande avant toute sortie (`planTor.js#planFrueherTor`, `planUngelesen.js#planZeitraumUngelesen(weeks, von, bis)`, `planUngeleseneKw`). La Kette ne le regarde pas : elle montrerait un mois trop petit et pourrait proposer Freigabe, Abschluss ou DATEV dessus. Si `planZeitraumUngelesen` du mois est vrai : `res` reste `null`, et l'écran nomme la semaine.
- **À tester** : les deux clés neuves de `c4/lohn-korrektur-1223` allumées. Elles passent par ces mêmes fonctions, rien à changer chez toi.
