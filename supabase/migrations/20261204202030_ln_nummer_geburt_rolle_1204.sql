-- ============================================================
--  20261204202030 · M10-C5 (équipe C Offenbach, 04.12.2026) — D-C2-1, décision M10 pt 56 : « le numéro est tiré par le serveur
--  à la naissance quel que soit le rôle autorisé à faire naître le LN, sans élargir les droits d'écriture ».
--  Aujourd'hui ln_nummer_ziehen / ln_nummer_zuordnen exigent hat_recht('schreiben.ln') (master, chefin, lnb) : le LN Büro né sur
--  l'appareil de l'Einsatzleitung (planFolger) reste sans numéro (42501). Sous la clé ln:nummer_geburt_rolle_1204 = « an », la
--  garde accepte aussi qui peut écrire state:dokumente (public.app_state_schreibbar, la règle même de l'écriture du LN).
--  Corps = ceux de 20261204000100 (journal compris), seule la garde de droit change. AUS = hier à l'octet de comportement.
--  create or replace, même signature, SECURITY DEFINER, search_path ''. Inverse : supabase/rollback/20261204202030_…_inverse.sql
--  (rejoue les corps de 20261204000100).
-- ============================================================
create or replace function public.ln_nummer_ziehen(p_projekt_key text, p_jahr integer)
returns integer
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_ok boolean := false;
  v_n  integer;
  v_s  record;
  v_j  jsonb;
begin
  if not public.ln_nummer_an() then
    raise exception 'Diese Funktion ist noch nicht freigeschaltet (ln:projekt_buero_1203)' using errcode = '55000';
  end if;
  if auth.uid() is null then
    raise exception 'ln_nummer_ziehen: nicht angemeldet' using errcode = '42501';
  end if;
  -- M10-C5 D-C2-1 (décision M10 pt 56, clé ln:nummer_geburt_rolle_1204, AUS = hier) : qui peut écrire les documents (state:dokumente,
  -- p. ex. l'Einsatzleitung qui fait naître le LN du plan) reçoit le numéro au serveur ; aucun droit d'écriture élargi
  if not (coalesce(public.hat_recht('schreiben.ln'), false)
          or (coalesce((select c.value ->> 'ln:nummer_geburt_rolle_1204' from public.app_config c where c.key = 'read_from'), '') = 'an'
              and coalesce(public.app_state_schreibbar('state:dokumente'), false))) then
    raise exception 'ln_nummer_ziehen: kein Schreibrecht auf die Leistungsnachweise' using errcode = '42501';
  end if;
  if p_projekt_key is null or p_projekt_key !~ '^[A-Za-z0-9_.:-]{1,80}$' then
    raise exception 'ln_nummer_ziehen: Projekt ungültig' using errcode = '22023';
  end if;
  if p_jahr is null or p_jahr < 2000 or p_jahr > 2999 then
    raise exception 'ln_nummer_ziehen: Jahr ungültig (%)', p_jahr using errcode = '22023';
  end if;
  for v_s in select s.value from public.app_state s where s.key in ('state:projekte', 'demo:state:projekte') loop
    begin
      v_j := v_s.value::jsonb;
    exception when others then
      v_j := null;
    end;
    if v_j is not null and jsonb_typeof(v_j) = 'array' and exists (
         select 1 from jsonb_array_elements(v_j) e(p)
          where jsonb_typeof(e.p) = 'object' and e.p ->> 'id' = p_projekt_key
            and e.p ->> 'ln_modus' = 'infrago_buero'
            and jsonb_typeof(e.p -> 'ln_buchstabe') = 'string' and e.p ->> 'ln_buchstabe' ~ '^[A-Z]$') then
      v_ok := true;
    end if;
  end loop;
  if not v_ok then
    raise exception 'ln_nummer_ziehen: kein Büro-Projekt mit Buchstabe (%)', p_projekt_key using errcode = 'P0002';
  end if;
  insert into public.ln_nummer_zaehler as z (projekt_key, jahr, n)
  values (p_projekt_key, p_jahr, 1)
  on conflict (projekt_key, jahr) do update set n = z.n + 1, geaendert_am = now()
  returning z.n into v_n;
  insert into public.ln_nummer_journal (projekt_key, jahr, n, gezogen_von)   -- 04.12 : chaque tirage journalisé (ln_id null = pas encore reçu)
  values (p_projekt_key, p_jahr, v_n, auth.uid());
  return v_n;
end
$function$;
revoke all on function public.ln_nummer_ziehen(text, integer) from public, anon;
grant execute on function public.ln_nummer_ziehen(text, integer) to authenticated, service_role;
comment on function public.ln_nummer_ziehen(text, integer) is
  'OF-1 (03.12.2026 ; journal 04.12) : tire le numéro de LN suivant d''un projet Büro pour une année (1, 2, …), atomique, jamais réutilisé, journalisé dans ln_nummer_journal. Clé ln:projekt_buero_1203 (AUS = 55000).';


create or replace function public.ln_nummer_zuordnen(p_projekt_key text, p_jahr integer, p_n integer, p_ln_id text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_alt text;
begin
  if coalesce((select c.value ->> 'ln:projekt_buero_1203' from public.app_config c where c.key = 'read_from'), '') <> 'an' then
    raise exception 'Diese Funktion ist noch nicht freigeschaltet (ln:projekt_buero_1203)' using errcode = '55000';
  end if;
  if auth.uid() is null then
    raise exception 'ln_nummer_zuordnen: nicht angemeldet' using errcode = '42501';
  end if;
  -- M10-C5 D-C2-1 (décision M10 pt 56, clé ln:nummer_geburt_rolle_1204, AUS = hier) : qui peut écrire les documents (state:dokumente,
  -- p. ex. l'Einsatzleitung qui fait naître le LN du plan) reçoit le numéro au serveur ; aucun droit d'écriture élargi
  if not (coalesce(public.hat_recht('schreiben.ln'), false)
          or (coalesce((select c.value ->> 'ln:nummer_geburt_rolle_1204' from public.app_config c where c.key = 'read_from'), '') = 'an'
              and coalesce(public.app_state_schreibbar('state:dokumente'), false))) then
    raise exception 'ln_nummer_zuordnen: kein Schreibrecht auf die Leistungsnachweise' using errcode = '42501';
  end if;
  if p_projekt_key is null or p_projekt_key !~ '^[A-Za-z0-9_.:-]{1,80}$'
     or p_jahr is null or p_jahr < 2000 or p_jahr > 2999 or p_n is null or p_n < 1
     or p_ln_id is null or length(p_ln_id) < 1 or length(p_ln_id) > 200 or p_ln_id <> btrim(p_ln_id) then
    raise exception 'ln_nummer_zuordnen: Angaben ungültig' using errcode = '22023';
  end if;
  -- la ligne est verrouillée : deux LN ne peuvent pas recevoir le même numéro
  select j.ln_id into v_alt from public.ln_nummer_journal j
   where j.projekt_key = p_projekt_key and j.jahr = p_jahr and j.n = p_n
   for update;
  if not found then
    raise exception 'ln_nummer_zuordnen: Nummer nie gezogen (% % %)', p_projekt_key, p_jahr, p_n using errcode = 'P0002';
  end if;
  if v_alt is null then
    update public.ln_nummer_journal j set ln_id = p_ln_id
     where j.projekt_key = p_projekt_key and j.jahr = p_jahr and j.n = p_n;
    return true;
  end if;
  if v_alt = p_ln_id then
    return true;                                   -- idempotent
  end if;
  raise exception 'ln_nummer_zuordnen: Nummer schon einem anderen LN zugeordnet (% % %)', p_projekt_key, p_jahr, p_n
    using errcode = '23505', hint = 'ln:projekt_buero_1203';
end
$function$;
revoke all on function public.ln_nummer_zuordnen(text, integer, integer, text) from public, anon;
grant execute on function public.ln_nummer_zuordnen(text, integer, integer, text) to authenticated, service_role;
comment on function public.ln_nummer_zuordnen(text, integer, integer, text) is
  'OF-1 (04.12.2026) : inscrit au journal le LN qui a reçu un numéro tiré ; seulement si ln_id est nul (même LN = true, autre LN = 23505). Clé ln:projekt_buero_1203 (AUS = 55000), schreiben.ln (42501).';
