-- ============================================================
--  27.11.2026 · Tagesbericht : un jour SCHULUNG est « saisi » côté serveur, comme Urlaub, Krank et Frei.
--
--  POURQUOI : le lot train11 (client, STATUS_ERFASST_OHNE_TEXT) compte déjà Schulung « saisi sans texte » (Kennzahlen,
--  Kalender, Cockpit). Le serveur, lui, ne comptait que urlaub / krank / frei dans public.tagesbericht_tag_erfasst :
--  un jour Schulung sans texte restait « offen » pour les rappels (Erinnerung), le Stand et tagesbericht_soll_tage.
--
--  CE QUE FAIT CETTE MIGRATION (rien d'autre) : redéfinit public.tagesbericht_tag_erfasst(uuid) — la dernière définition
--  est celle de 20261126100000 (⑥ Kompakt) — en ajoutant 'schulung' à la liste des statuts saisis sans texte. Tout le
--  reste du corps est identique à l'octet (Aufgaben, Geplant du jour), mêmes droits (service_role seul),
--  SECURITY DEFINER, search_path ''.
--  LES RAPPELS (vérifié, 27.11) : tagesbericht_stand (offen, letzter_tag), tagesbericht_erinnern (« nicht offen ») et
--  tagesbericht_soll_tage passent TOUS par tagesbericht_tag_erfasst — aucune fonction de rappel n'a sa propre liste en
--  dur, aucune autre fonction n'est donc redéfinie. Feiertag n'est pas dans la liste (ni côté client :
--  STATUS_ERFASST_OHNE_TEXT = urlaub, krank, frei, schulung).
--  Les autres listes « urlaub, krank, frei » du serveur disent l'ABSENCE (vertretung_aktiv de tagesbericht_lesen,
--  Vertretung, Dialog, Vorschlag), pas « saisi » : hors de cette règle.
--  Inchangés : tagesbericht_tag_schreiben (v_war_erfasst / v_nach, le marqueur « nachgetragen »), tagesbericht_team,
--  tag_json, lesen, auskunft. Aucune table, aucune donnée, aucun DELETE.
--  Paie : aucun lien. « Urlaub », « Krank », « Schulung » sont des statuts du Tagesbericht, pas la table des congés ;
--  aucune table ni fonction de Lohn, Urlaub-Daten, Abwesenheit, Zeitbefund ni Stundenzettel n'est lue ni écrite.
--  Inverse : supabase/rollback/20261127100000_tagesbericht_schulung_erfasst_inverse.sql (le corps de 20261126100000, à l'octet).
--  Banc : src/modules/tagesbericht/__tests__/schulung-erfasst-pglite.test.js
--  À appliquer à la main (staging puis prod).
-- ============================================================

-- ⓪ la garde : Kompakt (20261126100000, le Geplant du jour dans tag_erfasst) doit être posée
do $garde$
begin
  if to_regprocedure('public.tagesbericht_tag_erfasst(uuid)') is null
     or position('g.geplant' in (select p.prosrc from pg_proc p where p.oid = to_regprocedure('public.tagesbericht_tag_erfasst(uuid)'))) = 0 then
    raise exception '20261127100000 exige 20261126100000 (tagesbericht_tag_erfasst avec le Geplant du jour)' using errcode = 'P0001';
  end if;
end;
$garde$;

-- ① ---------------------------------------------------------------------------
create or replace function public.tagesbericht_tag_erfasst(p_tag_id uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  return exists (select 1 from public.tagesbericht_tage g
                  where g.id = p_tag_id
                    and (g.status in ('urlaub', 'krank', 'frei', 'schulung')
                         or exists (select 1 from public.tagesbericht_eintraege e where e.tag_id = g.id
                                     and (nullif(btrim(coalesce(e.erledigt, '')), '') is not null
                                       or nullif(btrim(coalesce(e.geplant, '')), '') is not null
                                       or nullif(btrim(coalesce(e.zielbezug, '')), '') is not null))
                         -- Kompakt (20261126100000) : le Geplant du jour seul suffit aussi
                         or nullif(btrim(coalesce(g.geplant, '')), '') is not null));
end;
$$;
revoke all on function public.tagesbericht_tag_erfasst(uuid) from public, anon, authenticated;
grant execute on function public.tagesbericht_tag_erfasst(uuid) to service_role;
