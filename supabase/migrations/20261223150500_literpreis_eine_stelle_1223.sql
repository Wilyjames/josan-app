-- =============================================================================
-- 20261223150500 · C2-EINSTELLEN W8 (23.12.2026, compte 2) — UN SEUL PRIX DU LITRE.
-- ÉCRITE SEULEMENT : COORD2 la pose.
-- CONSTAT : le prix du litre existe deux fois. Les écrans calculent avec les Stammdaten (champ preis) ; la porte serveur des Anfragen
--   (20261024150000) lit app_config.kraftstoff_preis_eur_l, resté au prix de départ. Le même trajet donnait deux montants.
-- CE QU'ELLE FAIT : les Stammdaten décident, seules. Chaque fois que leur prix change, app_config suit ; la migration rattrape une fois.
--   Prix absent, nul, illisible ou hors de 0,50 à 10 € : app_config ne bouge pas. L'enregistrement des Stammdaten n'échoue jamais à cause d'elle.
--   Aucune Anfrage déjà enregistrée n'est recalculée. Aucune porte existante réécrite.
-- CLÉ : aucune (une correction, pas un comportement nouveau). INVERSE : supabase/rollback/20261223150500_literpreis_eine_stelle_1223_inverse.sql.
--   L'inverse enlève le suivi ; le prix copié reste, l'ancien est dans event_log. Rejouable.
-- CONTRÔLE (true ; null si les Stammdaten n'ont pas de prix) :
--   select public.literpreis_aus_stammdaten(s.value::text) = (select (c.value #>> '{}')::numeric from public.app_config c where c.key = 'kraftstoff_preis_eur_l')
--     from public.app_state s where s.key = 'app:stammdaten';
-- BANC : src/__tests__/c2-einstellen-1223/standardwerte-pglite.test.js
-- =============================================================================
create or replace function public.literpreis_aus_stammdaten(p_value text)
returns numeric language plpgsql immutable set search_path = '' as $$
declare v numeric;
begin
  v := replace(p_value::jsonb ->> 'preis', ',', '.')::numeric;
  return case when v between 0.5 and 10 then v end;
exception when others then return null;
end;
$$;

create or replace function public.tg_literpreis_1223()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v numeric;
begin
  v := public.literpreis_aus_stammdaten(new.value::text);
  if v is not null then
    insert into public.app_config as c (key, value) values ('kraftstoff_preis_eur_l', to_jsonb(v))
    on conflict (key) do update set value = excluded.value where c.value is distinct from excluded.value;
  end if;
  return null;
exception when others then
  raise warning 'literpreis_1223: %', sqlerrm;
  return null;
end;
$$;
revoke all on function public.literpreis_aus_stammdaten(text) from public, anon, authenticated;
revoke all on function public.tg_literpreis_1223() from public, anon, authenticated;

drop trigger if exists trg_97_literpreis_1223 on public.app_state;
create trigger trg_97_literpreis_1223 after insert or update of value on public.app_state
  for each row when (new.key = 'app:stammdaten') execute function public.tg_literpreis_1223();

insert into public.app_config as c (key, value)
select 'kraftstoff_preis_eur_l', to_jsonb(x.v)
  from (select public.literpreis_aus_stammdaten(s.value::text) v from public.app_state s where s.key = 'app:stammdaten') x
 where x.v is not null
on conflict (key) do update set value = excluded.value where c.value is distinct from excluded.value;
