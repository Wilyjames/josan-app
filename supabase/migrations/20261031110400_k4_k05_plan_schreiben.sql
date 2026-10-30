-- =============================================================================
-- K4 · K05.22 (30.10.2026) — DEN WOCHENPLAN SCHREIBT, WER « schreiben.plan » HAT.
-- =============================================================================
-- Koordinator #43 6525754456 (Punkt 4), Befund K05.22 (#43 6525346442).
--
-- GEMESSEN (ad11ace5f). Der Server ließ mehr Rollen den Wochenplan schreiben
-- als der Client : jede Schreib-Tür des Plans prüfte nur `plan.write` (bzw.
-- `plan.anlegen`), und `plan.write` tragen im Standard (20260718990000:37-45)
-- neben Administrator, Geschäftsführung und Einsatzleitung auch teamleiter,
-- kraftstoff, fuhrpark, materialwirtschaft, ln_manager und die Alt-Rolle
-- einsatzplaner. Der Client sperrt sie seit dem 24.10. (roles.js
-- DISPO_PLAN_SCHREIBT ; planung.js planRechtFehler).
--
-- DIE LÖSUNG — OHNE EINE RECHTEZEILE ANZUFASSEN. Jede Schreib-Tür verlangt
-- ZUSÄTZLICH das bestehende Recht `schreiben.plan` (Katalog 20261028030000:243,
-- Standard master/chefin/einsatzleiter = administrator, geschaeftsfuehrung,
-- einsatzleiter ; einstellbar in « ALLE RECHTE »). Geprüft wird ein RECHT über
-- public.authorize, nie ein Rollenname. Keine Zeile von role_permissions wird
-- vergeben, entzogen oder zurückgesetzt.
--
-- DIE TÜREN.
--  ① RPC plan_woche_schreiben (Hülle aus 20261030340000, Körper unverändert,
--    davor die Prüfung). Der Papierkorb des Plans (papierkorb_wiederherstellen,
--    Domäne plan) schreibt über genau diese Tür und ist damit mit abgedeckt.
--    WIE DER CLIENT (planung.js planRechtFehler, 11.09 / 24.09) bleibt eine
--    Spalten-Schreibung erlaubt : wer `schreiben.ln` bzw. `schreiben.material`
--    hat, darf eine Woche schreiben, deren Unterschied zur Woche des Servers
--    NUR in seinen Spalten liegt — LN : Rechnungs-Nr. des Kastens (rn) und die
--    Tageszellen ln/re (Index 3/5) ; Material : die Positionen (m). Der Stand
--    einer Schicht (Index 16) ist keine Spalte (ohneStand). Leer = "" = null
--    (pfadeGeaendert). Alles andere (Struktur, Kopf, Uhrzeit, Person…) : 42501.
--  ② Policies der Plan-Tabellen : plan_wochen, plan_bloecke, schichten,
--    schicht_zeilen, zuweisungen (der Zweig plan.write / plan.anlegen ; der
--    eigene Zweig des Mitarbeiters bleibt wortgleich), baustellen_hinweise
--    (die Kasten-Notizen des Plans). Ausdrücke sonst wortgleich.
--
-- NICHT HIER (benannt, nicht vergessen) : app_state plan:week:* (die KV-Kopie ;
-- die Schreibmatrix schweigt dort mit Absicht, 20261027110000:26-28 — der
-- Mitarbeiter bleibt bei trg_15) ; die Bestätigungs-Tabellen
-- (schicht_/wochen_bestaetigungen, bestaetigung_erinnerungen,
-- whatsapp_rueckmeldungen) und wochenplan_versand gehören nicht zur
-- Einsatztabelle.
--
-- Rejouable : create or replace / drop policy if exists + create policy, jede
-- Tabelle hinter to_regclass.
-- ROLLBACK :
--   plan_woche_schreiben aus 20261030340000 (Zeilen 261-396) erneut einspielen ;
--   die Policies aus 20260912140000 (Zeilen 678-741), 20260717000005
--   (Zeilen 366-415) und 20260912230000 (Zeilen 1218-1236) erneut einspielen ;
--   drop function public.plan_woche_nur_eigene_spalten(text, jsonb, jsonb),
--     public.plan_spalten_ohne(jsonb, boolean, boolean), public.plan_leer_normal(jsonb);
-- =============================================================================

-- ① ---------------------------------------------------------------------------
-- « Leer » wie im Client (pfadeGeaendert) : "" = null = fehlend. Ein leeres
-- Objekt oder Array ist leer ; ein Array verliert seine leeren Enden.
create or replace function public.plan_leer_normal(p jsonb)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  v_teile jsonb[] := '{}';
  v_obj   jsonb := '{}'::jsonb;
  v_e     record;
  v_n     jsonb;
  v_len   int;
begin
  if p is null or jsonb_typeof(p) = 'null' then return null; end if;
  if jsonb_typeof(p) = 'string' then
    return case when p #>> '{}' = '' then null else p end;
  end if;
  if jsonb_typeof(p) = 'array' then
    for v_e in select value from jsonb_array_elements(p) with ordinality t(value, n) order by n loop
      v_teile := v_teile || public.plan_leer_normal(v_e.value);
    end loop;
    v_len := coalesce(array_length(v_teile, 1), 0);
    while v_len > 0 and v_teile[v_len] is null loop v_len := v_len - 1; end loop;
    if v_len = 0 then return null; end if;
    return (select jsonb_agg(coalesce(x, 'null'::jsonb) order by i)
              from unnest(v_teile[1:v_len]) with ordinality u(x, i));
  end if;
  if jsonb_typeof(p) = 'object' then
    for v_e in select key, value from jsonb_each(p) loop
      v_n := public.plan_leer_normal(v_e.value);
      if v_n is not null then v_obj := v_obj || jsonb_build_object(v_e.key, v_n); end if;
    end loop;
    return case when v_obj = '{}'::jsonb then null else v_obj end;
  end if;
  return p;
end $$;
revoke all on function public.plan_leer_normal(jsonb) from public, anon, authenticated;
grant execute on function public.plan_leer_normal(jsonb) to service_role;
comment on function public.plan_leer_normal(jsonb) is
  'K05.22 : eine kompakte Woche ohne ihre Leerstellen ("" = null = fehlend, leere Enden weg) — die Gleichheit von planung.js pfadeGeaendert.';

-- Ein Kasten (packWeek) ohne die Spalten, die ein Spalten-Schreiber ändern
-- darf, und ohne den Stand der Schicht (Index 16).
create or replace function public.plan_spalten_ohne(p_blk jsonb, p_ln boolean, p_mat boolean)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select public.plan_leer_normal(case
    when jsonb_typeof(p_blk) is distinct from 'object' then p_blk
    else (p_blk - 'd'
            - (case when p_ln then 'rn' else '' end)
            - (case when p_mat then 'm' else '' end))
         || jsonb_build_object('d', coalesce((
              select jsonb_agg(case
                       when jsonb_typeof(t.value) = 'array' then coalesce((
                         select jsonb_agg(case
                                  when e.n - 1 = 16 or (p_ln and e.n - 1 in (3, 5)) then 'null'::jsonb
                                  else e.value end order by e.n)
                           from jsonb_array_elements(t.value) with ordinality e(value, n)), '[]'::jsonb)
                       else t.value end order by t.n)
                from jsonb_array_elements(public.als_array(p_blk -> 'd')) with ordinality t(value, n)),
              '[]'::jsonb))
    end);
$$;
revoke all on function public.plan_spalten_ohne(jsonb, boolean, boolean) from public, anon, authenticated;
grant execute on function public.plan_spalten_ohne(jsonb, boolean, boolean) to service_role;
comment on function public.plan_spalten_ohne(jsonb, boolean, boolean) is
  'K05.22 : ein Kasten ohne die LN-Spalten (rn, Tag 3/5) bzw. die Material-Positionen (m) und ohne den Stand (Tag 16) — Spiegel von planung.js LN_SPALTE / MATERIAL_SPALTE / ohneStand.';

-- Darf der Aufrufer OHNE schreiben.plan diese Woche schreiben, weil sie sich
-- nur in SEINEN Spalten ändert ? Gleiche Kasten-Urteile wie der Kern
-- (20261022130000 : nicht berührt, schon so, Konflikt) : ein Kasten, den der
-- Kern nicht schreibt, wird nicht geprüft ; jeder, den er schreibt, muss bis auf
-- die Spalten dem Kasten des Servers gleichen.
create or replace function public.plan_woche_nur_eigene_spalten(p_tag text, p_woche jsonb, p_gelesen jsonb)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_ln     boolean := public.authorize('schreiben.ln');
  v_mat    boolean := public.authorize('schreiben.material');
  v_tag    text := btrim(coalesce(p_tag, ''));
  v_w      public.plan_wochen%rowtype;
  v_blocks jsonb;
  v_gel    jsonb;
  v_hash   text[];
  v_alt    jsonb := null;
  v_i      int;
  v_h_neu  text;
  v_h_alt  text;
  v_h_gel  text;
begin
  if not (v_ln or v_mat) then return false; end if;
  if v_tag = '' or p_woche is null or jsonb_typeof(p_woche) <> 'object' then return false; end if;
  select * into v_w from public.plan_wochen where tag = v_tag for update;
  if not found or v_w.kopf is null then return false; end if;           -- eine neue Woche ist keine Spalte
  if p_gelesen is null then return true; end if;                        -- Kern : erst_lesen, schreibt nichts
  if v_w.struktur_hash is distinct from (p_gelesen ->> 'struktur') then
    return true;                                                         -- Kern : struktur_geaendert, schreibt nichts
  end if;
  if public.plan_struktur_hash(p_woche) is distinct from v_w.struktur_hash then return false; end if;
  if public.plan_montag(p_woche ->> 'monday') is distinct from v_w.monday
     or public.plan_leer_normal(p_woche - 'blocks' - 'monday') is distinct from public.plan_leer_normal(v_w.kopf - 'monday') then
    return false;
  end if;
  v_blocks := public.als_array(p_woche -> 'blocks');
  v_gel := coalesce(p_gelesen -> 'bloecke', '[]'::jsonb);
  select coalesce(array_agg(inhalt_hash order by block_index), '{}') into v_hash
    from public.plan_bloecke where woche_id = v_w.id;
  if jsonb_array_length(v_blocks) <> coalesce(array_length(v_hash, 1), 0) then return false; end if;
  for v_i in 0..(jsonb_array_length(v_blocks) - 1) loop
    v_h_neu := public.plan_kasten_hash(v_blocks -> v_i);
    v_h_alt := v_hash[v_i + 1];
    v_h_gel := v_gel ->> v_i;
    if v_h_neu is not distinct from v_h_gel then continue; end if;   -- nicht berührt
    if v_h_neu is not distinct from v_h_alt then continue; end if;   -- schon so
    if v_h_alt is distinct from v_h_gel then continue; end if;       -- Konflikt : der Kern schreibt nichts
    if v_alt is null then
      v_alt := public.als_array(public.plan_woche_lesen(v_tag) -> 'woche' -> 'blocks');
    end if;
    if public.plan_spalten_ohne(v_blocks -> v_i, v_ln, v_mat)
       is distinct from public.plan_spalten_ohne(v_alt -> v_i, v_ln, v_mat) then
      return false;
    end if;
  end loop;
  return true;
end $$;
revoke all on function public.plan_woche_nur_eigene_spalten(text, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.plan_woche_nur_eigene_spalten(text, jsonb, jsonb) to service_role;
comment on function public.plan_woche_nur_eigene_spalten(text, jsonb, jsonb) is
  'K05.22 : true, wenn der Aufrufer (schreiben.ln / schreiben.material) mit dieser Schreibung nur seine Spalten ändert — die Ausnahme von planung.js planRechtFehler, auf dem Server.';

-- Die Tür : die Hülle aus 20261030340000 (Zeilen 261-394), Körper wortgleich ;
-- neu sind nur die sieben Zeilen nach begin.
create or replace function public.plan_woche_schreiben(p_tag text, p_woche jsonb, p_gelesen jsonb default null)
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_tag    text := btrim(coalesce(p_tag, ''));
  v_w      public.plan_wochen%rowtype;
  v_blocks jsonb;
  v_kasten int[] := '{}';
  v_tage   jsonb := '[]'::jsonb;    -- [{bi, d, sid}]
  v_pers   jsonb := '[]'::jsonb;    -- [{bi, nbi}]
  v_alt    jsonb;
  v_r      jsonb;
  v_blk    jsonb;
  v_nblk   jsonb;
  x        jsonb;
  v_i      int;
  v_k      int;
  v_tagj   jsonb;
  v_ohne   int[];
  v_n_alt  int;
begin
  -- K05.22 : die Tür verlangt zusätzlich schreiben.plan — oder eine reine
  -- Spalten-Schreibung (schreiben.ln / schreiben.material, wie planRechtFehler).
  if not (public.authorize('plan.write')
          and (public.authorize('schreiben.plan')
               or public.plan_woche_nur_eigene_spalten(p_tag, p_woche, p_gelesen))) then
    raise exception 'Keine Berechtigung, den Wochenplan zu schreiben' using errcode = '42501';
  end if;
  if not public.authorize('plan.write') or v_tag = '' or p_gelesen is null
     or p_woche is null or jsonb_typeof(p_woche) <> 'object' then
    return public.plan_woche_schreiben_kern(p_tag, p_woche, p_gelesen);
  end if;
  select * into v_w from public.plan_wochen where tag = v_tag for update;
  if not found or v_w.kopf is null then
    return public.plan_woche_schreiben_kern(p_tag, p_woche, p_gelesen);
  end if;
  v_blocks := public.als_array(p_woche -> 'blocks');

  with neu as (
    select (b.n - 1)::int as nbi, t.value as tag, t.value ->> 13 as sid
      from jsonb_array_elements(v_blocks) with ordinality b(value, n)
      cross join lateral jsonb_array_elements(public.als_array(b.value -> 'd')) t
     where jsonb_typeof(t.value) = 'array' and coalesce(t.value ->> 13, '') <> ''
  ), alt as (
    select pb.block_index as bi, pb.zeilen_anzahl, s.wochentag as d, s.sid, s.roh
      from public.plan_bloecke pb join public.schichten s on s.block_id = pb.id
     where pb.woche_id = v_w.id and coalesce(s.sid, '') <> ''
  ), paar as (
    select a.bi, min(n.nbi) as nbi, max(a.zeilen_anzahl) as za
      from alt a left join neu n on n.sid = a.sid group by a.bi
  )
  select coalesce((select array_agg(bi order by bi) from paar where nbi is null), '{}'),
         coalesce((select jsonb_agg(jsonb_build_object('bi', a.bi, 'd', a.d, 'sid', a.sid))
                     from alt a join neu n on n.sid = a.sid
                    where public.papierkorb_plan_tag_geplant(a.roh) and not public.papierkorb_plan_tag_geplant(n.tag)), '[]'),
         coalesce((select jsonb_agg(jsonb_build_object('bi', bi, 'nbi', nbi)) from paar
                    where nbi is not null
                      and jsonb_array_length(public.als_array(v_blocks -> nbi -> 'p')) < za), '[]')
    into v_kasten, v_tage, v_pers;

  -- Altbestand sans sid : seulement quand la semaine raccourcit ; un Kasten
  -- sans sid dont l'empreinte manque dans la nouvelle semaine, au plus autant
  -- que de Kästen en moins.
  select count(*) into v_n_alt from public.plan_bloecke pb where pb.woche_id = v_w.id;
  if jsonb_array_length(v_blocks) < v_n_alt then
    select coalesce(array_agg(pb.block_index order by pb.block_index), '{}') into v_ohne
      from public.plan_bloecke pb
     where pb.woche_id = v_w.id
       and not exists (select 1 from public.schichten s where s.block_id = pb.id and coalesce(s.sid, '') <> '')
       and not exists (select 1 from jsonb_array_elements(v_blocks) b
                        where public.plan_kasten_hash(b.value) is not distinct from pb.inhalt_hash);
    v_kasten := v_kasten || coalesce(v_ohne[1:greatest(v_n_alt - jsonb_array_length(v_blocks) - cardinality(v_kasten), 0)], '{}');
  end if;

  if cardinality(v_kasten) > 0 or jsonb_array_length(v_tage) > 0 or jsonb_array_length(v_pers) > 0 then
    v_alt := public.plan_woche_lesen(v_tag) -> 'woche' -> 'blocks';
  end if;

  perform set_config('josan.plan_kern', 'on', true);
  v_r := public.plan_woche_schreiben_kern(p_tag, p_woche, p_gelesen);
  perform set_config('josan.plan_kern', '', true);

  if v_alt is null or not coalesce((v_r ->> 'ok')::boolean, false) then
    return v_r;
  end if;

  foreach v_i in array v_kasten loop
    v_blk := v_alt -> v_i;
    perform public.papierkorb_plan_einlegen(v_tag, 'kasten', public.papierkorb_plan_kasten_id(v_blk), v_blk,
              public.papierkorb_plan_name(v_blk) || ' · ' || v_tag, 'plan_schreiben', v_w.version, v_i);
  end loop;
  for x in select value from jsonb_array_elements(v_tage) loop
    v_blk := v_alt -> ((x ->> 'bi')::int);
    v_k := (x ->> 'd')::int;
    v_tagj := jsonb_build_object('d', v_k, 'tag', v_blk -> 'd' -> v_k, 't', v_blk -> 't' -> v_k,
                'p', coalesce((select jsonb_agg(z.value -> v_k order by z.n)
                                 from jsonb_array_elements(public.als_array(v_blk -> 'p')) with ordinality z(value, n)), '[]'::jsonb),
                -- le matériel du jour (forme compacte : [tag, name, menge, status, standort])
                'm', coalesce((select jsonb_agg(mm.value order by mm.n)
                                 from jsonb_array_elements(public.als_array(v_blk -> 'm')) with ordinality mm(value, n)
                                where mm.value ->> 0 = v_k::text), '[]'::jsonb));
    perform public.papierkorb_plan_einlegen(v_tag, 'tag', x ->> 'sid', v_tagj,
              public.papierkorb_plan_name(v_blk) || ' · ' || v_tag || ' · Tag ' || (v_k + 1), 'plan_schreiben', v_w.version);
  end loop;
  for x in select value from jsonb_array_elements(v_pers) loop
    v_blk := v_alt -> ((x ->> 'bi')::int);
    v_nblk := v_blocks -> ((x ->> 'nbi')::int);
    -- les lignes de l'ancien Kasten qui ne se retrouvent pas dans le nouveau
    -- (multiensemble : une ligne identique restée compte une fois)
    for v_tagj, v_k in
      with alt_z as (
        select z.value, (z.n - 1)::int as i, row_number() over (partition by z.value order by z.n) as rang
          from jsonb_array_elements(public.als_array(v_blk -> 'p')) with ordinality z(value, n)
      ), neu_z as (
        select z.value, count(*) as anzahl from jsonb_array_elements(public.als_array(v_nblk -> 'p')) z group by z.value
      )
      select a.value, a.i from alt_z a left join neu_z n on n.value = a.value
       where a.rang > coalesce(n.anzahl, 0)
         and exists (select 1 from jsonb_array_elements(a.value) c
                      where jsonb_typeof(c) = 'array'
                        and (coalesce(btrim(c ->> 0), '') <> '' or coalesce(btrim(c ->> 1), '') <> ''
                             or coalesce(btrim(c ->> 2), '') <> ''))
       order by a.i
    loop
      perform public.papierkorb_plan_einlegen(v_tag, 'person', public.papierkorb_plan_erste_sid(v_blk),
                jsonb_build_object('zeile', v_tagj, 'index', v_k),
                public.papierkorb_plan_name(v_blk) || ' · ' || v_tag || ' · '
                  || coalesce((select nullif(btrim(c ->> 1), '') from jsonb_array_elements(v_tagj) c
                                where jsonb_typeof(c) = 'array' and coalesce(btrim(c ->> 1), '') <> '' limit 1),
                              (select nullif(btrim(c ->> 0), '') from jsonb_array_elements(v_tagj) c
                                where jsonb_typeof(c) = 'array' and coalesce(btrim(c ->> 0), '') <> '' limit 1),
                              'Personenzeile'),
                'plan_schreiben', v_w.version);
    end loop;
  end loop;
  return v_r;
end $$;
revoke execute on function public.plan_woche_schreiben(text, jsonb, jsonb) from public, anon;
grant execute on function public.plan_woche_schreiben(text, jsonb, jsonb) to authenticated, service_role;
comment on function public.plan_woche_schreiben(text, jsonb, jsonb) is
  'Wortlaut 532 : écrit la semaine compacte dans les tables, Kasten par Kasten, en une transaction, avec jugement par empreinte (kasten_geaendert, struktur_geaendert, erst_lesen). Le lundi passe par plan_montag (K14). Depuis le 22.10.2026 (CPU) : une Schicht, une ligne ou une Baustelle inchangée ne se réécrit plus. Depuis le 28.10.2026 (EXT-21) : enveloppe de plan_woche_schreiben_kern — ce qui se perd (Kasten, jour planifié, Personenzeile) va au Papierkorb. Depuis K05.22 : plan.write ET schreiben.plan (ou seulement ses colonnes LN / Material, comme planRechtFehler).';

-- ② ---------------------------------------------------------------------------
-- Die Policies der Plan-Tabellen : der Zweig plan.write / plan.anlegen
-- verlangt zusätzlich schreiben.plan. Sonst wortgleich.
do $k0522$
begin
  if to_regclass('public.plan_wochen') is null then return; end if;
  execute 'drop policy if exists plan_wochen_insert on public.plan_wochen';
  execute $p$create policy plan_wochen_insert on public.plan_wochen
    for insert to authenticated
    with check ((select public.authorize('plan.anlegen')) and (select public.authorize('schreiben.plan')))$p$;
  execute 'drop policy if exists plan_wochen_update on public.plan_wochen';
  execute $p$create policy plan_wochen_update on public.plan_wochen
    for update to authenticated
    using ((select public.authorize('plan.write')) and (select public.authorize('schreiben.plan')))
    with check ((select public.authorize('plan.write')) and (select public.authorize('schreiben.plan')))$p$;
  execute 'drop policy if exists plan_wochen_delete on public.plan_wochen';
  execute $p$create policy plan_wochen_delete on public.plan_wochen
    for delete to authenticated
    using ((select public.authorize('plan.anlegen')) and (select public.authorize('schreiben.plan')))$p$;
end $k0522$;

do $k0522$
begin
  if to_regclass('public.plan_bloecke') is null then return; end if;
  execute 'drop policy if exists plan_bloecke_insert on public.plan_bloecke';
  execute $p$create policy plan_bloecke_insert on public.plan_bloecke
    for insert to authenticated
    with check ((select public.authorize('plan.anlegen')) and (select public.authorize('schreiben.plan')))$p$;
  execute 'drop policy if exists plan_bloecke_update on public.plan_bloecke';
  execute $p$create policy plan_bloecke_update on public.plan_bloecke
    for update to authenticated
    using ((select public.authorize('plan.write')) and (select public.authorize('schreiben.plan')))
    with check ((select public.authorize('plan.write')) and (select public.authorize('schreiben.plan')))$p$;
  execute 'drop policy if exists plan_bloecke_delete on public.plan_bloecke';
  execute $p$create policy plan_bloecke_delete on public.plan_bloecke
    for delete to authenticated
    using ((select public.authorize('plan.anlegen')) and (select public.authorize('schreiben.plan')))$p$;
end $k0522$;

do $k0522$
begin
  if to_regclass('public.schichten') is null then return; end if;
  execute 'drop policy if exists schichten_insert on public.schichten';
  execute $p$create policy schichten_insert on public.schichten
    for insert to authenticated
    with check ((select public.authorize('plan.anlegen')) and (select public.authorize('schreiben.plan')))$p$;
  execute 'drop policy if exists schichten_update on public.schichten';
  execute $p$create policy schichten_update on public.schichten
    for update to authenticated
    using ((select public.authorize('plan.write')) and (select public.authorize('schreiben.plan')))
    with check ((select public.authorize('plan.write')) and (select public.authorize('schreiben.plan')))$p$;
  execute 'drop policy if exists schichten_delete on public.schichten';
  execute $p$create policy schichten_delete on public.schichten
    for delete to authenticated
    using ((select public.authorize('plan.anlegen')) and (select public.authorize('schreiben.plan')))$p$;
end $k0522$;

do $k0522$
begin
  if to_regclass('public.schicht_zeilen') is null then return; end if;
  execute 'drop policy if exists schicht_zeilen_insert on public.schicht_zeilen';
  execute $p$create policy schicht_zeilen_insert on public.schicht_zeilen
    for insert to authenticated
    with check ((select public.authorize('plan.anlegen')) and (select public.authorize('schreiben.plan')))$p$;
  execute 'drop policy if exists schicht_zeilen_update on public.schicht_zeilen';
  execute $p$create policy schicht_zeilen_update on public.schicht_zeilen
    for update to authenticated
    using ((select public.authorize('plan.write')) and (select public.authorize('schreiben.plan')))
    with check ((select public.authorize('plan.write')) and (select public.authorize('schreiben.plan')))$p$;
  execute 'drop policy if exists schicht_zeilen_delete on public.schicht_zeilen';
  execute $p$create policy schicht_zeilen_delete on public.schicht_zeilen
    for delete to authenticated
    using ((select public.authorize('plan.anlegen')) and (select public.authorize('schreiben.plan')))$p$;
end $k0522$;

-- zuweisungen : der eigene Zweig des Mitarbeiters (bestätigen / ablehnen, vom
-- Spalten-Trigger begrenzt) bleibt wortgleich.
do $k0522$
begin
  if to_regclass('public.zuweisungen') is null then return; end if;
  execute 'drop policy if exists zuweisungen_insert on public.zuweisungen';
  execute $p$create policy zuweisungen_insert on public.zuweisungen
    for insert to authenticated
    with check ((select public.authorize('plan.anlegen')) and (select public.authorize('schreiben.plan')))$p$;
  execute 'drop policy if exists zuweisungen_update on public.zuweisungen';
  execute $p$create policy zuweisungen_update on public.zuweisungen
    for update to authenticated
    using (
      ((select public.authorize('plan.write')) and (select public.authorize('schreiben.plan')))
      or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
    )
    with check (
      ((select public.authorize('plan.write')) and (select public.authorize('schreiben.plan')))
      or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
    )$p$;
  execute 'drop policy if exists zuweisungen_delete on public.zuweisungen';
  execute $p$create policy zuweisungen_delete on public.zuweisungen
    for delete to authenticated
    using ((select public.authorize('plan.anlegen')) and (select public.authorize('schreiben.plan')))$p$;
end $k0522$;

do $k0522$
begin
  if to_regclass('public.baustellen_hinweise') is null then return; end if;
  execute 'drop policy if exists baustellen_hinweise_insert on public.baustellen_hinweise';
  execute $p$create policy baustellen_hinweise_insert on public.baustellen_hinweise
    for insert to authenticated
    with check ((select public.authorize('plan.write')) and (select public.authorize('schreiben.plan')))$p$;
  execute 'drop policy if exists baustellen_hinweise_update on public.baustellen_hinweise';
  execute $p$create policy baustellen_hinweise_update on public.baustellen_hinweise
    for update to authenticated
    using ((select public.authorize('plan.write')) and (select public.authorize('schreiben.plan')))
    with check ((select public.authorize('plan.write')) and (select public.authorize('schreiben.plan')))$p$;
  execute 'drop policy if exists baustellen_hinweise_delete on public.baustellen_hinweise';
  execute $p$create policy baustellen_hinweise_delete on public.baustellen_hinweise
    for delete to authenticated
    using ((select public.authorize('plan.write')) and (select public.authorize('schreiben.plan')))$p$;
end $k0522$;
