-- inverse de 20261224020800_ja_beim_fach_1225 : l'état de 20261224019800
create or replace function public.zwilling_ja_zustaendige_an()   -- la garde regarde dès qu'une des deux clés le demande
returns boolean language sql stable security definer set search_path = '' as $f$
  select public.zwilling_ja_alle_zustaendige_an() or public.zwilling_planung_an();
$f$;
create or replace function public.zwilling_ja_darf_fuer(p_uid uuid, p_ablauf text, p_schritt text, p_geste text)
returns boolean language plpgsql stable security definer set search_path to '' as $function$
declare
  meine text[] := public.zwilling_konto_profile(p_uid);
  wer text[];
  ersetzt text[] := '{}';
begin
  if public.zwilling_planung_an() and public.zwilling_planung_ablauf(p_ablauf) then return coalesce(meine && array['einsatzleiter', 'master'], false); end if;   -- 20261224019800
  if not public.zwilling_ja_alle_zustaendige_an() then return true; end if;   -- 20261224019800 : clé du 23.12. éteinte = hier
  if meine && array['master', 'chefin'] then return true; end if;
  if public.zwilling_ja_lohn(p_ablauf, p_schritt, p_geste) then return 'lohn' = any (meine); end if;
  if 'einsatzleiter' = any (meine) then return true; end if;
  wer := public.zwilling_ja_profile(p_ablauf, p_schritt, p_geste);
  if wer && meine then return true; end if;
  if exists (select 1 from public.zwilling_vertretung v where v.profil = any (wer) and v.vertretung = any (meine)) then return true; end if;
  if cardinality(meine) > 0 and exists (select 1 from public.zwilling_profil_traeger t where t.konto = p_uid and t.profil = any (wer) and t.entfernt_am is null) then return true; end if;
  if to_regprocedure('public.zwilling_ersetzt_profile(uuid)') is not null then   -- 141000 : Profile ohne aktives Konto
    execute 'select public.zwilling_ersetzt_profile($1)' into ersetzt using p_uid;
  end if;
  return coalesce(wer && ersetzt, false);
end
$function$;
create or replace function public.zwilling_ja_satz(p_ablauf text, p_schritt text, p_geste text)
returns text language plpgsql stable security definer set search_path to '' as $function$#variable_conflict use_column
begin
  if public.zwilling_planung_an() and public.zwilling_planung_ablauf(p_ablauf) then return 'Das entscheidet: Einsatzleitung.'; end if;   -- 20261224019800
return ( /* Z1 20261224015800 1217dd96e6b64e315e5832879ad9486f : le texte d'hier, mot pour mot */
  select 'Das entscheidet: ' || string_agg(w.name, ', ' order by w.o) || '.'
    from (select u.o, case u.p when 'master' then 'Administrator' when 'chefin' then 'Geschäftsführung' when 'teamleiter' then 'Teamleiter' when 'einsatzleiter' then 'Einsatzleitung'
        when 'statistiker' then 'Statistik und Kosten' when 'kraftstoff' then 'Kraftstoff' when 'fuhrpark' then 'Fuhrpark' when 'verwaltung' then 'Verwaltung' when 'lohn' then 'Lohnbuchhaltung'
        when 'material' then 'Materialwirtschaft' when 'lnb' then 'LN-Management' when 'projektmanager' then 'Projektmanager' when 'unterkunft' then 'Unterkunft'
        when 'fahrgemeinschaft' then 'Fahrgemeinschaft' when 'qm' then 'Qualitätsmanagement' else u.p end as name
      from (select p, min(o) o from unnest(public.zwilling_ja_profile(p_ablauf, p_schritt, p_geste)
              || case when public.zwilling_ja_lohn(p_ablauf, p_schritt, p_geste) then array['chefin'] else array['einsatzleiter', 'chefin'] end) with ordinality x(p, o)
             where p <> 'master' group by p) u) w
/* Z1 ende */ );
end;$function$;
