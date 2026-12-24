-- SRV2-SCHNELL (24.12.2026, compte 4) : « RIEN PERDU ? » pour COORD2, production. Mes lectures rendent-elles autant qu'avant ? Et combien de LN préparés existent vraiment ?
-- LECTURE SEULE PAR LA BASE ELLE-MÊME : transaction « read only », PostgreSQL refuse toute écriture (25006). Rien n'est posé, rien n'est changé.
-- RAPPORT : elle finit par une erreur voulue (« RIEN PERDU … ») dont le texte est le rapport : noms de clés et de modèles, nombres, oui ou non. Aucune donnée, aucun nom de personne, de chantier ni de projet (les projets sont numérotés).
-- Durée attendue : moins de 30 secondes. Résultat dans prets/SRV2-SCHNELL-rien-perdu-prod.txt (tout le texte de l'erreur).
begin transaction read only;
set local statement_timeout = '120s';
do $sonde$
declare
  aus text := ''; k text; r record; v jsonb; w jsonb; v_id uuid; n1 bigint; n2 bigint; m1 text; m2 text; gleich int := 0;
begin
  select p.id into v_id from public.profiles p where coalesce(p.aktiv, true) and p.rolle::text = 'geschaeftsfuehrung' order by p.id limit 1;
  perform set_config('request.jwt.claims', jsonb_build_object('sub', v_id, 'role', 'authenticated')::text, true);
  aus := aus || E'--- 1. kv_zeilen_lesen contre la valeur du magasin : seulement les clés différentes (clé, éléments du magasin, éléments rendus)\n';
  for k in select a.key from public.app_state a where a.key ~ '^(state|app|plan):[a-z_0-9-]+$' and a.value is not null order by 1 loop
    begin
      select z.da, z.value, z.grund into r from public.kv_zeilen_lesen(array[k]) z;
      if r.da then
        select a.value::jsonb into v from public.app_state a where a.key = k; w := r.value::jsonb;
        if v = w then gleich := gleich + 1;
        else aus := aus || format(E'%s\t%s\t%s\n', k, case jsonb_typeof(v) when 'array' then jsonb_array_length(v) when 'object' then (select count(*) from jsonb_object_keys(v)) end,
                                  case jsonb_typeof(w) when 'array' then jsonb_array_length(w) when 'object' then (select count(*) from jsonb_object_keys(w)) end); end if;
      elsif r.grund in ('abweichung', 'form') then aus := aus || format(E'%s\tancien chemin (%s)\n', k, r.grund);
      end if;
    exception when others then aus := aus || format(E'%s\terreur %s\n', k, sqlstate);
    end;
  end loop;
  aus := aus || format(E'clés identiques : %s\n--- 2. ln_mail_lns, texte d''avant 20261224001000 contre celui d''aujourd''hui, 2026 et 2027 : lignes, identique\n', gleich);
  begin
    execute $alt$select count(*), md5(string_agg(q::text, '|' order by q::text)) from (  with d as (
    select e, o from jsonb_array_elements((select a.value::jsonb from public.app_state a where a.key = 'state:dokumente')) with ordinality x(e, o)
     where jsonb_typeof(e) = 'object' and coalesce(e ->> 'vorlage', '') like 'LNW-%' and e ->> 'vorlage' <> 'LNW-PAPIER'
       and coalesce(e ->> 'id', '') <> ''
  ), k as (
    select e ->> 'id' as dok_id,
           coalesce(nullif(e ->> 'wurzel', ''), e ->> 'id') as wurzel,
           greatest(1, coalesce(case when jsonb_typeof(e -> 'version') = 'number' then (e ->> 'version')::numeric::int end, 1)) as version,
           e ->> 'vorlage' as vorlage, e ->> 'anr' as anr, e ->> 'baustelle' as baustelle,
           case when coalesce(e #>> '{zeitraum,von}', '') ~ '^\d{4}-\d{2}-\d{2}' then left(e #>> '{zeitraum,von}', 10)::date end as tag,
           coalesce(nullif(e ->> 'lnNummer', ''), nullif(e #>> '{felder,lnNr,wert}', '')) as nummer,
           e ->> 'zustand' as zustand, nullif(e ->> 'lnProjekt', '') as projekt, nullif(e ->> 'variante', '') as variante, e
      from d
  ), f as (
    select k.*,
           (select x ->> 'art' from jsonb_array_elements(case when jsonb_typeof(k.e -> 'entscheidungen') = 'array' then k.e -> 'entscheidungen' else '[]' end)
                    with ordinality a(x, o)
             where jsonb_typeof(x) = 'object' and (x ->> 'art') in ('freigabe', 'freigabe_zurueckgenommen')
               and btrim(coalesce(x ->> 'am', '')) <> '' and btrim(coalesce(x ->> 'von', '')) <> ''
               and jsonb_typeof(x -> 'version') = 'number' and (x ->> 'version')::numeric = k.version
             order by o desc limit 1) as letzte,
           (select x #>> '{nachher,dateiId}' from jsonb_array_elements(case when jsonb_typeof(k.e -> 'entscheidungen') = 'array' then k.e -> 'entscheidungen' else '[]' end)
                    with ordinality a(x, o)
             where jsonb_typeof(x) = 'object' and (x ->> 'art') = 'freigabe'
               and jsonb_typeof(x -> 'version') = 'number' and (x ->> 'version')::numeric = k.version
             order by o desc limit 1) as fdatei
      from k
  )
  select f.dok_id, f.wurzel, f.version, f.vorlage, f.anr, f.baustelle, f.tag,
         case when f.nummer ~ '^[A-Z]-[0-9]{4}-[0-9]{4,}$' then f.nummer end,
         (coalesce(f.letzte, '') = 'freigabe'
           and coalesce(f.zustand, '') not in ('abgelehnt', 'archiviert')
           and coalesce(f.fdatei, '') ~ '^[A-Za-z0-9_-]{1,120}$'
           and not exists (select 1 from f g where g.wurzel = f.wurzel and g.version > f.version)) as freigegeben,
         case when coalesce(f.letzte, '') = 'freigabe' and coalesce(f.fdatei, '') ~ '^[A-Za-z0-9_-]{1,120}$' then f.fdatei end,
         f.zustand, f.projekt, f.variante
    from f
   where f.tag is not null and f.tag between '2026-01-01'::date and '2027-12-31'::date) q$alt$ into n1, m1;
    select count(*), md5(string_agg(q::text, '|' order by q::text)) into n2, m2 from public.ln_mail_lns('2026-01-01', '2027-12-31') q;
    aus := aus || format(E'avant %s, aujourd''hui %s, identique : %s\n', n1, n2, m1 is not distinct from m2);
  exception when others then aus := aus || format(E'erreur %s\n', sqlstate);
  end;
  aus := aus || E'--- 3. les LN rangés dans state:dokumente : modèle, projet numéroté (0 = sans), mois de la période, état, nombre\n';
  for k in select format(E'%s\t%s\t%s\t%s\t%s', x.vorlage, x.p, x.monat, x.zustand, count(*)) from (
             select e ->> 'vorlage' as vorlage, left(coalesce(e #>> '{zeitraum,von}', '?'), 7) as monat, coalesce(e ->> 'zustand', '?') as zustand,
                    case when coalesce(e ->> 'lnProjekt', '') = '' then 0 else dense_rank() over (order by nullif(e ->> 'lnProjekt', '') nulls last) end as p
               from public.app_state a, jsonb_array_elements(a.value::jsonb) e where a.key = 'state:dokumente' and jsonb_typeof(e) = 'object' and coalesce(e ->> 'vorlage', '') like 'LNW%') x
            group by x.vorlage, x.p, x.monat, x.zustand order by x.p, x.monat, x.vorlage, x.zustand limit 300 loop aus := aus || k || E'\n'; end loop;
  aus := aus || E'--- 4. interrupteurs des LN préparés\n';
  for k in select format(E'%s\t%s', s.key, s.value) from public.app_config c, jsonb_each_text(c.value) s where c.key = 'read_from' and s.key in ('ln:auf_kommando', 'ln:bestellung_gebiert', 'ln:vorbereitet_nur_auf_wunsch') order by 1 loop aus := aus || k || E'\n'; end loop;
  raise exception E'RIEN PERDU (erreur voulue, tout est annulé)\n%', aus;
end
$sonde$;
rollback;
