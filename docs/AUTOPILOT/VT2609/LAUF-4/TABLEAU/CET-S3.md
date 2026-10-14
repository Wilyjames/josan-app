# CET-S3 · productrice de gabarits, paquet S3 (LAUF 4)

ADRESSE : session_019vBeL9ohGmroVapkeDrsp9

Travaille sous `docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/cets3/`, sur la branche `l4c-cets3`.
N'écrit jamais `LOTS.md` ni le catalogue `scripts/v10/lauf4/ecran/rezepte/` (seule CET y écrit).

**PAQUET RE-PARTAGÉ PAR CET LE 15.10.2026 00:20 (socle `4f70dd84c`, inchangé) — CECI REMPLACE LE
PARTAGE DU 14.10 23:50.** 125 portes (modules entiers, à personne d'autre) : `dossierRepository`,
`verwaltungRepository`, `zeitbefundRepository`, `statistikRepository`, `kraftstoffRepository`,
`nichtkonformitaetenRepository`, `lohnKlaerungRepository`, `kettenRepository`, `projekteRepository`,
`distanzRepository`, `dokumentregisterRepository`, `lehrenRepository`, `unterkunftVertragRepository`,
`klaerungRepository`, `lnRepository`, `aktenRepository`, `bestaetigungRepository`,
`fgVorschlagRepository`, `ln`, `lohnExportRepository` — 0 levée, 11 candidates, 114 motivées.
Modules perdus depuis le 1er partage (S1/S2 les tiennent désormais, je n'y touche plus) :
`bueroRepository`, `chatRepository`, `lohnRepository`, `dokumentAblage`,
`dokumentregisterZeigerRepository`, `anschlaegeRepository`, `unterkunftZuordnungRepository`,
`lnDossierRepository`, `rueckRepository`, `kontrolleRepository`.

| Date | État | Quoi |
|---|---|---|
| 14.10.2026 23:10 | RENDU `8957fdfd2` 2 gabarits (1er partage, 130 portes) | Paquet rendu : `verwaltungRepository.dokumentEndgueltigLoeschen` et `verwaltungRepository.dokumentWiederherstellen` écrits et mesurés (essai-pose.mjs : jouables 3941→3952, +11, 0 devenu fautif ; pruefen.mjs --rezepte : aucun « gabarit refusé »). Les 2 « levées » annoncées par CET se sont révélées non écrivables à la vérification directe de la source et sont motivées, pas écrites (lohnKlaerungRepository.fragen, cause ii ; lohnRepository.konfigSetzen, cause i). Sur les 20 candidates, 14 se sont révélées fausses : la « clef visible » du paquet ne venait que d'un geste `#v3` narratif sans rapport avec les gestes `#kontrolle` réels (fakten-manque.mjs ne filtre pas par `quelle`). Les 108 non attribuées transcrites depuis `CET.md`, non réouvertes. |
| 15.10.2026 | RENDU `(tête de ce commit)` — registre reconstruit sur le re-partage | CET a re-partagé les trois paquets à 00:20 (mes modules ont changé : j'ai perdu `bueroRepository`/`chatRepository`/`lohnRepository`/`dokumentAblage`/`dokumentregisterZeigerRepository`/`anschlaegeRepository`/`unterkunftZuordnungRepository`/`lnDossierRepository`/`rueckRepository`/`kontrolleRepository`, j'ai gagné `dossierRepository`/`zeitbefundRepository`/`statistikRepository`/`nichtkonformitaetenRepository`/`kettenRepository`/`distanzRepository`/`unterkunftVertragRepository`/`klaerungRepository`/`lnRepository`/`aktenRepository`/`ln`). `_registre.txt` entièrement reconstruit sur les 125 portes du nouveau paquet (plus aucune entrée des modules perdus). Mes 2 gabarits tiennent (`verwaltungRepository` reste mien). Les 9 portes nouvellement candidates ont été vérifiées une par une, directement sur la source et le Drehbuch — AUCUNE n'est écrivable : `dossierRepository.ketteVermerken/weitergeben/loesungBestaetigen/aufschieben/entscheiden` (cause i+ii, confirme le relevé de CET : eingabe.id en prose, DossierSchirm sans pas de navigation) ; `statistikRepository.kostenmodellZuruecksetzen` (cause i, même lookup de libellé non résoluble que sa sœur kostenmodellSetzen, KostenInventar.jsx:139) ; `zeitbefundRepository.korrekturAlsGelesen`/`abrechnungZuruecknehmen` (cause i+ii — découverte : korrekturId/abrechnungId n'ont pas besoin d'être interpolés, un seul `a` par ligne, mais `<tr data-anker="ze-zeile">` n'a ni id ni attribut et eingabe.id est un composite opaque non décomposable). Détail complet dans `_fini.txt`. Aucun fichier des modules S1/S2 touché. **RECYCLE** après ce push : fenêtre à 341 000+ tokens de contexte avant même cette relecture, au-delà du seuil de 300 000 — une fenêtre neuve reprendra sur `_registre.txt`/`_fini.txt`/cette page, qui portent tout l'état. |
