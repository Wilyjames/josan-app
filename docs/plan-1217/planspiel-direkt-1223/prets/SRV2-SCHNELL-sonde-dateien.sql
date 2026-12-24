-- SRV2-SCHNELL (24.12.2026, compte 4) : SONDE pour COORD2, base de TEST. Les fichiers se lisent-ils pareil dans le stockage et dans la base ?
-- Par sorte (LN, Tankbeleg, Krankmeldung, photo, paie) et par profil : le droit sur l'objet du stockage doit être EXACTEMENT le droit sur la ligne de la base.
-- LECTURE SEULE PAR LA BASE ELLE-MÊME : transaction « read only ». Rien n'est posé, rien n'est changé, aucun contenu n'est ouvert.
-- RAPPORT : elle finit par une erreur voulue (« DATEIEN … ») dont le texte est le rapport : des nombres par sorte et par profil. Aucun nom, aucune clé, aucun compte.
-- À lire : « ungleich » et « ohne objekt » doivent être 0 partout. « gibt es » à 0 = cette sorte n'est pas essayée ici.
-- Résultat dans prets/SRV2-SCHNELL-sonde-dateien-test.txt
begin transaction read only;
set local statement_timeout = '180s';
do $sonde$
declare aus text := E'version 1\n'; r record; s record; v record; v_keys text[]; v_oben text[];
  v_arten jsonb := '{}'; v_kv text[]; v_ob text[]; v_st text[];
begin
  -- une sorte = les fichiers cités par sa source ; au plus 25 par sorte, les plus récents
  for s in select * from (values
      ('LN', '^state:ln'), ('Tankbeleg', '^state:(fuelreq|tank|kraftstoff)'), ('Krankmeldung', '^state:antraege$'),
      ('Lohn', '^state:lohn'), ('Personalakte', '^state:(personalakte|verwaltung)'), ('Material', '^state:material'), ('Chat', '^chat:|^state:msgs')) x(art, muster) loop
    select coalesce(array_agg(k.key), '{}') into v_keys from (
      select a.key from public.app_state a
       where a.key like 'file:%' and a.value is not null
         and exists (select 1 from public.app_state_datei_segment g where g.segment = substr(a.key, 6) and g.quelle ~ s.muster)
       order by a.updated_at desc nulls last limit 25) k;
    v_arten := v_arten || jsonb_build_object(s.art, to_jsonb(v_keys));
  end loop;
  select coalesce(array_agg(k.key), '{}') into v_keys from (select a.key from public.app_state a where a.key like 'foto:%' and a.value is not null order by a.updated_at desc nulls last limit 25) k;
  v_arten := v_arten || jsonb_build_object('Foto', to_jsonb(v_keys));
  select coalesce(array_agg(k.key), '{}') into v_keys from (select a.key from public.app_state a join public.app_state_datei_kopf h on h.key = a.key where a.key like 'file:%' and a.value is not null and h.typ like 'image/%' order by a.updated_at desc nulls last limit 25) k;
  v_arten := v_arten || jsonb_build_object('Bild-Datei', to_jsonb(v_keys));
  -- le contenu : même taille des deux côtés, objet présent
  for s in select e.key art, array(select jsonb_array_elements_text(e.value)) ks from jsonb_each(v_arten) e order by 1 loop
    select count(*) n, count(*) filter (where o.name is null) ohne, count(*) filter (where (o.metadata ->> 'size')::bigint is distinct from octet_length(a.value)) groesse,
           count(*) filter (where t.sha256 is distinct from encode(sha256(convert_to(a.value, 'UTF8')), 'hex')) stand
      into v from public.app_state a left join storage.objects o on o.bucket_id = 'kv-dateien' and o.name = a.key left join public.kv_dateien_stand t on t.key = a.key where a.key = any (s.ks);
    aus := aus || format(E'%s\tgibt es %s\tohne objekt %s\tandere groesse %s\tandere empreinte %s\n', s.art, v.n, v.ohne, v.groesse, v.stand);
  end loop;
  -- le droit : ce que chaque profil voit, base contre stockage
  for r in select distinct on (coalesce(p.drole::text, p.rolle::text)) coalesce(p.drole::text, p.rolle::text) rolle, p.id
             from public.profiles p where coalesce(p.aktiv, true) order by 1, p.id loop
    perform set_config('request.jwt.claims', jsonb_build_object('sub', r.id, 'role', 'authenticated')::text, true);
    aus := aus || coalesce(r.rolle, '?');
    for s in select e.key art, array(select jsonb_array_elements_text(e.value)) ks from jsonb_each(v_arten) e order by 1 loop
      continue when cardinality(s.ks) = 0;
      set local role authenticated;
      begin
        select coalesce(array_agg(a.key order by a.key), '{}') into v_kv from public.app_state a where a.key = any (s.ks);
        select coalesce(array_agg(o.name order by o.name), '{}') into v_ob from storage.objects o where o.bucket_id = 'kv-dateien' and o.name = any (s.ks);
        select coalesce(array_agg(t.key order by t.key), '{}') into v_st from public.kv_dateien_stand t where t.key = any (s.ks);
        reset role;
        aus := aus || format(E'\t%s %s/%s%s', s.art, cardinality(v_kv), cardinality(s.ks), case when v_kv = v_ob and v_kv = v_st then '' else ' UNGLEICH (stockage ' || cardinality(v_ob) || ', empreinte ' || cardinality(v_st) || ')' end);
      exception when others then reset role; aus := aus || format(E'\t%s FEHLER %s', s.art, sqlstate);
      end;
    end loop;
    aus := aus || E'\n';
  end loop;
  raise exception E'DATEIEN (erreur voulue, tout est annulé)\n%', aus;
end
$sonde$;
rollback;
