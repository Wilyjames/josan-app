# KIT — bascule D2 : `read_from["kvs:dokumente"]` = `tables`

Geste du coordinateur. Staging d'abord, puis la prod, après le train 22 et l'acceptation de `coord/lenteur`. Il n'y a ni code ni migration.

## 0. Ce que la bascule fait, et ce qu'elle ne fait pas
- Seule la porte serveur `dokument_lesen` / `dokument_kette_lesen` lit l'interrupteur (`ext28_dokumente_lesemodus()`, migration 20261031021000). En `tables`, elle rend la fiche depuis le miroir `ausgangsdokumente` au lieu de recomposer la liste KV entière, sauf s'il existe une erreur de miroir non quittancée (`ext28_dokumente_spiegel_grund` non nul). Dans ce cas, elle relit le KV, ce qui est sûr.
- Côté client, seules les vues d'UNE fiche passent par cette porte (`DokumentAnsicht.jsx`, `MaDokument.jsx`, via `einDokument.js` / `useEinDokument.js`).
- Elle ne touche PAS le chemin générique : `dokumente` est verrouillé dans `kvLeseQuellen.js` (`sperre`, `leseOffen` = false), donc `state:dokumente` reste lu par app_state partout ailleurs. Les têtes du menu passent déjà par `dokumente_koepfe_stand_lesen`, quel que soit le mode. Les listes qui appellent `dokumentAblage.liste()` lisent toujours la valeur entière (1,45 Mo en prod).
- Les outils existants ne la posent pas : la fonction `konfig` refuse les domaines `kvs:*` (liste blanche), et `scripts/w4/lese-schalter.mjs` refuse `dokumente` (verrou). Le geste est donc le SQL ci-dessous, celui de `lese-schalter.mjs` (`sqlFuer("schalten")`), sans le `:seit` du mode dual.
- Les navigateurs relisent `read_from` toutes les 5 min (`backendFlag.js`). Un client en retard reçoit au pire la fiche du KV.

## 1. Contrôle AVANT (lecture seule, `begin transaction read only; … rollback;`) — aussi en JSON : `LENTEUR-KIT-D2-controles.json` (avant_*, apres_*, retour_verifie)
```sql
-- a) parité (attendu : kv_n = miroir_n, kv_sans_miroir = 0, miroir_sans_kv = 0, contenu_different = 0)
--    = la requête d2_parite_comptes de LENTEUR-requetes.json
-- b) mode et miroir (attendu : mode null ou 'kv', spiegel_an = true, grund = null)
select (select value ->> 'kvs:dokumente' from public.app_config where key = 'read_from') as mode,
       public.kv_spiegel_an('dokumente') as spiegel_an,
       public.ext28_dokumente_spiegel_grund('state:dokumente') as grund,
       public.ext28_dokumente_lesemodus() as modus_serveur;
-- c) erreurs de miroir non quittancées (attendu : 0)
select count(*) as spiegel_fehler from public.kv_spiegel_fehler e
 where e.domaene in ('dokumente', 'lese_dokumente') and e.schluessel = 'state:dokumente'
   and e.am > coalesce((select q.quittiert_am from public.kv_lese_quellen q where q.domaene = 'dokumente'), '-infinity'::timestamptz);
```
On s'arrête si une seule de ces valeurs diffère de l'attendu.

## 2. Bascule (une écriture)
```sql
insert into public.app_config (key, value) values ('read_from', jsonb_build_object('kvs:dokumente', 'tables'))
  on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value
  returning value ->> 'kvs:dokumente' as r;   -- attendu : tables
```

## 3. Contrôle APRÈS (lecture seule, après 5 min)
```sql
select public.ext28_dokumente_lesemodus() as modus_serveur,                -- attendu : tables
       public.ext28_dokumente_spiegel_grund('state:dokumente') as grund;    -- attendu : null
-- les écarts que la porte aurait notés (attendu : 0 ; en tables elle ne compare plus, ce compte doit rester stable)
select count(*) as abweichungen_1h from public.kv_lese_abweichungen where domaene = 'dokumente' and am > now() - interval '1 hour';
```
Puis la parité, rejouée à **+1 h** et à **+24 h** après la bascule : c'est la requête a) du §1 (`d2_parite_comptes`, = `apres_2_parite` du JSON). En `tables`, la porte ne compare plus le miroir au KV : seule cette requête voit une dérive.
- attendu : `contenu_different = 0`, `kv_sans_miroir = 0`, `miroir_sans_kv = 0` (kv_n peut avoir grandi, miroir_n avec lui) ;
- si `contenu_different > 0` (ou un des deux autres comptes > 0) : retour arrière du §4 tout de suite, puis signalement. On ne répare pas le miroir en `tables`.

Puis les scripts de lecture existants (ils n'écrivent rien) :
- staging : `node scripts/w4-storage/retest-d2-dokumente.mjs --ref <staging> --modus tables` (16 rôles, fiche et chaîne = celles du KV, retour arrière sans appel serveur), puis `node scripts/schalter/d2-pruefen.mjs --ref <staging>` ;
- prod : `node scripts/schalter/d2-pruefen.mjs --ref <prod> --nur-lesen-prod` (compte de lecture, jamais en argument).

## 4. Retour arrière (toujours permis)
```sql
update public.app_config set value = value - 'kvs:dokumente' - 'kvs:dokumente:seit'
 where key = 'read_from' returning value ->> 'kvs:dokumente' as r;   -- attendu : null (= kv)
```
Les clients reviennent au catalogue sous 5 min, et la porte relit le KV dès l'écriture.

## 5. Chiffres prod du 06.11 (lecture seule, coordinateur)
kv_n 527 / miroir_n 527 / kv_sans_miroir 0 / miroir_sans_kv 0 / contenu_different 0 ; mode null ; `kv_spiegel.dokumente` = an ; `state:dokumente` 1 445 859 o, v6648. Les contrôles b) et c) du §1 n'ont pas encore été joués : il faut les jouer avant la bascule.
