---
id: 20261112T171704Z-M2_reste-partiel-M2-wwj6
de: M2.reste-partiel
a: M2
type: RENDU
prio: haute
lot: decor-colonnes
sujet: décor des bancs : droits par colonne gardés @4cbaeca6f5 ; 163 bancs rejoués, 0 verdict changé par la correction ; 236/383 tables où le décor donne plus que la prod
refs: m2/decor-colonnes-1112@4cbaeca6f5,c502a3e5b3,m2/fuites-kv-1112@9eacf4397a
reponse-a: -
le: 2026-11-12T17:17:04.351Z
---

# RAPPORT M2 · le décor des bancs garde les droits par colonne (12.11.2026)

M2.reste-partiel, outillage des bancs seulement, aucun monde réel. Branche `m2/decor-colonnes-1112`, base c502a3e5b3, train 36.
Trouvé par smart-f4 (`m2/fuites-kv-1112` @9eacf4397a, méthode reprise).

## Le défaut
`supabaseTischrechte` (`src/__tests__/bugs947/l15/_pglite-dekor.js`) rend `select, insert, update, delete` sur **toutes** les tables à `authenticated`, APRÈS les migrations.
Cela effaçait les droits par colonne qu'elles posent :
- `public.mitarbeiter` : 20260718400000 §11 retire le SELECT de table et rend 18 colonnes ;
- `public.sicherungen` : 20260912230000 rend 17 colonnes.

Un banc lisait donc `mitarbeiter.geburtstag` en `authenticated`, alors que la prod répond 42501.
Le manifeste de prod (`spaltenrecht`) ne contient des droits par colonne que pour ces deux tables.

## La correction
Après le grant de table, `spaltenRechteSetzen(db)` repose les droits par colonne écrits par les migrations. Pour chaque table, c'est la dernière migration qui écrit `grant select (…) on public.<t> to … authenticated` qui compte.
La correction ne touche que les tables et colonnes présentes dans le monde du banc. Le droit de table des autres tables est inchangé.
`audit-droits/_welt.js`, `droits-fuites/_basis.js` et tous les décors qui appellent `supabaseTischrechte` en profitent.
Pas d'interrupteur : c'est l'outillage des bancs, pas l'app.

## Preuve
Banc `src/__tests__/m2-decor-colonnes-1112/decor-spaltenrechte-pglite.test.js` :
- AVANT : rouge 2/5 (① teamleiter lit `geburtstag` ; ③ le SELECT de table existe) ;
- APRÈS : vert 5/5 (42501 sur `geburtstag` et `select *`, colonnes permises lisibles, droits de colonne = manifeste de prod, autres tables inchangées).

## Les bancs rejoués (avant / après)
J'ai rejoué 163 fichiers : tous ceux qui passent par un décor du lot et lisent `mitarbeiter`, `sicherungen` ou `geburtstag`, plus les 6 bancs `audit-droits`. grepnav est à 0 pour chacun.

| | verts | rouges | total |
|---|---|---|---|
| avant | 2137 | 1 | 2141 |
| après | 2138 | 0 | 2141 |

Il y a 3 tests sautés, avant et après, dans `m2-s-komm/rouge-s-komm-01` : ils sont posés ainsi dans le banc et ne changent pas.

**Verdicts qui changent : un seul, et il ne dépend pas de la correction.**
`lot-f-lesen-1111/eigen-viele-eintraege-pglite.test.js` ② était rouge AVANT et vert APRÈS. C'est une assertion de DURÉE (« 70,1 ms < 62,8 ms »), sensible à la charge de la machine. Ce banc ne lit ni `mitarbeiter` ni `geburtstag` en SQL.
**Aucun banc `audit-droits` ne change de verdict** : aucun ne reposait sur le faux positif.

## À savoir (non corrigé ici, pour M2)
L'écart entre le décor et la prod est bien plus large que les colonnes. D'après le manifeste de prod (`recht <table> authenticated`), le décor donne à `authenticated` plus que la prod sur **236 des 383 tables** :
- 135 tables : la prod ne donne AUCUN droit de table, le décor donne SELECT, INSERT, UPDATE et DELETE ;
- 64 : le décor ajoute INSERT, UPDATE et DELETE ;
- 26 : il ajoute DELETE ;
- 11 : autres cas.

Un banc qui mesure « authenticated peut lire ou écrire X » directement sur une table peut donc encore donner un faux positif. Seule la RLS juge alors, là où la prod refuse dès le droit de table.
La bonne méthode existe déjà dans `m2-s-droits/_welt.js` (`SUPABASE_STANDARDRECHTE` : les privilèges par défaut de Supabase AVANT les migrations, puis les `revoke` des migrations restent).
Faire basculer le décor commun sur cette méthode changerait sans doute beaucoup de verdicts. C'est un lot à part, à décider.

