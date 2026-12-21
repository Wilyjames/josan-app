# Fautes serveur 1112 — bascules prêtes (M2.fautes-serveur, 12.11.2026)

Prod jugée : 33a `origin/coord/train-ecrans-5` @bcf6e6d236. Aucune migration neuve : les corrections sont
déjà dans la prod, derrière des interrupteurs AUS. Une migration de plus ferait doublon.
Geste restant pour chaque ligne : la bascule par A (staging, puis prod), après le comptage ci-dessous.

| faute (banc .rouge) | migration en prod | interrupteur `read_from` | droit retiré à EIN | fiche d'origine |
|---|---|---|---|---|
| P009-03 `p009-ma-stammdaten-noten-pglite` | `20261111111920` | `stammdaten_ma_fremd_ohne` = `ein` | lecture : le MA ne reçoit plus les notes ★ ni les taux des AUTRES | `lot-l-sicherheit.md` |
| P010-2 `p010-stammdaten-noten-fremd-pglite` | `20261111111920` | idem | idem | idem |
| P059-1 `p059-1-lohn-darf-blob-…-pglite` | `20261111428900` | `stammdaten.loehne_entfernen_lohn` = `ein` | aucun (la Lohnbuchhaltung GAGNE le retrait de `loehne`) | `stammdaten-loehne-entfernen-lohn.md` |
| P082-1 `p082-material-schreibt-keine-stunden-pglite` | `20261111111950` + `…1960` | `stunden_ohne_plan_write` = `ein` | écriture : Materialwirtschaft, Kraftstoff, Fuhrpark perdent les 6 clés d'heures | `lot-l-sicherheit.md` |
| P050 `p050-verwaltung-eigener-verlauf-dual-leer` | — (client) | — | — | correction client déjà en prod (l-revue-d, `src/lib/verlauf.js` `mitTabelleLesen`) ; le banc .rouge joue en DÉMO, que la correction exclut à dessein — banc repris en mode équipe : `src/__tests__/l-revue-d-1111/p050-f4-verlauf-kv-zu.test.js`, vert |

Preuve : `src/__tests__/fautes-serveur-1112/*-ein-pglite.test.js` = le banc .rouge d'origine, assertions
inchangées, interrupteur posé à `ein`. AUS (prod) : rouge. EIN : vert.

## Comptage avant bascule — LECTURE SEULE, à lancer par A

Sortie : des nombres seulement (aucun nom, aucune note, aucun taux). Chaque bloc s'ouvre en `read only`.
Le banc `src/__tests__/fautes-serveur-1112/comptage-lecture-seule-pglite.test.js` exécute ces trois blocs
tels quels (lus dans ce fichier) sur le monde PGlite de la prod et vérifie qu'ils n'écrivent rien.

### `stammdaten_ma_fremd_ohne` — combien de Mitarbeiter reçoivent aujourd'hui des notes / taux d'autrui

<!-- comptage:stammdaten_ma_fremd_ohne -->
```sql
begin transaction read only;
set local statement_timeout = '30s';
with s as (select value::jsonb v from public.app_state where key = 'app:stammdaten')
select
  (select count(*) from public.profiles p where p.role::text = 'mitarbeiter' and coalesce(p.aktiv, true)) as ma_aktiv,
  (select count(*) from s, jsonb_object_keys(case when jsonb_typeof(s.v -> 'noten') = 'object' then s.v -> 'noten' else '{}'::jsonb end)) as noten_eintraege,
  (select count(*) from s, jsonb_object_keys(case when jsonb_typeof(s.v -> 'loehne') = 'object' then s.v -> 'loehne' else '{}'::jsonb end)) as loehne_eintraege;
rollback;
```

Lecture : chaque MA actif lit aujourd'hui `noten_eintraege` (et `loehne_eintraege`) entrées, dont toutes
sauf la sienne sont à autrui. EIN ne change aucune ligne : l'écriture du MA réinsère les entrées des autres
(`app_state_ma_einblenden`). Personne ne perd une donnée ; le MA perd la LECTURE de celles des autres.

### `stammdaten.loehne_entfernen_lohn` — le blob porte-t-il encore `loehne` ? qui en profite ?

<!-- comptage:stammdaten.loehne_entfernen_lohn -->
```sql
begin transaction read only;
set local statement_timeout = '30s';
select
  (select count(*) from public.app_state where key = 'app:stammdaten' and value::jsonb ? 'loehne') as blob_mit_loehne,
  (select count(*) from public.profiles p where p.drole = 'lohn' and coalesce(p.aktiv, true)) as lohn_konten;
rollback;
```

`blob_mit_loehne` = 0 : l'interrupteur est sans objet (inoffensif). Aucun droit retiré.

### `stunden_ohne_plan_write` — qui perd l'écriture des heures, et combien de comptes actifs

<!-- comptage:stunden_ohne_plan_write -->
```sql
begin transaction read only;
set local statement_timeout = '30s';
with verlierer as (
  select rolle::text r from public.role_permissions where permission = 'plan.write'
  except select rolle::text from public.role_permissions where permission = 'plan.anlegen'
)
select v.r as rolle,
       (select count(*) from public.profiles p where p.rolle::text = v.r and coalesce(p.aktiv, true)) as aktive_konten
from verlierer v order by 1;
rollback;
```

Attendu (droits de prod) : `fuhrpark`, `kraftstoff`, `ln_manager`, `materialwirtschaft`. Le LN-Manager garde
`state:wa` (`…1960`, décision n° 18). `aktive_konten` compte les profils actifs par `profiles.rolle`
(dérivée de `drole` : `material` → `materialwirtschaft`).

## Bascule / retour
Mot pour mot les blocs des fiches d'origine (`lot-l-sicherheit.md`, `stammdaten-loehne-entfernen-lohn.md`).
