# Interrupteur `read_from["koordination:bericht_kennzahlen"] = "an"` (GF-20 · K23.13b · train 41, C1a)

14.11.2026, M2.a2-durch. Clé proposée à M5 (…y35z). Source : feat/qcm-g1 @25a02790c4 (partie K23.13b seule ; K23.7 = GF-21), réécrite sur le gel 39.
Aucune migration, aucun droit touché. L'écriture existe déjà : `berichtSpeichern` garde `kennzahlen` depuis longtemps, le BerichtLeser les montre. Lecteur : `berichtKennzahlenAn()` (src/modules/koordination/kachelKennzahlen.js, via `schalterAn`), valeur **"an"** ; absent ou autre = AUS.
État : **AUS partout** (aucune entrée). Banc : `src/modules/koordination/__tests__/gf20-bericht-kennzahlen.test.js`.
Lignes d'App.jsx : travail/M4/lignes/T41/GF-20.txt (1 ligne remplacée : `data={data}` à TodoEcke).

## AUS (défaut)
Le formulaire « Bericht an die Leitung » d'aujourd'hui ; rien n'est joint ; aucune lecture Fuhrpark/Material en plus.

## EIN (`"an"`)
Formulaire ouvert seulement : une ligne en lecture seule « 📊 Kennzahlen der Abteilungs-Kachel — gehen automatisch mit: … » montre les chiffres de la tuile de l'Abteilung, qui partent avec le Bericht (`kennzahlen`). Ce qui n'est pas mesuré sur cet écran n'est pas joint (jamais un zéro inventé) : l'argent agrégé de la direction (Lohn de l'année, Gewinn, Betrag Kraftstoff) ne part pas. Sans aucun chiffre : « Keine Kennzahl … es geht keine mit. » Les Schichten suivent la règle de la tuile (prévu sous gf:kachel_nicht_gemessen).

## Contrôle avant allumage
Coin todo, profils einsatzleiter, fuhrpark, verwaltung, lnb à 390 et 1280 : ouvrir « ＋ Bericht », la ligne des chiffres, envoyer ; GF-Cockpit ▸ Berichte : le rapport montre ses Kennzahlen. Profil chefin : pas de ligne de chiffres utile (« es geht keine mit »).

## Allumer (A seul, staging d'abord)
```sql
update public.app_config set value = value || '{"koordination:bericht_kennzahlen": "an"}'::jsonb where key = 'read_from';
```

## Retour
```sql
update public.app_config set value = value - 'koordination:bericht_kennzahlen' where key = 'read_from';
```
