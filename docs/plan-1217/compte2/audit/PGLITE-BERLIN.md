# C2-PGLITE-BERLIN (I131, 19.12.2026) — les bancs PGlite et l'heure d'été

Branche : `reprise/c2-seul-pglite-berlin-1219` (banc neuf + ce rapport + patchs besoins ; aucun fichier existant modifié).
Têtes de l'essai rencontrées : f6173a5375 (départ), 05c243159a, puis 3d0981f0ad (preuves des patchs).

## 0. Le constat I118, mesuré

PGlite 0.5.4 lit la variable TZ du processus, mais la réduit à un décalage fixe :

| TZ du processus | `show timezone` à la naissance | 29.03 01:30Z | 01.07 12:00Z |
|---|---|---|---|
| UTC | `Etc/GMT0` | 01:30+00 | 12:00+00 |
| Europe/Berlin | `Etc/GMT-1` (UTC+1 fixe) | 02:30+01 (faux : Berlin est à 03:30+02) | 13:00+01 (faux : 14:00+02) |

La tzdata est bien présente : `set time zone 'Europe/Berlin'` en session donne les vraies bascules (29.03 01:30Z → 03:30+02 ;
25.10 00:30Z → 02:30+02 puis 01:30Z → 02:30+01). Attention : `set timezone 'X'`, sans `TO` ni `=`, est une erreur de syntaxe.

Conséquence : un banc SQL joué « sous TZ=Europe/Berlin » n'a jamais vu l'heure d'été. Il ne vaut, pour Berlin, que d'octobre à mars.

## 1. Recensement

- 1442 bancs du dépôt (`src/**/*.test.*`) parlent de PGlite.
- 585 d'entre eux contiennent du SQL qui dépend du fuseau (`now()`, `current_date`, `date_trunc`, `::date`, `at time zone`,
  `localtime`, `current_timestamp`, `extract(dow|isodow)`, `to_char(`, `timezone`, `Europe/Berlin`, les dates 29.03 et 25.10).
  175 nomment `Europe/Berlin`, 38 citent une date de bascule.
- Propriétaires : 7 bancs c2. Les 3 suivants ont été touchés par COMPTE2 :
  `tagesbericht/__tests__/vertretung-pglite`, `v2/kanal/__tests__/chat-ereignis-503600-pglite`,
  `v2/propagation/__tests__/ereignisse-r10-pglite`. Les 4 suivants sont du lot c2 par leur chemin :
  `audit-c2/fuhrpark-tuev-server-tick-pglite`, `c2-patchs-sql/f44-ereignis-frist-pglite`,
  `c2-relecture-pose-l/relecture-pose-l-pglite`, `v2/kanal/__tests__/zwei-tabs-c2-server-1219-pglite`.
  Les 578 autres sont C1, et les 38 qui citent une date de bascule sont tous C1.

### Est-ce qu'un `set time zone 'Europe/Berlin'` en session changerait le résultat ? Mesuré : NON, pour les 585.

Méthode (hors dépôt, rien n'est commité) : une copie de `src/__tests__/_pglite-modell.js`, branchée par l'alias d'une
configuration vitest à part, pose `set time zone 'Europe/Berlin'` à la naissance de chaque base, avant de rejouer les textes
notés. La sonde a vérifié que la base voit bien `Europe/Berlin`, contre `Etc/GMT-1` sans elle. Puis deux passes sur les 585
fichiers, toutes deux sous TZ=Europe/Berlin : sans la sonde, puis avec elle.

- Passe de référence : 6704 tests verts, 13 rouges, 40 sautés.
- 37 tests ont changé d'état entre les deux passes, dans 14 fichiers. Chacun de ces fichiers a été rejoué seul, avec et sans
  la sonde : **identiques**, sauf deux artefacts de la sonde elle-même. `lot-h/pglite-modell` teste le module que la sonde
  remplace. `lot-h/stille` compte les appels en cours dans le module d'origine, alors que sa base vient de la copie.
  Les 12 autres sont des effets de charge : les bancs de durée t45, d4 et netz-eskalation, ainsi que t18, simulationsbericht
  et hotfix-0611, en délai dépassé.
- Pourquoi aucun écart : les bancs comparent `now()` à `now()`, utilisent des dates littérales d'hiver, ou passent par des RPC
  qui NOMMENT le fuseau (`(x at time zone 'Europe/Berlin')::date`, voir v2_ereignisse_r10_ticken). Cette forme ne dépend pas
  de la session (banc neuf, §2 ④).

Donc, pour les bancs c2, aucun « passage Berlin en session » n'est à ajouter : le résultat serait identique, à l'octet du
verdict. Rien n'est ajouté pour la forme. Pour les bancs C1 : voir §3, patch 02 (la cause, en un seul endroit).

### Les rouges de la passe de référence, rejoués seuls sur la tête 05c243159a, en UTC et en Berlin

| banc | seul UTC | seul Berlin | cause |
|---|---|---|---|
| wortlaut-532-stammdaten-fiche, lot-f datei-kopf, tagesbericht hinweis-angaben, hotfix-profil-1213, lernen, uebergabe, vorrat | vert | vert | charge de la passe collective |
| tagesbericht/vertretung-pglite (c2) | vert 24/24 | vert 24/24 | sur f6173a5375, la liste NACH n'avait pas 20261219540000 (REPRISE) ; déjà corrigé sur la tête |
| sante-prod/s4-jour-de-berlin-sql | ROUGE | ROUGE | **vrai défaut, §3 patch 01** : `signale_v2_vor_einfuegen()` compte par `current_date` |
| w2/m02-manifest-rekonstruktion | ROUGE | ROUGE | 271 écarts de manifeste non nommés ; sans lien avec le fuseau ; BESOIN C1 (constat seul) |
| tagesbericht/komm-autopilot-1214 | ROUGE | ROUGE | A4/A5 (cloche « Übergabe offen ») ; identique en UTC et en Berlin, donc sans lien avec le fuseau ; BESOIN C1 (constat seul) |
| tagesbericht/ziele | ROUGE | ROUGE | ⑨ Brandmauer : un mot de la liste fermée dans `tagesbericht/index.js` l.19 (REPRISE 15f2d49321) ; BESOIN C1 (constat seul) |
| parcours-015 tl-abwesenheiten-schirm, tl-antraege-schirm | — | — | refusés par la garde p015 hors lanceur-sur.sh ; non rejoués |

## 2. Le banc c2 neuf

`src/__tests__/c2-pglite-berlin-1219/bascules-berlin-pglite.test.js` — 8 tests, base PGlite nue (aucune migration). Les mêmes
requêtes sont jouées dans trois fuseaux de SESSION posés explicitement : `UTC`, `Etc/GMT-1` (ce que PGlite prend sous
TZ=Europe/Berlin) et `Europe/Berlin`. Neuf instants sont testés autour du 29.03, d'un jour d'été (01.07) et du 25.10.

- ① le fuseau de départ suit TZ sans règle d'été ; un instant d'été rendu à +01 ;
- ② Europe/Berlin donne les vraies bascules ; Etc/GMT-1 rend tout à +01 ;
- ③ les écarts Etc/GMT-1 ↔ Europe/Berlin, en liste close :

| requête | instant (UTC) | Etc/GMT-1 | Europe/Berlin |
|---|---|---|---|
| `ts::date` | 29.03 22:30Z | 2026-03-29 | 2026-03-30 |
| `ts::date` | 01.07 22:30Z | 2026-07-01 | 2026-07-02 |
| `ts::date` | 24.10 22:30Z | 2026-10-24 | 2026-10-25 |
| `date_trunc('week', ts)` | 29.03 22:30Z | 2026-03-23 | 2026-03-30 |
| `extract(hour from ts)` | 29.03 01:30Z | 2 | 3 |
| `extract(hour from ts)` | 29.03 22:30Z, 01.07 22:30Z, 24.10 22:30Z | 23 | 0 |
| `extract(hour from ts)` | 25.10 00:30Z | 1 | 2 |
| `date_trunc('day', ts)` | 01.07 22:30Z | 2026-07-01 00:00+01 | 2026-07-02 00:00+02 |
| `to_char(ts, …)` | 25.10 00:30Z | 2026-10-25 01:30 | 2026-10-25 02:30 |
| `'2026-03-30'::date::timestamptz` | — | 2026-03-30 00:00+01 | 2026-03-30 00:00+02 |
| `'2026-10-25'::date::timestamptz` | — | 2026-10-25 00:00+01 | 2026-10-25 00:00+02 |

  Aux instants 28.03 23:30Z, 29.03 00:30Z, 25.10 01:30Z et 25.10 23:30Z, les deux zones s'accordent (heure d'hiver).
- ④ la forme nommée (`at time zone 'Europe/Berlin'`) rend la même chose dans les trois sessions, et juste (25.10 00:30Z et
  01:30Z → 02:30 les deux fois ; minuit de Berlin du 30.03 = 29.03 22:00Z).

Verdict : UTC 8/8, Berlin 8/8 ; grep `failed|skipped|:: *$` vide.

## 3. Défaut réel et patchs (C1 / zones interdites → besoins)

Dossier : `docs/plan-1217/compte2/besoins/pglite-berlin/` (LISEZ-MOI + patchs, appliqués et prouvés sur 3d0981f0ad).

### Patch 01 — `signale_v2_vor_einfuegen()` compte le jour de la session (zone signale1216)

Seule fonction du schéma public, hors `server_heute()`, qui lit encore `current_date` dans sa dernière définition
(20261216300000, jamais redéfinie). Le garde C1 `sante-prod/s4-jour-de-berlin-sql` est rouge pour elle seule. La clé de copie
sans `quelle_id` (`sv2:<typ>:md5(titel|text|jour)`) prend le jour de la session, qui est UTC en prod. De 00:00 à 01:00 à
Berlin, et à **02:00 en été (29.03–25.10)**, c'est encore la veille. Deux copies d'un même signal de part et d'autre de minuit
UTC ne se reconnaissent pas.

Correctif : une migration neuve, `20261219506320_signale_v2_berliner_tag.sql`, avec UNE expression changée : `current_date` →
`public.server_heute()`. server_heute() suit l'interrupteur F-S4 `read_from["berliner_tag"]` : absent ou AUS, il rend
`current_date`, donc l'app reste identique tant que la clé n'est pas allumée. L'inverse dans `supabase/rollback/` est le corps
de 20261216300000 à l'octet. La migration est ajoutée à la liste NACH de vertretung-pglite. Aucune migration existante n'est
touchée, aucune porte de droits n'est redéfinie : `create or replace` garde la révocation c20.

### Patch 02 — la cause dans le harnais : `src/__tests__/_pglite-modell.js` (C1)

À la naissance d'une base, le module pose `set time zone '<TZ>'` quand TZ est un nom Région/Ville. UTC, ou l'absence de TZ, ne
change rien. Les bancs « Berlin » voient alors vraiment l'heure d'été. Limites : les bases d'options non reproductibles
(`new Echt` direct) et `PGLITE_MODELL=aus` n'en profitent pas.
La sentinelle `lot-h/pglite-modell` reçoit la même zone pour sa base « rejouée en vrai ». Preuve sur 48 bancs, en UTC et en Berlin,
détaillée dans le LISEZ-MOI.

### Rien d'autre

- Aucun décalage fixe (`Etc/GMT`, `CET`, `+01`, `interval '1 hour'` « de Berlin ») dans les migrations hors paie.
- `current_date` en DÉFAUT de colonne (`datum date not null default current_date`, tables p3, p5, projekte) : même classe que
  F-S4 (le jour UTC), pas un défaut d'heure d'été ; laissé tel quel.
- `event_log_partitionen_vorbereiten` : `date_trunc('month', now())` pour créer d'avance les partitions du mois ; une partition
  est bornée en timestamptz, et elles sont créées en avance : sans effet.
- Paie : ni ouverte ni lue. Les fichiers `lohn*` sont exclus de chaque recherche ; deux noms sont apparus dans un grep de motif
  et n'ont pas été ouverts.

## 4. Bancs joués

- Banc neuf : UTC 8/8, Berlin 8/8.
- Bancs c2 (7) : aucun écart avec ou sans Berlin en session ; vertretung-pglite 24/24 en UTC et en Berlin sur la tête.
- Patch 01 : 11 bancs, tous verts en UTC et en Berlin ; s4 passe de ROUGE à 11/11.
- Patch 02 : 48 bancs ; après la retouche de la sentinelle, rien de rouge hors s4 (réglé par 01).
- Hook : les commits qui suivent 490972f2b7 portent l'auteur Claude, pas COMPTE2 ; le hook Stop de l'environnement marque
  les commits COMPTE2 comme « Unverified ».
