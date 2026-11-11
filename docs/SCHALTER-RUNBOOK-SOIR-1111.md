# Runbook du soir — interrupteurs 11.11 (A.schalter)

Lecture seule ; rien basculé. État des clés pris sur la photo prod du 03.11 (`src/__tests__/lot-g2/prod-schalter-0311.json`) : A relit `read_from` / `kv_spiegel` avant chaque geste. Détail par fiche : `docs/SCHALTER-DOSSIER-1111.md`.

| N° | Ce soir ? | Condition |
|---|---|---|
| 27 material:miete_zeilen | **OUI** | 101000 posée ; `kvs:material` = tables depuis le 29.10 |
| 48/49 D2 kvs:dokumente | **OUI, si les contrôles AVANT b) et c) donnent l'attendu** | jamais joués (KIT §5) |
| 17 F2 groupes 1–7 | **OUI, en partie** | miroirs déjà `an` (51/51 au 03.11) ; restent Form + dual → tables par domaine, ≥ 5 min chacun |
| 46 vertrag_komma | **OUI si le comptage = 0/0** | accès Vercel + redéploiement |
| 3 F2 groupe 8 (paie) | **NON** | la fiche exige les groupes 1–7 24 h sur tables sans écart |

## 27 · material:miete_zeilen
- Geste en propriétaire (SQL via la Management API ; ni compte de l'app ni service_role) :
  ```sql
  select public.material_miete_zeilen_schalten(true);
  ```
  La fonction reprend les lignes en une transaction, sous le verrou de `state:material`.
- Retour :
  ```sql
  select public.material_miete_zeilen_schalten(false);
  ```
- Preuve (fiche §5, recontrôle à 24 h) :
  ```sql
  select public.kv_lese_paritaet('material', false);   -- abweichend 0, form_fehlt 0, unlesbar 0
  select count(*) from public.kv_spiegel_fehler where domaene in ('material', 'lese_material') and am > now() - interval '24 hours';   -- 0
  select jsonb_array_length(value::jsonb -> 'miete') from public.app_state where key = 'state:material';
  select count(*) from public.material_kv_eintraege where quelle = 'state:material' and teil = 'miete';   -- = la ligne précédente
  ```
- Effet sur les droits : voir le dossier, n° 27.

## 48/49 · D2 `read_from["kvs:dokumente"]` = tables (KIT LENTEUR-KIT-D2.md)
`lese-schalter.mjs` refuse `dokumente` (verrou `sperre`) : on passe par le SQL du KIT.
1. AVANT, en lecture seule. STOP si une seule valeur diffère :
   - a) parité `d2_parite_comptes` (LENTEUR-requetes.json) ;
   - b) la requête ci-dessous doit rendre mode null/kv, `spiegel_an` = true, `grund` = null ;
   - c) le comptage ci-dessous doit rendre 0.
   ```sql
   select (select value ->> 'kvs:dokumente' from public.app_config where key = 'read_from') as mode,
          public.kv_spiegel_an('dokumente') as spiegel_an,
          public.ext28_dokumente_spiegel_grund('state:dokumente') as grund,
          public.ext28_dokumente_lesemodus() as modus_serveur;
   select count(*) as spiegel_fehler from public.kv_spiegel_fehler e
    where e.domaene in ('dokumente', 'lese_dokumente') and e.schluessel = 'state:dokumente'
      and e.am > coalesce((select q.quittiert_am from public.kv_lese_quellen q where q.domaene = 'dokumente'), '-infinity'::timestamptz);
   ```
2. EIN :
   ```sql
   insert into public.app_config (key, value) values ('read_from', jsonb_build_object('kvs:dokumente', 'tables'))
     on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value
     returning value ->> 'kvs:dokumente' as r;   -- tables
   ```
3. APRÈS, au bout de 5 min :
   ```sql
   select public.ext28_dokumente_lesemodus() as modus_serveur, public.ext28_dokumente_spiegel_grund('state:dokumente') as grund;
   select count(*) as abweichungen_1h from public.kv_lese_abweichungen where domaene = 'dokumente' and am > now() - interval '1 hour';   -- 0
   ```
4. Retour (toujours permis) :
   ```sql
   update public.app_config set value = value - 'kvs:dokumente' - 'kvs:dokumente:seit' where key = 'read_from' returning value ->> 'kvs:dokumente' as r;   -- null
   ```

## 17 · F2, groupes 1–7 (scripts ; staging d'abord, puis prod)
Le miroir (étape 1) est déjà `an` pour les 51 domaines au 03.11 ; `read_from["kvs:<d>"]` est absent partout.

Pour chaque groupe g, et chaque domaine d de g (`docs/schalter/f2.md`, tableau) :
```sh
node scripts/schalter/f2-pruefen.mjs --ref <P> --nur-lesen-prod --gruppe <g>          # EXIT 0 sinon STOP
node scripts/w4/lese-schalter.mjs form       --dom <d> --ref <P> --ja
node scripts/w4/lese-schalter.mjs quittieren --dom <d> --ref <P> --ja                 # exige parité miroir 0
node scripts/w4/lese-schalter.mjs status     --dom <d> --ref <P>                      # gleich = schluessel ; reste 0
node scripts/w4/lese-schalter.mjs schalten   --dom <d> --modus dual   --ref <P> --ja
#   ≥ 5 min + tour de l'écran ; status → 0 écart
node scripts/w4/lese-schalter.mjs schalten   --dom <d> --modus tables --ref <P> --ja  # refusé s'il y a un écart
```
- Retour : `lese-schalter.mjs schalten --dom <d> --modus kv --ref <P> --ja`.
- Staging : mêmes commandes avec `--staging`/`--ref <S>`, plus `retest-e.mjs --dom <d> --modus dual|tables` (EXIT 0).
- Banc : `schalter/f2-pruefen` code 0.

## 3 · F2 groupe 8 lohn_buero — PAS ce soir
Précondition de la fiche : groupes 1–7 sur `tables` depuis 24 h sans écart. Au plus tôt le 12.11 au soir si le n° 17 passe ce soir.

## 46 · vertrag_komma (Vercel)
- Comptage AVANT. Requête écrite par A.schalter, vérifiée sur un jeu synthétique en PGlite. Si 0/0, la bascule ne bouge aucun chiffre :
  ```sql
  select (select count(*) from public.app_state s cross join lateral jsonb_array_elements(coalesce(s.value::jsonb -> 'mitarbeiter', '[]')) m
           where s.key = 'app:stammdaten' and jsonb_typeof(m -> 'urlaubTage') = 'string' and m ->> 'urlaubTage' like '%,%') as urlaub_komma,
         (select count(*) from public.app_state s cross join lateral jsonb_each(coalesce(s.value::jsonb -> 'vertragStunden', '{}')) v
           where s.key = 'app:stammdaten' and jsonb_typeof(v.value) = 'string' and v.value #>> '{}' like '%,%') as stunden_komma;
  ```
- EIN : Vercel → Environment Variables → `VITE_VERTRAG_KOMMA=an` → redéployer.
- Retour : supprimer la variable → redéployer.
- C'est un calcul de PAIE (Soll, congés, AZK) : seuls les calculs refaits après la bascule suivent.

## BLOQUÉS — migration ou dette de chacun
| N° | Clé | Ce qui bloque |
|---|---|---|
| 2 | eigen_lesen_viele | banc ② rouge (vitesse) : mesure faussée par 20261111420400, non posée (ausstehend) |
| 7 | app_state:stempel | 20261111426000 non posée (m2/mig32-pret-1111) ; banc absent du train |
| 10 | chantier:spiegel_lesen_wie_kv | 20261111421500 non posée (ausstehend) |
| 11 | chat:tabellen_schutz | 20261111423210 non posée (ausstehend) ; question de modération ouverte chez M1.t-chat |
| 12 | dispo:nachricht_grenze | 20261111423420 non posée (m2/mig32-pret-1111) ; banc absent du train |
| 18 | geld_sicht.* | 20261111109000 non posée (ausstehend) ; c'est elle qui sème `material.miete_geld` et `antraege.vorschuss_betrag_sehen` |
| 22 | koordination:loeschen_nur_poseur | dette de décision : à EIN, l'auteur d'une tâche « selbst » perd la suppression (seules chefin/master gardent) |
| 25 | lohn:freigabe_monat_garde | 20261111420900 non posée (m2/s-lohn-freigabe-1111) ; banc absent ; l'app ne traite pas encore le HINT `lohnfreigabe_monat_zu` |
| 32 | plan:treffpunkt_nur_uk_kraft | dette de droit : le droit serveur d'écrire le Treffpunkt pour unterkunft/kraftstoff (registre des rôles) n'existe pas |
| 35 | sakra:schreiben_fest | 20261111421800 non posée (m2/mig32-pret-1111) ; banc absent du train |
| 53 | e42_40 (konto_gueltig) | 20261111424000 + 20261111424100 non posées (+ 424010 à poser avec, m2/mig32-pret-1111) ; retrait large : décision écrite + comptage |
| 56 | umzug D9 | banc d9-pglite N4 rouge, à cause de la policy de 424000 (sur le train, pas en prod). Déjà EIN en prod au 03.11 : aucun geste. |
| 52 | edge_backfill_streng | (PRÊT-DROITS en attente) : preuve que la fonction edge backfill v14 est déployée (M2) |
| B | 63 clés sans fiche | pas de fiche (annexe B du dossier) |
