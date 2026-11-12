# VT10F — CONTRAT D'EXÉCUTION (10.09.2026, le propriétaire)

Source : `C:\Users\wilfr\Downloads\Josan_V10_FAST_Staging_AutoFix_Prod_Test.pdf` (résumé ici — NE PAS relire le PDF).
Run-Präfix : **VT10F**. Tout objet semé porte `VT10F-` dans son id ou son nom.

## 0. Refonte sur 14 jours (10.09.2026, soir — ordre de le propriétaire)
« Le test sur 21 jours, transforme-le pour un test à 14 jours sans rien perdre en information ; le test doit être un test d'entreprise ; garde la même vision du test de 21 jours. » Le monde vit désormais du 24.09 au 07.10.2026 (14 jours), mêmes six hommes, mêmes quatre chantiers, mêmes quinze profils, mêmes 28 modules et six chaînes, MÊMES cibles d'argent (§7–§8) ; chaque fait nommé des 21 jours a sa date dans `14-TAGE.md`. Les Grundlöhne ont monté d'environ moitié pour que dix jours ouvrés rendent les 24 000 € du contrat ; l'oracle a été re-dérivé par les moteurs (`_orakel-ableiten.test.js`).

## 1. Le moule : VT-LNS (05.09) — copier le pattern, pas le réinventer
- Monde **à blanc**, dans `MEM` (`src/lib/storage.js`) : `setDemo(true)`, `setGlobalDemo(false)`, aucune base, aucun réseau, aucun navigateur.
- On n'écrit **que par les PORTES** (`src/modules/<modul>/repository.js`, `src/lib/*.js`), sous un acteur (`alsAkteur`, n°159). Jamais un `sSet` direct sur une clef métier (les 2 exceptions nommées de VT-LNS : `state:finanzen`, `state:nachweis`).
- Temps piloté : `vi.useFakeTimers({ toFake: ['Date'] })`, jamais contourné.
- Modèle à lire (et seulement lui) : `src/__tests__/vt-lns/welt/welt.js`, `kalender.js`, `vt-lns-welt.test.js`, et UN banc de `lohn/` ou `statistik/` pour la forme. Pour un module, lire les `export` de son `repository.js` (grep), pas les docs.
- Un défaut réel trouvé → **on ne répare pas dans cette vague** : `it.fails(...)` qui garde l'assertion de l'attendu + une ligne dans `docs/AUTOPILOT/VT10F/BEFUNDE-<groupe>.jsonl` (`{id:"VT10F-<GRP>-NNN", modul, titel, erwartet, tatsaechlich, datei_zeile:"src/…:123", patch_vorschlag:"…", klasse:"A|B|C|D"}`). La vague de correction vient après (§10 du cahier).
- Un test n'est PASS que si Expected, Actual, **Verlauf/Audit** (`verlaufListe`) et effet aval (downstream) concordent. « Page ouverte » ≠ vert.

## 2. Le monde VT10F (`src/__tests__/vt10f/welt/`)
Fichiers : `datensatz.json`, `welt.js` (`weltBauen()` idempotent → `{ ids }`), `kalender.js` (les 14 jours 24.09–07.10.2026 en 5 phases — refonte du 10.09 au soir, voir 14-TAGE.md ; le cahier disait 21 jours 21.09–11.10), `orakel.json` (DÉRIVÉ par les moteurs, jamais posé), `vt10f-welt.test.js`.

| ID | Sprache | Rolle test | Schwerpunkt | Funktionen |
|---|---|---|---|---|
| T01 | DE | Sakra | référence, Nachweis maximal, chaîne normale | 100 150 175 200 225 |
| T02 | FR | Fahrer | Fahrzeug, Fahrgemeinschaft, Panne, Kraftstoff | 250 275 |
| T03 | EN | Büro + Baustelle | double domaine, AZK, collisions | 300 325 |
| T04 | TR | Offline-MA | queue, reconnect, changement de compte | 350 |
| T05 | PL | Material/Fahrzeug | QR, Rückgabe, Verlust/Schaden | 375 400 |
| T06 | RO | Dokument/Abwesenheit | Pflichtdokument, Urlaub, Krank, UP | 425 100 |
Les 13 codes 100…425 sont tous réellement travaillés (Planung → Ist → Lohn → Nachweis).

Baustellen : B01 Erlös 20 000 (très rentable) · B02 15 000 (stable) · B03 9 000 (**déficitaire**) · B04 8 000 (d'abord *unvollständig*, puis Rechnung/Erlös posés) — total 52 000 €.
Semis P1 : 6 MA, 4 Baustellen/Projekte, 3 Fahrzeuge, 2 Unterkünfte, Material, Dokumente, Lohnsätze, Plan ; premières Bestätigungen, Chats, Aufgaben/Ziele.

**Oracle (§7–§8) — cibles que le monde doit atteindre au centime** (ajuster heures/taux jusqu'à ce que les MOTEURS rendent ces nombres ; taux multiples de 0,40 € comme VT-LNS) :
- Lohn par Baustelle : B01 8 000 · B02 7 000 · B03 5 000 · B04 4 000 = **24 000 €** ; Nachweis ↔ Lohn delta **0,00**.
- Kosten : Lohn 24 000 · Kraftstoff 2 000 · Material 2 000 · Unterkunft 2 400 · Fuhrpark 1 600 · Verwaltung 2 000 · Statistiker eigene 2 000 = **36 000 €**.
- Ergebnis : B01 +10 000 · B02 +5 000 · B03 **−1 000** · B04 +2 000 (après Rechnung) ; total +16 000, marge 30,77 %.
- T01 Nachweis-Matrix : 5 codes, von/bis/Pause/Ist-Korrektur, UEZ/NZ/SZ/FZ selon config active, Krank/Urlaub/UP/Feiertag/Büro, Reise/VMA, AZK Vormonat→Aufbau→Abbau, Abzüge Vorschuss + Kraftstoffdifferenz, Klärung → Freigabe.

Phases (temps métier, 14 jours depuis le 10.09 au soir) : P1 SETUP 24–25.09 · P2 MITARBEITER 26–29.09 · P3 CASCADES 30.09–03.10 (Dokumentablauf, Panne, Schaden/Verlust, Fuel-Belege/OCR, LN, Sept-Lohn/Nachweis, Feiertag 03.10 — inchangée) · P4 WIRTSCHAFT 04–06.10 · P5 FINAL 07.10 (Okt-Lohn/Nachweis, Monatsabschluss/Reopen, Rechnung B04, Diagnose). Les 21 jours du cahier (P1 21–24.09 · P2 25–29.09 · P3 30.09–03.10 · P4 04–08.10 · P5 09–11.10) et la correspondance fait par fait : `docs/AUTOPILOT/VT10F/14-TAGE.md`.

## 3. Les 28 modules (au moins 1 preuve positive + 1 garde négative chacun)
1 Planung/MA · 2 Abschluss · 3 Abwesenheit · 4 Anschläge · 5 Anträge (Kraftstoff, Urlaub, Krank, Tausch, Vorschuss, Gespräch, Sonstiges) · 6 Bestätigung · 7 Chat · 8 Dateien/Postfach · 9 Datencenter · 10 Demo (guards, aucun commit destructif) · 11 Diagnose/Admin · 12 Durchführung · 13 Fahrgemeinschaft · 14 Fuhrpark · 15 Koordination · 16 Kraftstoff · 17 LN · 18 Lohn · 19 Material · 20 Notation/Stellungnahme · 21 Notifications (Empfänger, Sprache, Priorität, Idempotenz) · 22 Projekte/Nachträge · 23 PWA/Offline/Session · 24 Statistik/Wirtschaft · 25 Todo/Aufgaben/Ziele · 26 Unterkunft · 27 Verlauf (audit de chaque chaîne critique, kein Fake-Success) · 28 Verwaltung.
Chaque **profil** (15 : Master, GF, Teamleiter, Einsatzleiter, Lohn, Verwaltung, Material, Fuhrpark, Kraftstoff, Unterkunft, Fahrgemeinschaft, Statistiker, LNB, Projektmanager, Mitarbeiter/Sakra) doit : recevoir un input d'un autre domaine, faire une action propre, produire un output consommé par un tiers. Lire seul ≠ PASS.

## 4. Les 6 chaînes (T5-Regel : vert seulement si l'aval réagit visiblement)
C1 Krank Fahrer : Krank → Abwesenheit → Plan → Ersatz → FG → Fahrzeug → Fuel → Durchführung → LN → Lohn → Statistik (aucune ancienne Zuordnung Fahrer/Fuel active).
C2 Pflichtdokument : abgelaufen → nicht planbar → Planwarnung → Anforderung → Upload → Prüfung → planbar → Lohnfreigabe (Sperre identique Verwaltung/Planung/Lohn).
C3 Panne : MA meldet → Fuhrpark Ereignis → Werkstatt → Kfz-Kosten → FG neu → Fuel neu → Statistik (coût compté UNE fois).
C4 Material : Ausgabe → Rückgabe → Teilrückgabe → Schaden/Verlust → Bestand → Nachbestellvorschlag → Kosten → Statistik (pas de double écriture).
C5 Urlaub : Urlaub → GF/TL → Einsatz-Freigabe → Ersatz → neue Bestätigung → Ist → Lohn/Nachweis.
C6 Nachtrag : Soll/Ist-Abweichung → PM → GF → Nachtrag → Rechnung/Erlös → Statistik (seul un Nachtrag genehmigt augmente l'Erlös).

## 5. §9 Rechte, CAS, Offline, Monatslock
- Droit live retiré → la porte/le repository refuse sans F5 ; droit rétabli → même geste réussit.
- CAS : A écrit N+1, B écrit avec N → conflit reproductible, jamais un silent overwrite.
- Offline : T04 fait une action offline, se déconnecte, un autre compte se connecte → l'ancienne queue ne rejoue JAMAIS sous la nouvelle identité.
- Monatsabschluss : septembre fermé → toute correction Lohn/Statistik/opérationnelle = 0 mutation + 0 faux Verlauf ; réouverture avec motif → correction → Nachweis/DATEV/Statistik recalculés → refermé.
- NEGATIVE RIGHTS : chaque chemin d'écriture important a ≥ 1 mauvais acteur, refusé à la frontière repository (pas seulement bouton caché).

## 6. Sortie de chaque agent
- Bancs sous `src/__tests__/vt10f/<groupe>/vt10f-<sujet>.test.js` (vitest ; lancer **seulement** ses fichiers : `npx vitest run src/__tests__/vt10f/<groupe>`; jamais la suite entière ; `npx eslint <ses fichiers>` propre).
- `docs/AUTOPILOT/VT10F/BEWEIS-<groupe>.jsonl` : une ligne par cas — `{case_id, module, actor, input_ref, expected, actual, audit_ref, downstream, status:"PASS|FAIL|BLOCKED"}` (§13).
- `docs/AUTOPILOT/VT10F/BEFUNDE-<groupe>.jsonl` : les défauts réels (voir §1).
- Ne PAS modifier `src/` hors `src/__tests__/vt10f/`. Ne PAS committer. Ne PAS lire les docs/*.md du dépôt (le contrat suffit). Rapport final en français, ≤ 15 lignes : bancs, mesures vertes / `it.fails`, défauts par classe.
