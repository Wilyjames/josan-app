-- INVERSE de 20261223304000 : le tour de garde redevient celui de 20261223303000 (zeit, ln). AVANT l'inverse de 303000.
-- Les demandes des quatre sortes restent dans la table, fermées (« zurueckgezogen ») : rien d'une personne ne s'efface ici ; rejouer l'aller
-- ne les rouvre pas. Les trois colonnes restent aussi (elles ne servent plus à rien, la contrainte garde les six sortes).
update public.josan_wachen set stand = 'zurueckgezogen', beendet_am = now() where stand = 'offen' and art not in ('zeit', 'ln');
drop function if exists public.josan_wache_fakt_setzen(text, text, text, text, integer, integer);
-- LE TOUR DE GARDE. AUS : 0, rien n'est lu ni écrit. Une veille qui échoue n'arrête pas les autres, et reste ouverte.
create or replace function public.josan_wachen_pruefen(p_jetzt timestamptz default now())
returns integer language plpgsql volatile security definer set search_path = '' as $$
declare
  r record; v_ln record; v_claims text := current_setting('request.jwt.claims', true); v_sub text := current_setting('request.jwt.claim.sub', true);
  v_text text; v_ziel jsonb; v_darf boolean; n integer := 0;
begin
  if not public.josan_handeln_voll_an() or not public.smart_dauerauftrag_server_an() then return 0; end if;
  for r in
    select w.* from public.josan_wachen w join public.profiles p on p.id = w.profil and coalesce(p.aktiv, false)
     where w.stand = 'offen' and (w.art = 'ln' or w.faellig_am <= p_jetzt)
     order by w.erstellt_am for update of w skip locked
  loop
    begin
      v_text := null;
      if r.art = 'zeit' then
        v_text := r.satz; v_ziel := jsonb_build_object('view', 'assistent', 'reiter', 'heute');
      else
        -- le droit de CETTE personne, maintenant
        perform set_config('request.jwt.claims', jsonb_build_object('sub', r.profil, 'role', 'authenticated')::text, true);
        perform set_config('request.jwt.claim.sub', r.profil::text, true);
        v_darf := coalesce(public.app_state_lesbar('state:ln'), false);
        perform set_config('request.jwt.claims', coalesce(v_claims, ''), true);
        perform set_config('request.jwt.claim.sub', coalesce(v_sub, ''), true);
        if v_darf then
          select l.eintrag_id, l.baustelle into v_ln from public.josan_wache_ln(r.baustelle, r.kw) l where not (r.schon_da ? l.eintrag_id) order by l.eintrag_id limit 1;
          if found then
            v_text := 'Der Leistungsnachweis ist da: ' || coalesce(nullif(btrim(v_ln.baustelle), ''), r.baustelle, 'ohne Baustelle') || ' · ' || split_part(v_ln.eintrag_id, '|', 1);
            v_ziel := jsonb_build_object('view', 'ln');
          end if;
        end if;
      end if;
      if v_text is not null then
        perform public.notification_upsert(r.profil, 'assistent_wache', 'wichtig'::public.notification_prioritaet,
          case when r.art = 'zeit' then 'Josan erinnert dich' else 'Darauf hast du gewartet' end, left(v_text, 400), v_ziel, 'josan-wache:' || r.id);
        update public.josan_wachen w set stand = 'gemeldet', beendet_am = p_jetzt, gesehen = left(v_text, 400) where w.profil = r.profil and w.id = r.id;
        n := n + 1;
      end if;
    exception when others then
      perform set_config('request.jwt.claims', coalesce(v_claims, ''), true);
      perform set_config('request.jwt.claim.sub', coalesce(v_sub, ''), true);
      raise warning 'josan_wachen_pruefen %: %', r.id, sqlerrm;
    end;
  end loop;
  return n;
end $$;
revoke all on function public.josan_wachen_pruefen(timestamptz) from public, anon, authenticated;
grant execute on function public.josan_wachen_pruefen(timestamptz) to service_role;

drop function if exists public.josan_wache_antworten(text, integer, timestamptz);
drop function if exists public.josan_wache_dinge(text, text, integer, timestamptz, boolean);
drop function if exists public.josan_wache_passt(text, text);
drop function if exists public.josan_wache_tag(text);
drop function if exists public.josan_wache_stand(text);
drop function if exists public.josan_wache_quellen(text);
