# VITESSE 3 — mesure avant / après (perf:start_schlank_1218)

Fenêtre V2-SELBST, 18-19.12.2026. Branche reprise/vitesse3-1218 (base origin/reprise/pose-1217-l 80b7e6fb5a, puis
fusion de reprise/quellen-l4-montage-1218 85aa3b5a67).
Banc : `scripts/vitesse-1218/messen.mjs`, avec :
- le build réel ;
- un double PGlite servi en HTTP, avec CORS ;
- CPU ×4 et Fast 3G (562,5 ms, 180 Ko/s) ;
- le rôle Chefin et ses 275 clés de prod (PROD-STAND-1218).

« avant » = build de la base, clé absente. « AN » = build de la branche avec `perf:start_schlank_1218 = an`.
3 séries ALTERNÉES (avant, AN, avant, AN…) en 1280 et en 390. JSON dans `vitesse3/`.
« vague » = de la connexion au dernier départ de requête avant un trou de 5 s.

## (a) Ce qui ne part plus au démarrage (clé AN)
| Quoi | Avant | AN |
|---|---|---|
| Vue Planspiel « Ausnahmen », en bas de la Lage (`spaet`, 56 Ko, et ses lectures) | montée au premier rendu | montée quand sa place est à l'écran ET que le démarrage est fini (1re action de la personne, ou +30 s) |
| Préchargement Kraftstoff-Leitstand (63 Ko) | +6,7 s | après la vague (load, +30 s, repos) — seulement si `perf:start_nach_laden` est AUS (AN : son propre chemin, inchangé) |
| `faulVorladen` (fichiers de 15 écrans pour le hors-ligne, ≈ 4,4 Mo bruts) | +8 s | +8 s puis encore +30 s |

### Séries (a) seule

### 1280
| mesure | avant (3) | AN (3) | médiane Δ |
|---|---|---|---|
| menu ms | 6855 / 6667 / 6319 | 7200 / 6508 / 6418 | -159 |
| vague fin ms | 26204 / 26287 / 25310 | 24621 / 23966 / 24047 | -2157 |
| requêtes vague | 281 / 281 / 285 | 259 / 255 / 259 | -22 |
| JS Ko vague | 5228 / 5228 / 5228 | 742 / 742 / 742 | -4486 |
| Supabase (avec OPTIONS) | 288 / 280 / 282 | 292 / 280 / 288 | 6 |
| tâches longues n | 53 / 50 / 52 | 48 / 45 / 47 | -5 |
| tâches longues ms | 9171 / 8181 / 7807 | 8741 / 7300 / 7976 | -205 |

### 390
| mesure | avant (3) | AN (3) | médiane Δ |
|---|---|---|---|
| menu ms | 6473 / 6343 / 6441 | 6622 / 6297 / 6696 | 181 |
| vague fin ms | 26183 / 25918 / 26609 | 23851 / 23878 / 24846 | -2305 |
| requêtes vague | 285 / 283 / 283 | 259 / 257 / 257 | -26 |
| JS Ko vague | 5228 / 5228 / 5228 | 742 / 742 / 742 | -4486 |
| Supabase (avec OPTIONS) | 282 / 282 / 280 | 278 / 280 / 284 | -2 |
| tâches longues n | 50 / 50 / 53 | 54 / 49 / 51 | 1 |
| tâches longues ms | 8186 / 7543 / 8207 | 8614 / 7242 / 9040 | 428 |

### Séries (a) + (b) `gleicheLesung` (retiré, voir plus bas)

### 1280
| mesure | avant (3) | AN (3) | médiane Δ |
|---|---|---|---|
| menu ms | 6803 / 7742 / 6406 | 7058 / 7268 / 6338 | 255 |
| vague fin ms | 25960 / 27074 / 25685 | 25249 / 25519 / 24037 | -711 |
| requêtes vague | 281 / 281 / 285 | 255 / 257 / 257 | -24 |
| JS Ko vague | 5228 / 5228 / 5228 | 742 / 742 / 742 | -4486 |
| Supabase (avec OPTIONS) | 278 / 284 / 282 | 280 / 286 / 280 | -2 |
| tâches longues n | 50 / 55 / 51 | 51 / 52 / 47 | 0 |
| tâches longues ms | 9109 / 11724 / 7595 | 9328 / 10842 / 7255 | 219 |

### 390
| mesure | avant (3) | AN (3) | médiane Δ |
|---|---|---|---|
| menu ms | 6608 / 6454 / 6253 | 6721 / 7620 / 6214 | 267 |
| vague fin ms | 27158 / 27195 / 25531 | 24105 / 24549 / 23382 | -3053 |
| requêtes vague | 283 / 281 / 283 | 257 / 257 / 259 | -26 |
| JS Ko vague | 5228 / 5228 / 5228 | 742 / 742 / 742 | -4486 |
| Supabase (avec OPTIONS) | 280 / 278 / 276 | 278 / 286 / 282 | 4 |
| tâches longues n | 59 / 50 / 43 | 53 / 49 / 50 | 0 |
| tâches longues ms | 10084 / 10850 / 6950 | 9464 / 9695 / 7154 | -620 |

## Lecture
**Ce que la clé gagne**
- **Requêtes** : −22 à −26 dans la vague, sur 3 séries sur 3 et dans les deux largeurs.
- **Ko** : le JS téléchargé dans la vague passe de 5228 à 742 Ko. Le gros vient de `faulVorladen`, qui est **déplacé**
  après la vague, pas supprimé. Le Planspiel n'est plus chargé avant d'être à la vue.
- **Fin de la vague** : −0,7 à −3,1 s (médianes).

**Ce qu'elle ne gagne PAS**
- **Interaction (menu utilisable)** : +0,25 s à −0,16 s selon la série, donc dans le bruit. Aucun gain prouvé.
- **Tâches longues** : dans le bruit.

## LIMITE CONNUE : `geteilt-spaet` (614 Ko) reste chargé au démarrage
Il est tiré à +0,8 s par `App.jsx:1626`, `import("../modules/lohn/einstellungen/repository.js").then(m => m.lohnEinstellungenRepository.alle())` (P1 P49, `lohn:einstellungen`). Ce module vit dans `geteilt-spaet`.
- C'est la paie et App.jsx : je n'y touche pas.
- Un autre découpage se décide au build : il ne peut pas dépendre d'une clé lue à l'exécution, et la clé AUS ne donnerait plus le même octet.
Accepté par la coordination (21:55).

## (b) Les lectures en double : sources (piles asynchrones + sourcemaps, `scripts/vitesse-1218/stapel-karte.mjs`)
Détail dans `vitesse3/lectures-en-double-sources.txt`.

**Écritures en lecture-écriture, laissées telles quelles**
- `state:eventlog_stand` 8× : `lib/verlauf.js` l.398 / l.555, le compteur du journal à chaque événement.
- `state:eventlog` 14× : `verlauf.js` + `kvSperre`.
- `kv_zeilen_lesen[state:notifv2]` 8× : `modules/notifications/repository.js`, unterkunft, fuhrpark, dokument/ablage (envois de cloches).

Les fusionner voudrait dire changer le chemin d'écriture du journal et des cloches. C'est hors de ce lot, et risqué.

**Doublons purs**
- Simultanés : `role_permissions` (en réalité 2 pages, offset 0 / 1000), `plan_wochen_lesen` (même ms).
- Successifs : `plan_wochen` 4×, `state:dokumente` 4×, `plan:index` 2× (`data/repositories/planung.js`), zwilling_* 2×.

**Essai `gleicheLesung.js`, RETIRÉ** : il partageait une lecture identique encore en vol (GET et RPC `*_lesen` seulement, toute écriture vidait la table, aucun cache). Résultat sur les séries alternées : Supabase −2 (1280) et +4 (390), dans le bruit. Les doublons de la Chefin ne sont pas en vol en même temps.

**Lectures Zwilling/Planspiel dont la clé est AUS** : aucune retirée.
- Sur les 275 clés de PROD-STAND (filtre v2/concept/zwilling/planspiel/vernetzung/autopilot/netz/hotfix/signal/kette), 4 seulement sont AUS : `autopilot:geld_1214`, `hotfix:entlasten_1215`, `netz:qe_saisie_1202`, `netz:testmodus_1201`. Aucune n'est Zwilling ni Planspiel.
- Je n'ai PAS vérifié, RPC par RPC, quelle clé garde chaque `zwilling_*` du démarrage. Une clé absente de la carte vaut AUS : ce point reste ouvert.
- La lecture Planspiel (`concept:planspiel_1215` AN) est différée par (a).
