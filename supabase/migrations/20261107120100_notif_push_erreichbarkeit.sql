-- ============================================================================
--  20261107120100_notif_push_erreichbarkeit.sql — LAUF 4, lot notif-bout-en-bout (D1)
--  ÉCRITE, JAMAIS POSÉE (pose = coordination).
--
--  LA DISPO VOIT QUI LE PUSH N'ATTEINT PAS. Prod, 06.11 (Q3, comptages) :
--  1 464 avis sur 7 jours ne partent pas au téléphone, faute d'appareil
--  relié ; 9 appareils pour toute la maison. La Dispo envoyait un plan en
--  croyant l'homme prévenu.
--
--  push_erreichbarkeit() — LECTURE SEULE, droit `plan.select` ou `plan.write`
--  (celui qui voit déjà le plan et ses noms ; même porte que plan_wochen_lesen). Pour chaque salarié actif (aktiv, non
--  supprimé, pas encore sorti) :
--    · ohne_konto  : aucun profil actif → ses cloches vont à la Verwaltung
--                    (glocke_senden), aucun téléphone possible ;
--    · ohne_geraet : un profil, aucun abonnement push valable (absent, ou
--                    marqué abgelehnt_am par push-dispatch) ;
--    · verbunden   : au moins un abonnement valable (compté, non nommé).
--  Ne sortent que la clé du salarié (ma) et son nom. Jamais une adresse
--  d'appareil, une clé, un navigateur ou un e-mail.
--  Retour : drop function public.push_erreichbarkeit();
--  Banc : src/__tests__/notif-bout-en-bout/d1-telefon-nicht-verbunden-pglite.test.js
-- ============================================================================

create or replace function public.push_erreichbarkeit()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_aus jsonb;
begin
  if auth.uid() is null then
    raise exception 'Nicht angemeldet' using errcode = '28000';
  end if;
  if not (public.authorize('plan.select') or public.authorize('plan.write')) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;

  with ma as (
    select m.id, m.source_key, m.name
      from public.mitarbeiter m
     where m.deleted_at is null
       and m.aktiv
       and (m.austritt is null or m.austritt >= current_date)
  ), stand as (
    select ma.source_key, ma.name,
           exists (select 1 from public.profiles p
                    where p.aktiv and p.role = 'mitarbeiter'
                      and (p.mitarbeiter_uuid = ma.id
                           or (nullif(p.mitarbeiter_id, '') is not null and p.mitarbeiter_id = ma.source_key))) as konto,
           exists (select 1 from public.profiles p
                     join public.push_subscriptions s on s.profile_id = p.id and s.abgelehnt_am is null
                    where p.aktiv and p.role = 'mitarbeiter'
                      and (p.mitarbeiter_uuid = ma.id
                           or (nullif(p.mitarbeiter_id, '') is not null and p.mitarbeiter_id = ma.source_key))) as geraet
      from ma
  )
  select jsonb_build_object(
           'aktiv', count(*),
           'verbunden', count(*) filter (where geraet),
           'ohne_geraet', coalesce(jsonb_agg(jsonb_build_object('ma', source_key, 'name', name) order by name)
                                     filter (where konto and not geraet), '[]'::jsonb),
           'ohne_konto', coalesce(jsonb_agg(jsonb_build_object('ma', source_key, 'name', name) order by name)
                                    filter (where not konto), '[]'::jsonb))
    into v_aus
    from stand;
  return v_aus;
end $$;

revoke execute on function public.push_erreichbarkeit() from public, anon;
grant execute on function public.push_erreichbarkeit() to authenticated, service_role;
comment on function public.push_erreichbarkeit() is
  'notif-bout-en-bout D1 (06.11.2026) : wer den Push nicht erhält — je aktivem Mitarbeiter ohne Konto / ohne verbundenes Gerät (Schlüssel und Name), Anzahl verbunden. Lesend, Recht plan.select oder plan.write. Nie Endpoint, Schlüssel, Browser oder E-Mail.';
