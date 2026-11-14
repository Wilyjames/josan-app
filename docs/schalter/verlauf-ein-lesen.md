# Interrupteur `read_from["verlauf.ein_lesen"] = "an"` (W1, perf M3 — fait par M2.t-serveur)

12.11.2026. Migration `20261113433260_m3_verlauf_seite_brut.sql` (réserve M2 431200–431290, renumérotée 20261113433260 par A.mig (train 41)).
Client : `src/lib/verlaufTabelle.js` (`tabelleLesen`), PATCH livré à A.chef-lib.
Banc : `src/__tests__/m3-w1/w1-verlauf-ein-lesen-pglite.test.js` (7 tests, PGlite, sans navigateur).
État : **AUS partout** (aucune entrée). Migration posée seule : rien ne change (la porte n'est pas appelée).

## Le problème mesuré
Ouverture du Wochenplan (Dispo / Einsatzleiter) : `verlauf_seite` part **2 fois**.
`RichtigstellungMarke` lit le journal large (`verlaufListe()`, domaine null), puis `PlanEdit` lit
`verlaufListe("plan")` (provenance du style). La seconde lecture est un sous-ensemble de la première.
Le partage « même clé » (AUD-D04-G2-004) ne joue pas : `liveGrenze()` change à la milliseconde.

## Ce que l'interrupteur change
- La lecture LARGE passe par la porte `verlauf_seite_brut` : elle appelle `verlauf_seite` (mêmes lignes,
  même ordre, mêmes masques, mêmes droits) et ajoute `domaene_brut` = domaine stocké de la ligne.
- Une lecture d'UN domaine qui trouve en vol une lecture large qui la couvre (même `bis`, `ref`, `max`,
  `von` large ≤ `von` étroit) la filtre avec la règle exacte du serveur :
  `am >= von` et (`domaene = d` ou `domaene_brut = d`). Pas de nouvel appel.
- Sinon (lecture large tronquée, échec, lecteur étroit parti avant, écriture pendant le vol) : sa propre
  lecture, comme avant.
- Porte absente (base plus ancienne) : un seul refus par session, puis `verlauf_seite` comme avant.

Aucun droit ne change. Aucun calcul de paie ne change. `verlauf_seite` n'est pas modifiée.
Gain mesuré (banc) : **2 → 1** appel `verlauf_seite*` à l'ouverture ; lignes affichées identiques
(y compris les lignes où `domaene ≠ domaene_roh`, dans les deux sens, et la ligne entre les deux bornes).

## Allumer
```sql
update public.app_config set value = value || '{"verlauf.ein_lesen": "an"}'::jsonb where key = 'read_from';
```
Ordre : migration staging → migration prod → interrupteur staging → observation → interrupteur prod.
Le client relit `read_from` toutes les 5 minutes, sans deploy.

## Contrôler (LECTURE SEULE, comptages)
```sql
-- 1. la porte existe, avec les bons droits (attendu : t, f, t)
select to_regprocedure('public.verlauf_seite_brut(text, timestamptz, timestamptz, text, timestamptz, bigint, integer)') is not null as porte,
       has_function_privilege('anon', 'public.verlauf_seite_brut(text, timestamptz, timestamptz, text, timestamptz, bigint, integer)', 'execute') as anon,
       has_function_privilege('authenticated', 'public.verlauf_seite_brut(text, timestamptz, timestamptz, text, timestamptz, bigint, integer)', 'execute') as authenticated;
-- 2. combien de lignes du journal ont un domaine stocké différent du domaine rendu (le cas que la porte règle)
select count(*) as domaene_ungleich_roh
  from public.event_log
 where quelle_key = 'verlauf' and payload ? 'domaene_roh' and payload ->> 'domaene_roh' is distinct from domaene;
-- 3. l'interrupteur (attendu avant bascule : null)
select value -> 'verlauf.ein_lesen' from public.app_config where key = 'read_from';
```

## Retour
```sql
update public.app_config set value = value - 'verlauf.ein_lesen' where key = 'read_from';
```
Immédiat (≤ 5 min), sans deploy. La porte peut rester (personne ne l'appelle) ; pour la retirer :
`drop function public.verlauf_seite_brut(text, timestamptz, timestamptz, text, timestamptz, bigint, integer);`
(nouvelle migration, jamais en réécrivant 431200).

## Limites connues
- Si la lecture `plan` part AVANT la lecture large, il reste 2 appels (pas de régression). Dans l'app,
  l'effet de `RichtigstellungMarke` (enfant) part avant celui de `PlanEdit`.
- Sous `verlauf:modus = tables`, `RichtigstellungMarke` lit par `verlauf_richtigstellungen` et non par la
  lecture large : l'interrupteur n'y change rien.
- Gain en ms : non mesuré (pas de navigateur, pas de build servi) ; à mesurer en vite dev local si demandé.

## Note M4 VERLAUF — train 41 (14.11.2026)
Repris de `a/w1-verlauf-lib-1112 @3600fbe41b` sur le gel 39 `@e0744362ca`, avec deux
différences, parce que la base a changé depuis :

1. **AUS n'est plus « deux lectures »**. Le gel porte déjà le partage de W1-37
   (`verlaufTabelle.js:163`, M3.vitesse) et H2 l'étend aux bornes `von` plus récentes
   (train 40). Sous AUS il n'y a donc qu'UNE lecture, et le corps en fin de fichier
   garde ce partage MOT POUR MOT : ce sont des corrections de défaut, sans interrupteur.
   Le banc ① le dit.
2. **Ce que AUS perd encore, et que EIN ferme**. Le partage AUS filtre la lecture large
   sur le domaine RENDU (`coalesce(domaene_roh, domaene)`). Une ligne dont le
   `domaene_roh` est autre (p. ex. `domaene = plan`, `domaene_roh = inconnu`) est rendue
   « inconnu », donc écartée, alors que le serveur la donne bien sous `p_domaene = "plan"`.
   La porte brute (`domaene_brut = l.domaene`) permet le filtre EXACT du serveur : sous
   EIN, le lecteur étroit rend ligne pour ligne ce que sa propre lecture rendait.
   Le banc ① nomme la ligne perdue sous AUS (`w1-plan-roh-autre`) au lieu d'affirmer une
   égalité fausse.

Migration : écrite et posée par A.mig (`20261113433260`), pas par ce couloir.
