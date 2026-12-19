# BESOIN — C2-PGLITE-BERLIN (I131, 19.12.2026) : deux patchs pour C1

Rapport complet : `docs/plan-1217/compte2/audit/PGLITE-BERLIN.md`. Les patchs sont appliqués et prouvés sur la tête de l'essai
`reprise/pose-1218-n-essai` @ 3d0981f0ad (`git apply --check` vérifié). Ils sont indépendants : l'un peut être pris sans l'autre.

## 01 — `01-signale-v2-berliner-tag-506320.patch` (zone signale1216, migration neuve)

**Défaut.** `public.signale_v2_vor_einfuegen()` (20261216300000, jamais redéfinie) est la seule fonction du schéma public, hors
`server_heute()`, qui compte encore par `current_date`. Le garde C1 `src/__tests__/sante-prod/s4-jour-de-berlin-sql-pglite.test.js`
est ROUGE pour elle seule sur la tête, en UTC comme en Berlin (« expected ['server_heute()', 'signale_v2_vor_einfuegen()'] to deeply
equal ['server_heute()'] »). Sa clé de copie sans quelle_id (`sv2:<typ>:md5(titel|text|jour)`) prend le jour de la session, qui
est UTC en prod. Ce jour est encore la veille de 00:00 à 01:00 à Berlin, et jusqu'à 02:00 en été (29.03–25.10).

**Geste.**
- `supabase/migrations/20261219506320_signale_v2_berliner_tag.sql` : le corps de 20261216300000 à l'octet, avec une seule
  expression changée, `current_date::text` → `public.server_heute()::text`.
- `supabase/rollback/20261219506320_signale_v2_berliner_tag_inverse.sql` : le corps de 20261216300000 à l'octet (vérifié par
  `diff`).
- `vertretung-pglite.test.js` : la migration est ajoutée à la liste NACH, triée après 20261219503600.

Le numéro 506320 est pris dans la plage c2, qui va de 506300 à 506399 ; 506300 et 506301 sont déjà prises par I151b.

**Clé AUS = app identique.** `server_heute()` suit l'interrupteur F-S4 `app_config.read_from["berliner_tag"]`. Absent ou AUS, il
rend `current_date` : la même clé qu'aujourd'hui, à l'octet. Le banc s4 le prouve dans les deux positions. Aucune migration
existante n'est touchée, aucune porte de droits n'est redéfinie : `create or replace` garde la révocation de c20_anon_rechte
(anon-rechte vert).

**Preuves, patch appliqué, chaque fichier seul, `--maxWorkers=1`, TZ=UTC et TZ=Europe/Berlin** (grep `failed|skipped|:: *$` vide) :

| banc | UTC | Berlin |
|---|---|---|
| sante-prod/s4-jour-de-berlin-sql-pglite | 11/11 (ROUGE sans le patch) | 11/11 (ROUGE sans le patch) |
| tagesbericht/vertretung-pglite | 24/24 | 24/24 |
| signale1216/signale-v2-1216-pglite | 10/10 | 10/10 |
| signale1216/signale-v2-verteilung-1217-pglite | 5/5 | 5/5 |
| signale1216/tagesbericht-erinnerung-buero-1217-pglite | 5/5 | 5/5 |
| c20-rechte-1217/anon-rechte-pglite | 4/4 | 4/4 |
| c2-migrations-aller-retour-1219-pglite | 49/49 | 49/49 |
| w4/migrationen-versionen-eindeutig | 1/1 | 1/1 |
| zwilling/jumeau-motor-ids-1217-pglite | 5/5 | 5/5 |
| zwilling/jumeau-katalog-waisen-1217-pglite | 5/5 | 5/5 |
| c2-pglite-berlin-1219/bascules-berlin-pglite | 8/8 | 8/8 |

Rückweg : appliquer l'inverse de `supabase/rollback/`.

## 02 — `02-pglite-modell-zone-en-session.patch` (harnais des bancs, `src/__tests__/_pglite-modell.js`, C1)

**Cause.** PGlite 0.5.4 lit TZ=Europe/Berlin comme `Etc/GMT-1` (UTC+1 fixe). Les bancs « Berlin » ne voient ni le 29.03, ni le
25.10, ni l'été.

**Geste.** +6 lignes dans le module. À la naissance d'une base (`geboren`), avant de rejouer les textes notés, le module pose
`set time zone '<TZ>'`, mais seulement si TZ est un nom Région/Ville (`/^[A-Za-z]+\/[A-Za-z_]+$/`). TZ=UTC, ou l'absence de
TZ, ne changent rien, à l'octet. Limites : `new PGlite(options non reproductibles)`, qui passe par la PGlite d'origine, et
`PGLITE_MODELL=aus` n'en profitent pas.

**Mesure préalable (hors dépôt).** La même pose, faite par une copie du module, a été jouée sur les 585 bancs PGlite qui
touchent au fuseau, sous TZ=Europe/Berlin. Aucun verdict n'a changé, hors les effets de charge et les deux sentinelles lot-h, qui
testaient la copie (rapport §1).

**La sentinelle aussi.** `src/__tests__/lot-h/pglite-modell.test.js` compare la base née du module à une base « rejouée en
vrai » par la PGlite d'origine, session comprise. Avec la zone posée, ①② rougissaient sous Berlin : la session portait
`TimeZone=Europe/Berlin` d'un côté seulement. Le patch donne à `vrai()` la même zone, via l'export `SITZUNGS_ZONE` du module
(+2 lignes, −1). Aucun cas n'est retiré, et sous UTC la sentinelle reste identique à l'octet.

**Preuves, patch appliqué, 48 bancs.** Le lot comprend les sentinelles lot-h (pglite-modell, stille), les 7 bancs c2, les 38
bancs qui citent le 29.03 ou le 25.10, s4 et le banc neuf. Une passe par fuseau, `--maxWorkers=2` :
- avant la retouche de la sentinelle : UTC 1010 verts, 1 rouge (s4, réglé par 01) ; Berlin 1008 verts, 3 rouges (s4 et
  pglite-modell ①②) ;
- après, chaque fichier seul, `--maxWorkers=1` : lot-h/pglite-modell 8/8 et lot-h/stille 8/8, en UTC et en Berlin ;
- 01 et 02 ensemble : s4 11/11 et vertretung-pglite 24/24, en UTC et en Berlin.

Rückweg : `git apply -R` du patch.

## Constats sans patch (rouges sur la tête, identiques en UTC et en Berlin, donc sans lien avec le fuseau)

- `w2/m02-manifest-rekonstruktion-pglite` : 271 écarts de manifeste non nommés dans manifest-abweichungen.json.
- `tagesbericht/komm-autopilot-1214-pglite` : A4/A5 (cloche « Übergabe offen », « expected 'nichts' to be 'zurueckgezogen' »).
- `tagesbericht/ziele-pglite` : ⑨ Brandmauer, un mot de la liste fermée dans `src/modules/tagesbericht/index.js` l.19
  (REPRISE 15f2d49321).
