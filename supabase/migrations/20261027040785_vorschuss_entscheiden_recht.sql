-- =============================================================================
-- W4 « RLS-Lesen » (27.10.2026) — LE VORSCHUSS SE DÉCIDE PAR UN DROIT NOMMÉ
-- =============================================================================
-- DÉCISION DE L'INHABER (27.10, §6.17 ①) : un Vorschuss ne se décide (accorder,
-- refuser, reprendre la décision) que par la Geschäftsführung et le Lohn ;
-- l'Administrator a tout. Le Teamleiter ne décide plus : il voit l'Antrag sans
-- montant (040770) et lit « zuständig : Geschäftsführung / Lohn ».
--
-- LE GESTE :
--  · droit nommé antraege.vorschuss_entscheiden (Saat : administrator,
--    geschaeftsfuehrung, lohn) ;
--  · trg_17 sur app_state (après trg_15 Mitarbeiter, trg_16 Teilrechte) : dans
--    state:sonstige_antraege, un Vorschuss dont le statut ENTRE dans
--    genehmigt|abgelehnt, ou en SORT vers autre chose que abgezogen (la coupe,
--    domaine lohn_abzuege) ou entfallen, exige ce droit. Hors session (service,
--    semis) rien ne change.
-- ROLLBACK : drop trigger if exists trg_17_app_state_vorschuss on public.app_state;
-- =============================================================================

insert into public.role_permissions (rolle, permission)
select r.rolle::public.rolle, 'antraege.vorschuss_entscheiden'
  from unnest(array['administrator', 'geschaeftsfuehrung', 'lohn']) as r(rolle)
on conflict do nothing;

create or replace function public.app_state_vorschuss_garde()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_alt    jsonb;
  v_neu    jsonb;
  e        jsonb;
  a        jsonb;
  v_vor    text;
  v_nach   text;
  v_entsch constant text[] := array['genehmigt', 'abgelehnt'];
begin
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  if public.app_state_grundschluessel(new.key) <> 'state:sonstige_antraege' then return new; end if;
  if public.authorize('antraege.vorschuss_entscheiden') then return new; end if;
  begin
    v_neu := new.value::jsonb;
    v_alt := case when tg_op = 'UPDATE' then old.value::jsonb
                  else (select s.value::jsonb from public.app_state s where s.key = new.key) end;
  exception when others then return new;   -- illisible : trg_15/trg_16 en jugent
  end;
  if jsonb_typeof(v_neu -> 'antraege') <> 'array' then return new; end if;
  for e in select x from jsonb_array_elements(v_neu -> 'antraege') x loop
    if jsonb_typeof(e) <> 'object' or coalesce(e ->> 'typ', '') <> 'vorschuss' then continue; end if;
    a := null;
    if jsonb_typeof(v_alt -> 'antraege') = 'array' then
      select y into a from jsonb_array_elements(v_alt -> 'antraege') y
       where jsonb_typeof(y) = 'object' and y ->> 'id' = e ->> 'id' limit 1;
    end if;
    v_vor := a ->> 'status';
    v_nach := e ->> 'status';
    if v_vor is not distinct from v_nach then continue; end if;
    if v_nach = any (v_entsch)
       or (v_vor = any (v_entsch) and coalesce(v_nach, '') not in ('abgezogen', 'entfallen')) then
      raise exception 'Keine Berechtigung — einen Vorschuss entscheiden nur Geschäftsführung und Lohn (antraege.vorschuss_entscheiden)'
        using errcode = '42501';
    end if;
  end loop;
  return new;
end;
$$;
revoke all on function public.app_state_vorschuss_garde() from public, anon;
comment on function public.app_state_vorschuss_garde() is
  'W4 27.10.2026 : un Vorschuss de state:sonstige_antraege ne s''accorde, ne se refuse ni ne se reprend sans antraege.vorschuss_entscheiden (Inhaber : GF et Lohn).';

drop trigger if exists trg_17_app_state_vorschuss on public.app_state;
create trigger trg_17_app_state_vorschuss
  before insert or update on public.app_state
  for each row execute function public.app_state_vorschuss_garde();
