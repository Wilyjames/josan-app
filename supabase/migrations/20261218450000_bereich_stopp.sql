-- =============================================================================
-- 20261218450000 · PUPITRE 1217 · LOT 5 (fenêtre P, 18.12.2026) — le STOPP DUR par Bereich.
-- Décision de la Chefin (tranchée, relayée par la coordination) : le Stopp par domaine = Geschäftsführung seule ;
-- « un Stopp doit tout arrêter » ; « Wieder starten » rend exactement l'état d'avant, gardé côté serveur.
-- CLÉ planspiel:pupitre_stopp_1217 (read_from, AUS par défaut). Clé AUS : la table peut exister, rien n'est lu,
-- vernetzung_stufe rend exactement ce qu'elle rendait (le corps d'avant, renommé, est appelé tel quel) ; setters 55000.
--  ① public.zwilling_bereich_stopp (domaene PK, gesetzt_von, gesetzt_am, grund) — un Stopp posé = une ligne ;
--  ② vernetzung_stufe : le corps EN PLACE au moment de la pose (en prod : celui de 20261217202300_vernetzung_paie, posée
--     avant) RENOMMÉ vernetzung_stufe_basis (rien n'y change) ; la nouvelle
--     vernetzung_stufe, au premier appel (p_tiefe = 0), clé AN et Bereich stoppé → { stufe 0, quelle « stopp », wirksam 0 } ;
--     sinon elle rend vernetzung_stufe_basis(…). Le Bereich : p_domaene, sinon zwilling_ablauf_domaene de l'Ablauf.
--     Tout appel passe par là (exécuteurs V5/V6, suites V7, trous V8, autopilot_darf et zwilling_autonomie_darf sous V2) :
--     lignes Netz des pas, Katalogzeilen, lignes propres, chaînes et Selbstständigkeit sont toutes recouvertes.
--     Les lignes de réglage NE SONT PAS touchées : lever le Stopp rend exactement l'état d'avant.
--  ③ zwilling_bereich_stopp_setzen(p_domaene, p_grund) / zwilling_bereich_stopp_aufheben(p_domaene, p_grund) :
--     Geschäftsführung seule (42501), clé AN (55000), Bereich connu (22023), Lohn jamais (0A000) ; Grund facultatif (≤ 300) ;
--     chaque geste dans zwilling_regler_verlauf (art autonomie, ziel stopp:<Bereich>) ;
--  ④ zwilling_bereich_stopp_lesen() → { an, gestoppt: { Bereich: { seit, grund } }, darf } (bureau seulement).
-- Paie : le Bereich « lohn » ne se stoppe pas (il n'a rien qui tourne seul) ; aucun calcul de paie touché.
-- Limite : le moteur Netz v1 (netz_motor_stufe, Abläufe v1 hors zwilling_ablauf_domaene) lit ses propres lignes.
-- Inverse : supabase/rollback/20261218450000_bereich_stopp_inverse.sql (retire l'enveloppe et les gestes, rend le corps
-- d'avant sous son nom ; la table reste : nie löschen).
-- =============================================================================

create table if not exists public.zwilling_bereich_stopp (
  domaene     text primary key check (domaene in ('verw', 'plan', 'terrain', 'res', 'komm', 'netz', 'geld', 'ln', 'projekte', 'notation')),
  gesetzt_von uuid,
  gesetzt_am  timestamptz not null default now(),
  grund       text check (grund is null or char_length(grund) <= 300)
);
comment on table public.zwilling_bereich_stopp is 'PUPITRE 1217 LOT 5 (18.12.2026) : Stopp je Bereich (Geschäftsführung). Eine Zeile = Bereich gestoppt. Nie löschen außer durch zwilling_bereich_stopp_aufheben.';
alter table public.zwilling_bereich_stopp enable row level security;
revoke all on table public.zwilling_bereich_stopp from public, anon, authenticated;
do $stoppklasse$
begin
  if to_regclass('public.tabellen_klassen') is null then return; end if;
  insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung)
  values ('zwilling_bereich_stopp', 'system', 'PUPITRE 1217 LOT 5 (18.12) : Stopp je Bereich der Geschäftsführung; eine Zeile je gestopptem Bereich.', null, 0)
  on conflict do nothing;
end
$stoppklasse$;

create or replace function public.zwilling_bereich_stopp_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select c.value ->> 'planspiel:pupitre_stopp_1217' from public.app_config c where c.key = 'read_from'), '') = 'an';
$$;
revoke all on function public.zwilling_bereich_stopp_an() from public, anon, authenticated;
grant execute on function public.zwilling_bereich_stopp_an() to service_role;

-- ② le corps d'avant, sous un autre nom (rejouable : seulement s'il n'est pas déjà renommé)
do $umbenennen$
begin
  if to_regprocedure('public.vernetzung_stufe_basis(text, text, text, text, text, int)') is null then
    alter function public.vernetzung_stufe(text, text, text, text, text, int) rename to vernetzung_stufe_basis;
  end if;
end
$umbenennen$;
revoke all on function public.vernetzung_stufe_basis(text, text, text, text, text, int) from public, anon, authenticated;
grant execute on function public.vernetzung_stufe_basis(text, text, text, text, text, int) to service_role;

create or replace function public.vernetzung_stufe(p_ablauf text, p_schritt text default null, p_katalog_id text default null,
                                                   p_domaene text default null, p_ausgeloest_von text default null, p_tiefe int default 0)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_dom text;
begin
  if coalesce(p_tiefe, 0) = 0 and public.zwilling_bereich_stopp_an() then
    v_dom := coalesce(nullif(btrim(coalesce(p_domaene, '')), ''),
                      (select d.domaene from public.zwilling_ablauf_domaene d where d.ablauf_id = p_ablauf));
    if v_dom is not null and v_dom <> 'lohn' and exists (select 1 from public.zwilling_bereich_stopp s where s.domaene = v_dom) then
      return jsonb_build_object('stufe', 0, 'quelle', 'stopp', 'deckel', 0, 'deckel_quelle', 'stopp', 'wirksam', 0, 'ohne_einspruch', false);
    end if;
  end if;
  return public.vernetzung_stufe_basis(p_ablauf, p_schritt, p_katalog_id, p_domaene, p_ausgeloest_von, p_tiefe);
end;
$$;
comment on function public.vernetzung_stufe(text, text, text, text, text, int) is
  'VERNETZUNG : le lecteur unique du niveau. LOT 5 (18.12) : Bereich gestoppt (zwilling_bereich_stopp, clé planspiel:pupitre_stopp_1217) → 0 ; sinon vernetzung_stufe_basis.';
revoke all on function public.vernetzung_stufe(text, text, text, text, text, int) from public, anon, authenticated;
grant execute on function public.vernetzung_stufe(text, text, text, text, text, int) to service_role;

-- ③ les gestes de la Geschäftsführung
create or replace function public.zwilling_bereich_stopp_setzen(p_domaene text, p_grund text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  d text := btrim(coalesce(p_domaene, ''));
  g text := nullif(btrim(coalesce(p_grund, '')), '');
begin
  if not public.zwilling_bereich_stopp_an() then raise exception 'Stopp je Bereich ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  if public.zwilling_regler_leitung(ich) is distinct from 'chefin' then
    raise exception 'Nur die Geschäftsführung stoppt einen Bereich' using errcode = '42501';
  end if;
  if d in ('lohn', 'paie') then raise exception 'Lohn bleibt beim Menschen' using errcode = '0A000'; end if;
  if d not in ('verw', 'plan', 'terrain', 'res', 'komm', 'netz', 'geld', 'ln', 'projekte', 'notation') then raise exception 'Unbekannter Bereich' using errcode = '22023'; end if;
  if g is not null and char_length(g) > 300 then raise exception 'Grund zu lang (höchstens 300 Zeichen)' using errcode = '22023'; end if;
  if exists (select 1 from public.zwilling_bereich_stopp s where s.domaene = d) then
    return jsonb_build_object('bereich', d, 'gestoppt', true, 'neu', false);
  end if;
  insert into public.zwilling_bereich_stopp (domaene, gesetzt_von, gesetzt_am, grund) values (d, ich, now(), g);
  insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
  values ('autonomie', 'stopp:' || d, jsonb_build_object('gestoppt', false), jsonb_build_object('gestoppt', true), g, ich, 'chefin');
  return jsonb_build_object('bereich', d, 'gestoppt', true, 'neu', true);
end;
$$;
revoke all on function public.zwilling_bereich_stopp_setzen(text, text) from public, anon;
grant execute on function public.zwilling_bereich_stopp_setzen(text, text) to authenticated, service_role;

create or replace function public.zwilling_bereich_stopp_aufheben(p_domaene text, p_grund text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  d text := btrim(coalesce(p_domaene, ''));
  g text := nullif(btrim(coalesce(p_grund, '')), '');
  v_n int;
begin
  if not public.zwilling_bereich_stopp_an() then raise exception 'Stopp je Bereich ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  if public.zwilling_regler_leitung(ich) is distinct from 'chefin' then
    raise exception 'Nur die Geschäftsführung startet einen Bereich wieder' using errcode = '42501';
  end if;
  if d in ('lohn', 'paie') then raise exception 'Lohn bleibt beim Menschen' using errcode = '0A000'; end if;
  if d not in ('verw', 'plan', 'terrain', 'res', 'komm', 'netz', 'geld', 'ln', 'projekte', 'notation') then raise exception 'Unbekannter Bereich' using errcode = '22023'; end if;
  if g is not null and char_length(g) > 300 then raise exception 'Grund zu lang (höchstens 300 Zeichen)' using errcode = '22023'; end if;
  delete from public.zwilling_bereich_stopp s where s.domaene = d;
  get diagnostics v_n = row_count;
  if v_n > 0 then
    insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
    values ('autonomie', 'stopp:' || d, jsonb_build_object('gestoppt', true), jsonb_build_object('gestoppt', false), g, ich, 'chefin');
  end if;
  return jsonb_build_object('bereich', d, 'gestoppt', false, 'neu', v_n > 0);
end;
$$;
revoke all on function public.zwilling_bereich_stopp_aufheben(text, text) from public, anon;
grant execute on function public.zwilling_bereich_stopp_aufheben(text, text) to authenticated, service_role;

-- ④ la lecture (bureau)
create or replace function public.zwilling_bereich_stopp_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
begin
  if not public.zwilling_bereich_stopp_an() then raise exception 'Stopp je Bereich ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  return jsonb_build_object(
    'an', true,
    'gestoppt', coalesce((select jsonb_object_agg(s.domaene, jsonb_build_object('seit', s.gesetzt_am, 'grund', s.grund)) from public.zwilling_bereich_stopp s), '{}'::jsonb),
    'darf', coalesce(public.zwilling_regler_leitung(ich) = 'chefin', false));
end;
$$;
revoke all on function public.zwilling_bereich_stopp_lesen() from public, anon;
grant execute on function public.zwilling_bereich_stopp_lesen() to authenticated, service_role;
