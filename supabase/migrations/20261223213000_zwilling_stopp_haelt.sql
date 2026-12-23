-- =============================================================================
-- 20261223213000 · ZWILLING NEU (Z5-SERVER, compte 4, 23.12.2026) — PENDANT UN STOPP, UN ORDRE ATTEND ; À LA REPRISE, SON DÉLAI D'EINSPRUCH LUI EST RENDU (demande de Z2).
-- Hier : vernetzung_tick passe « einspruch_frist » à « faellig » même quand le Bereich est arrêté ; un ordre faellig ne se refuse plus, et il part dès la reprise.
-- Clé read_from["zwilling:nach_planspiel_1223"] = "an" (AUS : les trois fonctions répondent comme hier, rien n'est retenu). ÉCRITE SEULEMENT : COORD2 seul pose.
--   ① « arrêté » : zwilling_stopp_haelt(ordre), la fonction de la réservation (20261223205000) : Stopp du Bereich ; au niveau 4, aussi le Stopp de la Selbstständigkeit ;
--   ② zwilling_stopp_halten() : un ordre arrêté pendant son délai reçoit gehalten_am (l'heure du Stopp du Bereich, sinon l'heure où on le constate : 15 minutes au plus) ;
--      un ordre qui ne l'est plus reçoit einspruch_bis = maintenant + ce qui restait. Un délai déjà fini avant le Stopp reste fini ;
--   ③ vernetzung_tick : ② d'abord, puis « faellig » pour ceux que rien n'arrête ;
--   ④ zwilling_bereich_stopp_aufheben : ② avant et après, le délai est rendu tout de suite ;
--   ⑤ zwilling_auftrag_nein : accepte aussi un ordre « faellig » tant qu'il est arrêté et que personne ne l'a réservé (reprendre un Ja).
-- Une colonne neuve, vide : zwilling_auftraege.gehalten_am. Droits : ceux d'hier. Après 20261223205000 (zwilling_stopp_haelt, reserviert_bis).
-- INVERSE : supabase/rollback/20261223213000_zwilling_stopp_haelt_inverse.sql. BANC : src/__tests__/zwilling-schirm-1223/zwilling-stopp-haelt-1223-pglite.test.js
-- =============================================================================
do $z5$
declare r record;
begin
  for r in select * from (values ('public.vernetzung_tick()', 'd28697f8b2d4f6a0126416314c3072db', 'da646351e488adc5c8a27eb13200143c'), ('public.zwilling_auftrag_nein(uuid,text)', '624fbd6266ac051f5fca9b65b6e49079', 'cd6d57c64fd6d0d5295f8837d923a47e'),
                                 ('public.zwilling_bereich_stopp_aufheben(text,text)', 'a354cd3d22546fcd151f71f948f45b52', '6dac4ff5f8a92ccf53495c3fdd9c9df3')) x(f, alt, neu) loop
    if (select md5(p.prosrc) from pg_proc p where p.oid = to_regprocedure(r.f)) is distinct from r.alt and (select md5(p.prosrc) from pg_proc p where p.oid = to_regprocedure(r.f)) is distinct from r.neu then
      raise exception '20261223213000 : % porte un corps inconnu — rien n''est écrit', r.f using errcode = '55000';
    end if;
  end loop;
end
$z5$;

alter table public.zwilling_auftraege add column if not exists gehalten_am timestamptz;
comment on column public.zwilling_auftraege.gehalten_am is 'Z5 1223 : depuis quand un Stopp retient cet ordre pendant son délai d''Einspruch ; null = rien ne le retient.';

create or replace function public.zwilling_stopp_halten()
returns void language plpgsql volatile security definer set search_path = '' as $$
declare
  r record;
  v_seit timestamptz;
begin
  -- jugé une fois par Ablauf et étape, pas par ordre
  for r in select a.ablauf, a.schritt, a.stufe, (array_agg(a))[1] muster from public.zwilling_auftraege a where a.status = 'einspruch_frist' and a.einspruch_bis is not null group by 1, 2, 3 loop
    if public.zwilling_stopp_haelt(r.muster) then
      v_seit := (select s.gesetzt_am from public.zwilling_bereich_stopp s join public.zwilling_ablauf_domaene d on d.domaene = s.domaene where d.ablauf_id = r.ablauf);
      update public.zwilling_auftraege a set gehalten_am = greatest(coalesce(v_seit, now()), a.erstellt_am)
       where a.status = 'einspruch_frist' and a.gehalten_am is null and a.ablauf is not distinct from r.ablauf and a.schritt is not distinct from r.schritt and a.stufe = r.stufe;
    else
      update public.zwilling_auftraege a set einspruch_bis = now() + greatest(a.einspruch_bis - a.gehalten_am, interval '0'), gehalten_am = null
       where a.status = 'einspruch_frist' and a.gehalten_am is not null and a.ablauf is not distinct from r.ablauf and a.schritt is not distinct from r.schritt and a.stufe = r.stufe;
    end if;
  end loop;
end;
$$;
revoke all on function public.zwilling_stopp_halten() from public, anon, authenticated;
grant execute on function public.zwilling_stopp_halten() to service_role;

CREATE OR REPLACE FUNCTION public.vernetzung_tick()
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $z5fn$
declare
  n int := 0;
begin
  if not public.vernetzung_ausfuehrer_an() then return 0; end if;
  if public.zwilling_schirm_an() then   -- Z5 1223 : un ordre arrêté attend, son délai lui est rendu à la reprise
    perform public.zwilling_stopp_halten();
    update public.zwilling_auftraege set status = 'faellig' where status = 'einspruch_frist' and einspruch_bis <= now() and gehalten_am is null;
    get diagnostics n = row_count;
    return n;
  end if;
  update public.zwilling_auftraege set status = 'faellig' where status = 'einspruch_frist' and einspruch_bis <= now();
  get diagnostics n = row_count;
  return n;
end;
$z5fn$;

CREATE OR REPLACE FUNCTION public.zwilling_auftrag_nein(p_id uuid, p_grund text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $z5fn$
declare
  s text;
  a public.zwilling_auftraege;   -- Z5 1223
begin
  if not public.vernetzung_ausfuehrer_an() then raise exception 'Ausführer ist aus' using errcode = '55000'; end if;
  select status into s from public.zwilling_auftraege where id = p_id;
  if s = 'faellig' and public.zwilling_schirm_an() then   -- Z5 1223 : arrêté et pas encore pris par une session, il se refuse encore
    select * into a from public.zwilling_auftraege where id = p_id for update;
    if a.status = 'faellig' and (a.reserviert_bis is null or a.reserviert_bis <= clock_timestamp()) and a.reserviert_mal = 0 and public.zwilling_stopp_haelt(a) then
      return public.vernetzung_auftrag_schritt(p_id, array['faellig'], case when a.stufe >= 4 then 'einspruch' else 'abgelehnt' end, p_grund, null);
    end if;
  end if;
  return public.vernetzung_auftrag_schritt(p_id, array['vorschlag', 'wartet_ja', 'einspruch_frist'],
    case s when 'einspruch_frist' then 'einspruch' when 'vorschlag' then 'verworfen' else 'abgelehnt' end, p_grund, null);
end;
$z5fn$;

CREATE OR REPLACE FUNCTION public.zwilling_bereich_stopp_aufheben(p_domaene text, p_grund text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $z5fn$
declare
  ich uuid;
  d text := btrim(coalesce(p_domaene, ''));
  g text := nullif(btrim(coalesce(p_grund, '')), '');
  v_n int;
begin
  if not public.zwilling_bereich_stopp_an() then raise exception 'Stopp je Bereich ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  if public.zwilling_regler_leitung(ich) is distinct from 'chefin' then
    raise exception 'Nur die Geschäftsführung startet einen Bereich wieder' using errcode = '42501';
  end if;
  if d in ('lohn', 'paie') then raise exception 'Lohn bleibt beim Menschen' using errcode = '0A000'; end if;
  if d not in ('verw', 'plan', 'terrain', 'res', 'komm', 'netz', 'geld', 'ln', 'projekte', 'notation') then raise exception 'Unbekannter Bereich' using errcode = '22023'; end if;
  if g is not null and char_length(g) > 300 then raise exception 'Grund zu lang (höchstens 300 Zeichen)' using errcode = '22023'; end if;
  if public.zwilling_schirm_an() then perform public.zwilling_stopp_halten(); end if;   -- Z5 1223 : l'heure du Stopp est notée avant qu'il disparaisse
  delete from public.zwilling_bereich_stopp s where s.domaene = d;
  get diagnostics v_n = row_count;
  if public.zwilling_schirm_an() then perform public.zwilling_stopp_halten(); end if;   -- Z5 1223 : chaque ordre reprend avec le délai qui lui restait
  if v_n > 0 then
    insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
    values ('autonomie', 'stopp:' || d, jsonb_build_object('gestoppt', true), jsonb_build_object('gestoppt', false), g, ich, 'chefin');
  end if;
  return jsonb_build_object('bereich', d, 'gestoppt', false, 'neu', v_n > 0);
end;
$z5fn$;
