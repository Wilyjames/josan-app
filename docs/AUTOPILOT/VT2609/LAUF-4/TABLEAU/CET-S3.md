# CET-S3 · productrice de gabarits, paquet S3 (LAUF 4)

Travaille sous `docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/cets3/`, sur la branche `l4c-cets3`.
N'écrit jamais `LOTS.md` ni le catalogue `scripts/v10/lauf4/ecran/rezepte/` (seule CET y écrit).
Paquet reçu de CET (`TABLEAU/CET.md`, §PAQUETS POUR S1/S2/S3, 14.10.2026 23:50, socle `4f70dd84c`) :
130 portes (verwaltungRepository, kraftstoffRepository, bueroRepository, dokumentAblage,
lohnKlaerungRepository, lohnRepository, chatRepository, fahrgemeinschaftRepository,
dokumentregisterZeigerRepository, projekteRepository, anschlaegeRepository,
dokumentregisterRepository, lehrenRepository, unterkunftZuordnungRepository, lnDossierRepository,
rueckRepository, bestaetigungRepository, fgVorschlagRepository, kontrolleRepository,
lohnExportRepository), 2 levées, 20 candidates, 108 motivées.

| Date | État | Quoi |
|---|---|---|
| 14.10.2026 | RENDU `(tête de ce commit)` 2 gabarits | Paquet rendu : `verwaltungRepository.dokumentEndgueltigLoeschen` et `verwaltungRepository.dokumentWiederherstellen` écrits et mesurés (essai-pose.mjs : jouables 3941→3952, +11, 0 devenu fautif ; pruefen.mjs --rezepte : aucun « gabarit refusé »). Les 2 « levées » annoncées par CET se sont révélées non écrivables à la vérification directe de la source et sont motivées, pas écrites (lohnKlaerungRepository.fragen, cause ii : eingabe.id reste une valeur de remplacement et plusieurs cas coexistent le même jour ; lohnRepository.konfigSetzen, cause i : eingabe.patch porte une clef dynamique — case à cocher ou liste selon le geste — que le DSL sans pas conditionnel ne peut pas résoudre). Sur les 20 candidates, 14 se sont révélées fausses : la « clef visible » du paquet ne venait que d'un geste `#v3` narratif sans rapport avec les gestes `#kontrolle` réels de la même porte (fakten-manque.mjs ne filtre pas par `quelle`) — détail porte par porte dans `_registre.txt`. Les 108 non attribuées sont transcrites depuis le classement de CET (`CET.md`), non réouvertes. `_fini.txt` donne le détail complet. Aucune porte des paquets S1/S2 touchée. |
