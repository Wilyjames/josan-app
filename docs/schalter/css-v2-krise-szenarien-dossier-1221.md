# css:v2_krise_szenarien_dossier_1221 — Szenarien, Krise, Dossier und Ziele lesbar : klare Rangordnung, gleiche Abstände, nichts gequetscht

**Clé** : `read_from["css:v2_krise_szenarien_dossier_1221"] = "an"` — livrée **AUS**. Client seulement : aucune migration, aucune
écriture, aucune lecture, aucun réseau. STYLE SEUL : `src/modules/v2/ansicht/seiten1221.js` (`PAKETE`, `regelnFuer`,
`seitenDazu`), posé par `V2Stil` (Teile.jsx) après `ohneDazu`, comme `css:v2_feinschliff_1219`. Lot C2-CSS-PAGES-V2 (compte 2,
21.12.2026), paquet 1 du relevé `docs/plan-1217/compte2/CSS-PAGES-V2-1221.md` (le Chef : les pages V2 sont « horribles » ;
la Lage et « Heute zuerst » sont déjà refaites, `css:v2_lage_seite_1221`, `css:v2_mz_heute_1221`).

**Profil** : alle Büro-Profile mit Zwilling-Steuerung (Geschäftsführung, Administrator, Einsatzleitung, Disposition …) und das
Dossier aus Lage/Wochenplan. Kein neues Recht, kein Text, kein Lohn, kein Betrag.

**Empfehlung: an**

## Seiten
Zwilling-Steuerung · **Szenarien** (V2Szenarien + **Krise** : Krise 16:40, Verlauf des Dossiers, Belastungsprobe,
Machbarkeitsnachweis, Fristen und Fragilität), **Dossier** (« Was wäre, wenn? »), **Ziele** (V2Steuerung). Portée : les sections
`.v2e` dont le `data-anker` commence par `v2.szenarien`, `v2.krise`, `v2.nachweis`, `v2.fristen`, `v2.dossier`, `v2.steuerung`,
`v2.modi`. Jamais la Lage, Mein Zwilling, le Planspiel ni l'app MA.

## Was die Clé AN ändert (Aussehen ; nichts fällt weg)

| Vorher (relevé 390 / 1280) | AN |
|---|---|
| Kartentitel 13 px, Inhalt und Listen 16 px (Rangordnung verkehrt) | Inhalt `var(--fs-sm)`, Kartentitel `var(--fs-lg)`, Untertitel `var(--fs-md)` |
| Listen ohne festen Einzug / Abstand | Einzug 1.125rem, Abstand .25rem |
| « Verdikte im Einzelnen » größer als der Kartentitel | `var(--fs-sm)` |
| Ergebnis-Satz (« 1 Posten fehlt … ») | `var(--fs-lg)` — bleibt die stärkste Zeile der Karte |
| Abstände zwischen Karten 12 bis 28 px (Rand der « neu »-Marke ohne Marke) | ein Abstand, der von `.v2e` |
| Verlauf des Dossiers am Telefon : drei Spalten von 54–77 px, Text Wort für Wort | am Telefon untereinander (Was · Verantwortlich · Knopf) ; am Bureau feste erste Spalte |
| Zeilen « Bezeichnung / Wert » : Bezeichnung bricht neben kurzem Wert | Raster, Wert höchstens 55 % |
| « Dossier ent-ca5b… » (technische Kennung sichtbar) | Kennung unsichtbar (bleibt im `title`) |
| Fristen : 3 Kacheln in 2 Spalten (eine allein) | 3 gleiche Spalten ; am Telefon eine |
| Zahlen proportional ; « 141 von 151 » umgebrochen | Tabellenziffern ; einzelner Wert in der letzten Spalte ohne Umbruch |

Jetons de l'app seulement (`var(--fs-*)`, rem, %) ; aucune unité px hors 1px ; pas de `<select>` ; `src/styles.js` inchangé.

## Rückweg
**Rückweg** : remettre la clé à « aus » (ou la retirer) : `seitenDazu()` rend "" → `V2Stil` et chaque écran identiques à l'octet (banc ①,
« avant » calculé au runtime avec `seitenDazu` identité). Rien n'est écrit en base : aucune donnée, aucun stockage, aucune migration à défaire.

Valeurs par défaut : aucune valeur à poser (style seul ; source : `seiten1221.js`).

## À allumer avec
Les clés d'écran V2 déjà AN en prod (`concept:v2_ecran_krise_1217`, `concept:v2_ecran_dossier_1217`, `concept:v2_krise_voll_1218` …).
Indépendante de `css:v2_ohne_marke_1219` (avec la marque « neu », la marge au-dessus de la carte reste).

## Fichiers
- `src/modules/v2/ansicht/seiten1221.js` (neuf) — paquets, règles, `seitenDazu`.
- `src/modules/v2/ansicht/Teile.jsx` — 2 compléments EN LIGNE (même nombre de lignes) : l'import après celui d'`ohneDazu`,
  `+ seitenDazu()` dans `V2Stil`.
- `src/modules/v2/ansicht/__tests__/_seiten1221Buehne.js` (neuf) — scène et mesures (aussi l'outil du relevé).
- Aucune migration, aucun fichier de `planspiel1215`, `styles.js` gelé.

## Bancs
- `src/modules/v2/ansicht/__tests__/seiten-1221.test.jsx` : ① AUS à l'octet (absente, « aus », « AN », true, "", « ein »,
  illisible ; données réelles AN/AUS ; V2Stil et l'écran Dossier) ; ② AN : CSS à la fin une fois, portée règle par règle,
  0 px hors 1px, tailles `var(--fs-*)` ; ③ contre-épreuves.
- `src/modules/v2/ansicht/__tests__/seiten-1221-chromium.test.js` : Chromium 390 / 1280, clair / sombre : aucun défilement en
  largeur, aucun texte écrasé ni mot coupé, aucune colonne étroite, titre > texte dans chaque carte, listes ≤ titre, Kennung
  invisible, lignes du Verlauf empilées au téléphone, 0 erreur, 0 requête ; ② contre-épreuve AUS.
- Captures : `docs/captures/css-v2-1221/p1/` (`*-vorher-*` = AUS, `*-nachher-*` = AN).
- Données inventées (copie : Baustellen A/B/C, Mitarbeiter X « erfunden », aucun montant de paie).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Cette clé ne lit, n'affiche ni n'automatise la paie ou les projets.
