-- =============================================================================
-- 20261224005100 · Glocke an die Disposition, wenn ein Mitarbeiter auf « Kannst du einspringen? » antwortet (Chef, 24.12.)
-- CONSTAT : la réponse (team_anforderung_antworten) s'écrit, mais personne à la Disposition n'est prévenu.
-- CE QUE ÇA POSE : une fonction et un déclencheur AFTER UPDATE sur team_anforderung_empfaenger. Aucune fonction existante
--  redéfinie, aucune table. Une réponse = UNE cloche, Ja ou Nein, chez celui qui a demandé ; s'il n'a plus de compte actif à la
--  Disposition, chez les Einsatzleiter actifs. La même réponse envoyée deux fois ne sonne pas ; une réponse changée retire la
--  cloche d'avant et en pose une neuve. La cloche ouvre la carte (ziel.dispoTeam = « anf:<id> »).
--  Seulement pour les demandes liées à une Schicht (details.bezug.schicht) ; une demande retirée ne sonne pas.
--  Le texte libre du Mitarbeiter n'est jamais dans la cloche. Une panne de cloche ne refuse JAMAIS la réponse.
-- INVERSE : supabase/rollback/20261224005100_glocke_einspringen_antwort_1224_inverse.sql
-- BANC : src/modules/anforderungen/__tests__/glocke-einspringen-1224-pglite.test.js
-- =============================================================================

create or replace function public.team_anforderung_antwort_glocke()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  a public.team_anforderung%rowtype;
  v_alt text := current_setting('josan.intern', true);
  v_name text;
  v_datum text;
  v_text text;
  v_vor text;
  r record;
begin
  select * into a from public.team_anforderung x where x.id = new.anforderung_id;
  if not found or a.typ <> 'verfuegbarkeit_abfragen' or a.zurueckgezogen_am is not null
     or btrim(coalesce(a.details #>> '{bezug,schicht}', '')) = '' then return null; end if;
  begin
    perform set_config('josan.intern', 'on', true);
    v_vor := 'anf-antwort:' || a.id || ':' || new.profil::text || ':';
    update public.notifications n set zurueckgezogen_am = now()
     where n.typ = 'team_anforderung_antwort' and left(n.quelle_id, length(v_vor)) = v_vor and n.zurueckgezogen_am is null;
    select public.team_anzeige_name(p.name, p.email) into v_name from public.profiles p where p.id = new.profil;
    v_datum := a.details #>> '{bezug,datum}';
    v_datum := case when v_datum ~ '^\d{4}-\d{2}-\d{2}' then substr(v_datum, 9, 2) || '.' || substr(v_datum, 6, 2) || '.' || left(v_datum, 4) end;
    v_text := nullif(concat_ws(' · ', v_datum, nullif(btrim(coalesce(a.details #>> '{bezug,baustelle}', '')), '')), '');
    for r in
      select p.id from public.profiles p
       where case when public.team_dispo_konto(a.von) then p.id = a.von else p.drole = 'einsatzleiter' and public.team_dispo_konto(p.id) end
    loop
      perform public.notification_upsert(r.id, 'team_anforderung_antwort', 'wichtig'::public.notification_prioritaet,
        coalesce(v_name, 'Mitarbeiter') || case when (new.antwort ->> 'ja')::boolean then ' kann einspringen' else ' kann nicht einspringen' end,
        coalesce(v_text, 'Antwort auf deine Frage'),
        jsonb_build_object('dispoTeam', 'anf:' || a.id, 'anforderung', a.id),
        v_vor || floor(extract(epoch from clock_timestamp()) * 1000)::bigint, new.profil);
    end loop;
  exception when others then
    raise warning 'team_anforderung_antwort_glocke: %', sqlerrm;
  end;
  perform set_config('josan.intern', coalesce(v_alt, ''), true);
  return null;
end;
$$;
revoke all on function public.team_anforderung_antwort_glocke() from public, anon, authenticated;

drop trigger if exists team_anforderung_antwort_glocke on public.team_anforderung_empfaenger;
create trigger team_anforderung_antwort_glocke
  after update of antwort on public.team_anforderung_empfaenger
  for each row when (jsonb_typeof(new.antwort -> 'ja') = 'boolean' and (new.antwort -> 'ja') is distinct from (old.antwort -> 'ja'))
  execute function public.team_anforderung_antwort_glocke();
