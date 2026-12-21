# Lots terminés mais pas en production — relevé C2-LOTS-OUBLIES, 21.12.2026

Prod comparée : ea05d52206 (reprise/c2-hotfix-h68-1221). Période : commits depuis le 10.12.2026.
Méthode (rejouable, scripts dans le message de commit) :
1. `git branch -r --no-merged ea05d52206` ∩ branches dont la tête date du 10.12 ou après → **462 branches**.
2. Commits sans fusion, depuis le 10.12, hors prod, qui touchent `src/` ou `supabase/` → **734 commits** sur **313 branches**.
3. Pour chacun : (P) même patch déjà en prod (`git patch-id --stable` contre les commits de prod depuis le 25.11) ;
   (C) contenu déjà en prod (le patch s'applique À L'ENVERS sur la prod, ou ≥ 90 % des lignes ajoutées sont dans le même fichier en prod) ;
   (M) 50–90 % des lignes en prod (repris et retravaillé) ; (B) seulement bancs / fichiers générés ; (S) source à juger un par un.

## Chiffres

| Catégorie | Commits |
|---|---|
| P — même patch déjà en prod | 192 |
| C — contenu déjà en prod (autre commit) | 268 |
| M — repris et retravaillé (50–90 %) | 95 |
| B — bancs ou générés seuls (pas de code de l'app) | 105 |
| S — source jugée à la main | 74 |
| **dont VRAIMENT OUBLIÉS avec effet dans l'app** | **1** : D-3 de C2 (réintégré, p1). Les 2 lots C3 vus d'abord comme oubliés ont été écartés par mesure (destinations.tsv) |

## 1. Réglages du Planspiel, autopilot, niveaux (Stufe 1–5) — EN TÊTE (ordre du Chef)

**Tout est déjà en prod.** Les pistes de COORD2 étaient des copies (même patch) de commits du 16.12 déjà posés :

| Piste | Verdict | Preuve |
|---|---|---|
| reprise/c2-lots-perdus-1219 (9 commits : Einstellen « Heute in der App / Startwert », Probe, Zurücknehmen ; gesten/autonomie.js Stufe 1–5 ; « plus de fictif » ; HOTFIX Baustelle A/B/C) | EN PROD (même patch) | 8d5f4864fd = f718fbcc24 (16.12) ; 41eff733d5 = 45b17b9101 ; 3c1b09c09d = 57212cb1a5 ; les 9 patch-id sont dans la prod. `src/modules/planspiel1215/host/einstellen/` (Einstellen.jsx, steuerung.js, erhalten1219.js, festZeilen1219.js…) et `gesten/autonomie.js` existent en prod ; `autonomieSetzen` est appelé par ReglerSeite.jsx:430 et AutonomiePremium.jsx:75. |
| ⚠ dans la même branche : « FIDÉLITÉ 16.12 : plus aucune boucle » (a36f34785c) | DÉJÀ EN PROD (= e484b33258, 16.12) | C'est ce frein que la fenêtre C2-PLANSPIEL-VIVANT retire ; je ne l'ai pas touché. |
| z1/autopilot-1214 — migrations 20261214120800 regler_schnell, 120900, 121000, 121100 | EN PROD | Les 4 fichiers existent dans `supabase/migrations/` de la prod ; 120800, 120900, 121100 identiques à l'octet ; 121000 en prod = version corrigée plus récente (0fac45ebcf, REPRISE-L 17.12). Bancs/captures de la branche : en prod ou périmés. |
| reprise/c2-seul-403-relance-n2-1219c — gedaechtnis/voreinstellung.js + lektionSchalter.js | EN PROD | Les deux fichiers et la clé concept:v2_lektion_revision_1219 (pilot/plan.js) sont en prod. voreinstellung.js est, voulu, importé par AUCUN fichier de l'app (clé concept:v2_gedaechtnis_1216 AUS) : le brancher est un travail NEUF (→ C2-PLANSPIEL-EINGESTELLT). |
| AUDIT-SELBST D1/D2/D4 (selbst_recht, selbst_stopp_deckel, selbst_eigene — plafond Stufe, lignes « eigene ») | EN PROD, renumérotées | 20261219650000_selbst_recht_1219, 20261219660000_selbst_eigene_1219, 20261219670000_selbst_stopp_deckel_1219. |
| archive/planspiel-1219/* (WIP zeit, fil, montage, ablauf-essai : intérieurs, KW de la ville, lien « ablauf:<id> ») | REPRIS (75–90 % des lignes dans la prod) | ex. cc4aa58507 115/139 lignes en prod ; a4a2db39bd 8/10 ; le reste = lignes de WIP réécrites. |
| reprise/planspiel-live-1218 (JUMEAU LIVE E2, pulsLive.js) | REMPLACÉ | host/puls.js en prod fait E1+E2 (mêmes sonnettes, clé planspiel:jumeau_live_1218) ; lesenKlingel est dans klingel.js. |
| reprise/vitesse4-1218 (vorladen1218.js) | REMPLACÉ | host/codeVorladen1219.js (clé perf:planspiel_vorladen) en prod. |
| planspiel_keine_fakezahlen_1219, planspiel_probe_fest_1219, planspiel_saeubern_spaet_1219, icône live .75rem (planspiel3-cles) | EN PROD | clés présentes ; la règle `.pl-live i{…}` est dans planspiel.gen.js. |
| z1/rouge-t3 « 6 boutons désactivés disent pourquoi » (q6 Einstellen = Soll setzen) | EN PROD autrement | q6/Einstellen.jsx:43 et FaktenPrognose.jsx:45 ont leur motif (title) en prod. |
| reprise/rouges-demo-netzverlauf-1219 (Verlauf du Netz INVENTÉ pour la démo) | ÉCARTÉ | contraire à l'ordre « plus de fictif » du 16.12. |
| reprise/pose-m-rollen-1218 (inventaire des rôles, 40 stellen des intérieurs) | SANS EFFET | renomme une constante interne + inventaire d'un banc hors suite (rollen-inventar-wache est dans pglite-ausschluss-1219) ; rien ne change dans l'app. Signalé à C2-INTERIEURS. |

## 2. VRAIMENT OUBLIÉS (effet dans l'app, jamais posés, jamais remplacés)

| Branche | Date | Sujet | Fichiers | Verdict | Suite |
|---|---|---|---|---|---|
| reprise/c2-essai-n-plus-3-1219 @7db8f52805 (C2-CORRIGE-DELTA-N, I70) | 19.12.2026 | ① Alerte grave du terrain : la direction du circuit serveur remise parmi les destinataires (clé concept:v2_alarm_vorrang_1219, AUS) ② D-3 : clé React = id du fait dans « Büro-Unterschied » (titres du catalogue répétés) | propagation/audit12.js, ansicht/zwilling/kontinuitaet.js + Kontinuitaet.jsx, pilot/plan.js, fiche | ② D-3 OUBLIÉ → RÉINTÉGRÉ c2/oublies-p1-1221 @defc4560d8 (PRÊT). ① alarm_vorrang : REMPLACÉ en prod par gfSofort (audit12.js:66, décision COORD 1 lot I94 : la GF est toujours prévenue tout de suite) — vu au banc, non repris. D-2 : déjà dans c3/oubli-graph-uk-id-1221. | fait |
| c3/app-stand-relais-1220 @304eb652fd | 20.12.2026 | fix:app_stand_relais_1220 (AUS) : le relais du Wochenplan ne réveille que si une valeur change | v2/anschluss/appStand.js, schalter.js | ÉCARTÉ PAR MESURE (controle/destinations.tsv:290 « RIEN À POSER », MESSAGES-C3.md:4644 : 2,5–3,1 s sans, 2,5–3,5 s avec, 1 seul réveil) | non repris |
| c3/v2-lage-schnell3-1220 @1acfaf8454 | 20.12.2026 | fix:v2_lage_schnell3_1220 (AUS) : 15 lecteurs de weekEinsaetze par le cache de la semaine | lib/smart/*, lib/weekEinsaetzeLage.js | ÉCARTÉ PAR MESURE (destinations.tsv:338 « RIEN À POSER », pas de gain net : Lage 3,1–4,4 s contre 3,3–3,6 s ; MESSAGES-C3.md:5139). Pas de conflit avec schnell4 (autres calculs : noms, raisons, R-B) | non repris |

Déjà repris aujourd'hui par C3 (K-OUBLIS-D, PRÊT) : zwilling_vorrang_1219, v2_graph_uk_id_1219, huelle_ohne_pont_1219, gehalten_sie, bestand_bewegung, ad4_urlaub_anteilig.
Exclu par C3 (remplacé) : c3/experte-codes-1219.

**Périmètre** : toutes les branches distantes (comptes 1, 2, 3 et fenêtres anciennes z1/*, m*/, a/*) ; 43 branches z1/m*/a/* ont une tête après le 10.12 et sont dans la table §4. Une branche dont la tête est antérieure au 10.12 ne porte aucun commit de la période.

## 3. Les 74 commits « source » jugés un par un

| Commit | Branche | Date | Verdict | Preuve |
|---|---|---|---|---|
| c26329bc10, 8844c60447, 0bd8ef19bf, 64f51ed8eb | z1/rouge-t1, rouge-t6, mesure (13.12) | 13.12 | EN PROD, renumérotées | 20261213114400_zwilling_klassen_nachtrag, 20261213210000_q7_sicherheit, 20261213122000/696400 alle_sinne_einmal, 20261213750000_q7w_search_path_rest |
| 7ad62d2550 + 5906ddff84 | z1/mesure-1213 | 13.12 | ANNULÉ dans la branche (revert) | — |
| 5f639bf388 + 8f6636f498 | z1/mesure-1213 | 13.12 | ANNULÉ (revert, fait par MESURE b608c1bdce) | — |
| bfc6c57390 | z1/porte3-1213 | 13.12 | revert d'essai, non voulu | — |
| 34580a6642 | z1/rouge-t3 | 13.12 | REMPLACÉ | WarumErstes/Herkunft gardés en prod sous HF4 |
| 3b75a51151 | z1/mesure | 13.12 | EN PROD (730500 zwilling_echtzeit) | — |
| 168ec4f4fa | z1/rouge-t3 | 13.12 | EN PROD autrement | voir §1 |
| 19f9bce244 | z1/dok-fix-1214 | 14.12 | REMPLACÉ | projektDoku.css retravaillé depuis en prod |
| e81c9f001b, 6ec124066a, 02bb76aa1f, 102cf1cfe6, 281ec5546c, 59e6435aad | divers | 15–21.12 | GÉNÉRÉ (schalterManifest) | refait par script en prod |
| feca243361, faf1b80fe4 | reprise/tel(efon)-premium-*-1215 | 16.12 | EN PROD autrement | clé hotfix:lv_huelle_gemessen_1215 présente (4 fichiers) |
| a7c8dfa663 | reprise/c8-k5-tb-lohn-1217 | 17.12 | EN PROD autrement | lohn dans signalPlan.js:330 et dans 20261217201600 (liste à 14) |
| fa35a61ab5, 9b5543aced | reprise/planspiel-live-1218 | 18.12 | REMPLACÉ | voir §1 |
| 323fe3a448, 22e8e94785, 8e1aacca51 | reprise/rouges-1218 | 18.12 | REMPLACÉ | gardes d'import réglées autrement (leser.js, maEcht.js modifiés depuis) |
| f9c713d3d8, ddd56e9555, 341f01f673 | reprise/v2-warum-1218 | 18.12 | REMPLACÉ | ansicht/warum/DossierWarum.jsx en prod |
| 4b0bdb5411, eac8cb39c6 | reprise/c2-paie-jsx-1219 | 18.12 | EN PROD | ansicht/verantwortlich/verantwortlich.js identique, KriseVerantwortlich.jsx présent |
| 27a295e3e5, 60c23b18fe | c2-einmal-pur / c2-paie-jsx | 18–19.12 | EN PROD autrement | zyklus.js n'importe plus ausfuehrung/wirkung.js |
| ab13ac3856, 267d11c030 | c2-einmal-pur / c2-essai-n-plus | 19.12 | CADUC (C3 352fb415a3 : « D-1 caduque ») | — |
| 7e1546c436, 7a572aadc0, c269a4e2a3, 83371b0b44 | c2-zugang / stil-cle | 19.12 | REMPLACÉ | zugangc1/ZugangC1Stil (concept:v2_zugang_c1_1219) en prod |
| b1322a9c36, 4ba33dd918, 80dcd56a6f | reprise/c2-paie-jsx-1219 | 19.12 | EN PROD autrement | audit104/erster.js:38-41 lit la frist |
| c7874cccb6 | reprise/pose-m-rollen-1218 | 19.12 | SANS EFFET | voir §1 |
| dddd250cef, 2d4293adfa, 842f15494e | c2 rouges | 19.12 | EN PROD autrement | fristenHost.jsx:8 par appFaul (A61) |
| 7121bcc1ab, d0d755fc59, 7d93cb0c58 | c2 écran choix | 19.12 | EN PROD | Choix.jsx:16 importe szenario/anfrageTor.js |
| d1101f5563, d146cab3fb, fe97b67235 | reprise/vitesse4-1218 | 19.12 | REMPLACÉ | codeVorladen1219.js |
| 258c99bea4, 5c6445887d | c2-403-relance-n2 | 19.12 | EN PROD | voir §1 |
| **7db8f52805** | reprise/c2-essai-n-plus-3-1219 | 19.12 | **D-3 OUBLIÉ → p1** ; alarm_vorrang remplacé (gfSofort) ; D-2 chez C3 | voir §2 |
| a295d2a157, 6dc5a6266f, be8eb7807d | reprise/selbst-d1/d2/d4-1219 | 19.12 | EN PROD, renumérotées | voir §1 |
| 1fbfee022b, 229583a884, 6dc8e48639 | c2 pilot plan.js | 19.12 | EN PROD autrement | plan.js retravaillé (QUELLEN #220-final) |
| 1d431e5943 | reprise/planspiel3-cles-1219 | 19.12 | EN PROD | voir §1 |
| 437e30c4c5 | c2-seul-tafel-stand | 19.12 | EN PROD autrement | V2Tafel.jsx:56 datumAnzeige(b.stand) |
| 6a4fac93ea | c2-seul-sicht-1218 | 19.12 | EN PROD | reel.js:20,79 verdiktFuerLeser |
| 1690589e64 | c2-seul-i161f | 19.12 | EN PROD | clé fix:v2_mz_rechte_ungelesen_1219 présente |
| baaa381171 | reprise/rouges-demo-netzverlauf-1219 | 19.12 | ÉCARTÉ | voir §1 |
| 26e08967e8 | c3/experte-codes-1219 | 19.12 | EXCLU par C3 (remplacé) | PRETS.md C3 18:25Z |
| cce0734bfb | reprise/zwilling-vorrang-1219 | 19.12 | REPRIS par C3 (c3/oubli-zwilling-vorrang-1221, PRÊT) | — |
| 520f9f33e6 | c3/rebase-c1-i161b-01 | 19.12 | EN PROD autrement | repository.js identique |
| 978b4858d2 | c3/planspiel-saeubern-1219 | 19.12 | EN PROD | saeubernSpaet1219.js |
| bb73ce09c2 | c3/dates-berlin-cache-p-1220 | 20.12 | EN PROD | clé fix:dates_berlin_cache_1220 présente |
| 304eb652fd | c3/app-stand-relais-1220 | 20.12 | ÉCARTÉ par mesure | destinations.tsv:290 |
| 1acfaf8454 | c3/v2-lage-schnell3-1220 | 20.12 | ÉCARTÉ par mesure | destinations.tsv:338 |

Les branches `c3/*-1221` (ps-hotes-l*, planspiel-*, rouges*) sont le travail EN COURS d'aujourd'hui, pas des oublis.

## 4. Table par branche (313 branches)

Colonnes : commits hors prod depuis le 10.12 touchant src/ ou supabase/ ; P même patch en prod ; C contenu en prod ; M repris à 50–90 % ; B bancs/générés seuls ; S source jugée (§3).

| Branche | Tête | Commits | P | C | M | B | S |
|---|---|---|---|---|---|---|---|
| archive/planspiel-1219/fenster-ed02f72820 | 19.12.2026 | 1 | 0 | 1 | 0 | 0 | 0 |
| archive/planspiel-1219/montage-26e8a7dc57 | 19.12.2026 | 11 | 0 | 7 | 3 | 1 | 0 |
| archive/planspiel-1219/wip-ablauf-essai-1218 | 19.12.2026 | 15 | 0 | 9 | 5 | 1 | 0 |
| archive/planspiel-1219/wip-fil-1218 | 18.12.2026 | 2 | 0 | 0 | 2 | 0 | 0 |
| archive/planspiel-1219/wip-innen-1218 | 18.12.2026 | 7 | 0 | 4 | 3 | 0 | 0 |
| archive/planspiel-1219/wip-montage-1218 | 19.12.2026 | 5 | 0 | 2 | 3 | 0 | 0 |
| archive/planspiel-1219/wip-zeit-1218 | 18.12.2026 | 8 | 0 | 5 | 3 | 0 | 0 |
| archive/planspiel-1219/wip-zeit2-1218 | 19.12.2026 | 4 | 0 | 3 | 1 | 0 | 0 |
| c3/app-stand-relais-1220 | 20.12.2026 | 2 | 0 | 0 | 0 | 1 | 1 |
| c3/ausf-echt-1219 | 19.12.2026 | 4 | 0 | 2 | 0 | 2 | 0 |
| c3/croisement-r48-team-1219 | 19.12.2026 | 1 | 0 | 0 | 1 | 0 | 0 |
| c3/css-feinschliff-1219 | 19.12.2026 | 4 | 3 | 0 | 1 | 0 | 0 |
| c3/dates-berlin-cache-p-1220 | 20.12.2026 | 2 | 1 | 0 | 0 | 0 | 1 |
| c3/experte-codes-1219 | 19.12.2026 | 2 | 0 | 0 | 0 | 1 | 1 |
| c3/mz-chunks-1219 | 19.12.2026 | 1 | 0 | 0 | 0 | 1 | 0 |
| c3/oubli-gehalten-sie-1221 | 21.12.2026 | 1 | 0 | 0 | 0 | 1 | 0 |
| c3/oubli-graph-uk-id-1221 | 21.12.2026 | 2 | 0 | 0 | 1 | 1 | 0 |
| c3/oubli-huelle-ohne-pont-1221 | 21.12.2026 | 2 | 0 | 0 | 0 | 2 | 0 |
| c3/oubli-zwilling-vorrang-1221 | 21.12.2026 | 1 | 0 | 0 | 0 | 0 | 1 |
| c3/paie-tout-outil-1220 | 20.12.2026 | 1 | 0 | 0 | 0 | 1 | 0 |
| c3/pilot-kopie-ref-gen-1220 | 20.12.2026 | 3 | 0 | 0 | 0 | 3 | 0 |
| c3/planspiel-gedaechtnis-1221 | 21.12.2026 | 1 | 0 | 0 | 0 | 1 | 0 |
| c3/planspiel-hotes-l9b-1221 | 21.12.2026 | 1 | 0 | 0 | 0 | 1 | 0 |
| c3/planspiel-saeubern-1219 | 19.12.2026 | 1 | 0 | 0 | 0 | 0 | 1 |
| c3/ps-hotes-l10-1221 | 21.12.2026 | 1 | 0 | 0 | 0 | 1 | 0 |
| c3/ps-hotes-l11-1221 | 21.12.2026 | 1 | 0 | 0 | 0 | 1 | 0 |
| c3/ps-hotes-l13-1221 | 21.12.2026 | 1 | 0 | 0 | 0 | 1 | 0 |
| c3/ps-hotes-l2-1221 | 21.12.2026 | 1 | 0 | 0 | 0 | 1 | 0 |
| c3/ps-hotes-l3-1221 | 21.12.2026 | 1 | 0 | 0 | 0 | 1 | 0 |
| c3/ps-hotes-l4-1221 | 21.12.2026 | 1 | 0 | 0 | 0 | 1 | 0 |
| c3/ps-hotes-l5-1221 | 21.12.2026 | 1 | 0 | 0 | 0 | 1 | 0 |
| c3/ps-hotes-l6-1221 | 21.12.2026 | 1 | 0 | 0 | 0 | 1 | 0 |
| c3/ps-hotes-l8-1221 | 21.12.2026 | 1 | 0 | 0 | 0 | 1 | 0 |
| c3/ps-hotes-l9-1221 | 21.12.2026 | 1 | 0 | 0 | 0 | 1 | 0 |
| c3/rebase-c1-i161b-01-1219 | 19.12.2026 | 1 | 0 | 0 | 0 | 0 | 1 |
| c3/rebase-pupitre-paie-1219 | 19.12.2026 | 1 | 1 | 0 | 0 | 0 | 0 |
| c3/rebase-zwei-tabs-c1-1219 | 19.12.2026 | 1 | 1 | 0 | 0 | 0 | 0 |
| c3/rouges-essai-a-1219 | 19.12.2026 | 3 | 0 | 2 | 0 | 1 | 0 |
| c3/rouges-n139-1221 | 21.12.2026 | 1 | 0 | 0 | 0 | 1 | 0 |
| c3/rouges-n140-1221 | 21.12.2026 | 1 | 0 | 0 | 0 | 1 | 0 |
| c3/rouges-zero-p-1220 | 20.12.2026 | 2 | 1 | 0 | 0 | 1 | 0 |
| c3/rouges77-p7-1221 | 21.12.2026 | 1 | 0 | 0 | 0 | 1 | 0 |
| c3/v2-lage-schnell3-1220 | 21.12.2026 | 3 | 0 | 0 | 0 | 1 | 2 |
| c3/v2-terrain-schnell-1220 | 20.12.2026 | 1 | 0 | 0 | 0 | 1 | 0 |
| c3/verdicts-a9-1219 | 19.12.2026 | 9 | 9 | 0 | 0 | 0 | 0 |
| claude/gifted-archimedes-phssuy | 20.12.2026 | 9 | 9 | 0 | 0 | 0 | 0 |
| dok/projektdoku-1214 | 14.12.2026 | 18 | 0 | 13 | 4 | 0 | 1 |
| m3/ln-alt-entwuerfe-archiv-1212 | 12.12.2026 | 1 | 0 | 1 | 0 | 0 | 0 |
| m3/offenbach-baustellen-1211 | 12.12.2026 | 3 | 0 | 3 | 0 | 0 | 0 |
| reprise/b-garde-paie-1218 | 18.12.2026 | 1 | 1 | 0 | 0 | 0 | 0 |
| reprise/b57-pont-res-1218 | 18.12.2026 | 1 | 1 | 0 | 0 | 0 | 0 |
| reprise/b58-pont-plan-1218 | 18.12.2026 | 3 | 3 | 0 | 0 | 0 | 0 |
| reprise/b59-pont-netz-1218 | 18.12.2026 | 4 | 4 | 0 | 0 | 0 | 0 |
| reprise/c-maquette-zeit-1219 | 19.12.2026 | 1 | 0 | 0 | 0 | 1 | 0 |
| reprise/c-paie-optin-1219 | 19.12.2026 | 1 | 0 | 0 | 0 | 1 | 0 |
| reprise/c-paie-scripts-1219 | 19.12.2026 | 2 | 2 | 0 | 0 | 0 | 0 |
| reprise/c-paie-scripts-1219b | 19.12.2026 | 5 | 5 | 0 | 0 | 0 | 0 |
| reprise/c2-403-c2-1219 | 19.12.2026 | 14 | 2 | 10 | 1 | 1 | 0 |
| reprise/c2-403-relance-n2-1219 | 19.12.2026 | 75 | 25 | 27 | 4 | 8 | 11 |
| reprise/c2-a-ids-1219 | 19.12.2026 | 9 | 9 | 0 | 0 | 0 | 0 |
| reprise/c2-abwaegung-rang-1219 | 18.12.2026 | 2 | 0 | 2 | 0 | 0 | 0 |
| reprise/c2-appelants-a-1219 | 19.12.2026 | 1 | 1 | 0 | 0 | 0 | 0 |
| reprise/c2-audit-10-4-1219 | 19.12.2026 | 3 | 0 | 2 | 0 | 0 | 1 |
| reprise/c2-audit-final-reste-1219 | 19.12.2026 | 2 | 0 | 2 | 0 | 0 | 0 |
| reprise/c2-audit-reste-1219 | 18.12.2026 | 1 | 0 | 1 | 0 | 0 | 0 |
| reprise/c2-audit-revue-1219 | 19.12.2026 | 41 | 13 | 18 | 1 | 3 | 6 |
| reprise/c2-aus-octet-global-1219-tete3 | 19.12.2026 | 1 | 0 | 0 | 0 | 1 | 0 |
| reprise/c2-b21-1219 | 19.12.2026 | 1 | 0 | 0 | 0 | 1 | 0 |
| reprise/c2-banc-croise-1219 | 19.12.2026 | 41 | 11 | 20 | 1 | 3 | 6 |
| reprise/c2-bancs-paie-coupe-1219 | 19.12.2026 | 59 | 15 | 25 | 3 | 7 | 9 |
| reprise/c2-bancs-uniques-1219 | 19.12.2026 | 75 | 17 | 27 | 8 | 13 | 10 |
| reprise/c2-besoins-keine-paie-jsx-1219 | 19.12.2026 | 2 | 1 | 1 | 0 | 0 | 0 |
| reprise/c2-bestaetigung-verantwortlich-1219 | 18.12.2026 | 2 | 0 | 0 | 0 | 0 | 2 |
| reprise/c2-codiert-getestet-1219 | 19.12.2026 | 2 | 0 | 0 | 1 | 1 | 0 |
| reprise/c2-corrige-delta-n-1219 | 19.12.2026 | 66 | 16 | 25 | 4 | 10 | 11 |
| reprise/c2-corrige-delta-n-1219b | 19.12.2026 | 2 | 0 | 0 | 1 | 1 | 0 |
| reprise/c2-ecran-choix-1219 | 19.12.2026 | 1 | 0 | 0 | 0 | 0 | 1 |
| reprise/c2-einmal-pur-1219 | 19.12.2026 | 58 | 14 | 25 | 3 | 7 | 9 |
| reprise/c2-essai-n-plus-1219 | 19.12.2026 | 70 | 18 | 26 | 4 | 11 | 11 |
| reprise/c2-essai-n-plus-2-1219 | 19.12.2026 | 101 | 29 | 34 | 8 | 18 | 12 |
| reprise/c2-essai-n-plus-3-1219 | 19.12.2026 | 109 | 30 | 35 | 10 | 21 | 13 |
| reprise/c2-fristen-fragil-1219 | 19.12.2026 | 2 | 0 | 1 | 0 | 1 | 0 |
| reprise/c2-garde-cycles-1219 | 19.12.2026 | 1 | 0 | 1 | 0 | 0 | 0 |
| reprise/c2-garde-hotes-1219 | 19.12.2026 | 58 | 15 | 24 | 3 | 7 | 9 |
| reprise/c2-index-besoins-1219 | 19.12.2026 | 9 | 9 | 0 | 0 | 0 | 0 |
| reprise/c2-index-besoins-1219b | 19.12.2026 | 9 | 9 | 0 | 0 | 0 | 0 |
| reprise/c2-index-besoins-1219d | 19.12.2026 | 9 | 9 | 0 | 0 | 0 | 0 |
| reprise/c2-int-audit-reste-1219 | 19.12.2026 | 1 | 0 | 1 | 0 | 0 | 0 |
| reprise/c2-int-audit-reste-1219-49 | 19.12.2026 | 1 | 0 | 1 | 0 | 0 | 0 |
| reprise/c2-int-audit-reste-1219-99 | 19.12.2026 | 1 | 0 | 1 | 0 | 0 | 0 |
| reprise/c2-int-audit-revue-1219 | 19.12.2026 | 1 | 1 | 0 | 0 | 0 | 0 |
| reprise/c2-int-banc-croise-b-1219-tete2 | 19.12.2026 | 1 | 1 | 0 | 0 | 0 | 0 |
| reprise/c2-int-banc-croise-b-1219-tete3 | 19.12.2026 | 2 | 1 | 0 | 0 | 1 | 0 |
| reprise/c2-int-ecran-choix-1219 | 19.12.2026 | 2 | 0 | 0 | 0 | 1 | 1 |
| reprise/c2-int-fristen-fragil-1219b | 19.12.2026 | 3 | 2 | 1 | 0 | 0 | 0 |
| reprise/c2-int-maquette-1219 | 19.12.2026 | 1 | 0 | 0 | 0 | 1 | 0 |
| reprise/c2-int-pilot-branche-1219 | 19.12.2026 | 1 | 0 | 1 | 0 | 0 | 0 |
| reprise/c2-int-pilot-branche-1219-99 | 19.12.2026 | 1 | 1 | 0 | 0 | 0 | 0 |
| reprise/c2-int-pilot-liste-1219-tete | 19.12.2026 | 1 | 0 | 0 | 0 | 0 | 1 |
| reprise/c2-int-pilot-p3-1219 | 19.12.2026 | 3 | 1 | 2 | 0 | 0 | 0 |
| reprise/c2-int-pilot-p3-1219-99 | 19.12.2026 | 4 | 2 | 1 | 0 | 1 | 0 |
| reprise/c2-int-pilot-plan-1219 | 19.12.2026 | 7 | 5 | 2 | 0 | 0 | 0 |
| reprise/c2-int-pilot-plan-1219-99 | 19.12.2026 | 8 | 6 | 1 | 0 | 1 | 0 |
| reprise/c2-int-sens-essai-n-1219 | 19.12.2026 | 4 | 2 | 2 | 0 | 0 | 0 |
| reprise/c2-int-sens-essai-n-1219-99 | 19.12.2026 | 5 | 3 | 1 | 0 | 1 | 0 |
| reprise/c2-int-signalplan-cles-1219 | 19.12.2026 | 1 | 1 | 0 | 0 | 0 | 0 |
| reprise/c2-int-signalplan-cles-1219-tete | 19.12.2026 | 2 | 1 | 0 | 1 | 0 | 0 |
| reprise/c2-int-solveur-reprise-1219 | 19.12.2026 | 2 | 1 | 0 | 1 | 0 | 0 |
| reprise/c2-int-zwei-tabs-c2-1219-99 | 19.12.2026 | 1 | 0 | 1 | 0 | 0 | 0 |
| reprise/c2-integration-1219 | 19.12.2026 | 75 | 26 | 27 | 4 | 8 | 10 |
| reprise/c2-inverse-reel-1219 | 18.12.2026 | 1 | 0 | 1 | 0 | 0 | 0 |
| reprise/c2-kontinuitaet-experte-1219 | 18.12.2026 | 1 | 0 | 1 | 0 | 0 | 0 |
| reprise/c2-langsam-c1-1219 | 19.12.2026 | 1 | 0 | 1 | 0 | 0 | 0 |
| reprise/c2-langsam-geteilt-1219 | 19.12.2026 | 1 | 0 | 0 | 0 | 1 | 0 |
| reprise/c2-langue-1219 | 18.12.2026 | 1 | 0 | 0 | 1 | 0 | 0 |
| reprise/c2-lots-perdus-1219 | 19.12.2026 | 9 | 9 | 0 | 0 | 0 | 0 |
| reprise/c2-maquette-1219 | 19.12.2026 | 1 | 0 | 0 | 0 | 1 | 0 |
| reprise/c2-montages-1219 | 19.12.2026 | 1 | 1 | 0 | 0 | 0 | 0 |
| reprise/c2-mutation-bancs-1219 | 19.12.2026 | 41 | 12 | 19 | 1 | 3 | 6 |
| reprise/c2-paie-garde-1219 | 18.12.2026 | 1 | 1 | 0 | 0 | 0 | 0 |
| reprise/c2-paie-jsx-1219 | 19.12.2026 | 42 | 12 | 19 | 1 | 4 | 6 |
| reprise/c2-patchs-langsam-1219 | 19.12.2026 | 2 | 0 | 1 | 0 | 1 | 0 |
| reprise/c2-perf-1219 | 18.12.2026 | 1 | 1 | 0 | 0 | 0 | 0 |
| reprise/c2-petits-correctifs-1219 | 19.12.2026 | 14 | 3 | 9 | 1 | 1 | 0 |
| reprise/c2-pilot-branche-1219 | 18.12.2026 | 1 | 0 | 1 | 0 | 0 | 0 |
| reprise/c2-pilot-p3-1219 | 18.12.2026 | 14 | 2 | 10 | 1 | 1 | 0 |
| reprise/c2-pilot-validierung-1219 | 18.12.2026 | 1 | 0 | 1 | 0 | 0 | 0 |
| reprise/c2-preuves-lignes-1219 | 19.12.2026 | 56 | 15 | 23 | 3 | 6 | 9 |
| reprise/c2-preuves-registre-n-1219 | 19.12.2026 | 76 | 17 | 27 | 8 | 14 | 10 |
| reprise/c2-r10-503600-1219 | 19.12.2026 | 39 | 12 | 18 | 1 | 3 | 5 |
| reprise/c2-rahmen-importeur-1219 | 19.12.2026 | 1 | 0 | 0 | 0 | 1 | 0 |
| reprise/c2-recette-an-1219 | 18.12.2026 | 15 | 2 | 9 | 1 | 3 | 0 |
| reprise/c2-recette-n-plus-1219 | 19.12.2026 | 64 | 16 | 25 | 4 | 9 | 10 |
| reprise/c2-recette-pose-n-1219 | 19.12.2026 | 2 | 0 | 2 | 0 | 0 | 0 |
| reprise/c2-relecture-c1-pose-l-1219 | 18.12.2026 | 1 | 0 | 1 | 0 | 0 | 0 |
| reprise/c2-relecture-c1-pose-m-1219 | 18.12.2026 | 1 | 0 | 1 | 0 | 0 | 0 |
| reprise/c2-relecture-c2-ecrans-1219 | 19.12.2026 | 24 | 5 | 14 | 1 | 1 | 3 |
| reprise/c2-relecture-c2-ecrans-ba1-1219 | 19.12.2026 | 4 | 0 | 2 | 0 | 0 | 2 |
| reprise/c2-relecture-c2-moteurs-1219 | 19.12.2026 | 16 | 4 | 10 | 1 | 1 | 0 |
| reprise/c2-relecture-delta-n-1219 | 19.12.2026 | 65 | 16 | 25 | 4 | 10 | 10 |
| reprise/c2-relecture-migrations-m-1219 | 18.12.2026 | 1 | 0 | 1 | 0 | 0 | 0 |
| reprise/c2-relecture-pose-m-final-1219 | 19.12.2026 | 1 | 0 | 0 | 1 | 0 | 0 |
| reprise/c2-relecture-pose-n-1219 | 18.12.2026 | 1 | 0 | 1 | 0 | 0 | 0 |
| reprise/c2-relecture-sql-c2-1219 | 19.12.2026 | 38 | 12 | 17 | 1 | 3 | 5 |
| reprise/c2-relecture-vague6-1219 | 19.12.2026 | 75 | 26 | 27 | 4 | 8 | 10 |
| reprise/c2-reprise-mutation-bancs-1219 | 19.12.2026 | 61 | 15 | 25 | 3 | 8 | 10 |
| reprise/c2-reprise-profil-double-1219 | 19.12.2026 | 60 | 15 | 24 | 3 | 8 | 10 |
| reprise/c2-rouges-base-1219 | 19.12.2026 | 38 | 11 | 13 | 3 | 5 | 6 |
| reprise/c2-rouges-essai-2-1219 | 19.12.2026 | 95 | 28 | 33 | 7 | 15 | 12 |
| reprise/c2-rouges-pose-n-1219 | 19.12.2026 | 10 | 3 | 1 | 0 | 4 | 2 |
| reprise/c2-rouges-poses-pures-1219 | 19.12.2026 | 2 | 0 | 0 | 0 | 1 | 1 |
| reprise/c2-rouges-tete-2-1219 | 19.12.2026 | 2 | 0 | 0 | 0 | 1 | 1 |
| reprise/c2-sens-essai-n-1219 | 19.12.2026 | 71 | 17 | 26 | 6 | 12 | 10 |
| reprise/c2-seul-403-relance-n2-1219b | 19.12.2026 | 1 | 0 | 0 | 0 | 0 | 1 |
| reprise/c2-seul-403-relance-n2-1219c | 19.12.2026 | 3 | 1 | 1 | 1 | 0 | 0 |
| reprise/c2-seul-403-relance-n2-1219c-39 | 19.12.2026 | 2 | 1 | 0 | 1 | 0 | 0 |
| reprise/c2-seul-allumage-21-paie-1219 | 19.12.2026 | 2 | 1 | 0 | 0 | 1 | 0 |
| reprise/c2-seul-audit-10-4-1219b | 19.12.2026 | 2 | 0 | 0 | 0 | 1 | 1 |
| reprise/c2-seul-aus-octet-global-1219 | 19.12.2026 | 2 | 1 | 1 | 0 | 0 | 0 |
| reprise/c2-seul-banc-rang-1219 | 19.12.2026 | 1 | 1 | 0 | 0 | 0 | 0 |
| reprise/c2-seul-bancs-froids-1219 | 19.12.2026 | 1 | 0 | 0 | 0 | 1 | 0 |
| reprise/c2-seul-bancs-sans-paie-1219-c | 19.12.2026 | 1 | 0 | 0 | 0 | 1 | 0 |
| reprise/c2-seul-bancs-sans-paie-1219-d | 19.12.2026 | 1 | 0 | 0 | 0 | 1 | 0 |
| reprise/c2-seul-constats-repli-1219 | 19.12.2026 | 2 | 2 | 0 | 0 | 0 | 0 |
| reprise/c2-seul-constats-repli-1219-b | 19.12.2026 | 2 | 1 | 0 | 0 | 1 | 0 |
| reprise/c2-seul-einmal-1219 | 19.12.2026 | 1 | 0 | 0 | 1 | 0 | 0 |
| reprise/c2-seul-empreintes-1219 | 19.12.2026 | 4 | 0 | 1 | 2 | 1 | 0 |
| reprise/c2-seul-epingles-1219 | 19.12.2026 | 1 | 0 | 0 | 1 | 0 | 0 |
| reprise/c2-seul-filtre-pupitre-perf-1219 | 19.12.2026 | 2 | 0 | 1 | 0 | 1 | 0 |
| reprise/c2-seul-i161b-1219 | 19.12.2026 | 1 | 0 | 1 | 0 | 0 | 0 |
| reprise/c2-seul-i161b-1219b | 19.12.2026 | 2 | 0 | 2 | 0 | 0 | 0 |
| reprise/c2-seul-i161b-1219c | 19.12.2026 | 2 | 1 | 1 | 0 | 0 | 0 |
| reprise/c2-seul-i161f-1219 | 19.12.2026 | 1 | 0 | 0 | 0 | 0 | 1 |
| reprise/c2-seul-i161g-1219 | 19.12.2026 | 1 | 0 | 0 | 0 | 0 | 1 |
| reprise/c2-seul-i161g2-1219 | 19.12.2026 | 2 | 0 | 0 | 1 | 0 | 1 |
| reprise/c2-seul-keine-paie-jsx-1219 | 19.12.2026 | 2 | 1 | 1 | 0 | 0 | 0 |
| reprise/c2-seul-liste-karte-1219 | 19.12.2026 | 1 | 0 | 0 | 0 | 1 | 0 |
| reprise/c2-seul-ma-nur-id-1219 | 19.12.2026 | 1 | 0 | 0 | 1 | 0 | 0 |
| reprise/c2-seul-ma-nur-id-1219-prod | 19.12.2026 | 4 | 2 | 0 | 2 | 0 | 0 |
| reprise/c2-seul-ma-nur-id-1219-prod2 | 19.12.2026 | 2 | 0 | 0 | 2 | 0 | 0 |
| reprise/c2-seul-ma-nur-id-1219-tete | 19.12.2026 | 1 | 0 | 0 | 1 | 0 | 0 |
| reprise/c2-seul-ma-optionen-maxalter-1219 | 19.12.2026 | 1 | 0 | 0 | 1 | 0 | 0 |
| reprise/c2-seul-migrations-aller-retour-1219 | 19.12.2026 | 1 | 1 | 0 | 0 | 0 | 0 |
| reprise/c2-seul-moteurs-1216-prod-1219-b | 19.12.2026 | 1 | 0 | 0 | 1 | 0 | 0 |
| reprise/c2-seul-moteurs-1216-tete-1219-b | 19.12.2026 | 1 | 0 | 1 | 0 | 0 | 0 |
| reprise/c2-seul-paie-porte-1219 | 19.12.2026 | 76 | 17 | 27 | 8 | 13 | 11 |
| reprise/c2-seul-pglite-berlin-1219 | 19.12.2026 | 2 | 0 | 2 | 0 | 0 | 0 |
| reprise/c2-seul-pilot-173-174-1219 | 19.12.2026 | 1 | 0 | 0 | 0 | 0 | 1 |
| reprise/c2-seul-pilot-fiches-1219 | 19.12.2026 | 1 | 0 | 0 | 1 | 0 | 0 |
| reprise/c2-seul-pilot-kopie-wort-1219-b | 19.12.2026 | 1 | 0 | 0 | 1 | 0 | 0 |
| reprise/c2-seul-prod-maecht-1219 | 19.12.2026 | 1 | 1 | 0 | 0 | 0 | 0 |
| reprise/c2-seul-r25-r44-echt-1219 | 19.12.2026 | 2 | 0 | 0 | 1 | 0 | 1 |
| reprise/c2-seul-r33-echt-1219b | 19.12.2026 | 1 | 0 | 0 | 0 | 1 | 0 |
| reprise/c2-seul-rahmen-audit08-1219 | 19.12.2026 | 1 | 0 | 0 | 0 | 1 | 0 |
| reprise/c2-seul-recette-an-1219 | 19.12.2026 | 76 | 18 | 27 | 8 | 13 | 10 |
| reprise/c2-seul-regles-ecran-1219 | 19.12.2026 | 1 | 0 | 1 | 0 | 0 | 0 |
| reprise/c2-seul-reinheit-paie-1219 | 19.12.2026 | 1 | 1 | 0 | 0 | 0 | 0 |
| reprise/c2-seul-repli-22-1219 | 19.12.2026 | 1 | 0 | 1 | 0 | 0 | 0 |
| reprise/c2-seul-rouges-anciens-1219 | 19.12.2026 | 1 | 0 | 1 | 0 | 0 | 0 |
| reprise/c2-seul-rouges-ecran-1219 | 19.12.2026 | 1 | 1 | 0 | 0 | 0 | 0 |
| reprise/c2-seul-rouges-tete-3-1219 | 19.12.2026 | 2 | 0 | 0 | 2 | 0 | 0 |
| reprise/c2-seul-sicht-1218-1219 | 19.12.2026 | 1 | 0 | 0 | 0 | 0 | 1 |
| reprise/c2-seul-sicht-ma-nur-ich-prod-1219 | 19.12.2026 | 4 | 0 | 3 | 1 | 0 | 0 |
| reprise/c2-seul-sicht-ma-nur-ich-prod-1219b | 19.12.2026 | 4 | 0 | 3 | 1 | 0 | 0 |
| reprise/c2-seul-sicht-ma-nur-ich-prod-1219c | 19.12.2026 | 4 | 0 | 3 | 1 | 0 | 0 |
| reprise/c2-seul-tafel-stand-1219 | 19.12.2026 | 1 | 0 | 0 | 0 | 0 | 1 |
| reprise/c2-seul-warum-liste-karte-1219 | 19.12.2026 | 2 | 0 | 0 | 0 | 1 | 1 |
| reprise/c2-seul-warum-liste-karte-1219-tete | 19.12.2026 | 1 | 0 | 0 | 0 | 1 | 0 |
| reprise/c2-seul-wochen-ordnung-1219 | 19.12.2026 | 2 | 0 | 1 | 0 | 0 | 1 |
| reprise/c2-seul-wochen-ordnung-1219b | 19.12.2026 | 1 | 0 | 1 | 0 | 0 | 0 |
| reprise/c2-seul-zeit-hotes-1219 | 19.12.2026 | 1 | 0 | 0 | 0 | 1 | 0 |
| reprise/c2-seul-zeit-hotes-1219-tete | 19.12.2026 | 1 | 0 | 0 | 0 | 1 | 0 |
| reprise/c2-seul-ziel-haus-1219 | 19.12.2026 | 1 | 1 | 0 | 0 | 0 | 0 |
| reprise/c2-seul-zugang-parse-1219 | 19.12.2026 | 1 | 0 | 1 | 0 | 0 | 0 |
| reprise/c2-sicht-ma-c2-1219 | 19.12.2026 | 14 | 3 | 9 | 1 | 1 | 0 |
| reprise/c2-sicht-ma-delta-1219 | 19.12.2026 | 3 | 0 | 2 | 0 | 1 | 0 |
| reprise/c2-sicht-ma-n-1219 | 19.12.2026 | 1 | 0 | 1 | 0 | 0 | 0 |
| reprise/c2-sicht-ma-pglite-1219 | 19.12.2026 | 2 | 0 | 2 | 0 | 0 | 0 |
| reprise/c2-signalplan-cles-1219 | 19.12.2026 | 74 | 26 | 26 | 4 | 8 | 10 |
| reprise/c2-solveur-1219 | 18.12.2026 | 3 | 3 | 0 | 0 | 0 | 0 |
| reprise/c2-solveur-reprise-1219 | 19.12.2026 | 59 | 16 | 24 | 4 | 6 | 9 |
| reprise/c2-solveur-schnell-1219 | 18.12.2026 | 2 | 1 | 1 | 0 | 0 | 0 |
| reprise/c2-stil-cle-1219 | 19.12.2026 | 1 | 0 | 0 | 0 | 0 | 1 |
| reprise/c2-train-essai-1219 | 19.12.2026 | 21 | 20 | 0 | 0 | 1 | 0 |
| reprise/c2-ziel-haus-1219 | 18.12.2026 | 3 | 0 | 3 | 0 | 0 | 0 |
| reprise/c2-zugang-c1-1219 | 19.12.2026 | 5 | 0 | 2 | 2 | 1 | 0 |
| reprise/c2-zugang-cle-n-1219 | 19.12.2026 | 1 | 0 | 0 | 0 | 0 | 1 |
| reprise/c2-zwei-tabs-c1-1219 | 19.12.2026 | 2 | 0 | 1 | 0 | 1 | 0 |
| reprise/c2-zwei-tabs-c2-1219 | 19.12.2026 | 12 | 1 | 9 | 1 | 1 | 0 |
| reprise/c2-zwilling-graphe-1219 | 18.12.2026 | 2 | 0 | 2 | 0 | 0 | 0 |
| reprise/c2-zwilling-reel-1219 | 18.12.2026 | 1 | 0 | 1 | 0 | 0 | 0 |
| reprise/c2-zyklus-pur-1219 | 19.12.2026 | 24 | 5 | 12 | 1 | 3 | 3 |
| reprise/c24-garde-f-1217 | 19.12.2026 | 5 | 1 | 3 | 1 | 0 | 0 |
| reprise/c8-k5-tb-lohn-1217 | 17.12.2026 | 1 | 0 | 0 | 0 | 0 | 1 |
| reprise/c8-k6-signale-katalog-1217 | 17.12.2026 | 2 | 1 | 0 | 0 | 0 | 1 |
| reprise/c8-k7-trous-1217 | 18.12.2026 | 1 | 0 | 0 | 1 | 0 | 0 |
| reprise/dossier-audit-1219 | 19.12.2026 | 1 | 1 | 0 | 0 | 0 | 0 |
| reprise/dossier-basis-null-1219 | 19.12.2026 | 1 | 0 | 0 | 0 | 1 | 0 |
| reprise/dossier-d3-chromium-1219 | 19.12.2026 | 1 | 0 | 0 | 1 | 0 | 0 |
| reprise/dossier-rouges-n2-1219 | 19.12.2026 | 6 | 5 | 0 | 0 | 1 | 0 |
| reprise/hotfix-mein-zwilling-1217 | 17.12.2026 | 1 | 1 | 0 | 0 | 0 | 0 |
| reprise/l-1215 | 15.12.2026 | 8 | 1 | 4 | 2 | 1 | 0 |
| reprise/mz-schnell-1218 | 19.12.2026 | 2 | 1 | 1 | 0 | 0 | 0 |
| reprise/p-planspiel-ouverture-1219 | 19.12.2026 | 1 | 0 | 1 | 0 | 0 | 0 |
| reprise/plan-1217 | 21.12.2026 | 9 | 9 | 0 | 0 | 0 | 0 |
| reprise/planspiel-keine-fakezahlen-1219 | 19.12.2026 | 2 | 1 | 0 | 1 | 0 | 0 |
| reprise/planspiel-korrektur-1216 | 17.12.2026 | 1 | 0 | 1 | 0 | 0 | 0 |
| reprise/planspiel-live-1218 | 18.12.2026 | 3 | 0 | 1 | 0 | 0 | 2 |
| reprise/planspiel2-innen-texte-1219 | 19.12.2026 | 2 | 1 | 1 | 0 | 0 | 0 |
| reprise/planspiel3-cles-1219 | 19.12.2026 | 2 | 0 | 1 | 0 | 0 | 1 |
| reprise/planspiel3-cles-essai-1219 | 19.12.2026 | 1 | 0 | 1 | 0 | 0 | 0 |
| reprise/pose-1216-c | 16.12.2026 | 1 | 0 | 0 | 0 | 0 | 1 |
| reprise/pose-m-rollen-1218 | 19.12.2026 | 1 | 0 | 0 | 0 | 0 | 1 |
| reprise/quellen-r2-kreuz-1219 | 19.12.2026 | 1 | 1 | 0 | 0 | 0 | 0 |
| reprise/quellen-r35-cron-1219 | 19.12.2026 | 1 | 1 | 0 | 0 | 0 | 0 |
| reprise/quellen-reponses-1219 | 19.12.2026 | 9 | 9 | 0 | 0 | 0 | 0 |
| reprise/recette-echt-bancs-1219 | 19.12.2026 | 1 | 1 | 0 | 0 | 0 | 0 |
| reprise/recette-nonreg-e975-1219 | 19.12.2026 | 9 | 9 | 0 | 0 | 0 | 0 |
| reprise/rollen-recht2-1219 | 19.12.2026 | 2 | 0 | 1 | 1 | 0 | 0 |
| reprise/rouges-1218 | 19.12.2026 | 4 | 1 | 0 | 0 | 0 | 3 |
| reprise/rouges-demo-netzverlauf-1219 | 19.12.2026 | 1 | 0 | 0 | 0 | 0 | 1 |
| reprise/rouges-planspiel-null-hotfix-1219 | 19.12.2026 | 2 | 0 | 2 | 0 | 0 | 0 |
| reprise/rouges-probe-fest-1219 | 19.12.2026 | 1 | 0 | 0 | 1 | 0 | 0 |
| reprise/selbst-a6-c2-1219 | 19.12.2026 | 9 | 9 | 0 | 0 | 0 | 0 |
| reprise/selbst-d1-recht-1219 | 19.12.2026 | 1 | 0 | 0 | 0 | 0 | 1 |
| reprise/selbst-d2-stopp-deckel-1219 | 19.12.2026 | 2 | 0 | 0 | 0 | 0 | 2 |
| reprise/selbst-d4-eigene-1219 | 19.12.2026 | 1 | 0 | 0 | 0 | 0 | 1 |
| reprise/tel-premium-t1-1215 | 16.12.2026 | 1 | 1 | 0 | 0 | 0 | 0 |
| reprise/tel-premium-t2-1215 | 16.12.2026 | 1 | 0 | 1 | 0 | 0 | 0 |
| reprise/tel-premium-t3-1215 | 16.12.2026 | 1 | 0 | 0 | 0 | 0 | 1 |
| reprise/telefon-premium-lv-1215 | 16.12.2026 | 2 | 0 | 0 | 0 | 0 | 2 |
| reprise/telefon-premium-t1-1215 | 16.12.2026 | 1 | 1 | 0 | 0 | 0 | 0 |
| reprise/telefon-premium-t2-1215 | 16.12.2026 | 1 | 0 | 1 | 0 | 0 | 0 |
| reprise/terrain-aus-octet-banc-f17-1219 | 19.12.2026 | 1 | 1 | 0 | 0 | 0 | 0 |
| reprise/v2-banc-kopie-1219 | 19.12.2026 | 1 | 0 | 1 | 0 | 0 | 0 |
| reprise/v2-raccord-l6-1218 | 18.12.2026 | 1 | 0 | 0 | 1 | 0 | 0 |
| reprise/v2-raccord-l7-1218 | 18.12.2026 | 3 | 0 | 2 | 1 | 0 | 0 |
| reprise/v2-raccord-ma-recette-1218 | 18.12.2026 | 2 | 0 | 0 | 0 | 2 | 0 |
| reprise/v2-warum-1218 | 18.12.2026 | 3 | 0 | 0 | 0 | 0 | 3 |
| reprise/vitesse4-1218 | 19.12.2026 | 4 | 0 | 1 | 0 | 0 | 3 |
| reprise/zwilling-vorrang-1219 | 19.12.2026 | 1 | 0 | 0 | 0 | 0 | 1 |
| ultra/uploads-zwilling-1214 | 14.12.2026 | 1 | 0 | 0 | 1 | 0 | 0 |
| z1/670100-skomm-1213 | 13.12.2026 | 4 | 2 | 1 | 1 | 0 | 0 |
| z1/auto-komm-1214 | 15.12.2026 | 1 | 0 | 1 | 0 | 0 | 0 |
| z1/auto-plan-1214 | 15.12.2026 | 1 | 0 | 1 | 0 | 0 | 0 |
| z1/auto-res-1214 | 15.12.2026 | 1 | 1 | 0 | 0 | 0 | 0 |
| z1/autopilot-1214 | 15.12.2026 | 8 | 0 | 5 | 2 | 1 | 0 |
| z1/c-reste-1213 | 14.12.2026 | 1 | 0 | 0 | 0 | 1 | 0 |
| z1/d1-premium-zwilling-1213 | 13.12.2026 | 1 | 0 | 0 | 1 | 0 | 0 |
| z1/dok-fix-1214 | 14.12.2026 | 14 | 0 | 10 | 3 | 0 | 1 |
| z1/f2b-leitstand-1213 | 13.12.2026 | 4 | 0 | 2 | 1 | 1 | 0 |
| z1/f5b-module-1213 | 13.12.2026 | 8 | 2 | 3 | 3 | 0 | 0 |
| z1/farbe-regler-1213 | 13.12.2026 | 1 | 0 | 1 | 0 | 0 | 0 |
| z1/fusion-fixes-1213 | 13.12.2026 | 1 | 1 | 0 | 0 | 0 | 0 |
| z1/hf1-searchpath-1213 | 13.12.2026 | 33 | 0 | 23 | 5 | 1 | 4 |
| z1/hotfix-kette-1213 | 13.12.2026 | 38 | 2 | 24 | 5 | 1 | 6 |
| z1/hotfix-profil-1213 | 13.12.2026 | 3 | 2 | 1 | 0 | 0 | 0 |
| z1/hotfix-regler-1213 | 13.12.2026 | 57 | 11 | 36 | 4 | 6 | 0 |
| z1/j3-josan-1213 | 13.12.2026 | 3 | 1 | 2 | 0 | 0 | 0 |
| z1/lohn-pruefung-155-1213 | 13.12.2026 | 39 | 3 | 24 | 5 | 1 | 6 |
| z1/mesure-1213 | 13.12.2026 | 41 | 0 | 28 | 6 | 1 | 6 |
| z1/n2-ecrans-1213 | 13.12.2026 | 13 | 2 | 10 | 1 | 0 | 0 |
| z1/n3-circuits-1213 | 13.12.2026 | 33 | 7 | 18 | 1 | 7 | 0 |
| z1/n4-730000-hauptprofil-1213 | 13.12.2026 | 15 | 3 | 7 | 4 | 0 | 1 |
| z1/n4-modules-1213 | 13.12.2026 | 14 | 2 | 7 | 4 | 0 | 1 |
| z1/porte3-1213 | 13.12.2026 | 3 | 2 | 0 | 0 | 0 | 1 |
| z1/q10-sombre-1213 | 13.12.2026 | 1 | 1 | 0 | 0 | 0 | 0 |
| z1/rouge-t1-1213 | 13.12.2026 | 7 | 4 | 1 | 0 | 1 | 1 |
| z1/rouge-t2-1213 | 13.12.2026 | 3 | 1 | 0 | 2 | 0 | 0 |
| z1/rouge-t3-1213 | 13.12.2026 | 24 | 8 | 9 | 5 | 0 | 2 |
| z1/rouge-t6-1213 | 14.12.2026 | 31 | 3 | 20 | 5 | 1 | 2 |
| z1/rouge-t7-1213 | 13.12.2026 | 9 | 7 | 1 | 1 | 0 | 0 |
| z1/zwilling-fusion-1213 | 15.12.2026 | 7 | 1 | 3 | 0 | 2 | 1 |
