-- ============================================================
--  10.11.2026 · KOMM-12 · lot ⑧ — ÉPINGLER UN CHAT ET FAVORITEN, POUR MOI SEUL (Team, côté Dispo)
--  (Wilfrid : « Dispo : … épingler un chat » ; « épingler / Favoriten »). Numéro réservé par A (20261109112300) ;
--  projet accepté par A le 10.11 (3 chats épinglés au plus ; « Erledigt » = « Archiviert » de 112000, rien de plus ici).
--  ADDITIF SEULEMENT, même modèle que 20261109112000 (team_chat_archiv), dont il réutilise team_chat_zeile_gueltig :
--   ① une table neuve team_chat_merker { profil, zeile, angeheftet_am, favorit_seit, geaendert_am } : UNE ligne par
--      (personne, conversation). Épingler / mettre en favori pose l'heure ; « lösen » la remet à null — la ligne reste,
--      jamais de DELETE. Aucun message touché : seule MA liste change.
--   ② team_chat_merker_setzen(p_zeile, p_art, p_an) — la seule porte écrivante : MA ligne seulement (auth.uid()), compte
--      Dispo actif (team_dispo_konto) sinon 42501 ; p_art 'anheften' | 'favorit', ligne bien formée, sinon 22023 ;
--      au plus 3 chats épinglés par personne (comme WhatsApp) → 22023 ; rejouer le même geste ne change rien.
--   ③ team_chat_merker_lesen() — mes marques, lecture seule ; pas Dispo → tableau vide.
--  RLS active, AUCUN droit direct sur la table. Rien d'existant n'est modifié, aucun droit retiré. Jamais anon.
-- ============================================================

create table if not exists public.team_chat_merker (
  profil        uuid        not null references public.profiles (id),
  zeile         text        not null check (char_length(zeile) between 1 and 220),
  angeheftet_am timestamptz,
  favorit_seit  timestamptz,
  geaendert_am  timestamptz not null default now(),
  primary key (profil, zeile)
);
alter table public.team_chat_merker enable row level security;
revoke all on table public.team_chat_merker from public, anon, authenticated;
grant all on table public.team_chat_merker to service_role;

comment on table public.team_chat_merker is
  'KOMM-12 (10.11.2026) : conversations de Team épinglées en tête de liste et favorites, PAR PERSONNE (Dispo). Null = pas de marque. Aucune ligne n''est jamais retirée.';

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('team_chat_merker', 'betrieb',
   'KOMM-12 (10.11.2026) : les conversations de Team qu''un membre de la Disposition a épinglées ou mises en favori, pour lui seul. '
   'Réglage personnel du quotidien, sans effet sur la paie ni sur le plan ; aucun message n''y est stocké.',
   null, 1)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- ② Épingler / mettre en favori (true) ou l'enlever (false). Rend { zeile, angeheftet, favorit }.
create or replace function public.team_chat_merker_setzen(p_zeile text, p_art text, p_an boolean)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich  uuid := auth.uid();
  z    text := btrim(coalesce(p_zeile, ''));
  art  text := btrim(coalesce(p_art, ''));
  an   boolean := coalesce(p_an, false);
  vor  record;
  zahl int;
begin
  if ich is null or not public.team_dispo_konto(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if art not in ('anheften', 'favorit') then raise exception 'Unbekannte Markierung' using errcode = '22023'; end if;
  if not public.team_chat_zeile_gueltig(z) then raise exception 'Unbekannter Chat' using errcode = '22023'; end if;

  insert into public.team_chat_merker (profil, zeile) values (ich, z) on conflict (profil, zeile) do nothing;
  select m.angeheftet_am, m.favorit_seit into vor from public.team_chat_merker m where m.profil = ich and m.zeile = z for update;

  if art = 'anheften' then
    if an and vor.angeheftet_am is null then
      -- les épinglés de MA liste, sous verrou de ma ligne : deux gestes en vol ne passent pas la borne ensemble
      perform 1 from public.team_chat_merker m where m.profil = ich for update;
      select count(*) into zahl from public.team_chat_merker m where m.profil = ich and m.angeheftet_am is not null;
      if zahl >= 3 then raise exception 'Höchstens 3 angeheftete Chats' using errcode = '22023'; end if;
      update public.team_chat_merker m set angeheftet_am = now(), geaendert_am = now() where m.profil = ich and m.zeile = z;
    elsif not an and vor.angeheftet_am is not null then
      update public.team_chat_merker m set angeheftet_am = null, geaendert_am = now() where m.profil = ich and m.zeile = z;
    end if;
  else
    if an and vor.favorit_seit is null then
      update public.team_chat_merker m set favorit_seit = now(), geaendert_am = now() where m.profil = ich and m.zeile = z;
    elsif not an and vor.favorit_seit is not null then
      update public.team_chat_merker m set favorit_seit = null, geaendert_am = now() where m.profil = ich and m.zeile = z;
    end if;
  end if;

  return (select jsonb_build_object('zeile', m.zeile, 'angeheftet', m.angeheftet_am is not null, 'favorit', m.favorit_seit is not null)
            from public.team_chat_merker m where m.profil = ich and m.zeile = z);
end $$;
revoke all on function public.team_chat_merker_setzen(text, text, boolean) from public, anon;
grant execute on function public.team_chat_merker_setzen(text, text, boolean) to authenticated, service_role;

-- ③ Mes marques : [ { zeile, angeheftet_am, favorit } ] (épinglés d'abord, le plus récent en tête).
create or replace function public.team_chat_merker_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
begin
  if ich is null or not public.team_dispo_konto(ich) then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('zeile', m.zeile, 'angeheftet_am', m.angeheftet_am, 'favorit', m.favorit_seit is not null)
                                    order by m.angeheftet_am desc nulls last, m.zeile)
                     from public.team_chat_merker m
                    where m.profil = ich and (m.angeheftet_am is not null or m.favorit_seit is not null)), '[]'::jsonb);
end $$;
revoke all on function public.team_chat_merker_lesen() from public, anon;
grant execute on function public.team_chat_merker_lesen() to authenticated, service_role;
