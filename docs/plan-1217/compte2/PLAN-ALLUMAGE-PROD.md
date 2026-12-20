# PLAN-ALLUMAGE-PROD — clés V2 que le compte 2 demande d'allumer en prod (lot I165b, COMPTE 2, 19.12.2026)

> Docs seuls, 0 ligne de code, rien touché en prod ni en staging. Pour le compte 1 (C1).
> Relevé : `Sat Dec 19 09:05:03 UTC 2026` (date -u).

## Sources (lecture seule)

| Source | Branche @ sha | Ce qui en est tiré |
|---|---|---|
| BILAN-3 | `reprise/c2-bilan-3-1219` @ `9dce49aadc`, `docs/plan-1217/compte2/BILAN-3.md` | les 35 BESOIN C1 (l.45–62), règle sans_kopie (l.76), ROUGE §10.2 (l.80) |
| BILAN-2 (n° 4) | tête d'essai, `docs/plan-1217/compte2/BILAN-2.md` l.310 | les 38 clés ALLUMER |
| Verdict I167b | `c2aa7682ce` (dans la tête), `docs/plan-1217/compte2/ALLUMAGE-21.md` l.30–54 | 16 ALLUMER, 5 BLEIBT AUS |
| Contrôle prod | `reprise/c2-prod-r0-controle-1219` @ `f022e47ce2`, `docs/plan-1217/compte2/PROD-R0-CONTROLE.md` | défauts 01, 02, 02b, 03 (l.66–72), rejeu sur 5ad3b1a410 (l.247–252) |
| PROD-SHA | `reprise/plan-1217` @ `528dcab93f`, `docs/plan-1217/PROD-SHA` | clés AN en prod (l.9–12), sha prod (l.1–6) |
| RALLUMAGE | même branche, `docs/plan-1217/RALLUMAGE-V2-1219.md` | paquets R0–R3 (l.34–110), DÉCISION COORD (a) (l.107–108) |
| Relevé des clés prod | même branche, `docs/plan-1217/einstellung/ist-prod-1219-0050.json` (00:50Z) + `CLES-V2-ETEINTES-INCIDENT-1219.txt` | état AN/AUS avant 05:59Z |
| Fiches | `docs/schalter/<clé>.md` sur la tête d'essai `f6a860c6f8`, ou sur la branche c2 quand la clé n'est pas encore posée | banc, clés à allumer ensemble |

Tête d'essai incluse : `reprise/pose-1218-n-essai` @ **`f6a860c6f8`**. Les mesures ont été faites sur `345b7076f0`. Le seul commit
ajouté depuis (`9a442e6c0d`, PLANSPIEL-3) ne touche aucune des 74 clés : son diff `src` ne contient que `concept:vernetzung_1217` et
`fix:planspiel_texte_1219`.

## Prod de référence

- Demandée : **`5ad3b1a410`** (PROD-SHA l.5, 07:57Z).
- **À noter** : PROD-SHA l.1 donne aujourd'hui **`43a3f1851e`** (08:43Z = 5ad3b1a410 + DOSSIER lot C + RACCORD UUID + DOSSIER lot D,
  l.2–4). Les deux contrôles ont été refaits sur `43a3f1851e`. Résultat identique pour les 74 clés : même `git grep`, même
  `merge-base --is-ancestor`.
- `5ad3b1a410` et `43a3f1851e` sont ancêtres de la tête d'essai. La tête a **1 623 commits** de plus que 5ad3b1a410
  (`git rev-list --count 5ad3b1a410..345b7076f0`).

## Comment lire « posé » et « AN »

- **Code en prod (5ad3b1a410)** : on cherche un commit qui pose le lecteur de la clé, puis on lance
  `git merge-base --is-ancestor <sha> 5ad3b1a410`.
  - Pour une clé de la tête : premier commit de `5ad3b1a410..HEAD` qui ajoute la chaîne dans `src` (hors bancs, paie exclue par
    pathspec).
  - Pour une clé que la prod lit déjà : premier commit de l'historique de 5ad3b1a410.
  - Pour une branche ou un patch c2 : le sha de la branche.
  - Contrôle croisé : `git grep -l <clé> 5ad3b1a410 -- src`, hors bancs. Il donne 0 fichier pour chaque clé « non posé ».
- **AN en prod** :
  - aucune des 74 clés n'est allumée par PROD-SHA l.9–12 ;
  - aucune n'est à « an » dans le relevé 00:50Z ;
  - 4 d'entre elles sont dans la liste des 33 clés éteintes après l'incident Kopie : `assistent_1218`, `warum_1218`,
    `quellen_zeit_1218`, `zwilling_suite_1218`.

  Donc partout « AUS ». **À vérifier** : le relevé 00:50Z dit « valeurs simples seulement », et aucun relevé n'est plus récent.
  Il faut un relevé `read_from` frais de la prod avant le premier allumage.
- **Banc** : chemin sur la tête d'essai, sauf mention « @ branche ». L'existence de chaque chemin a été vérifiée par `git ls-files`.

## Étape 0 — prérequis (sans clé)

1. **HOTFIX I165 (plantage Ausführung)** : `a103c886b1` est **posé** dans 5ad3b1a410 (is-ancestor oui ; PROD-SHA l.6). Le rejeu sur
   5ad3b1a410 donne 01 VERT (PROD-R0-CONTROLE l.250). Rien à faire.
2. **`concept:v2_echte_daten_1217` AN** en prod depuis 05:59Z (PROD-SHA l.9). C'est la condition de presque toutes les fiches
   ci-dessous.
3. **Poser le code** : 58 des 74 clés n'ont pas de lecteur en prod. Pour 48 d'entre elles, il est seulement dans la tête d'essai ;
   pour 10, il est seulement sur une branche ou dans un patch c2 non posé. Sans la pose de la tête (ou des commits cités), les
   allumer ne fait rien.
4. **Règles** :
   - une clé (ou un groupe couplé) à la fois, staging puis prod, smoke 8/8 ;
   - preuve par le banc visuel de RALLUMAGE l.20–24 ;
   - toutes les clés après `fix:v2_sans_kopie_1219` AN avec echte_daten (BILAN-3 l.76).

## Ordre conseillé et tableau

Colonnes :
- **Poser AVANT** : le commit, la branche ou le patch qui doit être en prod avant d'allumer.
- **Allumer ENSEMBLE** : ce que la fiche ou le BILAN exige. « — » = aucun couplage écrit.
- **Code en prod 5ad3b1a410** : posé ou non posé, d'après is-ancestor.
- **AN en prod** : état de la clé (voir plus haut).

### A. Sécurité (Kopie, droits, faux verts)

| # | Clé | Poser AVANT (sha10) | Allumer ENSEMBLE | Banc | Code en prod 5ad3b1a410 | AN en prod | Source |
|---|---|---|---|---|---|---|---|
| 1 | `fix:v2_sans_kopie_1219` | `b463daf07f` (rapport `f2827ad686`) | echte_daten (AN) — fiche l.3–4 | `src/__tests__/c2-sans-kopie-1219/sans-kopie-1219.test.js` | non posé | AUS | BILAN-3 l.76 (« toujours une à une, après sans_kopie ») ; l.164 |
| 2 | `fix:v2_inverse_sicht_1219` | branche `reprise/c2-seul-vsk-a-1219` @ `9c786ef9f6` | **avec `concept:v2_inverse_reel_1219`, en même temps** — fiche @9c786ef9f6 l.7 | `src/__tests__/c2-vsk-1219/inverse-sicht-1219.test.jsx` (@9c786ef9f6) | non posé | AUS | BILAN-3 l.49 (priorité 1, SÉCURITÉ) |
| 3 | `concept:v2_inverse_reel_1219` | `3809d328b4` + `9c786ef9f6` | **jamais sans `fix:v2_inverse_sicht_1219`** (sinon un MA voit « Ziel suchen · echter Plan ») ; echte_daten — fiche l.5 | `src/modules/v2/ansicht/inverse/__tests__/inverse-reel-1219.test.jsx` ; `src/__tests__/c2-vsk-1219/vsk-a-1219.test.jsx` | non posé | AUS (donc rien à éteindre d'urgence) | BILAN-3 l.49 ; BILAN-2 l.310 |
| 4 | `concept:v2_inverse_1219` | `f04426767b` | allumée avec inverse_reel (BILAN-2 l.120) | `src/modules/v2/ansicht/inverse/__tests__/strategie-gf-1219.test.jsx` | non posé | AUS | BILAN-2 l.310. **À vérifier** : fiche inverse-reel l.11, « Plan non chargé : l'Übung existante (`concept:v2_inverse_1219`) ». Il faut confirmer que cette Übung est masquée (sans_kopie, hotfix7) |
| 5 | `fix:v2_vergleich_nicht_gelesen_1219` | patch `besoins/I164c/vergleich/01-echt-vergleich-nicht-gelesen.patch` @ `19e2461c4a` | echte_daten — fiche @19e2461c4a l.3–5 | `src/__tests__/c2-vergleich-ng-1219/vergleich-ng-1219.test.jsx` + `-chromium.test.js` (@19e2461c4a) | non posé | AUS | BILAN-3 l.51 (relais vide → « Alle Schichten bereit. », « 0 Std. ») |
| 6 | `fix:v2_constats_repli_1219` | branche `reprise/c2-seul-constats-repli-1219-d` @ `d41a73ecbd` | echte_daten — fiche @d41a73ecbd l.3–8 | `src/__tests__/c2-constats-repli-1219/constats-repli-1219.test.jsx` (@d41a73ecbd) | non posé | AUS | BILAN-3 l.145, l.169. **À vérifier** : BILAN-3 dit « patchs I164 00–05 déjà posés par C1 », mais la clé est absente de `src` de la tête f6a860c6f8 (`git grep` = 0). Il faut donc poser d41a73ecbd |

### B. Dates (I163d, I158c, I148j)

| # | Clé | Poser AVANT (sha10) | Allumer ENSEMBLE | Banc | Code en prod 5ad3b1a410 | AN en prod | Source |
|---|---|---|---|---|---|---|---|
| 7 | `fix:v2_ueberwachung_datum_1219` | RACCORD I163d `87669877e8` (dans la tête) | `concept:v2_ueberwachung_1218` (AN depuis 06:32Z, PROD-SHA l.11) | `scripts/c2-ueberwachung-datum/ueberwachung-datum.chromium.test.mjs` ; `src/__tests__/c2-prod-r0-1219/prod-r0-1219.test.js` (@f022e47ce2, `PROD_R0_STRENG=1`) | non posé | AUS | PROD-R0-CONTROLE l.70 (défaut 02), l.251 |
| 8 | `fix:ausfuehrung_anzeige_1219` | RACCORD I158c `ea2ea6ad5d` (dans la tête) **+** patch `docs/plan-1217/compte2/besoins/I165/03-ma-nicht-buero/03-ma-nicht-buero.patch` (@f022e47ce2, défaut 03, essai seulement) | `concept:v2_ausfuehrung_1218` (AN) ; « nicht gelesen » seulement avec `v2audit:g3_messung_1218` — fiche l.5, l.24 | `src/modules/v2/ansicht/ausfuehrung/__tests__/i158c-anzeige-1219.test.jsx` ; prod-r0-1219 STRENG (@f022e47ce2) | non posé | AUS | PROD-R0-CONTROLE l.71–72 (02b, 03) ; BILAN-3 l.288 |
| 9 | `fix:v2_datum_jahr_rest_1219` | 11 patchs `git am` `besoins/I148j/*` @ `d0e191c1c4` | — (une seule clé pour les 10 écrans, LISEZ-MOI l.10) | `src/__tests__/c2-datum-jahr-rest-1219/<écran>.test.js` (@d0e191c1c4) | non posé | AUS | BILAN-3 l.374, l.386 |

### C. Reste — BESOIN C1 de BILAN-3

| # | Clé | Poser AVANT (sha10) | Allumer ENSEMBLE | Banc | Code en prod 5ad3b1a410 | AN en prod | Source |
|---|---|---|---|---|---|---|---|
| 10 | `fix:v2_zwilling_echt_zugang_1219` | patch `besoins/I167b/zwilling-echt-zugang/01-V2Zwilling-echt-zugang.patch` @ `e039ae6e3a` | **avec `concept:v2_zwilling_echt_1218`** — fiche @e039ae6e3a l.11 | `src/__tests__/c2-seul-zwilling-echt-zugang-1219/echt-zugang.test.jsx` (@e039ae6e3a) | non posé | AUS | BILAN-3 l.50 |
| 11 | `concept:v2_zwilling_echt_1218` | lecteur `d07f096c67` (posé) + `e039ae6e3a` | **seulement avec n° 10** (sinon Büro et Strategie réels restent inatteignables) | `src/__tests__/c2-seul-allumage-21-1219/allumage-21.test.jsx` ④ | **posé** (lecteur) ; correctif non posé | AUS | ALLUMAGE-21 l.54 (BLEIBT AUS tant que n° 10 manque) ; BILAN-3 l.50 |
| 12 | `fix:v2_wochen_montag_1218` | `3482bb771c` | effet seulement via `strategieEcht` (n° 11) | `src/modules/v2/ansicht/zwilling/__tests__/wochen-montag-1218.test.js` | non posé | AUS | ALLUMAGE-21 l.49 |
| 13 | `fix:v2_doppelt_posten_1219` | patchs I160e puis `besoins/I160h/code/01-doppelt-posten-fahrzeug-arbitrage.patch` @ `b538bce972` | avec n° 14 (LISEZ-MOI @b538bce972 l.55) | `src/modules/v2/szenario/__tests__/echt-r33-i160d-1219.test.js` + `banc/01-echt-r33-i160h-sur-i160e.patch` | non posé | AUS | BILAN-3 l.53 |
| 14 | `fix:v2_fahrzeug_arbitrage_1219` | même patch `b538bce972` | avec n° 13 | idem | non posé | AUS | BILAN-3 l.53 |
| 15 | `fix:v2_fahrer_echt_1219` | `402b2be084` (dans la tête) | — | `src/modules/v2/anschluss/__tests__/fahrer-echt-r09-1219.test.js` | non posé | AUS | BILAN-3 l.53, l.310 |
| 16 | `fix:v2_panne_je_fahrzeug_1219` | `8c553dc91d` (dans la tête) | **avec `fix:v2_signal_domaenen_1219`** — fiche l.6 | `src/modules/v2/szenario/__tests__/echt-r33-i160d-1219.test.js` | non posé | AUS | BILAN-3 l.53, l.323 |
| 17 | `fix:v2_signal_domaenen_1219` | `82b9389adb` | **avec `concept:v2_signale_1218` et n° 16** — fiche l.23. `signale_1218` est une clé R2, éteinte (CLES-V2-ETEINTES) | `src/modules/v2/propagation/__tests__/audit-1219.test.js` ④ | non posé | AUS | BILAN-3 l.53 |
| 18 | `fix:v2_glossar_funktionen_1219` | patchs `besoins/I166c/glossaire/0001`, `0002` @ `c30181c0bb` | — (compatible avec `fix:v2_glossar_leer_1219` de ea2ea6ad5d, LISEZ-MOI l.28) | `src/__tests__/c2-besoins-i166c-1219/glossar-funktionen-1219.test.jsx` (@c30181c0bb) | non posé | AUS | BILAN-3 l.54, l.287 |
| 19 | `concept:v2_exposition_echt_1219` | branche `reprise/c2-seul-r25-r44-echt-1219b` @ `761d4f3d81` | echte_daten — fiche @761d4f3d81 l.3, l.8 | `src/__tests__/c2-r25-r44-echt-1219/echt-r44-exposition-1219.test.js` (@761d4f3d81) | non posé | AUS | BILAN-3 l.345 |
| 20 | `concept:v2_tausch_echt_1219` | `761d4f3d81` | echte_daten — fiche @761d4f3d81 l.3, l.8 | `src/__tests__/c2-i161d-1219/echt-r57-tausch-1219.test.jsx` (@761d4f3d81) | non posé | AUS | BILAN-3 l.358 |
| 21 | `concept:v2_bildschirme_1219` | `877d6372e5` | — (sans appelant, sans effet visible — fiche l.5) | `src/modules/v2/bildschirme/__tests__/bildschirme-1219.test.js` | non posé | AUS | BILAN-3 l.115 |
| 22 | `concept:v2_ziel_echt_1218` | `9908463a8e` | `concept:v2_ecran_steuerung_1218` (n° 64) + echte_daten — fiche l.4–5 | `src/modules/v2/anschluss/__tests__/ziel-echt-1218.test.jsx` | non posé | AUS | BILAN-3 l.203 |
| 23 | `concept:v2_ergebnis_echt_1219` | `85fa90b5cb` (+ `761d4f3d81` pour R46/R47) | `concept:v2_ergebnis_1218` + echte_daten — fiche | `src/modules/v2/ansicht/ergebnis/__tests__/ergebnis-echt-1219.test.jsx` | non posé | AUS | BILAN-3 l.347. **NE PAS ALLUMER** : RALLUMAGE l.108 (correctif COORD 05:44) la garde éteinte, en R3. C'est à la COORD de trancher |

### D. Les 38 ALLUMER de BILAN-2 (l.310), moins `inverse_1219` et `inverse_reel_1219` (n° 3–4) = 36

Groupes couplés d'abord, dans l'ordre de leurs hôtes.

| # | Clé | Poser AVANT (sha10) | Allumer ENSEMBLE | Banc | Code en prod 5ad3b1a410 | AN en prod | Source |
|---|---|---|---|---|---|---|---|
| 24 | `concept:v2_ecran_vergleich_1217` | `39e26e2653` (posé) | — | `src/modules/v2/ansicht/__tests__/echt-i149e-vergleich-1219.test.jsx` | **posé** | AUS | BILAN-3 l.132, l.198 |
| 25 | `concept:v2_ecran_choix_1219` | `4e8e9dddf3` | **effet seulement avec n° 24** — fiche l.5 ; BILAN-3 l.164 : « ecran_choix / fix:v2_sans_kopie_1219 » | `src/modules/v2/ansicht/choix/__tests__/ecran-choix-1219.test.jsx` | non posé | AUS | BILAN-2 l.310 |
| 26 | `concept:v2_abwaegung_rang_1219` | `4de90cd5d8` | utile avec n° 25 et/ou n° 3 — fiche l.5 | `src/modules/v2/ziel/__tests__/abwaegung-rang-1219.test.jsx` | non posé | AUS | BILAN-2 l.310 |
| 27 | `concept:v2_ecran_mz_1217` | `d524929ec2` (posé) | echte_daten (fiche) | `src/modules/v2/pilot/__tests__/pilot-profil-1219.test.js` (BILAN-3 l.201) | **posé** | AUS | BILAN-3 l.201, l.210 |
| 28 | `concept:v2_audit_10_4_1219` | `1fcd6827a7` | **seulement avec n° 27** — fiche l.5 | `src/modules/v2/audit104/__tests__/audit-10-4.test.jsx` | non posé | AUS | BILAN-3 l.201 |
| 29 | `concept:v2_audit_10_4_suite_1219` | `4cf7d4cb31` | **seulement avec n° 28 et n° 27** — fiche l.5 | `src/modules/v2/audit104/__tests__/audit-10-4-suite.test.jsx` | non posé | AUS | BILAN-3 l.201 |
| 30 | `fix:v2_a53_rueckweg_1219` | `283cdf3072` | gardes de `concept:v2_dossier_1218` (AN) ; hôte MZ (n° 27) — fiche l.46 | `src/modules/v2/ansicht/mz/__tests__/mz-a56-bis-1219.test.jsx` | non posé | AUS | BILAN-3 l.201 |
| 31 | `concept:v2_arbeit_1219` | `345e14b598` | — | `src/modules/v2/arbeit/__tests__/schalter-reinheit.test.js` (+ `profil-<id>.test.js`) | non posé | AUS | BILAN-3 l.210 |
| 32 | `concept:v2_audit11_1219` | `86a73951d3` | — | `src/modules/v2/szenario/__tests__/arbeit11.test.js` | non posé | AUS | BILAN-3 l.210 |
| 33 | `concept:v2_ecran_terrain_1217` | `dae89c97e9` (posé) | les cartes de la Lage demandent aussi `concept:v2_ecran_lage_1217` (n° 61) — fiche l.6 | `src/modules/v2/ansicht/terrain/__tests__/ma-echt-1218.test.jsx` | **posé** | AUS | BILAN-3 l.108, l.202 |
| 34 | `concept:v2_ma_optionen_1219` | `30e53ca546` | **avec n° 33** — fiche l.9 | `src/modules/v2/ansicht/maoptionen/__tests__/ma-optionen-1219.test.jsx` | non posé | AUS | BILAN-3 l.202 |
| 35 | `concept:v2_audit_terrain_1218` | `8439ff7f92` (posé) | — | `src/modules/v2/propagation/__tests__/audit-1218.test.js` | **posé** | AUS | BILAN-3 l.202 |
| 36 | `concept:v2_zeit_genau_1219` | `9e51937e3d` | — (moteur de n° 37) | `src/modules/v2/zeit/__tests__/zeit-genau-1219.test.js` | non posé | AUS | BILAN-3 l.227 |
| 37 | `concept:v2_ecran_zeit_1219` | `1f844cfc3c` | **avec n° 36** + hôte `concept:v2_ecran_wochenplan_1217` (n° 66) + echte_daten — fiche l.4, l.22 | `src/modules/v2/ansicht/zeit/__tests__/ecran-zeit-1219.test.jsx` | non posé | AUS | BILAN-3 l.227 |
| 38 | `concept:v2_zeit_audit13_1219` | `5563575f1d` | — | `src/modules/v2/zeit/__tests__/zeit-audit13-1219.test.js` | non posé | AUS | BILAN-3 l.228 |
| 39 | `concept:v2_maxalter_1219` | `7c62bc90a8` ; branche `reprise/c2-maxalter-1219` @ `f48b35ae09` (dans la tête, pas en prod) | fiche l.9 : « après la pose de la table et l'accord des propriétaires des sources » | `src/modules/v2/anschluss/__tests__/maxalter-band-1219.test.js` | non posé | AUS | BILAN-3 l.228. **À vérifier** : la table (aucune migration `supabase` dans le diff de f48b35ae09) et l'accord des propriétaires |
| 40 | `fix:v2_quellen_zustaendig_1219` | `7836f988ac` | — | `src/modules/v2/anschluss/__tests__/besoin-i120-quellen-zustaendig-1219.test.jsx` | non posé | AUS | BILAN-3 l.231 |
| 41 | `concept:v2_pilot_1219` | `65c8c61db6` | hôte des n° 42–47 | `src/modules/v2/ansicht/pilot/__tests__/pilot-ecran-1219.test.jsx` | non posé | AUS | BILAN-3 l.271–273 |
| 42 | `concept:v2_messen_1219` | `ef229142d8` | moteur de n° 44 | `src/modules/v2/messen/__tests__/nutzen-18-6.test.js` | non posé | AUS | BILAN-3 l.280 |
| 43 | `concept:v2_niveau4_1219` | `cf24e9244f` | moteur de n° 44 | `src/modules/v2/autonomie/__tests__/niveau4-1219.test.js` | non posé | AUS | BILAN-3 l.241 |
| 44 | `concept:v2_ecran_nutzen_1219` | `67cc7ab03b` | **avec n° 41, n° 42, n° 43** — fiche l.8 | `src/modules/v2/ansicht/nutzen/__tests__/ecran-nutzen-1219.test.jsx` | non posé | AUS | BILAN-3 l.241, l.280 |
| 45 | `fix:v2_nutzen_bilanz_1219` | `cf08a6bb0d` | **avec n° 44 (+ n° 41)** — fiche l.7, l.17 | `src/modules/v2/ansicht/nutzen/__tests__/nutzen-bilanz-1219.test.jsx` | non posé | AUS | BILAN-3 l.280 |
| 46 | `concept:v2_audit_18_20_1219` | `54ec806598` | — | `src/modules/v2/audit1820/__tests__/audit-18-20.test.js` | non posé | AUS | BILAN-3 l.280 |
| 47 | `concept:v2_vergleich_1219` | `5401060324` | appelée par le Pilot sous n° 41 — fiche l.5 | `src/modules/v2/vergleich/__tests__/vergleich-r11-1219.test.js` | non posé | AUS | BILAN-3 l.272–273 |
| 48 | `concept:v2_pilot_profil_1219` | `6ac0003512` | phase « Pilot auf Lesen » (fiche l.3) ; avec n° 70 (fiche population l.3) | `src/modules/v2/pilot/__tests__/pilot-profil-1219.test.js` | non posé | AUS | BILAN-3 l.272–273 |
| 49 | `concept:v2_warum_1218` | `91a9a2a1ec` (posé) | **avec echte_daten et `fix:v2_sans_kopie_1219` (n° 1)** (sinon « Warum? » explique la Kopie) — fiche l.106. Paquet **R2** de RALLUMAGE l.87 | `src/modules/v2/ansicht/warum/__tests__/warum-kachel-1218.test.jsx` | **posé** | AUS (éteinte après l'incident) | BILAN-3 l.142, l.198, l.204, l.264 |
| 50 | `concept:v2_assistent_1218` | `5f7329c9d2` (posé) | paquet **R2** (RALLUMAGE l.85) ; à lancer avec `fix:v2_namen_verdikt_1219` AN (l.92, AN depuis 05:59Z) | `src/modules/v2/anschluss/__tests__/lot5-signale-assistent-1218.test.js` | **posé** | AUS (éteinte après l'incident) | BILAN-3 l.251 |
| 51 | `concept:v2_audit_14_15_1219` | `7f773f1b30` | — | `src/modules/v2/dossier/__tests__/audit-14-15-1219.test.js` | non posé | AUS | BILAN-3 l.251 |
| 52 | `concept:v2_modell_ebenen_1219` | `f9482874d2` | — | `src/modules/v2/modell/__tests__/schalter-ebenen-1219.test.js` | non posé | AUS | BILAN-3 l.126, l.142 |
| 53 | `concept:v2_verstehen_1219` | `14185a0fbb` | — (sans appelant, sans effet — fiche l.5) | `src/modules/v2/modell/__tests__/verstehen-1219.test.js` | non posé | AUS | BILAN-3 l.249 |
| 54 | `concept:v2_versprechen_1219` | `c4f18454a4` | — (sans appelant, sans effet — fiche l.5) | `src/modules/v2/versprechen/__tests__/versprechen-1219.test.js` | non posé | AUS | BILAN-3 l.108 |
| 55 | `concept:v2_neuberechnen_1219` | `9b3f90e410` | — | `src/modules/v2/zeit/__tests__/neuberechnen-1219.test.js` | non posé | AUS | BILAN-3 l.264 |
| 56 | `v2audit:g7_vorpruefung_1218` | `35762a32ed` | **avec `concept:v2_dossier_1218`** (AN, PROD-SHA l.11) — fiche l.3 | `src/modules/v2/dossier/__tests__/g7-vorpruefung.test.js` | non posé | AUS | BILAN-3 l.260, l.264 |
| 57 | `concept:v2_audit_reste_1219` | `a5ebd876d5` | — | `src/modules/v2/auditreste/__tests__/audit-reste-1219.test.jsx` | non posé | AUS | BILAN-3 l.143, l.165 |
| 58 | `concept:v2_ressourcen_1219` | `5ffb41f08c` | echte_daten — fiche l.63 | `src/modules/v2/ansicht/ressourcen/__tests__/nachweis-ecran-1219.test.jsx` | non posé | AUS | BILAN-3 l.170–171 |
| 59 | `concept:v2_ressource_rueckkehr_1219` | `cc7122dbab` | — | `src/modules/v2/ressourcen/__tests__/rueckkehr-1219.test.js` | non posé | AUS | BILAN-3 l.258 |

### E. Les 16 ALLUMER du verdict I167b (ALLUMAGE-21 l.34–49), moins `wochen_montag` (n° 12) = 15

Banc commun : `src/__tests__/c2-seul-allumage-21-1219/allumage-21.test.jsx`. Il est dans la tête (`c2aa7682ce` y est ancêtre),
**mais pas dans la prod** : is-ancestor c2aa7682ce → 5ad3b1a410 = non. La colonne « Code en prod » parle du lecteur de la clé.
Les verdicts, eux, sont mesurés sur la tête.

| # | Clé | Poser AVANT (sha10) | Allumer ENSEMBLE | Banc propre | Code en prod 5ad3b1a410 | AN en prod | Source |
|---|---|---|---|---|---|---|---|
| 60 | `concept:v2_ecran_dossier_1217` | `f3c819f4d5` (posé) | l'hôte Wochenplan (n° 66) : « il faut la clé de l'hôte ET celle-ci » — fiche l.5 | allumage-21 | **posé** | AUS | ALLUMAGE-21 l.34 |
| 61 | `concept:v2_ecran_lage_1217` | `f3c819f4d5` (posé) | « Dossier öffnen » si n° 60 est AN — fiche l.18 | allumage-21 ; `lage-echt-10-2` | **posé** | AUS | ALLUMAGE-21 l.36. **À vérifier** : le seul ROUGE de BILAN-3 (§10.2, l.80, l.199) est la Lage réelle. Le cas « relais vide » ne dit plus « nicht gelesen » sur la tête. À corriger avant d'allumer |
| 62 | `concept:v2_ecran_krise_1217` | `1b1bd2249e` (posé) | — | allumage-21 | **posé** | AUS | ALLUMAGE-21 l.35 |
| 63 | `concept:v2_ecran_modi_1218` | `c325737d2b` (posé) | — | allumage-21 | **posé** | AUS | ALLUMAGE-21 l.37 |
| 64 | `concept:v2_ecran_steuerung_1218` | `c325737d2b` (posé) | hôte de n° 22 | allumage-21 | **posé** | AUS | ALLUMAGE-21 l.38 |
| 65 | `concept:v2_zwilling_reel_1219` | `ffbf90b2dc` | `concept:v2_ecran_modi_1218` (n° 63) + echte_daten — fiche l.9–11 | `src/modules/v2/ansicht/zwilling/__tests__/zwilling-reel-1219.test.jsx` | non posé | AUS | ALLUMAGE-21 l.47 |
| 66 | `concept:v2_ecran_wochenplan_1217` | `f3c819f4d5` (posé) | — | allumage-21 | **posé** | AUS | ALLUMAGE-21 l.39 |
| 67 | `concept:v2_zwilling_graphe_1219` | `e6ffc0b94c` | **avec n° 65** (sans elle, aucun effet) — fiche l.10 | `src/modules/v2/ansicht/zwilling/__tests__/zwilling-graphe-1219.test.jsx` | non posé | AUS | ALLUMAGE-21 l.46 |
| 68 | `concept:v2_pilot_1218` | `a7d90436ed` (posé) | avec n° 41 ; pour la semaine réelle, n° 47 + echte_daten — fiche l.7 | `src/modules/v2/pilot/__tests__/pilot-1218.test.js` | **posé** | AUS | ALLUMAGE-21 l.42 |
| 69 | `concept:v2_pilot_p3_1219` | `04362143c9` | **avec n° 68** (sans elle, la carte n'est pas rendue) — fiche l.50 | `src/modules/v2/pilot/__tests__/pilot-p3-1219.test.jsx` | non posé | AUS | ALLUMAGE-21 l.43 |
| 70 | `concept:v2_population_1219` | `143fc0c045` | **en même temps que n° 48** — fiche l.3 | `src/modules/v2/pilot/__tests__/population-1219.test.js` | non posé | AUS | ALLUMAGE-21 l.44 |
| 71 | `concept:v2_parallel_1218` | `5b38f54e1f` | echte_daten — fiche l.24 | `src/modules/v2/anschluss/__tests__/parallel-1218.test.js` | non posé | AUS | ALLUMAGE-21 l.40 |
| 72 | `concept:v2_perf_1219` | `e3e3ef5271` | — | `src/modules/v2/personal/__tests__/suchen-schnell-1219.test.js` | non posé | AUS | ALLUMAGE-21 l.41 |
| 73 | `concept:v2_quellen_zeit_1218` | `0ed2c669a9` (posé) | echte_daten (fiche l.6) ; paquet **R2** (RALLUMAGE l.86) | `src/modules/v2/anschluss/__tests__/quellen-zeit-1218.test.jsx` | **posé** | AUS (éteinte après l'incident) | ALLUMAGE-21 l.45 |
| 74 | `concept:v2_zwilling_suite_1218` | `501ac3d18b` (posé) | `ecran_steuerung` / `ecran_szenarien` / `ecran_modi` (fiche l.5) | allumage-21 | **posé** | AUS (éteinte après l'incident) | ALLUMAGE-21 l.48 (ALLUMER). **NE PAS ALLUMER** : DÉCISION COORD (a), RALLUMAGE l.107 (« RESTENT ÉTEINTES, pour tous les profils »). C'est à la COORD de trancher |

### Bilan du tableau

- **74 clés au plan.**
- Code de la clé **posé** dans 5ad3b1a410 : **16**
  - n° 11, 24, 27, 33, 35, 49, 50, 60–64, 66, 68, 73, 74.
- **Non posé** : **58**
  - 48 n'ont leur lecteur que dans la tête d'essai ;
  - 10 n'ont aucun lecteur dans la tête : il est seulement sur une branche ou dans un patch c2 non posé (n° 2, 5, 6, 9, 10, 13, 14, 18, 19, 20).
  - Il faut aussi poser des branches pour n° 3 (9c786ef9f6), n° 8 (patch 03), n° 11 (e039ae6e3a) et n° 23 (761d4f3d81).
- **AN en prod** : 0 sur 74 (à reconfirmer par un relevé frais).
- **À ne pas allumer** sans une nouvelle décision COORD : n° 23 et n° 74 (DÉCISION COORD (a)).

## Exclus (pas au plan)

| Clé ou ligne | Raison | Source |
|---|---|---|
| Paie : E5, R12, R13, R27, R51, R53, R54 ; volet « geste de paie » de R59 ; R19 (« prix de lit = montant de paie ? ») | Lohn reste manuel (INTERDIT CHEF) : aucune demande d'allumage. Aucun fichier de paie ouvert par ce lot | BILAN-3 l.17, l.60, l.320, l.360 |
| Projekte : `concept:v2_rechnungen_echt_1219` (R25) ; `fix:projekte_kein_falsches_gruen_1219` | Projekte et argent : MANUELL, INTERDIT CHEF. La seconde, c'est le Chef qui l'allume | BILAN-3 l.17, l.326 ; PROD-SHA l.2 |
| `concept:v2_fristen_fragil_1219` | AUS, décision du Chef | BILAN-3 l.17, l.177 |
| `concept:v2_events_factures_1219` | AUS, décision du Chef (Projekte manuel) | BILAN-3 l.17, l.218 |
| `concept:v2_fristen_echt_1219` | sans effet tant que fristen_fragil est AUS | BILAN-3 l.177 |
| `concept:v2_ecran_szenarien_1218`, `concept:v2_krise_voll_1218`, `concept:v2_krise_finition_1218`, `concept:v2_vergleich_tranche_1218` | BLEIBT AUS : copie seulement, ou vide sur données réelles | ALLUMAGE-21 l.50–53 ; BILAN-3 l.52 |
| `concept:v2_ecran_stadt_1217`, `concept:v2_ergebnis_1218` | R3, restent éteintes (DÉCISION COORD (a)) | RALLUMAGE l.107–108 |
| `planspiel:*` | restent éteintes pour le bureau tant que le Planspiel « A·B·C (ERFUNDEN) » n'est pas masqué | RALLUMAGE l.152–153 |
| Clés de banc et clés verrouillées | aucune n'a été retenue dans les 74. **À vérifier** côté C1 : ce lot n'a pas de liste écrite des clés verrouillées | — |
| `concept:v2_prognose_echt_1219` (§13.4) | pas encore allumable : il faut d'abord la migration `20261219506321` et une source réelle de l'Ist par KW. Aucun « allumer » demandé | BILAN-3 l.54, l.229 |

## À vérifier (non prouvé par ce lot)

1. **État AN/AUS réel en prod.** Le seul relevé date de 00:50Z et dit « valeurs simples seulement ». PROD-SHA ne liste que des
   allumages. Avant le premier allumage, un relevé frais de `read_from` est nécessaire.
2. **Sha de prod.** La demande dit 5ad3b1a410, PROD-SHA l.1 dit 43a3f1851e. Les deux sont contrôlés, résultat identique ;
   C1 confirme la prod réelle.
3. **n° 4 `concept:v2_inverse_1219`.** L'Übung affichée quand le plan n'est pas chargé (fiche inverse-reel l.11) doit être masquée
   par sans_kopie et hotfix7 ; aucun banc lu ici ne le prouve.
4. **n° 6 `fix:v2_constats_repli_1219`.** BILAN-3 l.145 dit les patchs I164 00–05 posés, mais la clé est absente de `src` de la
   tête f6a860c6f8.
5. **n° 39 `concept:v2_maxalter_1219`.** La table et l'accord des propriétaires des sources (fiche l.9) ne sont pas prouvés.
6. **n° 61 `concept:v2_ecran_lage_1217`.** ROUGE §10.2 (`src/__tests__/c2-rouges-8-1219/lage-echt-10-2.test.jsx` 6/7) ; la cause
   n'est pas établie (BILAN-3 l.80).
7. **Ausführung pour un MA.** Le client ne filtre pas les dossiers : la garde serveur `zwilling_entscheidungen_lesen` est à
   confirmer (PROD-R0-CONTROLE l.80–82). Le patch 03 (n° 8) corrige seulement le texte « Keine Entscheidungen gespeichert ».
8. **n° 9 `fix:v2_datum_jahr_rest_1219`.** Aucun couplage écrit n'a été trouvé. Les conflits de fusion avec les autres patchs qui
   touchent `c2-cles-2bis` (LISEZ-MOI I148j l.45) sont à régler à la pose.
9. **Lignes « C1 : allumage » sans clé nommée.** vsk-b `6250b803a7` (§12.2, §14.1–14.6, R05, R34) et Repli22 `8a435fb521`
   (R15–R17, R35, écran sans hôte) : aucune clé à allumer n'est nommée dans BILAN-3 (l.69–71), donc elles ne sont pas au plan.

Aucun fichier de paie n'a été ouvert, lu, cherché ni modifié par ce lot (pathspec d'exclusion sur chaque `git grep` et `git log -S`).
