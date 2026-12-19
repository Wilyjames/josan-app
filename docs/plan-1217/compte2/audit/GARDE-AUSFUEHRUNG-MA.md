# I172 C2-GARDE-AUSFUEHRUNG-MA — garde serveur de l'écran Ausführung pour un Mitarbeiter

Compte 2, 19.12.2026 (09:22Z). Tête lue : `origin/reprise/pose-1218-n-essai` @ `f6a860c6f8` (encore la tête à 09:21Z).
Points ouverts du PLAN-ALLUMAGE-PROD (`363aeba13e`, « À VÉRIFIER » n° 4 et n° 7).

## Verdict

1. **Ausführung pour un MA : PAS DE FUITE.** Chaque chemin de lecture de l'écran est une RPC `security definer` qui appelle une
   garde du bureau en premier (`zwilling_regler_garde()` ou `zwilling_buero_garde()`). Un Mitarbeiter reçoit `42501`
   « Nur für das Büro ». Les tables n'ont aucune politique RLS et ne sont lisibles par aucun rôle client. Prouvé sur PGlite :
   MA A (`ma`) et MA B (`ma2`) ne lisent **aucune** ligne, ni la leur ni celle de l'autre. Aucune migration n'est donc
   proposée (506323 reste libre).
2. **`fix:v2_constats_repli_1219` n'est PAS posée sur la tête.** `d41a73ecbd` n'est pas un ancêtre de `f6a860c6f8`.
   `git grep constats_repli` sur `src` de la tête = 0. Le dossier `besoins/I164/` n'existe pas non plus sur la tête. La fusion
   donne **2 conflits** (voir § 2).

## 1. Ce que l'écran lit (pour tout profil, donc aussi pour un MA)

`src/modules/v2/ansicht/ausfuehrung/V2Ausfuehrung.jsx` est monté par `ausfuehrungDazu()` dans
`zwillingRegler/premium/MeinZwillingD1.jsx` (l.64, l.137), avec la clé `concept:v2_ausfuehrung_1218`. L'écran ne lit **aucun
Einsatz** : il lit les dossiers de décision (Entscheidungsdossier). Il n'y a pas de `.from(...)` : tout passe par `rpc`.

| Chemin client | RPC | Définition (seule, aucune redéfinition plus tard) | Garde |
|---|---|---|---|
| `dossierLesen` (speicher.js l.223) | `zwilling_entscheidungen_lesen(p_id)` | `20261218490000_v2_entscheidungsdossier.sql` l.210 | `v2_dossier_an()` puis `zwilling_regler_garde()` l.216 |
| `messungenLesen` (l.289, clé G3) | `zwilling_entscheidung_messungen_lesen(p_ids)` | `20261218540100_v2_dossier_messung.sql` | `v2_dossier_messung_an()` puis `zwilling_regler_garde()` |
| `auftragLesen` (« Rückgängig ») | `zwilling_auftraege_lesen(p_status)` (lib/vernetzung/ausfuehren.js l.27) | `20261217120400_vernetzung_auftraege.sql` | `vernetzung_ausfuehrer_an()` puis `zwilling_regler_garde()` |
| `V2Zweiter` (A32, même hôte) | `zwilling_buero_offen_lesen()` | `20261218510000_v2_buero_offen.sql` | `v2_zwilling_echt_an()` puis `zwilling_buero_garde()` |
| `useLeser` | aucune RPC (table des droits déjà en mémoire, rechteSpeicher) | — | — |

**Les gardes** (`20261213090000_zwilling_regler.sql` l.111, `20261213030000_zwilling_katalog_verteilung.sql` l.179) :
`auth.uid()` nul **ou** `zwilling_konto_profile(uid)` vide → `42501`. `zwilling_konto_profile` (l.120) ne rend un profil que si
`profiles.role = 'disposition'`, que le compte est actif et que `drole`/`droles` est dans `zwilling_buero_profile()`. La liste ne
contient ni `mitarbeiter` ni `sakra`. Un MA a donc toujours la liste vide → `42501`. Ces fonctions ne sont définies qu'une fois
(`git grep` sur `supabase`, hors paie) : aucune migration plus récente ne les assouplit.

**Les tables** : `zwilling_entscheidungen`, `zwilling_entscheidung_messungen`, `zwilling_auftraege` ont RLS actif, **aucune
politique**, et `revoke all … from public, anon, authenticated`. Aucune `grant`/`policy` ultérieure (`git grep`, 0 ligne).

**Côté client, en plus** (pas nécessaire à la sécurité) : `nichtBuero` (speicher.js l.60) empêche un MA d'appeler la RPC quand
`fix:v2_dossier_garde_1219` est AN. Sans cette clé, le MA reçoit `42501` et l'écran affiche « Entscheidungen nicht gelesen ».
C'est un défaut de **texte** (patch 03 de n° 8), pas une fuite.

**Montant de paie, motif d'absence, ville** : le MA ne reçoit **aucune** ligne, donc aucun de ces champs. (Pour le bureau,
`v2_dossier_verbotene_schluessel` refuse déjà ces clés à l'écriture, et `ohneGeldTief` filtre les montants à l'écran.)

## Preuve PGlite

Banc : `src/__tests__/c2-garde-ausfuehrung-ma-1219/garde-ausfuehrung-ma-pglite.test.js`. Monde `_welt.js` (toutes les
migrations, 2 MA). Toutes les clés AN. Le bureau crée un dossier « Einsatz <MA A> » et un dossier « Einsatz <MA B> ». Un ordre
est exécuté et une mesure est saisie.

- ① témoin : `chefin` lit les 2 dossiers, l'ordre exécuté et la mesure (le banc n'est pas vide).
- ② `ma`, `ma2`, `anon` : les 10 chemins rendent `42501`. Ce sont les 4 RPC (liste, `p_id` de son propre dossier, `p_id` du
  dossier de l'autre, mesures, ordres) et le `select` direct sur les 3 tables.
- ③ balayage `pg_proc` : toute fonction `public` exécutable par `authenticated` qui lit l'une des 3 tables appelle une garde du
  bureau. **Une exception**, `zwilling_auftrag_nein(uuid,text)` : elle lit le statut **avant** la garde. Mais elle appelle
  ensuite `vernetzung_auftrag_schritt`, qui garde avant toute lecture, et cette fonction n'est pas exécutable par
  `authenticated`. L'exception `42501` annule tout, rien n'est rendu.
- ④ `zwilling_auftrag_nein` par `ma`/`ma2` : `42501` pour un ordre existant **et** pour un ordre inconnu (pas d'oracle
  d'existence), statuts inchangés.

Lancement (surveillant de paie, chaque fichier seul) :
`TZ=<tz> node --import $SCRATCH/wache/paie-garde.wache.mjs node_modules/.bin/vitest run <banc> --maxWorkers=1`

| TZ | Résultat | `grep -c 'failed\|skipped'` | surveillant |
|---|---|---|---|
| UTC | `Tests  6 passed (6)` | 0 | `[wache] 270 lectures, 0 paie` |
| Europe/Berlin | `Tests  6 passed (6)` | 0 | `[wache] 270 lectures, 0 paie` |

## 2. `fix:v2_constats_repli_1219` (n° 6)

- `git merge-base --is-ancestor d41a73ecbd f6a860c6f8` → **non**. Base commune `1277b8f70f`.
- Sur la tête : 0 occurrence de `constats_repli` dans `src`. Pas de `docs/schalter/fix-v2-constats-repli-1219.md`, pas de
  `docs/plan-1217/compte2/besoins/I164/`. BILAN-3 l.145 (« patchs I164 00–05 posés ») ne vaut **pas** pour cette tête.
- Ce qu'apporte la branche (`1277b8f70f..d41a73ecbd`, 4 commits propres : 3d18d4530e, 54b180ce47, 4d09c673c0, 7f0f7bb1a7) :
  `repli/schalter.js` (clé), `repli/texte.js`, `szenario/equipe.js`, `personal/{equipe,antwortTor}.js`, `V2TerrainLeitung.jsx`,
  la fiche, le banc `src/__tests__/c2-constats-repli-1219/constats-repli-1219.test.jsx`, les patchs C1 `besoins/I164/00–05`.
- `git merge-tree --write-tree f6a860c6f8 d41a73ecbd` → **2 conflits**, tous deux dans des fichiers d'inventaire :
  - `src/modules/v2/__tests__/c2-cles-2bis-1219.test.js` : la tête a ajouté `fix:v2_ueberwachung_datum_1219` et
    `fix:v2_fahrer_echt_1219` (72) ; la branche ajoute `fix:v2_constats_repli_1219` (71). Résolution : garder la version de la
    tête, ajouter la ligne `"fix:v2_constats_repli_1219": "repli/schalter.js"`, puis `CLES.length` = **73**.
  - `src/modules/zwillingRegler/leitstand/fichenIndex.json` : fichier généré. Prendre celui de la tête, puis le régénérer avec
    `scripts/zwilling-fichen-index.mjs`.

**BESOIN C1** : poser `reprise/c2-seul-constats-repli-1219-d` @ `d41a73ecbd` sur la tête. Les 2 conflits se règlent comme
ci-dessus. Ensuite, lancer le banc constats-repli et `c2-cles-2bis` (UTC et Berlin). Les patchs C1 `besoins/I164/00–05`
(clé proposée `fix:v2_repli_c1_1219`) restent à appliquer par C1 : ils touchent des zones C1.

## Garde-fous

- Aucun fichier de paie n'a été ouvert, lu ni modifié. Chaque `git grep`/`git diff` portait l'exclusion
  `':!*lohn*' ':!*Lohn*' ':!src/lib/woche.js'`. Les migrations de paie ont été exécutées seulement de façon transitive, par le
  monde PGlite (voie a). Le surveillant rapporte « 0 paie ».
- Aucune migration écrite ni appliquée. Aucune porte de droits redéfinie. Pas de prod, pas de staging.
- Fichiers ajoutés (2) : ce rapport et le banc. Aucun fichier épinglé ni aucune zone interdite n'a été touché. 0 garde de paie
  retirée.
