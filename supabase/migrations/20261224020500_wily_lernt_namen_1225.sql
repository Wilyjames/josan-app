-- =============================================================================
-- WILY LERNT, DIE SÄTZE KOMMEN AN (A5, 25.12.2026 ; constat de COORD : public.wily_lernt vide en production)
--   wily_lernt_pruefen refusait (« name ») toute phrase qui porte un bout d'un nom des Stammdaten : avec un seul « von der … » dans l'équipe,
--   chaque phrase avec « von » ou « der » tombait, sans bruit. Les mots de tous les jours ne comptent plus comme un nom ; tout autre bout de nom refuse toujours.
--   Rien d'autre ne change : mêmes droits, même signature, même clé josan:wily_lernt_1224.
-- Inverse : supabase/rollback/20261224020500_wily_lernt_namen_1225_inverse.sql
-- =============================================================================
create or replace function public.wily_lernt_pruefen(p text)
returns text language plpgsql stable security definer set search_path = '' as $$
declare
  k    text := public.wily_lernt_kern(p);
  sd   jsonb;
  wort text[];
  -- ein Name wie « von der Probe » oder « Lang » darf nicht jeden Satz mit « von », « der » oder « lang » sperren
  alltag constant text[] := string_to_array('der die das den dem des ein eine einen einem einer von vom van zum zur und oder aber auf aus bei mit fuer nach vor ueber unter bis seit ohne gegen durch wer was wie wann warum welche welcher welches wen wem ich wir ihr sie mir mich uns euch dir dich ist sind war hat habe haben wird kann muss soll will darf nicht nur noch schon mal bitte nein hier dort heute morgen gestern jetzt alle alles viel mehr wenig neu neue neuen alt alte alten lang lange klein kleine kurz kurze gross grosse jung gut gute stark los fertig frei bau tag woche monat sommer winter mai april ten ter del dos', ' ');
begin
  if length(btrim(coalesce(p, ''))) not between 3 and 160 or k !~ ' ' or p ~ '[\r\n@]' or p ~* 'https?:' then return 'form'; end if;
  if regexp_replace(p, '⟦[A-Z][0-9]{1,3}⟧', '', 'g') ~ '[0-9⟦⟧€]' then return 'zahl'; end if;
  if k ~ '(krank|arzt|aerzt|attest|diagnos|schwanger|mutterschutz|therap|operation|operiert|medikament|unfall|verletz|fieber|corona|covid|grippe|erkaelt|psych|depress|allerg|behinder|alkohol|droge|schmerz|burn ?out|tauglich|klinik|spital|gesundheit|hernie)'
     or k ~ '(^| )(au|reha|blut[a-z]*|impf[a-z]*|g ?(20|25|26|37))( |$)' then return 'gesundheit'; end if;
  begin
    select nullif(s.value, '')::jsonb into sd from public.app_state s where s.key = 'app:stammdaten';
  exception when others then return 'stammdaten';
  end;
  wort := string_to_array(btrim(regexp_replace(k, '⟦[a-z][0-9]{1,3}⟧', ' ', 'g')), ' ');
  if exists (
    select 1 from (
      select m ->> 'name' n from jsonb_array_elements(case when jsonb_typeof(sd -> 'mitarbeiter') = 'array' then sd -> 'mitarbeiter' else '[]'::jsonb end) m
      union all select a.value ->> 'name' from jsonb_each(case when jsonb_typeof(sd -> 'austritte') = 'object' then sd -> 'austritte' else '{}'::jsonb end) a
    ) l, unnest(string_to_array(public.wily_lernt_kern(l.n), ' ')) t
    where length(t) >= 3 and t = any (wort) and t <> all (alltag)) then return 'name'; end if;
  return '';
end
$$;
revoke all on function public.wily_lernt_pruefen(text) from public, anon, authenticated;
grant execute on function public.wily_lernt_pruefen(text) to service_role;
