# État session C — plan 1217 (reprise sans lire la fenêtre)

Dépôt josan-app. Coordination : session_016ocQJatBBaZirdExaWcnyL (depuis le 18.12 14:00 ; l'ancienne session_01XpNVG6… est morte). Fenêtre C relancée le 18.12 14:03 : session_016ocQJXmhffccMSMvcKJwi6.
Règles :
- 1 lot = 1 branche `reprise/c<n>-<nom>-1217`. Commit avec `git -c user.name=REPRISE -c user.email=reprise@bus commit`, chemins explicites seulement. Puis push, vérification `ls-remote` = local, et message « C LOT n PRÊT <branche> <sha> » avec les résultats UTC et Berlin et le build.
- Interdits :
  - sous-agent, autre session ;
  - paie lue, touchée ou importée (lohn*, src/modules/lohn/**, AbwesenheitenView.jsx, woche.js, vertretungQuelle.js) ;
  - ligne ajoutée à App.jsx, à AssistentFrage.jsx ou à un fichier épinglé : modifier sur place, ou créer un fichier ;
  - stash, --no-verify, force-push, PR.
- Toute nouveauté passe sous une clé AUS. Une migration est seulement ÉCRITE, jamais appliquée. Build ≤ 140 assets avec de fausses variables VITE_SUPABASE_* (y compris _PRODUKTION et _STAGING). Vitest avec --maxWorkers ≤ 2.
- RÈGLE CHEFIN 18.12 : toutes les 15 min (au plus tard 20) ReadNotifications + « SYNC C hh:mm UTC : lot · étape · prochain point · bloqué ? » à la coordination (rappel send_later replanifié à chaque fois) ; séries longues en arrière-plan.
- État publié toutes les 10 min : sur la branche courante ET sur reprise/plan-1217 (docs/plan-1217/etat/C.md seul).

## PASSÉ — tous les lots de C (« PROD » = contenu dans la pose en prod reprise/pose-1217-i f0f94a710b)
| Lot | Branche | SHA | Contenu | Migrations (écrites) | Clés (livrées AUS) | Prod |
|---|---|---|---|---|---|---|
| C1 | reprise/c1-migrations-l-1217 | 546fbaa6cd | 4 migrations déjà en prod remises dans le dépôt (rejeu de reprise/l-1215), listes de bancs | 20261214120800, 120900, 121000, 121100 | — | PROD |
| C2 | reprise/c2-tel-premium-1217 | ef08af7b43 | TEL-PREMIUM T1 (--tp-linie-stark) et T2 (.mx-sh-h small) rejoués | — | — | PROD |
| C2b | reprise/c2b-freigabe-1217 | 94f0495807 | freigabe_vorab : la session MA se lit au profil (compte de bureau avec fiche n'est plus refusé) | — | — | PROD |
| C3 | reprise/c3-fix-vitesse-1217 | b329aa4cc5 | FIX-VITESSE rejoué (points 3, 7, 8, 6) | 20261216100900 | perf:vendor_export_1216, perf:zwilling_schnell_1216, perf:wochenplan_impakt_1216, perf:dokumente_archiv_hinten_1216 | PROD |
| C4 | reprise/c4-wahre-worte-1217 | 68ca6ae63c | FIX-COHÉRENCE : mots vrais, « du », « Std. », glossaire | — | hotfix:wahre_worte_1216, hotfix:du_std_1216, hotfix:glossar_1216, hotfix:menue_zwilling_1216 | PROD |
| C5 | reprise/c5-projektierung-kv-1217 | ee57453635 | 20261116100000 : contenu déjà en prod, à inscrire au registre ; requête de vérification en lecture seule | (20261116100000 : décision seulement) | — | PROD |
| C6 | reprise/c6-fix-serveur-1217 | 89c92d9b32 | FIX-SERVEUR lot 5 fusionné, précalcul par tic remesuré, fix regler-messung | 20261217100000 | (banc lié à fix:profile_sicht_1216) | PROD |
| C7–C9 | reprise/c9-v2-1217 et c8-* | — | lots de la session V2, pas de C | — | — | — |
| C10 | reprise/c10-audit-preuves-1217 | 39a4742993 | audits 1–4 : preuves de lecture intégrale, rapports versés | — | — | PROD |
| C11 | reprise/c11-constats-c10-1217 | 2f0e0c833e | les 3 constats de C10 (1 faux retiré, garde grenze, filtre lohn de messung-vitesse) | — | — | PROD |
| C12 / C12b | reprise/c12-rouges-1217 | 8b71121bf6 | agenten-responsive (.lzu-teil), pose-generalprobe (exception nommée netz_echt_alles_lohnwort), rechte-matrix ① | — | (hotfix:lager_zuordnen_1215, existante) | PROD |
| C13 | reprise/c13-audit2-lecture-1217 | d9837ac8f6 | audit 2 : 81 fichiers restants lus, registre de 837 fichiers | — | — | PROD |
| C14 | reprise/c14-securite-1217 | 1e5606e920 | sécurité : 3 constats de l'audit 2 | 20261217410000, 410100, 410200 | sicherheit:f2b_nur_service_1217, sicherheit:krank_datum_1217, sicherheit:eine_hand_beweis_1217 (allumées en prod) | PROD |
| C15 | — | — | pas de lot C | — | — | — |
| C16 + C18 | reprise/c16-rouges-1217 | 70a16a40c5 | rouges et bancs sautés de la pose (vertretung 24/24, a16c) | — | — | PROD |
| C17 | reprise/c17-manifest-1217 | 4614e658fd | m02 : référence de prod remise à jour, vergleich 0, betriebsakte ①② | — | — | PROD |
| C19 | reprise/c19-sperre-1217 | c37e2d6370 | konto_gueltig_sperre suit toute table nouvelle (event trigger), acte ③ | 20261217420000 | sicherheit:sperre_folgt_1217 (allumée en prod) | PROD |
| C20 | reprise/c20-rechte-rouges-1217 | f5476b71b8 | revoke d'anon sur signale_v2_*, gardes t2k et planspiel | 20261217420100 | — | PROD |
| C21 | reprise/c21-h4-1217 | f58652686a | H4 ④ : le Planspiel n'atteint plus src/supabase.js | — | — | PROD |
| C22 | reprise/c22-gardes-1217 | cef7795ff9 | gardes 1215 et q9 : fichiers rendus à l'octet, lignes repliées, polices au jeton | — | — | PROD |
| C23 | reprise/c23-gardes-1217 | 2ec5962336 | chiffres-einsatz ⑤ (_paieCode), b6bis, design.klassen | — | — | PROD |
| C25 | reprise/c25-hotfix-antraege-css-1217 | 19ae0bb022 | hotfix CSS Anträge & Belege (tuiles égales, titres sans césure, en-tête pleine largeur) | — | hotfix:antraege_css_1217 (allumée en prod, pose h) | PROD |
| C24a | reprise/c24-garde-f-1217 | 8456f7bac7 | merge pose-1217-h ; ETAT-CIBLE +13 gardes (prod "an") → t12 vert | — | — | non (à poser) |
| C24b | reprise/c24-garde-f-1217 | ca34c4dcce | merge pose-1217-i ; le lecteur _katalog lit la forme de 200600 (migration non modifiée), +13 tables dans SPAETER_KLASSIERT → wache1 vert | — | — | non (à poser) |
| C26 | reprise/c24-garde-f-1217 | b3d060a6f5 | vérification de couverture V2 : docs/plan-1217/C26-couverture-v2.md (pose-k src/modules/v2 52 fichiers 855/856 UTC et Berlin, rouge = garde zeit.test:290 périmé ; selbst 36/36, recette 210/210, registre et stadt verts) ; trous T1–T4, partiels P1–P10 | — | — | non (document) |
| C24-PROD | reprise/c24-prod-rouges-1218 | 92e21a201f | rouges de prod sortis à part (ordre de la Chefin) sur pose-1217-k : 20261218100000 (anon sur alt_ablauf_weg_tor), EntlastenFalte police, 201400 garde ; bancs verts UTC+Berlin sauf schrift (part V2 stil.js) ; build 142/400, 0 hôte ; + les 15 bancs pglite tagesbericht (beforeAll 201400) verts UTC+Berlin sur pose-k 92e21a201f, 0 failed/skipped | 20261218100000 | — | non (à poser) |
| C25-SERVEUR | reprise/c25-serveur-1218 | 94a0d97436 | erreurs serveur prod (403/42501) : point 1 leserRpc.js (clé zwilling:freigabe_vorab_1216), points 2–4 src/lib/refusVorab1218.js (clé NEUVE fix:refus_vorab_1218 AUS), point 5 bruit normal ; rapport docs/plan-1217/C25-serveur.md ; 152 bancs liés UTC 1518/1(revue droles corrigée)/16 skip (css-browser, artefact worktree) Berlin 1519/0/16 ; build 142/400 0 hôte ; PRÊT envoyé | — | fix:refus_vorab_1218 | non (à poser) |
| C27 PRIORITÉ 1 | reprise/c27-material-gsmr-1218 | b69fa6c079 | GSM-R → std-gmsr : outil scripts/dispo/material-rattacher.mjs (patron woche-ersetzen-tabellen) + clé fix:material_gsmr_1218 (AUS) ; banc PGlite 6/6 UTC+Berlin ; essai staging 06.09-12.09.27 aller+retour rc 0 ; essais prod sans écriture KW50 11, KW51 19, KW52 +7 bloc 4 Mühlberg ; photo réelle 19-06-02-890Z ; PRÊT envoyé ; APPLIQUÉ EN PROD par la coordination rc 0 (KW50 21, KW51 19, KW52 7 lignes std-gmsr ; photos 19-22-14-710Z, 19-22-32-565Z, 19-22-49-414Z) ; entre dans la pose l | — | fix:material_gsmr_1218 (à « an » après déploiement) | PROD (données) |
Chaque lot a sa note dans docs/plan-1217/C<n>.md (C24 : C24.md).

## PRÉSENT — C24 relancé depuis 0 (18.12, session_016ocQJXmhffccMSMvcKJwi6)
- Merge de origin/reprise/pose-1217-j (de7348af1b) dans reprise/c24-garde-f-1217 → 9896431c89 (générés à jour, rassembler --check ok, git status vide).
- Build factice sur 9896431c89 : rc 0, 139 assets (≤ 140, sw-assets non fusionné ici), 0 hôte.
- Suite complète lancée sur 9896431c89 : scratchpad/c24/run.sh = `TZ=<tz> timeout 14400 npx vitest run --shard=i/4 --maxWorkers=2 --reporter=json --outputFile=<tz>-i.json`, i = 1..4, UTC puis Berlin, une tranche à la fois (détaché par setsid nohup).
- Les résultats de chaque tranche terminée sont recopiés ci-dessous (auto, toutes les 10 min).

### Avancement des tranches C24 (automatique)
```
UTC 1/4 sur 9896431c89 : fichiers 2790, tests 24907 passed / 14 failed / 221 skipped|todo ; fichiers rouges 18
   ROUGE src/__tests__/audit-gesten-und-gardes.test.js
   ROUGE src/__tests__/design.schrift-einheitlich.test.js
   ROUGE src/__tests__/v10.oeil-sol-propre-port-libre.test.js
   ROUGE tests/ablaeufe-1216/vernetzung-banc.test.mjs
   ROUGE src/__tests__/c20-rechte-1217/anon-rechte-pglite.test.js
   ROUGE src/__tests__/m2-s-komm/lot4-dispo-gruppe-seit-pglite.test.js
   ROUGE src/__tests__/parcours-015-1111/tl-abwesenheiten-schirm.test.js
   ROUGE src/__tests__/parcours-015-1111/tl-antraege-schirm.test.js
   ROUGE src/__tests__/sim5-korrektur-perf/notifications-lecture-dauer-pglite.test.js
   ROUGE src/__tests__/t18/t18-worker-nacht-pglite.test.js
   ROUGE src/lib/zwilling/__tests__/jumeau-motor-ids-1217-pglite.test.js
   ROUGE src/lib/zwilling/__tests__/motor-id-1217.test.js
   ROUGE src/modules/signale1216/__tests__/tagesbericht-erinnerung-buero-1217-pglite.test.js
   ROUGE src/modules/tagesbericht/__tests__/ablauf-pglite.test.js
   ROUGE src/modules/tagesbericht/__tests__/aufbewahrung-pglite.test.js
   ROUGE src/modules/tagesbericht/__tests__/classeur-ops.test.js
   ROUGE src/modules/tagesbericht/__tests__/purge-fenster-offen-pglite.test.js
   ROUGE src/modules/tagesbericht/__tests__/vorrat-pglite.test.js
UTC 2/4 sur 9896431c89 : fichiers 2790, tests 25794 passed / 21 failed / 125 skipped|todo ; fichiers rouges 9
   ROUGE src/__tests__/corr-verwaltung-1111/dokumente-schirm-browser.test.js
   ROUGE src/__tests__/l-storage-1111/off-c-01-rueckkehr-mit-erwartung-geht-allein.test.js
   ROUGE src/__tests__/lauf4/leser-anker-poser.test.js
   ROUGE src/__tests__/parcours-015-1111/garde-p015.test.js
   ROUGE src/__tests__/t18/t18-worker-tabellen-pglite.test.js
   ROUGE src/lib/zwilling/__tests__/zwilling-katalog-1204-pglite.test.js
   ROUGE src/modules/tagesbericht/__tests__/dsgvo-etapes-pglite.test.js
   ROUGE src/modules/tagesbericht/__tests__/netz-simulationsbericht-2-browser.test.js
   ROUGE src/modules/tagesbericht/__tests__/uebergabe-pglite.test.js
UTC 3/4 sur 9896431c89 : fichiers 2790, tests 25540 passed / 22 failed / 54 skipped|todo ; fichiers rouges 16
   ROUGE src/__tests__/audit-knopf-ohne-grund.test.js
   ROUGE src/__tests__/v10.loi.test.js
   ROUGE tests/ablaeufe-1216/d2-alt-zuordnung.test.mjs
   ROUGE tests/ablaeufe-1216/d5-abdeckung.test.mjs
   ROUGE tests/ablaeufe-1216/katalog-banc.test.mjs
   ROUGE src/__tests__/lauf4/liens.test.js
   ROUGE src/__tests__/lot-f-lesen-1111/dokumente-seit-pglite.test.js
   ROUGE src/__tests__/lot-h/pglite-modell.test.js
   ROUGE src/__tests__/m2-dok-archiv-1112/dok-archiv-ohne-warten-pglite.test.js
   ROUGE src/__tests__/profils-1111/verw-c-sondes.rouge.test.js
   ROUGE src/__tests__/preuves-1111/p016-radar-karte-person.test.jsx
   ROUGE src/__tests__/rechte/rollen-inventar-wache.test.js
   ROUGE src/__tests__/w2/m02-manifest-rekonstruktion-pglite.test.js
   ROUGE src/__tests__/w4/k3-dokumente-vorversionen-pglite.test.js
   ROUGE src/lib/zwilling/__tests__/a16c-ausfuehren-marken-1204-pglite.test.js
   ROUGE src/modules/tagesbericht/__tests__/hotfix-profil-1213-transversal-pglite.test.js
progress : 2026-12-18T21:10:23Z ARRÊT sur ordre de la coordination (pose k déjà testée)
```
- Tri des rouges, tranche par tranche : docs/plan-1217/C24.md (UTC 2/4 trié : paquet c2787676a4 ; UTC 1/4 trié : 4 paquets de correction cc48dba94b, 1b3b83ca8f, 826b75b967, 5aedae09e2 ; NOUVELLE migration 20261218100000 écrite ; restent 3 bancs de B).
- Les tranches 2–4 tournent sur l'arbre de travail : elles voient déjà ces corrections.
- UTC 3/4 (25 540 / 22 rouges, 16 fichiers) : rouges confirmés sur k corrigés sur reprise/c24-rouges3-1218 @2df5213e3c (depuis pose-k) — PRÊT envoyé 20:55Z. Rapport docs/plan-1217/C24-rouges3.md (sur cette branche). UTC+Berlin verts : modell 8/8, k3 28/28, dok-archiv 5/5, work_mem 3/3, m02 2/2, a16c 4/4, jumeau 5/5+5/5, hotfix-profil 22/22+21/21, p016 2/2+3/3, liens 11/11, liens-format 10/10, deckung 21/21, bilan 11/11, audit-knopf 3/3, v10.loi 8/8, rollen-inventar 13/13, 21 bancs d'écrans 21/21, verw-c 1/1 (dist factice) ; build 142/400, 0 hôte. Restent à B : d5-abdeckung, d1-dissection, d5bis, d2-alt-zuordnung, katalog-banc.
- La tranche UTC 4/4 lancée à 18:52 s'est arrêtée sans fin de journal : relancée à ~20:56Z (run.sh), puis Berlin 1→4.

- 21:15Z : suite complète LOT 24 ARRÊTÉE sur ordre de la coordination (pose k déjà en prod et testée ; « ne rien retester »). rouges3 intégré à la pose l.
- PRÉSENT : lot SPRACHE (UI allemande) PRÊT 22:02 — reprise/c-sprache-1218 @84e77ebc4a : balayeur scripts/sprache-1218/francais-sichtbar.mjs, sources 0 français, catalogue traduit à la source (voie b de B), migration 20261218530000_vernetzung_folgen_deutsch (UPDATE des 4 signaux de 120600), banc 7/7 UTC+Berlin. Liste datée 3907 (diagnose ×2 + fiche.gen PLANSPIEL) ; relancer --bestand après fusion de 557a15b45f. Attente du retour COORD.
- PRÉSENT 22:10 : lot URGENT KLASSEN-NACHTRAG PRÊT — reprise/klassen-nachtrag-1218 @975579de5c (depuis d454b85b13) : migration 20261218531000_v2_klassen_nachtrag (v2_signal_marken, zwilling_melde_puls = betrieb), wache1 9/9 UTC+Berlin. Attente COORD.

## FUTUR — dans l'ordre
1. Laisser finir UTC 1–4 puis Berlin 1–4 (si la session meurt : relancer run.sh ci-dessus sur la tête de la branche ; les tranches consignées ici ne sont PAS à refaire).
2. Rejouer chaque rouge SEUL (TZ du rouge, --maxWorkers=1) ; courses connues : gewohnheit-ruhig, hotfix-wochenplan « manifeste ».
3. Corriger les rouges hors paie / hors App.jsx (code ou test périmé, expliqué), commit + push par paquet.
4. « C LOT 24 PRÊT reprise/c24-garde-f-1217 <sha> » à session_016ocQJatBBaZirdExaWcnyL : UTC, Berlin, build, tableau des rouges restants.
5. C26 LIVRÉ (b3d060a6f5, message envoyé). Ne pas coder les trous sans accord de la coordination.

_Mis à jour : 2026-12-19T02:04:59Z UTC — 03:04 Berlin_
