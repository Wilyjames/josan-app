# VERDICTS DES CLÉS — V2 (19.12, ordre COORD « PRIORITÉ 1 : toutes les clés allumées, CSS vérifié avant »)

**Paquet 1 = les 23 clés allumées en staging à 02:45Z** (ordre COORD 02:58Z), sans `echte_daten` ni `terrain`, avec les 8 clés de
la recette déjà AN en prod.
- **Base.** Prod d6362d262f (= c9992ec3b3 + InnenAnsicht + terrain maEcht/maModell), fusionnée dans `reprise/v2-visuel-1219`
  **@a6dfc5b801**. Elle porte aussi le hotfix CSS ci-dessous (POSE-N #160).
- **Méthode.** `scripts/visuel-v2-1219/visuel.mjs`. C'est l'app RÉELLE (build de l'arbre, faux hôte), sur la boot-bank R33 : PGlite,
  toutes les migrations, RLS par compte, aucun réseau.
  - Carte : relevé prod 00:50Z (`an`/`ein`) + le paquet.
  - Profils : chefin, master, teamleiter, einsatzleiter, verwaltung et un MA.
  - Rendu : 360 / 390 / 414 / 1280, clair et sombre (`app:ui.theme`), horloge figée.
  - Relevé dans les ZONES V2 (méthode PLANSPIEL-3) :
    - débordement (zone, et page si une zone V2 en sort ; un cadre qui défile n'est pas un défaut) ;
    - texte tronqué ;
    - chevauchement (boîtes par ligne) ;
    - contraste < 4,5 (< 3 grand texte) ;
    - cibles < 2,75rem (≤ 414) ;
    - texte interne visible ;
    - erreurs de page nouvelles par rapport à la base.
  - Fuites, par différence avec la même session sans le paquet : montant de paie, motif d'absence, ville et nom pour le MA, Kennung
    à la place d'un nom, lieu de vie témoin, montant hors GELD_PROFILE.
  - Le texte < 12 px n'est pas un critère : le jeton `--fs-xs` de l'app vaut 11 px à 1280. Il est compté à part, pour information.
- **Passe complète.** 6 profils × 4 largeurs × 2 thèmes, 03:00→03:14Z. Puis, après la fusion de d6362d262f, contrôle chefin, master
  et MA à 390 et 1280 (03:19→03:21Z) : même résultat.
- **Résultat.** 2 relevés, tous les deux chez master@390 (voir ROUGE). Tout le reste : 0.

## Hotfix CSS (sans clé ; chaque règle n'est rendue QUE par l'écran de sa clé → clé AUS = octet ; `V2E_CSS` inchangé)

| # | clé (écran) | défaut mesuré avant le correctif | correctif (fichier) |
|---|---|---|---|
| ① | `concept:v2_vergleich_tranche_1218` | 390 : le tableau « Erste Tranche », forcé à 100 % de largeur, fait sortir les en-têtes de ligne et les pastilles (nowrap) de leur cellule, qui chevauchent la voisine (capture). | Le tableau prend sa largeur dans son cadre `.v2e-scroll`, qui défile (`tranchevgl/TrancheVergleich.jsx`, `TRANCHE_CSS`). |
| ② | `concept:v2_ecran_vergleich_1217` | 1280 : « Std. möglich, wenn bestätigt » chevauche « 32 Std. » (capture). | `th[scope=row]` passe à la ligne (`vergleich.js` `VGL_CSS`, rendu par `V2Vergleich.jsx`, ligne existante). |
| ③ | `concept:v2_selbst_faelle_1217` | 390 : la pastille « Stufe 4 · allein, du kannst widersprechen » déborde de 54 px. | La pastille passe à la ligne (`selbst/stil.js` `V2S_CSS`). |
| ④ | `concept:v2_echte_daten_1217` (paquet suivant) | 390 : le bandeau des données réelles et ses pastilles de sources débordent de 30 à 78 px, sur toutes les cartes V2. | `V2E_ECHT_CSS`, rendu par `V2Stil` seulement si echte_daten est AN (`stil.js`, `Teile.jsx` ligne existante). |

Bancs, un par un, en UTC et en Berlin : **32 fichiers × 2 = 64 verts** (0 échec, 0 saut). Ils comprennent :
- le banc neuf `v2stil-echt-1219` (6/6 ; 2 mutants rouges) ;
- les bancs à l'octet `warum-dossier-aus-1218` et F51 `stil-ohne-schluessel` ;
- `design.klassen-existieren` ;
- vergleich-tranche (jsdom + Chromium), selbst-faelle (×4), vergleich-1217, ecrans-172 (Chromium), krise-selbst, mz, warum-c2, ergebnis, ecrans-echt, quellen-montage, sicht-1218, terrain-recette, rechte-matrix.

Garde de lignes : `Teile.jsx` 51 et `V2Vergleich.jsx` 68 (aucune ligne ajoutée). Build faux hôte : 156 assets, 0 hôte réel.

## Verdicts — paquet 1 (ordre d'allumage : prérequis d'abord)

| ordre | clé | verdict | preuve / remarque |
|---|---|---|---|
| — | fix:v2_geld_sicht_1218, concept:v2_quellen_1218, concept:v2_bedingungen_libell_1218, concept:v2_dossier_1218, v2audit:g6_wohnort_1218, concept:v2_ausfuehrung_1218, concept:v2_audit_19_1218, v2audit:g3_messung_1218 | déjà AN en prod | Mesurées dans le paquet : 0 relevé propre. |
| 1 | concept:v2_ecran_lage_1217 | **ALLUMER** | 0 relevé (chefin et master voient la Lage ; les autres profils n'y ont pas droit). |
| 2 | concept:v2_ecran_lage_voll_1218 | **ALLUMER** | 0 relevé (après 1). |
| 3 | concept:v2_lage_gesten_1218 | **ALLUMER** | 0 relevé (après 1). |
| 4 | concept:v2_lage_kopf_details_1218 | **ALLUMER** | 0 relevé (après 1). |
| 5 | concept:v2_ecran_wochenplan_1217 | **ALLUMER** | 0 relevé, 6 profils. |
| 6 | concept:v2_ecran_dossier_1217 | **ALLUMER** | 0 relevé. |
| 7 | concept:v2_warum_1218 | **ALLUMER** | 0 relevé (après 5 et 6). |
| 8 | concept:v2_ecran_mz_1217 | **ALLUMER** | 0 relevé, 6 profils (Mein Zwilling). |
| 9 | concept:v2_ecran_stadt_1217 | **ALLUMER** | 0 relevé (Planspiel). |
| 10 | concept:v2_ecran_selbst_1217 | **ALLUMER** | 0 relevé. |
| 11 | concept:v2_selbst_faelle_1217 | **ALLUMER APRÈS le hotfix ③** | Sans ③ : débordement de 54 px à 390. Avec ③ : 0. |
| 12 | concept:v2_ecran_steuerung_1218 | **ALLUMER** | 0 relevé. |
| 13 | concept:v2_zwilling_suite_1218 | **ALLUMER** | 0 relevé (après 12). |
| 14 | concept:v2_ergebnis_1218 | **ALLUMER** | 0 relevé ; Ergebniskontrolle atteinte par 12 + 13. |
| 15 | concept:v2_libellen_1218 | **ALLUMER** | 0 relevé. |
| 16 | concept:v2_signale_1218 | **ALLUMER** | 0 relevé. |
| 17 | concept:v2_quellen_zeit_1218 | **ALLUMER** | 0 relevé. |
| 18 | concept:v2_assistent_1218 | **ALLUMER** | 0 relevé. |
| 19 | concept:v2_modell_1218 | **ALLUMER** | 0 relevé. |
| 20 | concept:v2_ecran_vergleich_1217 | **ROUGE (droits) — à trancher** | Avec le hotfix ②, CSS 0. Mais la COPIE (données inventées, « Kopie · alle Daten erfunden ») montre des montants à **master** (hors GELD_PROFILE) : « Bett C · 1 Nacht: 55 € ». Le filtre `ohneGeldTief` (fix:v2_geld_sicht_1218) ne couvre que le chemin des données réelles (`anschluss/sicht.js`). Ce ne sont pas des montants de paie. |
| 21 | concept:v2_vergleich_tranche_1218 | **ALLUMER APRÈS le hotfix ①**, et visible seulement avec 20 | Sans ① : chevauchement à 390. Avec ① : 0. |
| 22 | concept:v2_ecran_krise_1217 | **ROUGE (droits) — à trancher** | CSS 0. Même cas que 20 dans les Szenarien : « Modellierte Mehrkosten 480 € » (copie) visible par master. |
| 23 | concept:v2_krise_voll_1218 | **ALLUMER** (visible seulement avec 22) | 0 relevé. |

Décision demandée à COORD pour 20 et 22 :
- (a) les montants inventés de la COPIE sont admis pour master, car ce sont des exemples et non la paie → **ALLUMER** ;
- (b) on applique la règle Geld à la copie aussi → correctif V2 (montant → « nicht freigegeben » hors GELD_PROFILE, derrière fix:v2_geld_sicht_1218), avant allumage.

Couverture par profil :
- teamleiter, einsatzleiter et verwaltung n'ont pas droit à la Zwilling-Steuerung ni à la Lage : l'app reste sur l'écran précédent, ce n'est pas un défaut de clé.
- Le MA voit Heute et Plan : 0 relevé, 0 fuite. Son erreur 403 existe déjà sur la base.
- Sans terrain_1217, l'A25 n'apparaît pas.

## Paquets suivants

- **P1.** echte_daten + terrain + D-2 (szenarien, modi, zwilling_echt), avec ④ et les correctifs TERRAIN (a131179421, 3d28389c20 + fix:v2_leitung_kennung_1219).
- **P2.** Finitions et audits : krise_finition, audit16, audit_terrain, audit_zwilling, befund_l2, ereignisse_r10, erinnerung_sofort, pilot, terrain_l1.
