# C2-VITESSE-SERVEUR, lot 3 : netz_zwilling_verlauf et les tâches des Abläufe

**PRÊT · `c2/netz-verlauf-1223` @ 0d79eb77053** · posé sur `c2/serveur-eins-1223` (4681f6de04e, en production) · CONTROLE-OK · aucune clé, aucun fichier de l'app. L'ordre des deux est libre.

| Migration | Ce qui change | Mesuré au banc (ms) |
|---|---|---|
| 20261223642000 | « Qui porte cette fonction ce jour-là ? » était demandé 527 fois (17 fonctions × 31 jours). Une fonction interne neuve, `netz_traeger_tage_1223`, répond en une fois | `netz_zwilling_verlauf_roh` : 368 → 152 |
| 20261223643000 | La liste des tâches est décodée une fois par requête, au lieu de 53. **Remplace 20261223630000** du compte 4 | non remesuré ; compte 4 : `zwilling_regler_lesen` 216 → 43 |

En production, j'attends pour `netz_zwilling_verlauf` environ 350 à 400 ms base chaude, au lieu de 1 055. C'est un calcul à partir de R2, pas une mesure.

## Pourquoi 630000 n'aurait rien changé
`jumeau_nr_filter_setzen` a réécrit les numéros d'étape (1 à 8 → 1 à 40) dans 35 fonctions en base. Les deux migrations ci-dessus **modifient le corps en place** au lieu de le remplacer : ce réglage reste ce qu'il est. Au banc, avec les étapes 1 à 40, `zwilling_schritt_aufgaben` a l'empreinte lue en production (c6908a8d…).

## Contrôle
Avant (« true » partout, sinon ne pas poser et me le dire) :
```sql
select w.n, md5(replace(replace(p.prosrc, E'\r', ''), '([1-9]|[1-3][0-9]|40)', '[1-8]')) = w.m as attendu
  from (values ('netz_zwilling_verlauf_roh', '3ba14033ce9db01f7d54eb5f6439a997'), ('zwilling_schritt_aufgaben', '9ec022351b05f3f2b2eed76a551c9f4f'),
               ('tagesbericht_traeger_am', '96d76dafe19285dfdd112ea6c03f41fd'), ('netz_motor_traeger', 'd39a5bce714dad4c1730357e01a7edae'),
               ('tagesbericht_abwesend_am', 'fead7340122a7dd99c060d41a308d17f'), ('buero_abwesend_am', 'dc68ec480921bdef7151d6ebca4d9ff8'),
               ('abwesenheit_deckt_1222', '7845f4a02bbc9ed81544ad93dfac6e23')) w(n, m)
  left join pg_proc p on p.proname = w.n and p.pronamespace = 'public'::regnamespace;
```
Avant puis après, à comparer : `funktionen` doit être identique, et la durée baisser.
```sql
begin;
select set_config('request.jwt.claims', json_build_object('sub', (select id from public.profiles where drole = 'chefin' and coalesce(aktiv, true) limit 1), 'role', 'authenticated')::text, true) is not null;
select md5((public.netz_zwilling_verlauf_roh(30, null) -> 'funktionen')::text) as funktionen, md5(public.zwilling_regler_lesen()::text) as regler;
explain (analyze, costs off) select public.netz_zwilling_verlauf(30);
rollback;
```
Après (« true » trois fois) :
```sql
begin;
select (select prosrc like '%20261223642000%' from pg_proc where proname = 'netz_zwilling_verlauf_roh') as m642000, (select prosrc like '%20261223643000%' from pg_proc where proname = 'zwilling_schritt_aufgaben') as m643000,
       public.netz_traeger_tage_1223(current_date - 30, current_date, now()) is not null as voie_courte;
rollback;
```

## Même réponse, au caractère
- 642000 : 60 mondes tirés au sort, deux fois (étapes 1 à 40 et 1 à 8), l'ancienne fonction gardée à côté pour comparer : titulaires et remplaçants qui se chevauchent, fonctions partagées ou archivées, comptes inactifs, absences de toutes sortes, « Kann nicht », trois réglages de clés.
- 643000 : le banc du compte 4, joué dans les deux réglages.
- Les retours rendent chaque fonction à l'identique. Bancs verts en UTC et à Berlin.
- **La copie ne vieillit pas en silence :** 642000 applique cinq règles qui existent ailleurs. Si l'une change un jour, la lecture reprend l'ancien chemin : juste, mais lent (« voie_courte » devient faux).

## Bancs voisins
- UTC : arrêtés avant la fin, trop lents à trois séries en parallèle. Les rouges vus sont pareils sur la base, ou des chronomètres sous charge. Deux de ces fichiers à chronomètre (`t45-adac-frist`, `netz-wortliste-schnell`) sont verts rejoués seuls. **Pas rejoués :** `netz-eskalation-1204` (2 rouges de durée) et les deux bancs navigateur `zwilling-rejeu-reglage-1203` et `netz-steuerung-tempo-1204` (3 rouges de durée).
- Berlin, puis UTC en entier : en cours, 96 fichiers. Je te dis tout de suite si un rouge vient de moi.
- Pas joués : la suite entière, l'app montée, la préproduction.

## Retour
`supabase/rollback/20261223643000_…_inverse.sql` et `…642000_…_inverse.sql`, dans l'ordre qu'on veut.
