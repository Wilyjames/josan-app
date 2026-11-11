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

## Revue en profondeur — constats NON ENCORE CORRIGÉS (relecture du 11.11 ~09:30Z sur 9245263aa3 ; à vérifier puis corriger, banc rouge d'abord)
Chemins relatifs à `src/modules/projekte/`. « EXÉCUTÉ » = reproduit par un script sur les exports réels ; le reste est lu, pas exécuté.
| n° | gravité | fichier:ligne | obtenu → attendu / correction proposée |
|---|---|---|---|
| F1 | majeure | components/ProjekteBereich.jsx:200, :838 | ouvrir un autre projet par la recherche : la section SOLL (champs `defaultValue`, DatumFeld) garde les valeurs du projet précédent, et un blur les écrit dans le nouveau → `key={projekt.id}` sur la section SOLL (ou la racine de l'étage 2, :670) |
| F2 | majeure | components/ProjekteBereich.jsx:867, :870 (+ :846, :849, :914) | « Zeitraum von/bis » écrit toujours au blur ; et la garde PR-gf-c-06 (`value !== defaultValue`) ne tient plus après une relecture de l'écran (React met `defaultValue` à jour) → retenir la valeur au focus et n'écrire que si elle a changé, pour les cinq champs |
| F3 | majeure, EXÉCUTÉ | components/LvLosePanel.jsx:147-149, :185 ; repository.js:640-645 | deux « Nachtrag beantragen » pour le même Los (dédoublonnage limité à 10 s) → Menge-NT doublée (42 au lieu de 21), alarme muette → pas de second tant qu'un Nachtrag `lv:<losId>` est erfasst/pruefung/eingereicht |
| F4 | moyenne | repository.js:438, :448 (`loeschen`) | suppression interrompue après la 1re écriture : le second essai sort sur `schonWeg` et laisse les Nachträge orphelins → finir le nettoyage (idempotent) |
| F5 | moyenne | components/ProjekteBereich.jsx:1193-1194 | « Bearbeiten » d'un Nachtrag renvoie les 5 champs figés à l'ouverture (écrase la correction d'un collègue) → n'envoyer que les champs changés |
| F6 | moyenne | components/LvLosePanel.jsx:83, :143 | « Rechnungen erkennen an » réécrit sa valeur périmée au blur → même garde que F2 |
| F7 | moyenne, EXÉCUTÉ | export.js:61, :87-88 | PDF : Summe ≠ lignes quand l'Ist est corrigé à la main, sans explication → phrase de l'écran (ProjekteBereich.jsx:931) dans le PDF |
| F8 | moyenne, EXÉCUTÉ | logic.js:93-110 ; ProjekteBereich.jsx:231 | « Verlängerung … gemessen » sur des Schichten à venir → paramètre `heute` dans `projektIstRand` |
| F9 | moyenne, EXÉCUTÉ | nachtrag.js:312 | « 1 liegen seit über 14 Tagen » (pluriel pour un, durée = seuil et non durée réelle) ; attention : `src/__tests__/audit.projekte-nachtrag.test.js:164` épingle ce texte |
| F10 | basse, EXÉCUTÉ | lvLose.js:269, :263 | « über 1 Lose » ; « [h] » répété dans la cloche |
| F11 | basse | ProjekteBereich.jsx:539, :97, :96, :544, :595, :817, :950 | « 3 Nachtrag offen », « 1 Schichten », « 1 Baustellen » → `anzahlText` (lib/format.js:402) |
| F12 | basse, EXÉCUTÉ | logic.js:568 (`unbekannteNummern`) | un numéro porté seulement par des Schichten stornées est proposé comme projet |
| F13 | basse | repository.js:347 ; ProjekteBereich.jsx:844 | budget négatif accepté (P039-5 ne garde que preise/sollStunden) |
| F14 | vitesse | ProjekteBereich.jsx:164-168, :503-514 ; kontrolleErfassungSpeichern.js:42-52 | 3 lectures en série au lieu de `Promise.all` ; filtres des Nachträge répétés par carte ; 2 écritures en série par Mangel |
| F15 | basse | logic.js:210, :423, :428 | mois et dates en ISO à l'écran et au PDF (« 2026-11 ») — à arbitrer avec P-16 |
Hors module (à envoyer en « FAUTE … » à A, pas encore envoyé) : H1 `src/components/DatumFeld.jsx:104` (`useState(defaultValue)` ne suit jamais un `defaultValue` qui change — cause de F1/F2 côté dates) ; H2 `LvWaechter.jsx:29-39` et jumeaux Kraftstoff/Abwesenheit (`gesendet` jamais purgé — lu, non exécuté) ; H3 `src/lib/audit/nichtkonformitaeten.js:555-557` (corriger la description d'un Mangel ouvre une seconde NK — non exécuté).
Pas relus ligne à ligne : AkteAnsicht.jsx, Checkliste.jsx, KontrolleVorbereiten.jsx, qmFreigabe.js, akte*.js, punktFolge.js, zeilenTuer.js.
CSS 390/820/1440 fait de plus : Baustellen-Register, Preiskatalog, « Neues Projekt », Checkliste (depuis le Postfach) — aucun débordement horizontal mesuré.

## POINT D'ARRÊT
ARRÊT sur ordre du coordinateur M1 (11.11 ~09:40Z). Tête poussée = ce commit ; lots 1 et 2 rendus à A (wagon @9245263aa3, ce commit n'ajoute que ce rapport). Aucun travail en cours non poussé. Reprise : vérifier puis corriger F1–F15 ci-dessus (banc rouge d'abord, dans l'ordre), envoyer H1–H3 à A, finir la relecture d'Akte / Checkliste / Kontrolle. Boîte du bus vide à l'arrêt (9 messages accusés).
