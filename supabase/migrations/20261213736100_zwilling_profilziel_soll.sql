-- =============================================================================
-- 20261213736100 · ZWILLING — LE SOLL DES OBJECTIFS DE PROFIL (ch. 11), RÉGLÉ SUR LA PAGE REGLER
-- (Z1 · HF1, 13.12.2026 ; tableau C, ligne 13 ; clé client zwilling:regler_eine_seite_1213).
--
-- Le relevé : « Soll fixé sur la page Regler, par boucle » était partiel — les objectifs de profil (ch. 11) restaient
-- en « Startwert Kap. 11 » sans saisie possible. Ici : leur Soll = le nombre de cas encore ouverts que la Leitung admet
-- (0 = la valeur de départ du ch. 11 : aucun cas ouvert).
-- ADDITIF : une table neuve (RLS armée, aucun accès direct), deux fonctions neuves. Aucune table existante modifiée,
-- aucune donnée de paie lue. Rien n'est jamais effacé : « zurück zum Startwert » pose aktiv = false.
-- Gardes d'hier réutilisées : zwilling_regler_garde (bureau + clé du Regler, sinon 55000), zwilling_regler_leitung
-- (Geschäftsführung ou Administrator, sinon 42501). Chaque geste s'inscrit dans zwilling_regler_verlauf (art 'soll').
-- Dépend de 20261213090000 (Regler).
-- =============================================================================

create table if not exists public.zwilling_profilziel_soll (
  profil        text not null check (profil ~ '^[a-z_]{2,30}$'),
  ziel          text not null check (ziel ~ '^[a-z0-9_]{2,40}$'),
  wert          int  not null check (wert between 0 and 999),
  aktiv         boolean not null default true,
  geaendert_am  timestamptz not null default now(),
  geaendert_von uuid,
  primary key (profil, ziel)
);
comment on table public.zwilling_profilziel_soll is
  'Z1 (13.12.2026) : le Soll d''un objectif de profil (ch. 11) — cas ouverts admis — réglé par la Leitung. Nur über RPC. Nie löschen.';
alter table public.zwilling_profilziel_soll enable row level security;
revoke all on table public.zwilling_profilziel_soll from public, anon, authenticated;

-- lire : les Soll actifs, et si l'appelant peut les régler
create or replace function public.zwilling_profilziel_soll_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
begin
  ich := public.zwilling_regler_garde();
  return jsonb_build_object(
    'soll', coalesce((select jsonb_agg(jsonb_build_object('profil', s.profil, 'ziel', s.ziel, 'wert', s.wert, 'stand', s.geaendert_am)
              order by s.profil, s.ziel) from public.zwilling_profilziel_soll s where s.aktiv), '[]'::jsonb),
    'darf_regeln', public.zwilling_regler_leitung(ich) is not null);
end;
$$;
revoke all on function public.zwilling_profilziel_soll_lesen() from public, anon;
grant execute on function public.zwilling_profilziel_soll_lesen() to authenticated, service_role;

-- régler : p_wert 0–999 (cas ouverts admis) ; null = retour à la valeur de départ du ch. 11 (aktiv = false)
create or replace function public.zwilling_profilziel_soll_setzen(p_profil text, p_ziel text, p_wert int default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_wer text;
  v_alt int;
begin
  ich := public.zwilling_regler_garde();
  v_wer := public.zwilling_regler_leitung(ich);
  if v_wer is null then raise exception 'Nur Geschäftsführung oder Administrator' using errcode = '42501'; end if;
  if coalesce(p_profil, '') !~ '^[a-z_]{2,30}$' or coalesce(p_ziel, '') !~ '^[a-z0-9_]{2,40}$'
     or (p_wert is not null and (p_wert < 0 or p_wert > 999)) then
    raise exception 'Ungültiges Soll' using errcode = '22023';
  end if;
  select s.wert into v_alt from public.zwilling_profilziel_soll s where s.profil = p_profil and s.ziel = p_ziel and s.aktiv;
  if p_wert is null then
    update public.zwilling_profilziel_soll set aktiv = false, geaendert_am = now(), geaendert_von = ich
     where profil = p_profil and ziel = p_ziel;
  else
    insert into public.zwilling_profilziel_soll (profil, ziel, wert, aktiv, geaendert_am, geaendert_von)
    values (p_profil, p_ziel, p_wert, true, now(), ich)
    on conflict (profil, ziel) do update set wert = excluded.wert, aktiv = true, geaendert_am = excluded.geaendert_am,
      geaendert_von = excluded.geaendert_von;
  end if;
  insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
  values ('soll', 'profilziel:' || p_profil || ':' || p_ziel, case when v_alt is not null then jsonb_build_object('wert', v_alt) end,
          case when p_wert is not null then jsonb_build_object('wert', p_wert) end, null, ich, v_wer);
  return jsonb_build_object('profil', p_profil, 'ziel', p_ziel, 'wert', p_wert, 'vorher', v_alt);
end;
$$;
revoke all on function public.zwilling_profilziel_soll_setzen(text, text, int) from public, anon;
grant execute on function public.zwilling_profilziel_soll_setzen(text, text, int) to authenticated, service_role;

-- la classe de la table, dans sa propre migration (règle T38/R16 ; audit t6 Q7q) : 'system', comme zwilling_soll et
-- zwilling_regler_soll — une Einstellung de la Leitung, jamais effacée par werksreset.
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('zwilling_profilziel_soll', 'system', 'Zwilling (13.12) : Soll eines Profilziels (Kap. 11), von der Leitung gesetzt. Einstellung, nie gelöscht.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;
