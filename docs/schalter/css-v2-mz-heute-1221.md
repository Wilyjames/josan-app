# css:v2_mz_heute_1221 — „Heute zuerst“ (Mein Zwilling) lesbar : Gruppen statt Wiederholung, normale Schrift, Details per Klick

**Clé** : `read_from["css:v2_mz_heute_1221"] = "an"` — livrée **AUS**. Client seulement : aucune migration, aucune écriture,
aucune lecture, aucun réseau. Lecteur pur : `src/modules/v2/audit104/heute1221.jsx` (`heute1221An`, `HeuteZuerst1221`,
`HEUTE1221_CSS`), monté par `HeuteZuerst.jsx` en tête du bloc SUITE (`concept:v2_audit_10_4_suite_1219`, celui de la prod).
Lot K-MZ-CSS (compte 3, 21.12.2026), demande du Chef sur la prod ffc286162c à 1280 : « tout ces info sont il nécessaires ? ».

**Profil** : alle Büro-Profile mit „Mein digitaler Zwilling“ (Geschäftsführung, Administrator, Teamleitung, Einsatzleitung,
Verwaltung, Disposition …). Jeder sieht weiterhin nur seine eigenen Aufgaben. Kein neues Recht, kein Lohn, kein Betrag, kein
Abwesenheitsgrund.

**Empfehlung: an**

## Was die Clé AN ändert (Aussehen und Anordnung ; nichts aus dem Konzept fällt weg)

| Vorher (Chef, 1280) | AN |
|---|---|
| 13 Zeilen und mehr, jede mit „überfällig ·“ fett | EINE Überschrift je Zustand : „Pflicht-Alarme (n)“, „Überfällig (n)“, „Dringend (n)“, „Offen (n)“ |
| Titel sehr groß | Titel in `var(--fs-sm)` (≤ `var(--fs-md)`), höchstens 2 Zeilen (ganz lesbar nach Klick) |
| „bis Mo 21.12., 7:45 Uhr · Ergebnis: …“ in derselben Zeile | kurze Frist rechts („Mo 21.12., 7:45“, schmal : darunter) ; volle Frist, „Ergebnis: …“ und Funktion im Detail, per Klick |
| alle Zeilen offen | höchstens 5 Zeilen je Gruppe, Rest hinter „+ n weitere“ (aufklappbar) |
| „Kein Tagesziel …“ und „Pflicht-Alarme: keine“ als eigene Zeilen | EINE leise Zeile („… · Pflicht-Alarme: keine“) ; ein echter Pflicht-Alarm steht immer oben, rot, nie eingeklappt, außerhalb des Scrollbereichs |
| Liste ohne Grenze | ab Tablet-Breite eigener Scrollbereich (`max-height:min(55dvh,28rem)`, `overflow:auto`, dünne Leiste `scrollbar-width:thin`, `scrollbar-color:var(--linie) var(--flaeche)`) ; am Telefon kein innerer Scrollbereich (kein doppeltes Scrollen) |

Jetons de l'app seulement (`var(--fs-*)`, `--tinte`, `--tx-muted`, `--linie*`, `--flaeche`, `--st-gefahr`, `--st-warn`,
`--akzent-tx`, `--fokus`) ; aucune unité px hors 1px ; pas de `<select>`, pas de lookbehind ; `src/styles.js` inchangé.

## Rückweg
Remettre la clé à « aus » (ou la retirer) : `HeuteZuerstSuiteBlock` ne monte plus `HeuteZuerst1221` → « Heute zuerst » identique
à l'octet (banc ①, référence = HeuteZuerst.jsx moins les compléments du lot). Rien n'est écrit en base : rien à défaire.

## À allumer avec
`concept:v2_ecran_mz_1217`, `concept:v2_audit_10_4_1219`, `concept:v2_audit_10_4_suite_1219` (déjà AN en prod). Sans la suite,
la clé n'a aucun effet : le bloc d'hier n'est pas touché (garde `audit-10-4-suite` : au plus 2 lignes de la version du compte 1
changées, déjà prises).

## Fichiers
- `src/modules/v2/audit104/heute1221.jsx` (neuf) — clé, groupes, détail, « + n weitere », CSS.
- `src/modules/v2/audit104/HeuteZuerst.jsx` — 2 compléments EN LIGNE (même nombre de lignes, aucune ligne de la version du
  compte 1) : l'import après la JSDoc du bloc SUITE, un retour en tête de `HeuteZuerstSuiteBlock`.
- `src/__tests__/c3-mz01-1219/_mz01Komplemente.js` — ces 2 compléments ajoutés à la liste fermée `HZ_KOMPLEMENTE`.
- Aucun fichier épinglé (MeinZwilling.jsx, V2MeinZwilling.jsx, App.jsx …), aucune migration, `styles.js` gelé.

## Bancs
- `src/modules/v2/audit104/__tests__/heute-1221.test.jsx` : ① AUS à l'octet du code d'avant (absente, « aus », « AN », true,
  "", « ein », illisible ; bloc SUITE et bloc d'hier ; 3 cas inventés) ; ② AN : une en-tête par état, plus de « überfällig · »,
  « Ergebnis » dans le détail, ≤ 5 lignes par groupe, alarme en haut, chaque texte d'hier encore présent ; ③ CSS jetons ;
  ④ contre-épreuves.
- `src/modules/v2/audit104/__tests__/heute-1221-chromium.test.js` : Chromium 390 / 1280, clair / sombre, avant / après
  (captures `docs/captures/mz-heute-1221/`) ; AN : aucun débordement, aucun titre de plus de 2 lignes à 1280, zone défilable
  avec 30 tâches à 1280, aucun double défilement à 390, le détail s'ouvre au clic ; contre-épreuve (titre sans limite → vu).
- Données inventées (aucun nom de salarié, aucun montant, aucun motif d'absence).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Cette clé ne lit, n'affiche ni n'automatise la paie ou les projets.
