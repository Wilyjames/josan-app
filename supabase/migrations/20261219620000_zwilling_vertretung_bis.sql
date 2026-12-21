-- ============================================================
--  V2-SELBST · A56 (19.12.2026) — §11 n° 30 « retrait de la vue mesuré à la fin réelle de la suppléance »
--  (AUDIT-11 l. 59, AUDIT-FINAL-V2 l. 288). La lecture de Mein Zwilling (ich_vertrete) ne donne que le jour : l'écran
--  fixait la fin à 24 Uhr. Ce fichier : UNE fonction NEUVE, en LECTURE SEULE, sans table, sans garde élargie :
--  zwilling_vertretung_bis_lesen() → [{ profil, durch, datum, bis }] pour les suppléances que JE tiens aujourd'hui
--  (zwilling_vertreten_von, la même règle que ich_vertrete), où `bis` = le premier jour, à partir de demain, où le profil
--  couvert n'est plus absent (zwilling_profil_abwesend, la même règle que la Vertretung) ; null = encore absent dans
--  62 jours (« offen »). Aucun nom de personne, aucun motif d'absence, aucune donnée de paie : des profils et des dates.
--  Garde : un compte du bureau (zwilling_konto_profile non vide), sinon 42501 « Nur für das Büro » — comme la lecture
--  de Mein Zwilling. Rien n'est écrit. Client : derrière une clé AUS (rien n'est lu sans elle).
--  Inverse : supabase/rollback/20261219620000_zwilling_vertretung_bis_inverse.sql.
-- ============================================================

create or replace function public.zwilling_vertretung_bis_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid := auth.uid();
  v_tag date;
begin
  if ich is null or cardinality(public.zwilling_konto_profile(ich)) = 0 then
    raise exception 'Nur für das Büro' using errcode = '42501';
  end if;
  v_tag := (now() at time zone 'Europe/Berlin')::date;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
             'profil', e ->> 'profil', 'durch', e ->> 'durch', 'datum', v_tag,
             'bis', (select min(g.d)::date from generate_series(v_tag + 1, v_tag + 62, interval '1 day') g(d)
                      where not public.zwilling_profil_abwesend(e ->> 'profil', g.d::date)))
           order by e ->> 'profil')
      from jsonb_array_elements(public.zwilling_vertreten_von(ich, v_tag)) e), '[]'::jsonb);
end;
$$;
comment on function public.zwilling_vertretung_bis_lesen() is
  'A56 19.12.2026 : pour mes suppléances du jour, la fin réelle (premier jour où le profil couvert est de nouveau là ; null = > 62 jours). Lecture seule.';
revoke all on function public.zwilling_vertretung_bis_lesen() from public, anon;
grant execute on function public.zwilling_vertretung_bis_lesen() to authenticated, service_role;
