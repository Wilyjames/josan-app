-- INVERSE de 20261217200400 (FIX-PROFILS lot 5). Aucun DELETE.
-- ① zwilling_konto_abwesend et tagesbericht_abwesend_am rendues à leur corps d'hier (20261213110000, 20261125200000, à l'octet).
-- ② chaque lien noté au journal et encore inchangé (même fiche) est remis à vide ; le journal reste, pour la trace.
-- ③ les fonctions de la migration sont retirées.
create or replace function public.zwilling_konto_abwesend(p_uid uuid, p_tag date)
returns boolean language plpgsql stable security definer set search_path = '' as $$
begin
  if to_regclass('public.tagesbericht_fenster') is not null
     and exists (select 1 from public.tagesbericht_fenster f
                  where f.profil_id = p_uid and f.archiviert_am is null
                    and f.von <= p_tag and (f.bis is null or f.bis >= p_tag)) then
    return true;
  end if;
  if public.zwilling_ueberall_an() then
    return exists (select 1 from public.zwilling_abwesenheit_zeitraeume() z
                    where z.konto = p_uid and z.von <= p_tag and z.bis >= p_tag);
  end if;
  return false;
end;
$$;

-- C8 17.12 : posée seulement si la fonction d'hier existe (prod : oui ; un monde de banc sans le Tagesbericht : rien à remplacer)
do $g$ begin
  if to_regprocedure('public.tagesbericht_abwesend_am(uuid, date)') is not null then
    execute $def$
create or replace function public.tagesbericht_abwesend_am(p_profil uuid, p_datum date)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select p_profil is null or p_datum is null
      or not exists (select 1 from public.profiles p where p.id = p_profil and coalesce(p.aktiv, true))
      or exists (select 1 from public.tagesbericht_fenster w
                  where w.profil_id = p_profil and w.archiviert_am is null
                    and w.von <= p_datum and (w.bis is null or w.bis >= p_datum))
      or exists (select 1 from public.tagesbericht_tage g
                  where g.profil_id = p_profil and g.datum = p_datum and g.archiviert_am is null
                    and g.status in ('urlaub', 'krank', 'frei'));
$$;
$def$;
  end if;
end $g$;

do $inv$
begin
  if to_regclass('public.fix_fiche_link_journal') is not null then
    update public.profiles p set mitarbeiter_uuid = null
      from public.fix_fiche_link_journal j
     where j.profil = p.id and p.mitarbeiter_uuid = j.mitarbeiter_uuid;
  end if;
end
$inv$;
drop function if exists public.buero_fiche_vorschlag_anwenden();
drop function if exists public.buero_fiche_vorschlag();
drop function if exists public.buero_fiche_kandidaten();
drop function if exists public.buero_abwesend_am(uuid, date);
drop function if exists public.fix_eine_abwesenheit_1217_an();
