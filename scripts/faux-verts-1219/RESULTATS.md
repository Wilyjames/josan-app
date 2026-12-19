# Banc navigateur FAUX VERTS (DOSSIER, 19.12.2026)

Build local de la prod (boot-bank : PGlite + double PostgREST, aucun serveur réel, aucune requête sortante),
même lecture coupée (réponse 500) sous `fix:kein_falsches_gruen_1219` AUS puis AN. Noms masqués.

    node node_modules/vite/bin/vite.js build --outDir <dist>   # VITE_SUPABASE_URL_STAGING=https://bank.supabase.co VITE_SUPABASE_KEY_STAGING=sb_publishable_bank VITE_MA_SCHLANK=aus
    PAIE_GARDE_MODUS=laden node --import ./scripts/paie-garde.wache.mjs scripts/faux-verts-1219/fv-faelle.mjs <dist> [rueck bedarf woche akte zeitbefund]

Wache (mode laden, reprise/c-paie-scripts-1219b @bb5154ad89) : « 2749 lectures, 0 paie ; 34 fichier(s) de paie chargé(s) par le
chargeur de modules » — la paie n'est qu'exécutée (welt.mjs), jamais lue par le banc.

| Cas (build) | Profil | Lecture coupée | Clé AUS (prod d'avant) | Clé AN |
|---|---|---|---|---|
| Kraftstoff · Rückzahlungen (5ad3b1a410) | chefin | `state:durchfuehrung` | « Durchführung nicht gelesen — Rückzahlungsfälle unvollständig » **et** « Kein offener Fall — alles sauber. » | « Durchführung nicht gelesen — offene Fälle nicht geprüft. » |
| Fuhrpark · Wochenrückblick (5ad3b1a410) | chefin | `state:fuelreq` | « KRAFTSTOFF 0,00 € » | « KRAFTSTOFF nicht gelesen » |
| Kraftstoff · Meine Woche (5ad3b1a410) | mitarbeiter | `rpc/plan_woche_lesen` | « Keine Woche im Plan. » | « Dieser Bereich konnte nicht geladen werden. » |
| Fuhrpark · Fahrzeugakte Journal | chefin | `state:eventlog` | non atteignable : le monde boot-bank n'a aucun véhicule (« FUHRPARK — FAHRZEUGE (0) ») | — |
| Heute · Neu in Team | mitarbeiter | — | non monté dans le monde boot-bank (aucune ancre `heute.neu-in-team`) | — |
| Plan-Wirkung · LV | chefin | — | non joué : demande une modification de cellule du plan | — |
| Zwilling · Zeitbefund (42dc6dfa54) | chefin | `sonstige_antraege` / `state:antraege` | panneau identique AUS et AN : la lecture coupée n'atteint pas le check-in du panneau (le dépôt qui l'avale, `antraege/repository.js`, importe la paie : non vérifiable) | — |

Résiduel relevé au passage : avec `state:fuelreq` coupé, le Wochenrückblick montre aussi « KILOMETER 0 km » (non corrigé).
Profil BUERO (`verwaltung`) : aucun des écrans ci-dessus n'est dans son menu (lage assistent monat plan quartal bilanz postfach
datencenter showroom antr abwesenheiten todos unterkunft fzversicherung fzkosten dokumente schulungen urlaubverw
bestaetigungen kosten psakleidung medizinisch stamm abweichungen dokumentation konto).
