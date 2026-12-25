-- INVERSE de 20261224022000 (A5, 25.12.2026) : wily_lernt_pruefen redevient celle de 20261224013300. Rejouable.
create or replace function public.wily_lernt_pruefen(p text)
returns text language plpgsql stable security definer set search_path = '' as $$
declare
  k    text := public.wily_lernt_kern(p);
  sd   jsonb;
  wort text[];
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
    where length(t) >= 3 and t = any (wort)) then return 'name'; end if;
  return '';
end
$$;
revoke all on function public.wily_lernt_pruefen(text) from public, anon, authenticated;
grant execute on function public.wily_lernt_pruefen(text) to service_role;
