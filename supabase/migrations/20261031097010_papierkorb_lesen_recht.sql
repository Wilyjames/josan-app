-- =============================================================================
-- K3-FIX-BEISEITE · 29.10.2026 — PAPIERKORB LESEN : EIN RECHT STATT EINER ROLLE.
-- =============================================================================
-- Koordinator #36 6493013719 (A5), Rechte-Regel ③ des Inhabers : « tout doit
-- être flexible ». papierkorb_darf_lesen (20261030270000) band die Lesung der
-- Domäne dokumente an die ROLLE : 'verwaltung' = any(aktuelle_rollen()). Das
-- wird ein NEUES Recht, 'sonder.papierkorb_lesen' ; der Rest der Regel bleibt
-- (sonder.vollzugriff liest alles ; dokumente zusätzlich nur mit
-- schreiben.dateien).
--
-- RECHTE-REGEL DES INHABERS (#20 6491613069) :
--   · neues Recht : Katalog + Standard-Zeilen (verwaltung ; administrator hat
--     jedes Recht, Bank w4-rechte-einheit ⑦). Heute liest also genau, wer
--     vorher las — niemand gewinnt, niemand verliert.
--   · kein bestehendes Recht wird vergeben, entzogen oder zurückgesetzt.
--   · die Standard-Zeilen fallen NUR im ersten Lauf : solange
--     papierkorb_darf_lesen noch die alte Rollenbindung trägt (die Funktion
--     wird erst DANACH ersetzt). Ein zweiter Lauf legt nichts wieder an, was
--     der Inhaber inzwischen entzogen hat.
--   · der Katalog-Eintrag steht auch im W4-Saat-Block (generiert :
--     scripts/w4/rechte-saat.mjs --schreiben ; SERVER_VORHANDEN, dort ohne
--     Zeilen) — daher hängen die Zeilen hier nicht am Katalog-Insert.
--
-- Rejouable : Katalog on conflict do nothing, Zeilen nur im ersten Lauf,
-- create or replace function.
-- ROLLBACK :
--   die Funktion papierkorb_darf_lesen aus 20261030270000 (Zeilen 108-121) erneut einspielen ;
--   delete from public.role_permissions where permission = 'sonder.papierkorb_lesen';
--   delete from public.rechte_katalog where recht = 'sonder.papierkorb_lesen';
-- =============================================================================

insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
  ('sonder.papierkorb_lesen', 'sonder', 'Personal & Kosten', 'Papierkorb: gelöschte Dokumente sehen',
   'Sieht im Papierkorb die gelöschten Dokumente (braucht zusätzlich das Schreibrecht „Dateien“). Voller Zugriff sieht alles.',
   array['master', 'verwaltung']::text[], array['master']::text[])
on conflict (recht) do nothing;

insert into public.role_permissions (rolle, permission)
select r.rolle::public.rolle, 'sonder.papierkorb_lesen'
from (values ('administrator'), ('verwaltung')) as r(rolle)
where not exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                  where n.nspname = 'public' and p.proname = 'papierkorb_darf_lesen'
                    and p.prosrc like '%sonder.papierkorb_lesen%')
on conflict do nothing;   -- nur gegen die schon vorhandene Administrator-Zeile ; im zweiten Lauf fällt hier gar nichts (Wächter oben)

create or replace function public.papierkorb_darf_lesen(p_domaene text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.authorize('sonder.vollzugriff')
      or (p_domaene = 'dokumente'
          and public.authorize('sonder.papierkorb_lesen')
          and public.authorize('schreiben.dateien'));
$$;
revoke all on function public.papierkorb_darf_lesen(text) from public, anon;
grant execute on function public.papierkorb_darf_lesen(text) to authenticated, service_role;
