# css:v2_wochenplan_terrain_ergebnis_1221 — Wochenplan/Zeit, Terrain · MA, Ergebnis und Stadt lesbar : klare Rangordnung, gleiche Balken

**Clé** : `read_from["css:v2_wochenplan_terrain_ergebnis_1221"] = "an"` — livrée **AUS**. Client seulement : aucune migration,
aucune écriture, aucune lecture, aucun réseau. STYLE SEUL : `src/modules/v2/ansicht/seiten1221.js` (paquet 3 de `PAKETE`), posé
par `V2Stil` (Teile.jsx) comme les paquets 1 et 2. Lot C2-CSS-PAGES-V2 (compte 2, 21.12.2026), relevé
`docs/plan-1217/compte2/CSS-PAGES-V2-1221.md`.

**Profil** : Büro-Profile mit Wochenplan (Zeit-Band), Zwilling-Steuerung (Ergebniskontrolle), Planspiel/Stadt ; Mitarbeiter
(Terrain · MA, nur die eigene Karte, wie heute). Kein neues Recht, kein Text, kein Lohn, kein Betrag.

**Empfehlung: an**

## Seiten
**Wochenplan · Zeit** (V2WochenplanBand + Zeit-Band), **Terrain · MA** (V2TerrainMa + MA-Optionen), **Ergebnis**
(V2Ergebniskontrolle), **Stadt** (V2StadtSchicht). Portée : sections `.v2e` dont le `data-anker` commence par `v2.zeit`,
`v2.wochenplan`, `v2.terrain.ma`, `v2.ma.optionen`, `v2.ergebnis`, `v2.stadt` (pas `v2.terrain.leitung`, qui est dans la Lage).

## Was die Clé AN ändert (Aussehen ; nichts fällt weg)

| Vorher (relevé 390 / 1280) | AN |
|---|---|
| Zeit : Fakten « Wirkung / Meldung / Eingang » und Listen in 16 px unter Abschnittstiteln von 12 px | Inhalt `var(--fs-sm)`, Kartentitel `var(--fs-lg)` (wie Pakete 1 und 2) |
| Zeit : Abschnittstitel kleben am vorigen Block | Abstand .75rem davor |
| Ergebnis · Lektion : Balken je Zeile unterschiedlich lang (Spalten nach Inhalt) | feste Spalten am Bureau, alle Balken gleich lang, Wert rechtsbündig |
| Abstände zwischen Karten 12 / 14 px | ein Abstand |

Jetons de l'app seulement ; aucune unité px hors 1px ; pas de `<select>` ; `src/styles.js` inchangé.

## Rückweg
**Rückweg** : remettre la clé à « aus » (ou la retirer) : le paquet ne rend plus rien → `V2Stil` et chaque écran identiques à
l'octet (banc ①). Rien n'est écrit en base : aucune donnée, aucun stockage, aucune migration à défaire.

Valeurs par défaut : aucune valeur à poser (style seul ; source : `seiten1221.js`).

## À allumer avec
Les clés d'écran V2 déjà AN en prod. Se pose APRÈS les paquets 1 et 2 (même fichier, même ligne de `V2Stil`).

## Hors CSS (signalé, non touché)
Ergebnis · Wochenkette : « Methode: v2-wochen-1216 (l0/regeln.js wochenPaare + Umfang) · früher: q6-wirkung-1213 » —
identifiants techniques à l'écran (texte du module).

## Fichiers
- `src/modules/v2/ansicht/seiten1221.js` — paquet 3 (`zusatz` : intertitres de Zeit, barres de l'Ergebnis).

## Bancs
- `seiten-1221.test.jsx` (pur) : ① AUS à l'octet pour chaque clé ; ② portée, jetons, unités ; ③ contre-épreuves.
- `seiten-1221-chromium.test.js` : Wochenplan, Terrain · MA, Ergebnis, Stadt à 390 / 1280, clair / sombre ; ② contre-épreuve AUS.
- Captures : `docs/captures/css-v2-1221/p3/`. Données inventées.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Cette clé ne lit, n'affiche ni n'automatise la paie ou les projets.
