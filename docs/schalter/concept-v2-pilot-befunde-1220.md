# concept:v2_pilot_befunde_1220 — V2 · Pilot: echte Zähler der Aussetzen-Prüfung (concept 17.3)

**Profil** : Geschäftsführung und Administrator (Bildschirm „Pilot“, Abschnitt „Ausweitung aussetzen?“, nur lesen) ; alle anderen Profile sehen nichts davon. Kein eigenes Recht.

**Livrée : AUS.** Clé `read_from["concept:v2_pilot_befunde_1220"] = "an"`, client seulement. Lue par `src/modules/v2/ansicht/pilot/pilotDaten.js` (`befundeAn`). L'écran Pilot reste ÉTEINT (aucun écran à allumer) : moteur et banc seulement ; `pilotDaten` n'est appelé que si `concept:v2_vergleich_1219` est AN.

**Rückweg** : clé absente ou ≠ "an" → `pilotDaten` rend exactement la forme d'af681c95c5 (`befunde` absent, aucune clé en plus), sortie identique à l'octet (banc `src/modules/v2/ansicht/pilot/__tests__/pilot-befunde-1220.test.js` ①). Rien n'est écrit : aucune donnée, aucun stockage, aucune migration.

## Ce que la clé AN fait (concept 17.3 : « Suspendre l'extension si… »)

`pilotDaten` remplit `befunde` (et `befundeQuellen`) avec les compteurs tirés des verdicts réels du dernier lauf de recette (`p3AusRecette`, `recette/geprueft.gen.js`), comme la carte « Pilot » du compte 2 :

| Motif de suspension | Cas de recette |
|---|---|
| Eine Anfrage hat zwei Wirkungen erzeugt | R16, R17, R18, R22, R25 |
| Ein vertrauliches Dossier war ohne Recht sichtbar | R30, R31, R32 |
| Eine Simulation hat echte Daten verändert | R33, R34 |
| Geschützte Zuteilung still verschoben ; Pilot erzeugt einen Akt | aucune mesure : « nicht gemessen » |

Un cas sans verdict → le groupe reste « nicht gemessen », jamais 0 ; l'issue n'est donc jamais « weiter » tant que deux motifs ne sont pas mesurés. Source : Recette (Testumgebung), pas du Betrieb.

**Lohn/Projekte** : rien ici ne lit la paie ni les projets. Aucun montant, aucun nom, aucun motif d'absence.

**Empfehlung** : an seulement avec `concept:v2_vergleich_1219` ; indépendante de `concept:v2_pilot_p3_1219` (autre écran).
