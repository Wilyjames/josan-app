# Relecture adverse ma-erreichbarkeit — tour 10 (077e2e1c5), contre-relecture de T9, et kit 939ca47df

| cible | verdict |
|---|---|
| **A** `coord/ma-erreichbarkeit` 410ca576f → **077e2e1c5** | **ACCEPTÉ avec mineurs** (0 Bloquant, 0 Majeur) |
| **B** kit `coord/mae-pose` **939ca47df** | **ACCEPTÉ** (1 mineur k4) |

Cadre : worktrees jetables, pglite seulement, données inventées, aucune connexion prod ou staging, aucune branche de lot modifiée.

## Identité
- Avance rapide 410ca576f → 7e85e647b → 077e2e1c5. `git diff 410ca576f 077e2e1c5 | git patch-id --stable` = `7a357c0563f3fc8d1ae5bdf621290e994a1d29af`, **conforme**.
- App.jsx 22520 lignes ; lignes touchées **74** (import `waOhneUmhaengen`) et **3050** (jeton). roles.js 1901 ; styles.js 21440.

## Majeurs du T9 : rouge avant → vert après
| | sonde | 410ca576f | 077e2e1c5 |
|---|---|---|---|
| MJ1 JS | R1 / R1' (`waOhneUmhaengen`) | `zuSenden ["John Doe"]`, ma-9 jamais servi | R1' : `zuSenden` contient « Jonathan Doe », pas « John Doe » ; lecture non fraîche → `null`, rien n'est écrit |
| MJ1 SQL | banc `tour10-t9-majeurs-pglite` (rouge d'avant mesuré sur r33) + sonde `zz-probe-t10-sql` | r33 ne touche pas `state:wa_ohne` | 150700 = r33 **à deux lignes près** (diff du corps sans commentaires contre `a1f95e4a4:…110100`) ; parité SQL=JS 300 cartes |
| MJ2 | L1 | non chargé → `zuSenden []` (faux reçu) | non chargé → `["Jon Doe"]` (le geste juge sur la liste qu'il vient de relire) |
| MJ3 | `liens.mjs --plan --controle` | 1 | **0** |
| MJ4 | `interaktion.backup-portee` | 1 ✗/16 | vert (dans les 716/716) |
- `frischGelesen` sur une clé encore absente du serveur : `versionAusLesung` pose `{da:false}`, donc vrai ; en démo ou hors équipe, vrai. Pas de blocage permanent.
- mi-1 **fermé** : la sonde SQL D du T9 donne maintenant liste p1 = liste p2 (`Jon Doe/m7` rappelé).
- mi-7 **fermé** : `useQuery(…, queryClient)` explicite, sans try/catch.

## Mineurs restants (non bloquants)
- **mi-2** (grille PlanEdit sans recalcul au chargement de la liste) : affichage seul ; le geste relit la liste (MJ2), il n'y a donc plus de faux reçu. Reste mineur.
- **mi-3** (`state:wa_ohne` lisible par le MA si S1 `lesen_scharf` = aus) : inchangé (sonde L : `m7/scharf=false` → `["state:wa_ohne"]`). Reste mineur : les noms de la semaine seulement, S1 est EIN. À fermer avec la liste « verbergen ».
- **mi-4** : U4 et Q2 restent bénins.
- **m-a** `App.jsx:3050` (repli démo et hors ligne seulement) : `setWaState(p.wa)` part après `await waOhneUmhaengen`, sur un `p.wa` calculé avant. Un wa.me cliqué dans cet intervalle serait écrasé. Fenêtre de quelques ms, chemin hors équipe : mineur.
- **k4** (kit §5 « Retirer D ») : le contrôle ne donne que `d_wa_ohne_dans_la_cascade = false`. Ajouter l'empreinte attendue après retour : `mitarbeiter_umbenennen` src `3618bf87e2dc659de81a018872b357d2`, fd `cbeab468e44db682f45383853b6d2bce` (mesurée, voir plus bas).

## Kit 939ca47df
- `git diff 7e85e647b 939ca47df -- A B C D` : **vide** (k2 fermé). k1 (les quatre versions) et k3 (D, sauvegarde) sont fermés.
- Sonde `zz-probe-t10-sql` (toutes les migrations du dépôt, puis D ×2, puis rollback §5, puis repose) :
  - empreintes après D = **celles du kit §2.2 ter** : `mitarbeiter_umbenennen` 5db1e3f3…/615bb112…, `wa_ohne_umbenennen_karte` 4151c40e…/e52098a8…, `r33_umbenennen_karte` 5e5e9948…/b0082344… (inchangée) ; ACL authenticated et service_role seulement ;
  - D rejouée ×2 : catalogue identique ;
  - `d_regle` = `{"t_jon doe":"b0:t0:p0@ma-7","t_jonathan doe":"b0:t2:p1@"}`, zahl 1, conforme ;
  - rollback §5 : catalogue = celui d'**avant D**, à l'octet près ; cascade = false ; rollback rejoué ×2 : identique ;
  - repose de D après rollback : identique à la première pose.
- Sonde T9 Z (150200 ↔ 150500 ×2) sur T10 : 11 fonctions identiques, 0 erreur.

## Chiffres
```
patch-id --stable 410ca576f..077e2e1c5 : 7a357c0563f3fc8d1ae5bdf621290e994a1d29af (conforme)
vitest ma-erreichbarkeit/ (sauf kosten) + r31 + 34 voisins (umbenennen|backup|planSenden|useWaOhne) : 56 fichiers, 716/716
sondes T9 + R1' sur 077e2e1c5 : 6/6 ; sonde SQL T9 : 3/3 ; zz-probe-t10-sql : 1/1
liens.mjs --plan --controle : 0 ; refus-motif-leer : 0 (0/7487) ; echtzeit-karte --check : 0
ESLint fichiers touchés : 0 ; App.jsx : 1 erreur curKey:12873 (préexistante)
npm run build : 0
merge-tree a1f95e4a4 : exit 1, CONFLICT audit-schirm-rendu.test.js — identique à 410ca576f
merge-tree origin/coord/hygiene-base : exit 1, audit-schirm-rendu + planSenden.js — identique à 410ca576f (résolution PREUVE-T9 inchangée)
merge-tree origin/coord/droits-fuites : exit 0
```

## Mutants (les miens, `sondes/mut10.py` ; bancs du lot + backup-portee + r31 + R1'/L1 = 282 tests)
| id | cible | résultat |
|---|---|---|
| V1 | `waOhneSchreiben` sans la garde `frischGelesen` | tué (4) |
| V2 | `waGesendet` juge sur la liste du module (U9 bis) | tué (1) |
| V3 | `planAnAlleSenden` juge sans la liste relue | tué (2) |
| V4 | `waOhneKarteUmhaengen` : toute entrée « eigen » | tué (1) |
| V5 | 150700 sans la ligne `state:wa_ohne` | tué (1) |
| V6 | `BACKUP_KEYS` sans `state:wa_ohne` | tué (2) |
| V7 | l'ancienne clé garde les entrées déplacées | tué (6) |

Fichiers : `sondes/zz-probe-t10.test.jsx` (sondes T9 + R1'), `sondes/zz-probe-t10-sql.test.js`, `sondes/probe10-sql.json`, `sondes/probe10-t9sql-sur-t10.txt`, `sondes/mut10.py`, `sondes/mut10-resultats.txt`.
