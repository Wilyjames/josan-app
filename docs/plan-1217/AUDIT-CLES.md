# AUDIT CLÉS — toutes les clés que le code lit (DOSSIER, 19.12.2026)

Arbre audité : `essai c551ec33fe + reprise/dossier-s7-aus-1219@2c287aa957 + reprise/dossier-profil-88-1219@12ee534392 (fusion locale, non poussée)`. Liste des clés : la MÊME règle que `scripts/messung-schalter-manifest.mjs` (`schluesselSammeln` : `read_from ->> '…'` des migrations, `schalterAn("…")` et `…_SCHALTER = "…"` du code, bancs exclus).

**Méthode, colonne par colonne** (tout est mécanique, rien n'est jugé à la main) :
- **fiche** : `docs/schalter/<clé, « : . _ » → « - »>.md`, sinon la première fiche qui cite la clé en entier (règle du manifeste). **Profil** : la fiche contient `**Profil**`. **Rückweg** : la fiche nomme AUS / Rückweg / retour / inverse / rollback (règle du manifeste).
- **banc** : un fichier de banc (`*.test.*` ou `__tests__/`) qui cite la clé en clair OU la constante du code qui la porte (`NOM_SCHALTER = "clé"`). « oui (a/b) » : a bancs sur b parlent AUSSI de AUS / clé absente / inverse. C'est une **présomption** que l'inverse est prouvé, pas une preuve lue test par test : « cite, sans AUS » et « aucun » sont les seuls signaux sûrs.
- **propriétaire** : le sujet du commit qui a CRÉÉ la fiche (`git log --diff-filter=A`), sinon celui du premier fichier qui lit la clé — le préfixe avant « : ».
- **écran** : clé `concept:` / `fix:` lue dans un `.jsx` ou dans un dossier qui contient un `.jsx`. **verdict CSS** : ligne de `docs/plan-1217/einstellung/VERDICTS-CLES-{V2,RACCORD,PLANSPIEL,TERRAIN}.md` (bus 25dd1840cf + essai) qui nomme la clé.
- **prod** : `read_from` de prod, instantané `docs/plan-1217/PROD-CLES-0602.tsv` (bus 43aa176bfa, 19.12 06:02Z, après HOTFIX7, 1770 clés) ; « absente » = la clé n'est pas dans read_from (donc AUS).

## 1. Bilan

| | toutes (1253) | plan 1217 (suffixe _1217/_1218/_1219 : 180) |
|---|---|---|
| sans fiche | 31 | 19 |
| fiche sans ligne **Profil** | 999 | 0 |
| fiche sans Rückweg | 2 | 0 |
| aucun banc ne la cite | 22 | 7 |
| bancs qui la citent sans parler de AUS | 39 | 8 |
| clé d'écran (concept:/fix:) | 67 | 45 |
| clé d'écran AVEC verdict CSS | 12 | 12 |
| clé d'écran SANS verdict CSS | 55 | 33 |
| « an » en prod (PROD-CLES-0602, 19.12 06:02Z) | 1009 | 58 |
| lue par le code ET absente de prod | 137 | 112 |

Aucune clé morte : chaque clé est lue par l'app ou par une migration (c'est la définition de la liste).

La ligne **Profil** n'est exigée que des fiches NOUVELLES (règle du plan 1217) : les 999 fiches anciennes sans Profil ne sont pas un écart ; les 0 fiches du plan 1217 sans Profil en sont un (liste §3).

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

Aucune.

## 4. Clés du plan 1217 sans banc qui prouve AUS

| clé | banc | lue par | propriétaire | prod |
|---|---|---|---|---|
| `fix:refus_vorab_1218` | **aucun** | app 1 | C25 erreurs serveur (WIP) | **an** |
| `planspiel:innen_antraege_1218` | cite, sans AUS (1) | app 2 | PLANSPIEL V2 1218 · INTÉRIEURS (clé planspiel | absente |
| `planspiel:innen_berichte_1218` | cite, sans AUS (1) | app 2 | PLANSPIEL V2 1218 · INTÉRIEURS (clé planspiel | absente |
| `planspiel:innen_kommunikation_1218` | cite, sans AUS (1) | app 2 | PLANSPIEL V2 1218 · INTÉRIEURS (clé planspiel | absente |
| `planspiel:innen_projekte_1218` | cite, sans AUS (1) | app 2 | PLANSPIEL V2 1218 · INTÉRIEURS (clé planspiel | absente |
| `planspiel:innen_qm_1218` | cite, sans AUS (1) | app 2 | PLANSPIEL V2 1218 · INTÉRIEURS (clé planspiel | absente |
| `planspiel:innen_unterkunft_1218` | cite, sans AUS (1) | app 2 | PLANSPIEL V2 1218 · INTÉRIEURS (clé planspiel | absente |
| `planspiel:innen_verwaltung_1218` | cite, sans AUS (1) | app 2 | PLANSPIEL V2 1218 · INTÉRIEURS (clé planspiel | absente |
| `planspiel:innen_wochenplan_1218` | cite, sans AUS (1) | app 2 | PLANSPIEL V2 1218 · INTÉRIEURS (clé planspiel | absente |
| `vernetzung:wirkung_komm_1217` | **aucun** | SQL 2 | B5 · V6 socle + V6.verw.1a VERNETZUNG | **an** |
| `vernetzung:wirkung_netz_1217` | **aucun** | SQL 2 | B5 · V6 socle + V6.verw.1a VERNETZUNG | **an** |
| `vernetzung:wirkung_notation_1217` | **aucun** | SQL 2 | B5 · V6 socle + V6.verw.1a VERNETZUNG | **an** |
| `vernetzung:wirkung_projekte_1217` | **aucun** | SQL 2 | B5 · V6 socle + V6.verw.1a VERNETZUNG | absente |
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
| `concept:v2_ausfuehrung_1216` | **aucun** | C9.3 | aus |
| `concept:v2_buero_listen_1219` | **aucun** | A52 (b) n°25 (V2-RACCORD) | absente |
| `concept:v2_dossier_1216` | **aucun** | C9.3 | aus |
| `concept:v2_entscheidung_anlegen_1219` | **aucun** | A2 | absente |
| `concept:v2_glossar_1219` | **aucun** | A30 | absente |
| `concept:v2_lage_umfang_1218` | **aucun** | QUELLEN H (vue) | absente |
| `concept:v2_maxalter_1219` | **aucun** | C2-MONTAGES-C2 (F33) | absente |
| `concept:v2_niveau4_1219` | **aucun** | C2-NIVEAU4 | absente |
| `concept:v2_pilot_profil_1219` | **aucun** | C2-PILOT-PROFIL (F10, R11 pilote, concep | absente |
| `concept:v2_population_1219` | **aucun** | C2-POPULATION (F31, audit K3, concept 17 | absente |
| `concept:v2_resilienz_1216` | **aucun** | C9.3 | aus |
| `concept:v2_signal_zustaende_1218` | **aucun** | V2-RACCORD R4 | aus |
| `concept:v2_ueberwachung_1218` | **aucun** | V2-TERRAIN R8 | aus |
| `concept:v2_ziel_1216` | **aucun** | C9.3 | aus |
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
| `fix:material_gsmr_1218` | **aucun** | C27 | **an** |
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
| `fix:v2_namen_verdikt_1219` | **aucun** | HOTFIX N1 | **an** |
| `fix:vertretung_ende_1219` | **aucun** | A56 n°29 | absente |
| `fix:wochenplan_gleichzeitig_1218` | **aucun** | R7-FIX (fix | absente |
| `fix:ziele_soll_1219` | **aucun** | AUDIT-SELBST D5 | absente |
| `concept:v2_audit_19_1218` | V2 · corrigé : Mesurées dans le paquet : 0 relevé propre. | AUDIT §19 | aus |
| `concept:v2_ausfuehrung_1218` | V2 · corrigé : Mesurées dans le paquet : 0 relevé propre. | LOT E | aus |
| `concept:v2_bedingungen_libell_1218` | V2 · corrigé : Mesurées dans le paquet : 0 relevé propre. | QUELLEN L4 monté (arbitrage COORD 21 | aus |
| `concept:v2_dossier_1218` | V2 · corrigé : Mesurées dans le paquet : 0 relevé propre. | R6 | aus |
| `concept:v2_echte_daten_1217` | V2 · corrigé : V2E_ECHT_CSS, rendu par V2Stil seulement si echte_daten est  | V2-RACCORD LOT 1 (concept 16.7) | **an** |
| `concept:v2_lage_gesten_1218` | V2 · corrigé : 0 relevé (après 1). | QUELLEN L2 | aus |
| `concept:v2_lage_kopf_details_1218` | V2 · corrigé : 0 relevé (après 1). | QUELLEN L1 | aus |
| `concept:v2_quellen_1218` | V2 · corrigé : Mesurées dans le paquet : 0 relevé propre. | QUELLEN R3+E4 | aus |
| `concept:v2_vergleich_tranche_1218` | V2 · corrigé : Le tableau prend sa largeur dans son cadre .v2e-scroll, qui  | QUELLEN K4 (audit B, 17.2 ⑤) | aus |
| `fix:planspiel_null_1218` | PLANSPIEL · VERT avec la clé de forme AN ; tournée complète 680 vues : 0 débordeme | fix | absente |
| `fix:planungspanel_1218` | RACCORD · ALLUMER | V2 lot DÉFAUTS | **an** |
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

## 7. Clés « an » en prod sans aucun banc qui les cite en toutes lettres

| clé | fiche | lue par | propriétaire | banc AUS par setter / constante (relu à la main) |
|---|---|---|---|---|
| `bestaetigung:plan_tor_1121` | bestaetigung-plan-tor-1121.md | app 1 | CONF2-1 | src/__tests__/m8-nuit-1121/conf2-1-plan-tor-frisch-frist-schalter.test.js (TÉMOIN AUS) |
| `einsatzsteuerung:avis_nur_offen_1128` | einsatzsteuerung-avis-nur-offen-1128.md | app 1 | audit BEST | src/modules/einsatzsteuerung/__tests__/best-1128-glocke-nur-offen.test.js ③ |
| `fix:refus_vorab_1218` | fix-refus-vorab-1218.md | app 1 | C25 erreurs serveur (WIP) | src/lib/__tests__/c25-refus-vorab-1218.test.js ④ |
| `fuhrpark:protokoll_josan_formular` | fuhrpark-protokoll-josan-formular.md | app 1 | hf/fuhrpark-uebergabe 18.11 (3) | src/modules/fuhrpark/__tests__/hf-1118-josan-formular.test.js ④ ⑤ |
| `ln:digital_hinweis` | ln-digital-hinweis.md | app 2 | t41 C-LN-a · M5 · m5/t41-ln-a-1114-r@148 | src/__tests__/t41-ln-a-1114/p75-folge-ln-digital.test.js (cas AUS) |
| `ln:foto_pdf` | ln-foto-pdf.md | app 2 | t41 C-LN-a · M5 · m5/t41-ln-a-1114-r@701 | src/__tests__/t41-ln-a-1114/p75-foto-pdf.test.js ① |
| `ln:kompass_nur_gelesen` | ln-kompass-nur-gelesen.md | app 2 | t41 P77+P40ln · M3.lnp3 · m3/t41-ln-a-11 | src/__tests__/t41-ln-a-1114/p77-kompass-woche-gelesen.test.js ① |
| `ln:rechnung_rueckweg` | ln-rechnung-rueckweg.md | app 2 | t41 P77+P40ln · M3.lnp3 · m3/t41-ln-a-11 | src/__tests__/t41-ln-a-1114/p40-rechnung-zuordnung-rueckweg.test.js ③ |
| `ln:vorbereitet_nur_auf_wunsch` | ln-vorbereitet-nur-auf-wunsch.md | app 4 | Revert "train35 | src/__tests__/hotfix-ln-papier-1112/ln-papier.test.js ① ⑤ ⑥ |
| `lohn:klaerung_monat_real` | lohn-klaerung-monat-real.md | app 2 | T42 mois clos · bancs ROUGES d'abord | — paie : non ouvert (fenêtre DOSSIER), à router par COORD |
| `perf:dokumente_archiv_hinten_1216` | perf-dokumente-archiv-hinten-1216.md | app 1 | C3 | src/__tests__/fix-vitesse-1216/archiv-hinten.test.js ① |
| `projekte:ist_korrektur_perioden` | projekte-ist-korrektur-perioden.md | app 1 | C · AUDIT-CLÉS paquet 2c | src/modules/projekte/__tests__/pn-19-ist-korrektur-perioden.test.js (interrupteur AUS) |
| `rueck:sperre_alle_schichten` | rueck-sperre-alle-schichten.md | app 1 | T42 mois clos · bancs ROUGES d'abord | src/modules/bestaetigung/__tests__/t42-rueck-sperre-alle-schichten.test.js (AUS) |
| `vernetzung:wirkung_komm_1217` | vernetzung-wirkung-1217.md | SQL 2 | B5 · V6 socle + V6.verw.1a VERNETZUNG | src/lib/vernetzung/__tests__/wirkung-komm.test.js ① |
| `vernetzung:wirkung_netz_1217` | vernetzung-wirkung-1217.md | SQL 2 | B5 · V6 socle + V6.verw.1a VERNETZUNG | src/lib/vernetzung/__tests__/wirkung-netz-geld.test.js |
| `vernetzung:wirkung_notation_1217` | vernetzung-wirkung-1217.md | SQL 2 | B5 · V6 socle + V6.verw.1a VERNETZUNG | src/lib/vernetzung/__tests__/wirkung-ln-projekte-notation.test.js ① |
| `vernetzung:wirkung_res_1217` | vernetzung-wirkung-1217.md | SQL 2 | B5 · V6 socle + V6.verw.1a VERNETZUNG | src/lib/vernetzung/__tests__/wirkung-res.test.js |
| `vernetzung:wirkung_terrain_1217` | vernetzung-wirkung-1217.md | SQL 2 | B5 · V6 socle + V6.verw.1a VERNETZUNG | src/lib/vernetzung/__tests__/wirkung-terrain.test.js |
| `zeiten:ist_offen_bis_antwort` | zeiten-ist-offen-bis-antwort.md | app 1 | A2-ma-19 | src/modules/maDesign2/__tests__/mq2-nurlesen-schreiben.test.js (AUS ferme au tap) |

La colonne « par setter » : ces bancs posent la clé par sa fonction (`…Setzen(false)`, `wirkungSchalter(d)`) ou sa constante, et testent AUS ; la recherche de texte exact ne les voit pas. Liste relue à la main (DOSSIER, §7 lot 2, 19.12).

## 8. Table complète

Les 1253 clés, une ligne chacune : `docs/plan-1217/AUDIT-CLES.tsv` (colonnes : clé, plan1217, fiche, Profil, Rückweg, Empfehlung, lue app, lue SQL, bancs, bancs AUS, premier banc, écran, verdict CSS, propriétaire, prod).

Refaire : `node audit-cles.mjs <essai> <dossier VERDICTS-CLES> --prod <read_from-prod.json>` puis ce rendu (scripts dans la fenêtre DOSSIER, scratchpad).
