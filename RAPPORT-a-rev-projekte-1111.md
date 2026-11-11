# RAPPORT — a/rev-projekte-1111 (M1.c-projekte, 11.11.2026)

Poste : « M1.c-projekte | projekte, dokumentation » (AGENTS-1111 §2). Reprise de la Revue 38 (autre compte) au point d'arrêt @03801bf5ff ; rien de refait.

## Fait
- Tour de reprise : `a/mod-projekte-1111 @dbdd7e9cf9` est déjà ancêtre de la branche (rien à fusionner).
- Fusion de `origin/coord/train-ecrans-5` (merge, sans conflit).
- Les 10 corrections de la Revue 38 sont décrites dans `src/modules/projekte/REVUE-1111.md` (PJ1, H-1, P079-06, PJ2, P-16, P-15, P-17, P069-06/07, L6b, P-18) ; P-15 et P-16 derrière deux interrupteurs AUS (`docs/schalter/projekte-revue-1111.md`).

## Migrations
Aucune.

## Bancs (codes nus)
- `npx vitest run src/modules/projekte` : 60 fichiers / 466 tests, exit=0 (après fusion du train).
- `npx eslint src/modules/projekte` : exit=0.

## Hors périmètre (déjà routé par la Revue 38)
- P-19 `src/lib/befehle.metier.js:246` → Revue lib (envoyée 00:32).
- P-20 i18n : sans objet (l'app ne parle qu'allemand depuis le 26.10.2026).

## Fichiers gelés par un lot (pas touchés avant VERDICT)
- Lot C (`a/lot-c-sid-1111`) : `src/modules/projekte/nachtragNummer.js`, `src/modules/projekte/repository.js`.

## Lot 2 (11.11, ~09:15Z) — fautes routées sur le bus, chacune avec son banc rouge avant / vert après
| n° | de | fichier:ligne | obtenu → attendu | banc |
|---|---|---|---|---|
| P039-5 (MAJEUR, argent) | M1.r16a | repository.js:383 (`aendern`) | SOLL « Preis €/h » = -10, « Soll (h) » = -5 enregistrés sans un mot → refus « Preis 100: Zahl ≥ 0 », rien d'écrit ; le vide (= Katalog) et 0 restent permis | `__tests__/m1c-p039-5-projekt-preis-negativ.test.js` (3 rouges → 5 verts) |
| P039-1 (mineur) | M1.r16a | components/ProjekteBereich.jsx:343 | « Projekt aus dem Archiv holen? » en pastille 🗑 rouge → `gefahr: !zurueck` (archiver garde l'alerte) | `__tests__/m1c-p039-1-archiv-holen-ohne-muelleimer.test.jsx` (1 rouge → 2 verts) |
| PR-gf-c-06 (collision) | M2.p-gf-c | components/ProjekteBereich.jsx:846, :849, :914 | un champ SOLL libre traversé au Tab réécrivait sa valeur périmée par-dessus la saisie du collègue → un champ non touché n'écrit rien (Personal, Anforderungen, Material) | `__tests__/m1c-gf-c-06-soll-blur-nur-bei-aenderung.test.jsx` (3 rouges → 7 verts) |
| F22b eslint (projekte) | A.q-f22b | kontrolleErfassungSpeichern.js:45 | déjà `let id;` sur cette branche ; `npx eslint -c <config de a/q-f22b-1111> src/modules/projekte --quiet` → 0 | — |

Lignes remplacées, aucune insérée : repository.js 827, ProjekteBereich.jsx 1202 lignes (inchangé). Lot C : liste propre reçue du chef — aucun fichier de projekte n'y est gelé ; conflit de fusion connu dans `repository.js` (nachtragAnlegen), résolution envoyée à A (garder les deux lignes).

Bancs après le lot 2 : `npx vitest run src/modules/projekte` → 63 fichiers / 480 tests, exit=0 ; `npx eslint src/modules/projekte` → exit=0.

CSS 390/820/1440 (Playwright local, réseau bloqué hors 127.0.0.1) : liste Projekte et fiche d'un projet — aucun débordement horizontal mesuré (scrollWidth = largeur, aucun élément hors cadre hors tiroir de navigation). Akte, Checkliste, Kontrolle : pas encore passées.

Note : le commit 9f392592fa (rev-projekte 13) porte par erreur une ligne « Co-Authored-By » avec un nom de modèle ; il est poussé et reste tel quel (aucun force-push) ; les commits suivants n'en portent plus.

## POINT D'ARRÊT
Lot 2 rendu à A. Reste : revue en profondeur (collisions, N+1, lenteur) d'AkteAnsicht, Checkliste, KontrolleVorbereiten/Erfassung, MachbarkeitPanel, LvLosePanel ; CSS de ces écrans dans les 3 tailles.
