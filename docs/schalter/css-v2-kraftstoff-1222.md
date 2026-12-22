# css:v2_kraftstoff_1222 — Kraftstoff (alle Reiter) im V2-Stil : gleiche Karten, gleiche Schrift, ein Abstand, am Telefon ein Bildlauf

**Clé** : `read_from["css:v2_kraftstoff_1222"] = "an"` — livrée **AUS**. Client seulement : aucune migration, aucune écriture,
aucune lecture, aucun réseau. STYLE SEUL : `src/lib/ressourcenCss1222.jsx` (paquet `fuel` de `PAKETE`), posé par la bande de
la Zentrale (`src/modules/gemeinsam/ZentraleBand.jsx`, présente sur chaque Reiter du module ; deux lignes existantes
complétées, aucune ajoutée), sur la vue `fuel` seulement. Lot C2-CSS-RESSOURCEN (compte 2, 22.12.2026), relevé
`docs/plan-1217/compte2/CSS-RESSOURCEN-1222.md` (bus).

**Profil** : Kraftstoff-Manager, Geschäftsführung, Administrator (Modul Kraftstoff : Anfragen & Ausgabe, Belege & Geld,
Verbrauch & Bericht, Einstellungen, Auswertung). Kein neues Recht, kein Text, kein Lohn, kein Betrag.

**Empfehlung: an**

## Was die Clé AN ändert (Aussehen ; nichts fällt weg, nichts kommt dazu)

| Vorher (relevé 390 / 1280, alle 5 Reiter) | AN (wie die V2-Karten, `src/modules/v2/ansicht/stil.js`) |
|---|---|
| Karten mit 4 Radien (10 / 14 / 16 / 20 px), Kopfband mit Verlauf | ein Radius `1.125rem`, Rand 1px `--linie-weich`, Fläche `--flaeche`, V2-Schatten ; Titel IN der Karte, feine Linie darunter |
| Kartentitel 14 px mit Sperrung (`.sec-t`), h4 13 px | Titel `var(--fs-lg)` 700, h4 `var(--fs-md)` 700 |
| Hinweise / Leer-Kästen mit 10–16 px Radius, Schrift 12–13 px | Radius `.875rem` (= `.v2e-block`), Schrift `var(--fs-sm)` |
| Abstände zwischen Karten 12 / 16 / 30 px | ein Abstand `.75rem` ; die Bande danach (Zwilling, Josan) klebt nicht |
| Innere Reiterleiste (Postfach · Ausgabe · Anfragen) eckig | Leiste mit Kartenradius `1.125rem` (auch zweizeilig sauber), Knöpfe als Pillen wie die V2-Wahl (ab P3) |
| Telefon : begrenzte Listen öffnen einen zweiten Bildlauf | unter `40rem` : ein einziger Bildlauf (Tabellen behalten den waagrechten) ; am Bureau bleibt die Grenze der langen Listen (Entscheidung 25.10, styles.js ANKER-D2-LANGE-LISTEN) |
| Zahlen proportional | Ziffern tabellarisch |

Bas de page : la clé n'ajoute aucun bloc. Les blocs d'autres clés (bande Zwilling `.zvh`/`.zp-*`, « Josan denkt mit ») ne sont
pas touchés : ils sont déjà V2 et `css:neu_unten_1221` les met en bas.
Jetons de l'app seulement ; aucune unité px hors 1px ; pas de `<select>` ; `src/styles.js` inchangé.

## Rückweg
**Rückweg** : remettre la clé à « aus » (ou la retirer) : `ressourcenStil("fuel")` rend `null` → la bande de la Zentrale et
l'écran identiques à l'octet (banc ①). Rien n'est écrit en base : aucune donnée, aucun stockage, aucune migration à défaire.

Valeurs par défaut : aucune valeur à poser (style seul ; source : `ressourcenCss1222.jsx`).

## À allumer avec
`css:neu_unten_1221` (déjà AN en prod). Indépendante de `css:v2_unterkunft_1222` et `css:v2_material_1222` (une vue chacune).

## Hors CSS (signalé, non touché)
Titres en majuscules dans le texte source (« ANFRAGEN — FREIGABE », « FREIGEGEBEN — BELEG NOCH NICHT DA », « MITARBEITER-KONTEN
— SALDEN & AUFRECHNUNG ») ; emoji dans la barre d'onglets intérieure. Texte des modules, pas du style.

## Fichiers
- `src/lib/ressourcenCss1222.jsx` — `PAKETE` (paquet `fuel`), `regelnFuer`, `ressourcenStil`.
- `src/modules/gemeinsam/ZentraleBand.jsx` — 2 lignes complétées (import ; `{konto ? null : ressourcenStil(view)}`).

## Bancs
- `src/lib/__tests__/ressourcen-css-1222.test.jsx` (pur) : ① AUS → null sur chaque vue (absente, « aus », « AN », true, « an␠ »,
  vide, lecteur qui lève) ; ② AN : une `<style>` sur sa vue seulement ; ③ portée = racine doublée, jetons, pas de px,
  pas de `!important`, blocs d'autres clés non visés ; ④ montage : lignes complétées seulement, AUS = même HTML.
- `src/lib/__tests__/ressourcen-css-1222-chromium.test.js` : 390 / 1280, clair / sombre : rayons V2, titre en `--fs-lg`,
  un seul défilement au téléphone, aucun défilement en largeur, bande Zwilling intacte ; ② contre-épreuve AUS.
- Vraie app : `scripts/c2-css-ressourcen/releve.mjs` (banc PGlite, données inventées, chaque Reiter, 390 / 1280) : 0 erreur,
  0 défilement en largeur, AN et AUS (captures AN/AUS dans le scratchpad du lot, citées dans PRETS.md).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Cette clé ne lit, n'affiche ni n'automatise la paie ou les projets.
