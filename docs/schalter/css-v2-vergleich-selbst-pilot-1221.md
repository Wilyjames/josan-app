# css:v2_vergleich_selbst_pilot_1221 — Vergleich, Selbst und Pilot lesbar : klare Rangordnung, feste Spalten, kompakte Klapp-Karten

**Clé** : `read_from["css:v2_vergleich_selbst_pilot_1221"] = "an"` — livrée **AUS**. Client seulement : aucune migration, aucune
écriture, aucune lecture, aucun réseau. STYLE SEUL : `src/modules/v2/ansicht/seiten1221.js` (paquet 2 de `PAKETE`), posé par
`V2Stil` (Teile.jsx) comme le paquet 1 (`css:v2_krise_szenarien_dossier_1221`). Lot C2-CSS-PAGES-V2 (compte 2, 21.12.2026),
relevé `docs/plan-1217/compte2/CSS-PAGES-V2-1221.md`.

**Profil** : alle Büro-Profile mit Zwilling-Steuerung (Vergleich, Autonomie, Pilot ; Strategie nur Geschäftsführung, wie heute).
Kein neues Recht, kein Text, kein Lohn, kein Betrag.

**Empfehlung: an**

## Seiten
Zwilling-Steuerung · **Vergleich** (V2Vergleich, Choix, Strategie, erste Tranche), **Selbst** (Autonomie : Fälle,
Katalog-Vergleich, Überwachung), **Pilot** (Pilot + Nutzen). Portée : sections `.v2e` dont le `data-anker` commence par
`v2.vergleich`, `v2.choix`, `v2.strategie`, `v2.selbst`, `v2.ueberwachung`, `v2.pilot`, `v2.nutzen`.

## Was die Clé AN ändert (Aussehen ; nichts fällt weg)

| Vorher (relevé 390 / 1280) | AN |
|---|---|
| Kartentitel 13 px, Listen « Sofort anhalten », « Umfang » 16 px | Inhalt `var(--fs-sm)`, Kartentitel `var(--fs-lg)` (wie Paket 1) |
| Vergleich am Telefon : Bezeichnung bricht je Zeile anders, Werte rechtsbündig und zerrissen | zwei feste Spalten (40 % / 60 %), jeder Wert beginnt an derselben Stelle |
| Selbst : zugeklappte Karten mit leerem Raum unter der Zeile ; « · 0 am Server ·  2 … » mit ungleichen Lücken | kompakt ; Zusammenfassung als ein Satz |
| Pilot : « 141 von / 151 » umgebrochen ; h3 in drei Größen | ohne Umbruch, Tabellenziffern ; eine Titelgröße |
| Abstände zwischen Karten 12 bis 28 px | ein Abstand |

Jetons de l'app seulement ; aucune unité px hors 1px ; pas de `<select>` ; `src/styles.js` inchangé.

## Rückweg
**Rückweg** : remettre la clé à « aus » (ou la retirer) : le paquet ne rend plus rien → `V2Stil` et chaque écran identiques à
l'octet (banc ①). Rien n'est écrit en base : aucune donnée, aucun stockage, aucune migration à défaire.

Valeurs par défaut : aucune valeur à poser (style seul ; source : `seiten1221.js`).

## À allumer avec
Les clés d'écran V2 déjà AN en prod. Se pose APRÈS le paquet 1 (même fichier, même ligne de `V2Stil`) ; indépendante de lui à
l'écran (portées disjointes).

## Hors CSS (signalé, non touché)
Pilot · Nutzen : « Stand 6a43136fc0, 2026-12-18 21:50 UTC » — sha de commit et date ISO à l'écran (texte du module Nutzen).

## Fichiers
- `src/modules/v2/ansicht/seiten1221.js` — paquet 2 (`zusatz` : cartes repliées, colonnes du Vergleich au téléphone).
- `src/modules/v2/ansicht/__tests__/seiten-1221-chromium.test.js` — une coupure au trait d'union n'est pas un mot coupé.

## Bancs
- `seiten-1221.test.jsx` (pur) : ① AUS à l'octet pour chaque clé ; ② portée, jetons, unités ; ③ contre-épreuves.
- `seiten-1221-chromium.test.js` : Vergleich, Selbst, Pilot à 390 / 1280, clair / sombre ; ② contre-épreuve AUS.
- Captures : `docs/captures/css-v2-1221/p2/`. Données inventées.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Cette clé ne lit, n'affiche ni n'automatise la paie ou les projets.
