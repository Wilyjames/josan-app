# REMISE — C2-PS-KONZEPT-ENTSCHEIDUNG (21.12.2026)

Pour la fenêtre qui reprend. Ordre du Chef : le Planspiel est LA fenêtre de tout le concept ; on doit pouvoir tout y FAIRE.

## Fait — paquet 1 (ch. 1.1, 5, 6)
- Branche `c2/ps-konzept-entsch-p1-1221` (base prod h73 67e843d105). Clé `planspiel:konzept_engagement_1221` AUS, fiche `docs/schalter/planspiel-konzept-engagement-1221.md` (Empfehlung: an).
- Lecteur pur `src/modules/planspiel1215/lesen/engagement1221.js` : `engagementsAus` (Baustelle × Tag × Block, équipe entière, bereit/wackelt/verhindert, jamais « % de postes »), `warumBaum` (5.2), `arbeitsstand` (5.5), `gliederAus` (7 maillons : valeur, Zähler ÷ Nenner, nature gemessen/gezählt/wartet/unbekannt/ohne, échéance → couleur, zuständig), `distinkteStunden` (6.7, les trois exemples du concept en banc), `messbarkeitSatz` (6.6).
- Hôte `host/engagement1221.js` : depuis `app._q.leitstand` déjà lu (ketteAus + weekEinsaetze + offenePosten pour les postes sans personne) ; accesseur NON énumérable `PL_APP.engagement`, branché dans `host/spaet.js` autour de `flussAnlegen`. Aucun nom de personne ne sort.
- Ville `docs/planspiel-1215/plan/p9-engagement.js` (→ `host/planspiel.gen.js` par `node scripts/planspiel-1215/app-bauen.mjs`) : enveloppes `PL.appKette` (gares mesurées dès qu'une valeur existe), `PL.app.chip` (étiquette gN : Ist, nature, échéance), `PL.app.blatt` (fiche gN : « Wahrheit der Zahlen » ; fiche bau.* : « Einsatzzusagen » + « Warum? »), `PL.app.frage("ueberblick")` (engagements, 7 Bahnhöfe, base mesurable). Style posé seulement clé AN.
- Banc app montée : `scripts/planspiel-konzept-1221/echt.mjs` (réutilisable pour chaque paquet : `--pruefung <module>` ; `--basis-dist` = build de la prod pour AUS = prod) + `pruefung-engagement.mjs`.
- Piège : `PL_SEITE.frage(f)` est une BASCULE (déjà ouverte → fermée) ; utiliser `frage(f, true)`.
- Piège : `planspiel-flux-1221.test.js` épinglait la ligne exacte de `spaet.js` ; élargi en regex (le flux reste exigé).

## À faire (dans cet ordre)

### P2 — ch. 14 décision → exécution → Autopilot (clé `planspiel:konzept_entscheidung_1221`)
- Existant à RÉUTILISER : `host/dossierInnen1221.js` + `DossierInnen1221.jsx` (L4, clé `planspiel:v2_dossier_innen_1221`) montent déjà Dossier / Entscheidung anlegen / Ausführung und Lebenszyklus / Selbst-Fälle (écrans V2 avec leurs portes) ; `src/modules/v2/ausfuehrung/` (vorpruefung.js = 14.3, wiederaufnahme1220.js = 14.4, tore.js = 14.6, wirkung.js = 14.7), `src/modules/v2/ansicht/ausfuehrung/phasen1220.js` (14.2).
- Manque : depuis une Einsatzzusage « verhindert/wackelt » de P1 (fiche bau.*, Überblick), un bouton « Entscheiden » qui ouvre le niveau Dossier existant (innenMotor, `DOSSIER_ZIEL = "v2dossier"`) ; dans la ville, l'état du cycle de vie de chaque dossier (Entwurf → geprüft → entschieden → ausgeführt / teilweise → Ergebnis) ; 14.5 « niveau 4 observé » (Selbst-Fälle : action ≠ résultat) ; 14.6 par geste : qui a le droit (tore.js) affiché sur la fiche du geste. Jamais d'écriture directe : seulement les portes de `gestenBruecke` / écrans montés.
### P3 — ch. 15 apprentissage (clé `planspiel:konzept_lernen_1221`)
- Mémoire de résultat : lieu Gedächtnis (L6, `host/gedaechtnisOrt1221.js`) ; fiche de leçon 15.2 ; Josan-Assistent comme accès au modèle (L10, `host/assistentStimme1221.js`) : questions « Warum? » sur une Einsatzzusage et sur un Bahnhof (réponse = `warumBaum`, `gliederAus`).
### P4 — ch. 13 temps et qualité (clé `planspiel:konzept_zeit_1221`)
- Plusieurs horizons (Zeitregler `host/zeit.js` déjà là ; P1 suit la semaine de la Kette — le brancher sur `app.zeit`), quatre dates d'un fait (Ereignis / erfasst / gelesen / gültig), fiabilité d'une source (2e axe 6.2 : frisch / alt / widersprüchlich / ohne Recht), prévisions vérifiables (Prognose vs. Ist, Lage Vorausblick).

## Coordination
- C2-PLANSPIEL-KONZEPT-ABDECKUNG : Wenn?/Machbarkeit ; C2-PS-KONZEPT-KRISE : crise, 3 plans ; C2-PLANSPIEL-EINGESTELLT-2 : réglages ; C2-PLANSPIEL-FLUX-2 : flux (ne pas toucher `p3-karte.js` sans eux) ; C2-GARDES-RETRAIT-2 : plafonds.
