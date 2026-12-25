# Les ordres de la Verwaltung : id et champs (A6, 24.12.2026) — pour l'IA de Wily (S5)

Branche `c4/a6-verwaltung-1224`, sha `652334101d565c60b2b0209c99e06e3b508b8ea0` (base zug39). L'IA rend `{ id, champs }` ; l'app écrit la phrase de la colonne « phrase » et pose la carte. La carte attend toujours le « Ja ». Les droits sont refaits par la carte.

| id | champs | phrase que la carte lit | Rückgängig |
|---|---|---|---|
| `urlaub_entscheiden` | person, von?, tun (ja/nein), grund si nein | Genehmige den Urlaub von P [vom …] · Lehne den Urlaub von P ab: grund | oui |
| `urlaub_entscheiden` (plusieurs) | alle, monat? | Genehmige alle Urlaubsanträge im Januar | oui |
| `antrag_entscheiden` | person, art (tausch, gespraech, sonstige, antrag), tun, grund si nein | Genehmige den Tausch von P · Lehne den Tausch von P ab: grund | oui, retour « in Prüfung » |
| `antrag_nachfragen` | person, art (toutes, Vorschuss compris), frage | Frag P zum Urlaub: Vormittag oder ganzer Tag? | oui |
| `antrag_wieder_pruefen` | person, art | Nimm den Tausch von P wieder in Prüfung | — |
| `urlaub_eintragen` | person(en), von, bis, grund? | Trag Urlaub für P ein, von 11.1. bis 15.1. | oui |
| `krank_eintragen` | person(en), von, bis?, notiz? | Melde P krank von 28.12. bis 30.12.: Zettel kommt noch | oui |
| `urlaub_stornieren` | person, von? | Storniere den Urlaub von P | oui |
| `person_feld` | person, feld (Telefonnummer, Adresse, E-Mail…), wert | Ändere die Telefonnummer von P: 0170 … | oui |
| `nachweis_eintragen` | person, nachweis, gueltigBis (avec l'année) | Trag bei P den Nachweis Erste Hilfe ein, gültig bis 12.11.2029 | oui |
| `psa_ausgabe` | person, sachen (menge, artikel, groesse), tag? | Trag die Ausgabe von Schutzausrüstung für P heute ein: 1 Stiefel Größe 44 | oui (Storno) |
| `psa_bestellen` | person?, sachen | Bestell Schutzausrüstung für P: Hose Größe 48 und Handschuhe | oui |
| `au_erinnern` | person ou alle | Erinnere P an die Krankmeldung vom Arzt | — |
| `gruppe_schreiben` | gruppe (draußen, abgelaufener Nachweis X), text | Schick an alle draußen: Das Büro hat am 4. Januar wieder auf | — |
| `schreiben` | person, art (Arbeitsbescheinigung) | Mach eine Arbeitsbescheinigung für P fertig (texte à copier, rien ne part) | — |
| `resturlaub_excel` | — | Erstell eine Excel-Liste mit dem Resturlaub aller Mitarbeiter | — |
| `urlaubskonto` | person, jahr?, feld, tage | déjà en ligne | oui |
| `vertragsart`, `wochenstunden` | person, wert, ab | déjà en ligne | oui |

Vorschuss (oui et non) : `vorschuss-ja`, `vorschuss-nein` d'A5 (geldLohnA5.js). Rückgabe de PSA : passée au Material.

Règle du Chef, dans toutes les cartes : Wily exécute la Genehmigung seulement si celui qui a le droit de décider dit « Ja ». Sans ce droit, rien n'est approuvé, et la demande part chez celui qui décide.

## 25.12. : treize ordres de plus (branche `c4/a6-loesen-verwaltung-1224`)

Portes sans ordre pour Wily : 181 → 160 environ (`gesten-karte.mjs`). Tous attendent le « Ja ».

| id | phrase que la carte lit | Rückgängig |
|---|---|---|
| `nachweis_pruefen` | Markier den Nachweis X von P als geprüft / ungültig: grund / unklar: grund | oui (« unklar », comme dans le Zwilling) |
| `verwaltung_loeschen` | Lösch den Nachweis X von P / den Artikel / die Bestellung / die Kosten / den Dokumenttyp …: grund | oui |
| `verwaltung_zurueckholen` | Hol … aus dem Papierkorb: grund | oui |
| `psa_artikel_neu` | Leg einen Artikel für Schutzausrüstung an: Helm, Größe M, Bestand 10, Mindestbestand 4 | oui |
| `psa_bestand` | Setz den Bestand / Mindestbestand von Helm auf 12 | oui |
| `psa_geliefert` | Trag die Bestellung Helm als geliefert ein · Storniere die Lieferung der Bestellung Helm: grund | oui |
| `kosten_neu` | Trag Kosten ein: Miete Büro 250 €, am 12.12. [für Baustelle] | oui |
| `dokumenttyp_neu` | Leg einen Dokumenttyp an: Kranschein | oui |
| `dokument_pflicht` | Mach X [nicht mehr] zur Pflicht (la carte dit à combien de personnes le papier manque) | oui |
| `einsatz_freigeben` | Gib P für den Urlaub frei · Lehne die Freigabe von P ab: grund (Einsatzleitung seule) | oui |
| `funktion_aendern` | Trag bei P die Funktion SA ein · Nimm P die Funktion SA weg: grund | oui |
| `checkin_korrigieren` | Korrigier den Check-in von P am 23.12. auf 6:00: grund (qui a le droit « Durchführung ») | oui |
| `urlaub_aenderung` | Genehmige die Urlaubsänderung von P · Lehne … ab: grund | non, la carte le dit avant le « Ja » |

Un papier de santé ne se prüft, ne se löscht et ne se holt jamais par Wily : la carte renvoie à l'écran, sans date. Sans motif, rien ne se supprime.
Reste volontairement à l'écran : endgültig löschen, medizinisch öffnen, Personalakte trennen. Tausch umsetzen : l'ordre du plan « Tausche … » le fait déjà.

## À décider par le Chef
- « bei wem läuft die g25 ab », « wann war X beim Betriebsarzt » : l'examen voulait la date. Une garde existante l'interdit à Wily dans tous les profils (ni nom, ni date d'un examen médical) ; je l'ai gardée. Wily dit où la date se lit (Dokumente & Scheine).
- « X, wie oft krank » : l'examen voulait un nombre ; S1 a choisi « sage ich nicht ». Rien changé.
