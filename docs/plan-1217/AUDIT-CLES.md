# AUDIT CLÉS — toutes les clés que le code lit (DOSSIER, 19.12.2026)

Tête de l'essai : `9cceb27ef3` (reprise/pose-1218-n-essai). Liste des clés : la MÊME règle que `scripts/messung-schalter-manifest.mjs` (`schluesselSammeln` : `read_from ->> '…'` des migrations, `schalterAn("…")` et `…_SCHALTER = "…"` du code, bancs exclus).

**Méthode, colonne par colonne** (tout est mécanique, rien n'est jugé à la main) :
- **fiche** : `docs/schalter/<clé, « : . _ » → « - »>.md`, sinon la première fiche qui cite la clé en entier (règle du manifeste). **Profil** : la fiche contient `**Profil**`. **Rückweg** : la fiche nomme AUS / Rückweg / retour / inverse / rollback (règle du manifeste).
- **banc** : un fichier de banc (`*.test.*` ou `__tests__/`) qui cite la clé en clair OU la constante du code qui la porte (`NOM_SCHALTER = "clé"`). « oui (a/b) » : a bancs sur b parlent AUSSI de AUS / clé absente / inverse. C'est une **présomption** que l'inverse est prouvé, pas une preuve lue test par test : « cite, sans AUS » et « aucun » sont les seuls signaux sûrs.
- **propriétaire** : le sujet du commit qui a CRÉÉ la fiche (`git log --diff-filter=A`), sinon celui du premier fichier qui lit la clé — le préfixe avant « : ».
- **écran** : clé `concept:` / `fix:` lue dans un `.jsx` ou dans un dossier qui contient un `.jsx`. **verdict CSS** : ligne de `docs/plan-1217/einstellung/VERDICTS-CLES-{V2,RACCORD,PLANSPIEL,TERRAIN}.md` (bus 25dd1840cf + essai) qui nomme la clé.
- **prod** : `read_from` de prod, instantané `docs/plan-1217/einstellung/read_from-prod.json` (62c7551293, 18.12 21:17) — **à remplacer par l'état que COORD fournit** ; « absente » = la clé n'est pas dans read_from (donc AUS).

## 1. Bilan

| | toutes (1249) | plan 1217 (suffixe _1217/_1218/_1219 : 176) |
|---|---|---|
| sans fiche | 31 | 19 |
| fiche sans ligne **Profil** | 1088 | 88 |
| fiche sans Rückweg | 2 | 0 |
| aucun banc ne la cite | 37 | 18 |
| bancs qui la citent sans parler de AUS | 39 | 8 |
| clé d'écran (concept:/fix:) | 66 | 44 |
| clé d'écran AVEC verdict CSS | 12 | 12 |
| clé d'écran SANS verdict CSS | 54 | 32 |
| « an » en prod (instantané 18.12) | 1007 | 49 |
| lue par le code ET absente de prod | 153 | 127 |

Aucune clé morte : chaque clé est lue par l'app ou par une migration (c'est la définition de la liste).

La ligne **Profil** n'est exigée que des fiches NOUVELLES (règle du plan 1217) : les 1000 fiches anciennes sans Profil ne sont pas un écart ; les 88 fiches du plan 1217 sans Profil en sont un (liste §3).

## 2. Clés du plan 1217 sans fiche (à écrire)

| clé | lue par | propriétaire | banc | prod |
|---|---|---|---|---|
| `planspiel:audit_1218` | app 1 | PLANSPIEL-2 AUDIT PROFOND DU PLANSPIEL | oui (1/1) | absente |
| `planspiel:innen_antraege_1218` | app 2 | PLANSPIEL V2 1218 · INTÉRIEURS (clé planspiel | cite, sans AUS (1) | absente |
| `planspiel:innen_baustelle_1218` | app 2 | PLANSPIEL V2 1218 · INTÉRIEURS (clé planspiel | oui (1/2) | absente |
| `planspiel:innen_berichte_1218` | app 2 | PLANSPIEL V2 1218 · INTÉRIEURS (clé planspiel | cite, sans AUS (1) | absente |
| `planspiel:innen_fahrgemeinschaft_1218` | app 2 | PLANSPIEL V2 1218 · INTÉRIEURS (clé planspiel | oui (1/1) | absente |
| `planspiel:innen_finanzen_1218` | app 2 | PLANSPIEL V2 1218 · INTÉRIEURS (clé planspiel | oui (1/1) | absente |
| `planspiel:innen_fuhrpark_1218` | app 2 | PLANSPIEL V2 1218 · INTÉRIEURS (clé planspiel | oui (2/2) | absente |
| `planspiel:innen_kommunikation_1218` | app 2 | PLANSPIEL V2 1218 · INTÉRIEURS (clé planspiel | cite, sans AUS (1) | absente |
| `planspiel:innen_kraftstoff_1218` | app 2 | PLANSPIEL V2 1218 · INTÉRIEURS (clé planspiel | oui (1/1) | absente |
| `planspiel:innen_material_1218` | app 2 | PLANSPIEL V2 1218 · INTÉRIEURS (clé planspiel | oui (1/1) | absente |
| `planspiel:innen_mitarbeiter_1218` | app 2 | PLANSPIEL V2 1218 · INTÉRIEURS (clé planspiel | oui (1/2) | absente |
| `planspiel:innen_profile_1218` | app 3 | PLANSPIEL V2 1218 · INTÉRIEURS (clé planspiel | oui (1/1) | absente |
| `planspiel:innen_projekte_1218` | app 2 | PLANSPIEL V2 1218 · INTÉRIEURS (clé planspiel | cite, sans AUS (1) | absente |
| `planspiel:innen_qm_1218` | app 2 | PLANSPIEL V2 1218 · INTÉRIEURS (clé planspiel | cite, sans AUS (1) | absente |
| `planspiel:innen_unterkunft_1218` | app 2 | PLANSPIEL V2 1218 · INTÉRIEURS (clé planspiel | cite, sans AUS (1) | absente |
| `planspiel:innen_verwaltung_1218` | app 2 | PLANSPIEL V2 1218 · INTÉRIEURS (clé planspiel | cite, sans AUS (1) | absente |
| `planspiel:innen_wochenplan_1218` | app 2 | PLANSPIEL V2 1218 · INTÉRIEURS (clé planspiel | cite, sans AUS (1) | absente |
| `planspiel:innen_zwilling_1218` | app 2 | PLANSPIEL V2 1218 · INTÉRIEURS (clé planspiel | oui (2/2) | absente |
| `planspiel:ohne_maquette_1218` | app 2 | Planspiel 1215 · O7 Fiches | oui (2/2) | absente |

## 3. Clés du plan 1217 dont la fiche n'a pas de ligne Profil

| clé | fiche | propriétaire | prod |
|---|---|---|---|
| `concept:vernetzung_1217` | concept-vernetzung-1217.md | B5 · V1 VERNETZUNG | **an** |
| `fix:eine_abwesenheit_1217` | fix-eine-abwesenheit-1217.md | C7 FIX-PROFILS lot 5 | **an** |
| `fix:exklusiv_ressource_1219` | fix-exklusiv-ressource-1219.md | A4 | absente |
| `fix:fuhrpark_gleichzeitig_1218` | fix-fuhrpark-gleichzeitig-1218.md | FUHRPARK-GLEICHZEITIG | absente |
| `fix:leser_akteur_1218` | fix-leser-akteur-1218.md | ROUGE PROD 18.12 | absente |
| `fix:ma_suche_ersatz_1218` | fix-ma-suche-ersatz-1218.md | V2 lot DÉFAUTS | absente |
| `fix:material_gsmr_1218` | fix-material-gsmr-1218.md | C27 | absente |
| `fix:planungspanel_1218` | fix-planungspanel-1218.md | V2 lot DÉFAUTS | absente |
| `fix:profile_alle_1217` | fix-profile-alle-1217.md | C7 FIX-PROFILS lot 6 | **an** |
| `fix:refus_vorab_1218` | fix-refus-vorab-1218.md | C25 erreurs serveur (WIP) | **an** |
| `fix:selbst_geld_zeile_1219` | fix-selbst-geld-zeile-1219.md | AUDIT-SELBST D3 | absente |
| `fix:selbst_rueckgaengig_1218` | fix-selbst-rueckgaengig-1218.md | WIP RACCORD C1 | absente |
| `fix:traeger_profil_1217` | fix-traeger-profil-1217.md | C7 lot 3 | **an** |
| `fix:unterkunft_lesen_1217` | fix-unterkunft-lesen-1217.md | C7 lot 4 | **an** |
| `fix:v2_eskalation_katalog_1219` | fix-v2-eskalation-katalog-1219.md | P · audit A13/A18/A22 (3 clés AUS | absente |
| `fix:v2_leitung_kennung_1219` | fix-v2-leitung-kennung-1219.md | A25 | absente |
| `fix:v2_signal_domaenen_1219` | fix-v2-signal-domaenen-1219.md | P · audit A13/A18/A22 (3 clés AUS | absente |
| `fix:v2_signal_was_text_1219` | fix-v2-signal-was-text-1219.md | P · audit A13/A18/A22 (3 clés AUS | absente |
| `fix:vernetzung_rueckgaengig_1218` | fix-vernetzung-rueckgaengig-1218.md | WIP RACCORD C1 | absente |
| `fix:vertretung_ende_1219` | fix-vertretung-ende-1219.md | A56 n°29 | absente |
| `fix:vertretung_recht_1217` | fix-vertretung-recht-1217.md | C7 FIX-PROFILS lot 6 | **an** |
| `fix:vertretung_vorschlag_1217` | fix-vertretung-vorschlag-1217.md | C7 lot 2 | **an** |
| `fix:ziele_soll_1219` | fix-ziele-soll-1219.md | AUDIT-SELBST D5 | absente |
| `hotfix:alt_weg_1217` | hotfix-alt-weg-1217.md | C8 K8 | **an** |
| `hotfix:antraege_css_1217` | hotfix-antraege-css-1217.md | C25 hotfix Anträge & Belege | **an** |
| `hotfix:chiffres_c5_1217` | hotfix-chiffres-c5-1217.md | WIP C5 | absente |
| `hotfix:chiffres_c_1217` | hotfix-chiffres-c-1217.md | C8 lot 1 | **an** |
| `hotfix:signal_trous_1217` | hotfix-signal-trous-1217.md | C8 K7 | absente |
| `ma:sicht_nur_ich_1219` | ma-sicht-nur-ich-1219.md | C2-SICHT-MA-HORS-V2 (I156) correctif | absente |
| `perf:planspiel_vorladen_1219` | perf-planspiel-vorladen-1219.md | VITESSE 4 · perf | absente |
| `perf:start_schlank_1218` | perf-start-schlank-1218.md | VITESSE 3 WIP | absente |
| `planspiel:ablauf_innen_1218` | planspiel-ablauf-innen-1218.md | PLANSPIEL-2 | absente |
| `planspiel:autopilot_netz_1217` | planspiel-autopilot-netz-1217.md | planspiel A3 17.12 | **an** |
| `planspiel:baustellen_1218` | planspiel-baustellen-1218.md | PLANSPIEL V2 1218 · BAUSTELLEN (clé planspiel | absente |
| `planspiel:design_premium_1218` | planspiel-design-premium-1218.md | PLANSPIEL V2 1218 · DESIGN PREMIUM (clé | absente |
| `planspiel:innen_ansicht_1218` | planspiel-innen-ansicht-1218.md | PLANSPIEL V2 1218 · INTÉRIEURS (clé planspiel | absente |
| `planspiel:innen_signale_1218` | planspiel-innen-signale-ohne-ablauf-1218.md | P · les 5 signaux sans Ablauf ont un int | absente |
| `planspiel:jumeau_live_1218` | planspiel-jumeau-live-1218.md | JUMEAU LIVE 1218 · E1 | absente |
| `planspiel:katalog_1217_1218` | planspiel-liste-1218.md | P · H6 AUDIT PLANSPIEL | absente |
| `planspiel:liste_1218` | planspiel-liste-1218.md | P · H6 AUDIT PLANSPIEL | absente |
| `planspiel:pupitre_1217` | planspiel-pupitre-1217.md | WIP P1 | absente |
| `planspiel:pupitre_motor_1217` | planspiel-pupitre-motor-1217.md | WIP P3 | absente |
| `planspiel:pupitre_probe_1218` | planspiel-pupitre-probe-1218.md | P-A Probe du pupitre (fenêtre P, option A) | absente |
| `planspiel:pupitre_regeln_1217` | planspiel-pupitre-regeln-1217.md | WIP P2 | absente |
| `planspiel:pupitre_stopp_1217` | planspiel-pupitre-stopp-1217.md | P4 | absente |
| `planspiel:quartier_autopilot_1218` | planspiel-montagen-1218.md | PLANSPIEL LOT MONTAGES | absente |
| `planspiel:quartiere_echt_1218` | planspiel-montagen-1218.md | PLANSPIEL LOT MONTAGES | absente |
| `planspiel:seit_blick_1218` | planspiel-seit-blick-1218.md | V2 E3 | absente |
| `planspiel:soll_gesten_1217` | planspiel-soll-gesten-1217.md | planspiel A2 17.12 | **an** |
| `planspiel:spiegel_1217` | planspiel-spiegel-1217.md | PLANSPIEL LOT A5 (reprise de 10b1daca95 | absente |
| `planspiel:zeit_1218` | planspiel-zeit-1218.md | PLANSPIEL LOT ZEIT | absente |
| `sicherheit:eine_hand_beweis_1217` | sicherheit-eine-hand-beweis-1217.md | C14 ③ | **an** |
| `sicherheit:f2b_nur_service_1217` | sicherheit-f2b-nur-service-1217.md | C14 ① | **an** |
| `sicherheit:krank_datum_1217` | sicherheit-krank-datum-1217.md | C14 ② | **an** |
| `sicherheit:sperre_folgt_1217` | sicherheit-sperre-folgt-1217.md | C19 | **an** |
| `vernetzung:admin_tuer_1217` | vernetzung-admin-tuer-1217.md | V9a (LOT 47) | **an** |
| `vernetzung:ausfuehrer_1217` | vernetzung-ausfuehrer-1217.md | B5 · V5 VERNETZUNG | **an** |
| `vernetzung:auto_max_1217` | vernetzung-auto-max-1217.md | LOT 51 AUTO-MAX | **an** |
| `vernetzung:autonomie_beleg_1217` | vernetzung-wirkung-1217.md | B5 · V6 socle + V6.verw.1a VERNETZUNG | **an** |
| `vernetzung:entwurf_objekt_1217` | vernetzung-entwurf-objekt-1217.md | V9b (LOT 49) | **an** |
| `vernetzung:ereignis_1217` | vernetzung-ereignis-1217.md | Vernetzung V7 | **an** |
| `vernetzung:frist_einheit_1217` | vernetzung-wirkung-1217.md | B5 · V6 socle + V6.verw.1a VERNETZUNG | **an** |
| `vernetzung:ich_1217` | vernetzung-ich-1217.md | V9c (LOT 48) | **an** |
| `vernetzung:kette_1217` | vernetzung-kette-1217.md | B5 · V4 VERNETZUNG | **an** |
| `vernetzung:leser_1217` | vernetzung-leser-1217.md | B5 · V2 VERNETZUNG | **an** |
| `vernetzung:luecken_geld_1217` | vernetzung-luecken-1217.md | Vernetzung V8 socle | **an** |
| `vernetzung:luecken_komm_1217` | vernetzung-luecken-1217.md | Vernetzung V8 socle | **an** |
| `vernetzung:luecken_ln_1217` | vernetzung-luecken-1217.md | Vernetzung V8 socle | **an** |
| `vernetzung:luecken_netz_1217` | vernetzung-luecken-1217.md | Vernetzung V8 socle | **an** |
| `vernetzung:luecken_notation_1217` | vernetzung-luecken-1217.md | Vernetzung V8 socle | **an** |
| `vernetzung:luecken_plan_1217` | vernetzung-luecken-1217.md | Vernetzung V8 socle | **an** |
| `vernetzung:luecken_projekte_1217` | vernetzung-luecken-1217.md | Vernetzung V8 socle | **an** |
| `vernetzung:luecken_res_1217` | vernetzung-luecken-1217.md | Vernetzung V8 socle | **an** |
| `vernetzung:luecken_terrain_1217` | vernetzung-luecken-1217.md | Vernetzung V8 socle | **an** |
| `vernetzung:luecken_verw_1217` | vernetzung-luecken-1217.md | Vernetzung V8 socle | **an** |
| `vernetzung:pont_1218` | vernetzung-pont-1218.md | B56 WIP | absente |
| `vernetzung:schutz_regler_1217` | vernetzung-schutz-regler-1217.md | B5 · V3 VERNETZUNG | **an** |
| `vernetzung:wirkung_geld_1217` | vernetzung-wirkung-1217.md | B5 · V6 socle + V6.verw.1a VERNETZUNG | **an** |
| `vernetzung:wirkung_komm_1217` | vernetzung-wirkung-1217.md | B5 · V6 socle + V6.verw.1a VERNETZUNG | **an** |
| `vernetzung:wirkung_lohn_1217` | vernetzung-pont-1218.md | B56 WIP | absente |
| `vernetzung:wirkung_netz_1217` | vernetzung-wirkung-1217.md | B5 · V6 socle + V6.verw.1a VERNETZUNG | **an** |
| `vernetzung:wirkung_notation_1217` | vernetzung-wirkung-1217.md | B5 · V6 socle + V6.verw.1a VERNETZUNG | **an** |
| `vernetzung:wirkung_plan_1217` | vernetzung-admin-tuer-1217.md | V9a (LOT 47) | **an** |
| `vernetzung:wirkung_projekte_1217` | vernetzung-wirkung-1217.md | B5 · V6 socle + V6.verw.1a VERNETZUNG | **an** |
| `vernetzung:wirkung_res_1217` | vernetzung-wirkung-1217.md | B5 · V6 socle + V6.verw.1a VERNETZUNG | **an** |
| `vernetzung:wirkung_terrain_1217` | vernetzung-wirkung-1217.md | B5 · V6 socle + V6.verw.1a VERNETZUNG | **an** |
| `vernetzung:wirkung_verw_1217` | vernetzung-wirkung-1217.md | B5 · V6 socle + V6.verw.1a VERNETZUNG | **an** |
| `zwilling:einheitlich_ensemble_1217` | zwilling-einheitlich-ensemble-1217.md | C6 | **an** |

## 4. Clés du plan 1217 sans banc qui prouve AUS

| clé | banc | lue par | propriétaire | prod |
|---|---|---|---|---|
| `fix:refus_vorab_1218` | **aucun** | app 1 | C25 erreurs serveur (WIP) | **an** |
| `ma:sicht_nur_ich_1219` | **aucun** | app 1 | C2-SICHT-MA-HORS-V2 (I156) correctif | absente |
| `planspiel:innen_antraege_1218` | cite, sans AUS (1) | app 2 | PLANSPIEL V2 1218 · INTÉRIEURS (clé planspiel | absente |
| `planspiel:innen_berichte_1218` | cite, sans AUS (1) | app 2 | PLANSPIEL V2 1218 · INTÉRIEURS (clé planspiel | absente |
| `planspiel:innen_kommunikation_1218` | cite, sans AUS (1) | app 2 | PLANSPIEL V2 1218 · INTÉRIEURS (clé planspiel | absente |
| `planspiel:innen_projekte_1218` | cite, sans AUS (1) | app 2 | PLANSPIEL V2 1218 · INTÉRIEURS (clé planspiel | absente |
| `planspiel:innen_qm_1218` | cite, sans AUS (1) | app 2 | PLANSPIEL V2 1218 · INTÉRIEURS (clé planspiel | absente |
| `planspiel:innen_unterkunft_1218` | cite, sans AUS (1) | app 2 | PLANSPIEL V2 1218 · INTÉRIEURS (clé planspiel | absente |
| `planspiel:innen_verwaltung_1218` | cite, sans AUS (1) | app 2 | PLANSPIEL V2 1218 · INTÉRIEURS (clé planspiel | absente |
| `planspiel:innen_wochenplan_1218` | cite, sans AUS (1) | app 2 | PLANSPIEL V2 1218 · INTÉRIEURS (clé planspiel | absente |
| `vernetzung:luecken_geld_1217` | **aucun** | SQL 1 | Vernetzung V8 socle | **an** |
| `vernetzung:luecken_komm_1217` | **aucun** | SQL 1 | Vernetzung V8 socle | **an** |
| `vernetzung:luecken_ln_1217` | **aucun** | SQL 1 | Vernetzung V8 socle | **an** |
| `vernetzung:luecken_netz_1217` | **aucun** | SQL 1 | Vernetzung V8 socle | **an** |
| `vernetzung:luecken_notation_1217` | **aucun** | SQL 1 | Vernetzung V8 socle | **an** |
| `vernetzung:luecken_plan_1217` | **aucun** | SQL 1 | Vernetzung V8 socle | **an** |
| `vernetzung:luecken_projekte_1217` | **aucun** | SQL 1 | Vernetzung V8 socle | **an** |
| `vernetzung:luecken_res_1217` | **aucun** | SQL 1 | Vernetzung V8 socle | **an** |
| `vernetzung:luecken_terrain_1217` | **aucun** | SQL 1 | Vernetzung V8 socle | **an** |
| `vernetzung:luecken_verw_1217` | **aucun** | SQL 1 | Vernetzung V8 socle | **an** |
| `vernetzung:wirkung_komm_1217` | **aucun** | SQL 2 | B5 · V6 socle + V6.verw.1a VERNETZUNG | **an** |
| `vernetzung:wirkung_netz_1217` | **aucun** | SQL 2 | B5 · V6 socle + V6.verw.1a VERNETZUNG | **an** |
| `vernetzung:wirkung_notation_1217` | **aucun** | SQL 2 | B5 · V6 socle + V6.verw.1a VERNETZUNG | **an** |
| `vernetzung:wirkung_projekte_1217` | **aucun** | SQL 2 | B5 · V6 socle + V6.verw.1a VERNETZUNG | **an** |
| `vernetzung:wirkung_res_1217` | **aucun** | SQL 2 | B5 · V6 socle + V6.verw.1a VERNETZUNG | **an** |
| `vernetzung:wirkung_terrain_1217` | **aucun** | SQL 2 | B5 · V6 socle + V6.verw.1a VERNETZUNG | **an** |

## 5. Clés d'écran : verdict CSS

| clé | verdict CSS | propriétaire | prod |
|---|---|---|---|
| `concept:ablaeufe_v2_1216` | **aucun** | ablaeufe 1216 · phase 2 | **an** |
| `concept:band_premium_reste_1214` | **aucun** | AUTO-1214 concept caché, groupe 1 AUTO-LN | **an** |
| `concept:dispo_nach_stunden_1214` | **aucun** | concept | **an** |
| `concept:faden_premium_1214` | **aucun** | Concept #88 « Fil de l'objet » visible d | **an** |
| `concept:impakt_vor_speichern_1214` | **aucun** | concept | **an** |
| `concept:jumeau_ablaeufe_1216` | **aucun** | ADAPT JUMEAU lot 1a | **an** |
| `concept:kette_im_leitstand_1214` | **aucun** | concept | **an** |
| `concept:leitstand_kette_reste_1214` | **aucun** | AUTO-LN groupe 2 | **an** |
| `concept:plan_unterkunft_1214` | **aucun** | AUTO-PLAN | **an** |
| `concept:planspiel_1215` | **aucun** | concept | **an** |
| `concept:v2_audit_10_4_1219` | **aucun** | V2-MZ audit 10.4 (rapport compte 2, f66f78b5fa) | absente |
| `concept:v2_audit_10_4_suite_1219` | **aucun** | C2-SEUL-AUDIT-10-4 bis (I112) | absente |
| `concept:v2_ausfuehrung_1216` | **aucun** | C9.3 | **an** |
| `concept:v2_buero_listen_1219` | **aucun** | A52 (b) n°25 (V2-RACCORD) | absente |
| `concept:v2_dossier_1216` | **aucun** | C9.3 | **an** |
| `concept:v2_entscheidung_anlegen_1219` | **aucun** | A2 | absente |
| `concept:v2_glossar_1219` | **aucun** | A30 | absente |
| `concept:v2_lage_umfang_1218` | **aucun** | QUELLEN H (vue) | absente |
| `concept:v2_maxalter_1219` | **aucun** | C2-MONTAGES-C2 (F33) | absente |
| `concept:v2_niveau4_1219` | **aucun** | C2-NIVEAU4 | absente |
| `concept:v2_pilot_profil_1219` | **aucun** | C2-PILOT-PROFIL (F10, R11 pilote, concep | absente |
| `concept:v2_population_1219` | **aucun** | C2-POPULATION (F31, audit K3, concept 17 | absente |
| `concept:v2_resilienz_1216` | **aucun** | C9.3 | **an** |
| `concept:v2_signal_zustaende_1218` | **aucun** | V2-RACCORD R4 | absente |
| `concept:v2_ueberwachung_1218` | **aucun** | V2-TERRAIN R8 | absente |
| `concept:v2_ziel_1216` | **aucun** | C9.3 | **an** |
| `concept:v2_ziel_echt_1218` | **aucun** | QUELLEN P-F (audit P, concept 10.6 l.814) | absente |
| `concept:v2_zugang_c1_1219` | **aucun** | C2-SEUL-ZUGANG-C1 (I137) | absente |
| `concept:v2_zwilling_echt_1218` | **aucun** | P Büro/Strategie B2+B3 | absente |
| `concept:v2_zwilling_graphe_1219` | **aucun** | I13 C2-ZWILLING-GRAPHE | absente |
| `concept:verhalten_rest_1214` | **aucun** | Registre | **an** |
| `concept:vernetzung_1217` | **aucun** | B5 · V1 VERNETZUNG | **an** |
| `concept:zeitbefund_ln_1214` | **aucun** | AUTO-PLAN | **an** |
| `concept:ziel_hebel_klick_1214` | **aucun** | AUTO-LN | **an** |
| `fix:403_rest_1218` | **aucun** | ROUGES 403 | absente |
| `fix:fuhrpark_gleichzeitig_1218` | **aucun** | FUHRPARK-GLEICHZEITIG | absente |
| `fix:glocke_prioritaet_zusage_au_1213` | **aucun** | N3 | **an** |
| `fix:kein_falscher_null_1213` | **aucun** | Z1 fusion (squash) | **an** |
| `fix:ks_glocken_badge_1213` | **aucun** | Z1 fusion (squash) | **an** |
| `fix:ma_suche_ersatz_1218` | **aucun** | V2 lot DÉFAUTS | absente |
| `fix:material_gsmr_1218` | **aucun** | C27 | absente |
| `fix:namen_ohne_id_1219` | **aucun** | AUDIT-NOMS V1 E1–E3 | absente |
| `fix:null_statt_0_1218` | **aucun** | QUELLEN fix | absente |
| `fix:planspiel_namen_recht_1219` | **aucun** | A39 fix | absente |
| `fix:profile_alle_1217` | **aucun** | C7 FIX-PROFILS lot 6 | **an** |
| `fix:profile_sicht_1216` | **aucun** | fix-profils 1216 | **an** |
| `fix:refus_vorab_1218` | **aucun** | C25 erreurs serveur (WIP) | **an** |
| `fix:rollen_recht_1219` | **aucun** | fix | absente |
| `fix:selbst_geld_zeile_1219` | **aucun** | AUDIT-SELBST D3 | absente |
| `fix:stundenkette_wahrheit_1213` | **aucun** | HF1 Kette der Stunde | **an** |
| `fix:v2_a53_rueckweg_1219` | **aucun** | V2-MZ A53-1 (fix | absente |
| `fix:vertretung_ende_1219` | **aucun** | A56 n°29 | absente |
| `fix:wochenplan_gleichzeitig_1218` | **aucun** | R7-FIX (fix | absente |
| `fix:ziele_soll_1219` | **aucun** | AUDIT-SELBST D5 | absente |
| `concept:v2_audit_19_1218` | V2 · corrigé : Mesurées dans le paquet : 0 relevé propre. | AUDIT §19 | absente |
| `concept:v2_ausfuehrung_1218` | V2 · corrigé : Mesurées dans le paquet : 0 relevé propre. | LOT E | absente |
| `concept:v2_bedingungen_libell_1218` | V2 · corrigé : Mesurées dans le paquet : 0 relevé propre. | QUELLEN L4 monté (arbitrage COORD 21 | absente |
| `concept:v2_dossier_1218` | V2 · corrigé : Mesurées dans le paquet : 0 relevé propre. | R6 | absente |
| `concept:v2_echte_daten_1217` | TERRAIN · VERT | V2-RACCORD LOT 1 (concept 16.7) | absente |
| `concept:v2_lage_gesten_1218` | V2 · corrigé : 0 relevé (après 1). | QUELLEN L2 | absente |
| `concept:v2_lage_kopf_details_1218` | V2 · corrigé : 0 relevé (après 1). | QUELLEN L1 | absente |
| `concept:v2_quellen_1218` | V2 · corrigé : Mesurées dans le paquet : 0 relevé propre. | QUELLEN R3+E4 | absente |
| `concept:v2_vergleich_tranche_1218` | V2 · corrigé : Le tableau prend sa largeur dans son cadre .v2e-scroll, qui  | QUELLEN K4 (audit B, 17.2 ⑤) | absente |
| `fix:planspiel_null_1218` | PLANSPIEL · forme corrigée ; verdict après tournée complète | fix | absente |
| `fix:planungspanel_1218` | RACCORD · ALLUMER | V2 lot DÉFAUTS | absente |
| `fix:v2_leitung_kennung_1219` | TERRAIN · VERT | A25 | absente |

## 6. Clés plus anciennes que le plan 1217 : sans fiche ou sans Rückweg

| clé | fiche | lue par | banc | prod |
|---|---|---|---|---|
| `bestaetigung:erinnerung_ep_server` | **aucune** | SQL 2 | oui (1/1) | absente |
| `dokumente:fristen_server` | **aucune** | SQL 1 | oui (1/1) | absente |
| `kvs:lohnsaetze` | **aucune** | app 1 · SQL 1 | oui (9/12) | absente |
| `ln:unterschrift_server` | **aucune** | SQL 2 | oui (2/2) | absente |
| `lohn:sammelruecknahme` | **aucune** | app 3 | oui (1/2) | **an** |
| `lohn:umbenennen_empreinte_1128` | **aucune** | SQL 1 | oui (1/1) | **an** |
| `push:abo_erinnerung` | **aucune** | SQL 2 | oui (1/1) | absente |
| `tagesbericht:stand_letzte_7_tage_1201` | tagesbericht-stand-letzte-7-tage-1201.md | app 1 | oui (1/1) | **an** |
| `tagesbericht:stand_monat_erster_1201` | tagesbericht-stand-monat-erster-1201.md | app 1 | oui (1/1) | **an** |
| `unterkunft:fristen_server` | **aucune** | SQL 3 | oui (1/1) | absente |
| `unterweisung:fristen_server` | **aucune** | SQL 1 | oui (1/1) | absente |
| `v2:outbox_idb` | **aucune** | app 1 | cite, sans AUS (3) | absente |
| `zeitbefund:ma_lohn_glocke_1130` | **aucune** | app 1 | oui (3/3) | **an** |
| `zwilling:lohn_pruefung_1213` | **aucune** | app 1 | oui (1/1) | **an** |

## 7. Clés « an » en prod sans aucun banc

| clé | fiche | lue par | propriétaire |
|---|---|---|---|
| `bestaetigung:plan_tor_1121` | bestaetigung-plan-tor-1121.md | app 1 | CONF2-1 |
| `einsatzsteuerung:avis_nur_offen_1128` | einsatzsteuerung-avis-nur-offen-1128.md | app 1 | audit BEST |
| `fix:refus_vorab_1218` | fix-refus-vorab-1218.md | app 1 | C25 erreurs serveur (WIP) |
| `flotte:fuelwk_treffpunkt` | flotte-fuelwk-treffpunkt.md | app 2 | KS-12 (train 41, C5) |
| `fuhrpark:protokoll_josan_formular` | fuhrpark-protokoll-josan-formular.md | app 1 | hf/fuhrpark-uebergabe 18.11 (3) |
| `ln:digital_hinweis` | ln-digital-hinweis.md | app 2 | t41 C-LN-a · M5 · m5/t41-ln-a-1114-r@148 |
| `ln:foto_pdf` | ln-foto-pdf.md | app 2 | t41 C-LN-a · M5 · m5/t41-ln-a-1114-r@701 |
| `ln:kompass_nur_gelesen` | ln-kompass-nur-gelesen.md | app 2 | t41 P77+P40ln · M3.lnp3 · m3/t41-ln-a-11 |
| `ln:rechnung_rueckweg` | ln-rechnung-rueckweg.md | app 2 | t41 P77+P40ln · M3.lnp3 · m3/t41-ln-a-11 |
| `ln:vorbereitet_nur_auf_wunsch` | ln-vorbereitet-nur-auf-wunsch.md | app 4 | Revert "train35 |
| `lohn:klaerung_monat_real` | lohn-klaerung-monat-real.md | app 2 | T42 mois clos · bancs ROUGES d'abord |
| `perf:dokumente_archiv_hinten_1216` | perf-dokumente-archiv-hinten-1216.md | app 1 | C3 |
| `projekte:ist_korrektur_perioden` | projekte-ist-korrektur-perioden.md | app 1 | C · AUDIT-CLÉS paquet 2c |
| `rueck:sperre_alle_schichten` | rueck-sperre-alle-schichten.md | app 1 | T42 mois clos · bancs ROUGES d'abord |
| `team:entwurf_je_person` | team-entwurf-je-person.md | app 1 | Team |
| `unterweisung:nur_eigene` | unterweisung-nur-eigene.md | app 2 | a3-lib sur le 38 |
| `vernetzung:luecken_geld_1217` | vernetzung-luecken-1217.md | SQL 1 | Vernetzung V8 socle |
| `vernetzung:luecken_komm_1217` | vernetzung-luecken-1217.md | SQL 1 | Vernetzung V8 socle |
| `vernetzung:luecken_ln_1217` | vernetzung-luecken-1217.md | SQL 1 | Vernetzung V8 socle |
| `vernetzung:luecken_netz_1217` | vernetzung-luecken-1217.md | SQL 1 | Vernetzung V8 socle |
| `vernetzung:luecken_notation_1217` | vernetzung-luecken-1217.md | SQL 1 | Vernetzung V8 socle |
| `vernetzung:luecken_plan_1217` | vernetzung-luecken-1217.md | SQL 1 | Vernetzung V8 socle |
| `vernetzung:luecken_projekte_1217` | vernetzung-luecken-1217.md | SQL 1 | Vernetzung V8 socle |
| `vernetzung:luecken_res_1217` | vernetzung-luecken-1217.md | SQL 1 | Vernetzung V8 socle |
| `vernetzung:luecken_terrain_1217` | vernetzung-luecken-1217.md | SQL 1 | Vernetzung V8 socle |
| `vernetzung:luecken_verw_1217` | vernetzung-luecken-1217.md | SQL 1 | Vernetzung V8 socle |
| `vernetzung:wirkung_komm_1217` | vernetzung-wirkung-1217.md | SQL 2 | B5 · V6 socle + V6.verw.1a VERNETZUNG |
| `vernetzung:wirkung_netz_1217` | vernetzung-wirkung-1217.md | SQL 2 | B5 · V6 socle + V6.verw.1a VERNETZUNG |
| `vernetzung:wirkung_notation_1217` | vernetzung-wirkung-1217.md | SQL 2 | B5 · V6 socle + V6.verw.1a VERNETZUNG |
| `vernetzung:wirkung_projekte_1217` | vernetzung-wirkung-1217.md | SQL 2 | B5 · V6 socle + V6.verw.1a VERNETZUNG |
| `vernetzung:wirkung_res_1217` | vernetzung-wirkung-1217.md | SQL 2 | B5 · V6 socle + V6.verw.1a VERNETZUNG |
| `vernetzung:wirkung_terrain_1217` | vernetzung-wirkung-1217.md | SQL 2 | B5 · V6 socle + V6.verw.1a VERNETZUNG |
| `zeiten:ist_offen_bis_antwort` | zeiten-ist-offen-bis-antwort.md | app 1 | A2-ma-19 |
| `zwilling:material_warum_1213` | zwilling-material-warum-1213.md | app 1 | Z1 fusion (squash) |

## 8. Table complète

Les 1249 clés, une ligne chacune : `docs/plan-1217/AUDIT-CLES.tsv` (colonnes : clé, plan1217, fiche, Profil, Rückweg, Empfehlung, lue app, lue SQL, bancs, bancs AUS, premier banc, écran, verdict CSS, propriétaire, prod).

Refaire : `node audit-cles.mjs <essai> <dossier VERDICTS-CLES> --prod <read_from-prod.json>` puis ce rendu (scripts dans la fenêtre DOSSIER, scratchpad).
