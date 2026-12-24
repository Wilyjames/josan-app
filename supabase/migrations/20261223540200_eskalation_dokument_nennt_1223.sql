-- =============================================================================
-- 20261223540200 · A5 (23.12.2026) — « Eskalation: Dokument läuft ab » DIT QUI ET QUEL DOCUMENT.
-- CONSTAT : la cloche d'escalade (erinnerungen_verarbeiten) ne nommait ni la personne ni la pièce ; Verwaltung devait chercher.
-- ICI : deux déclencheurs sur notifications, pour ce seul type (eskalation_dokument_ablauf). Le texte commence par
--   « {Person} · {Nachweis} — bis TT.MM.JJJJ. », la forme de la cloche « Dokument läuft ab » (verwaltung/repository.js), puis le texte d'hier.
-- LES DROITS RESTENT TELS QU'ILS SONT (Chef). glocke_meldungen n'est PAS touchée : chaque profil lit les mêmes cloches qu'hier.
-- QUI voit le nom : la cloche d'un destinataire qui voit déjà cette pièce dans l'écran Nachweise (ansicht.dokumente ET dokumente.select).
--   Le bureau lit toutes les cloches ; il lit donc aussi celle-ci, avec le nom qu'il lit déjà aujourd'hui dans « Dokument läuft ab ».
-- PIÈCE MÉDICALE, ou d'un type que le bureau ne connaît pas comme non médical : la cloche d'hier, au caractère près, pour tous.
--   La nommer obligerait à la cacher aux autres profils (le masque médical en place), qui la lisent aujourd'hui sans nom.
-- CLÉ de la cloche nommée : « dok-ablauf:<pièce>:… », comme « Dokument läuft ab » : le masque médical la couvre si le type devient médical.
-- DEUX DÉCLENCHEURS : trg_00 note la pièce avant que signale_v2 (trg_01) ne recopie la cloche pour un autre profil, sans sa
--   référence ; trg_02 juge CHAQUE destinataire à part et retire la note.
-- Destinataires, moments, priorités : inchangés. Les cloches déjà parties ne sont pas réécrites. Aucune donnée du métier. Sans clé. REJOUABLE.
-- INVERSE : supabase/rollback/20261223540200_eskalation_dokument_nennt_1223_inverse.sql
-- CONTRÔLE (attendu : 2) : select count(*) from pg_trigger where tgname in ('trg_00_eskalation_dok_merken', 'trg_02_eskalation_dok_nennen');
-- BANC : src/__tests__/a5-mitteilungen/eskalation-dokument-nennt-pglite.test.js
-- =============================================================================

/* Le début de la phrase pour CE destinataire, et la clé de la pièce ; aucune ligne : il ne la voit pas aujourd'hui. */
create or replace function public.eskalation_dokument_sache_1223(p_dok uuid, p_profil uuid)
returns table (satz text, schluessel text)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select concat_ws(' · ', nullif(btrim(m.name), ''), nullif(btrim(t.name), '')) || coalesce(' — bis ' || to_char(d.ablauf_am, 'DD.MM.YYYY'), '') || '.',
         'dok-ablauf:' || replace(coalesce(nullif(d.source_key, ''), d.id::text), ':', '_') || ':' || coalesce(d.ablauf_am::text, '')
    from public.ma_dokumente d
    join public.dokument_typen t on t.id = d.typ_id
    join public.mitarbeiter m on m.id = d.mitarbeiter_id
   where d.id = p_dok and d.deleted_at is null
     and public.hat_recht_fuer(p_profil, 'ansicht.dokumente')
     and public.hat_recht_fuer(p_profil, 'dokumente.select')
     and not public.dokument_ist_medizinisch(d.typ_id)
     and coalesce(nullif(t.source_key, ''), t.id::text) = any (coalesce(public.app_state_verwaltung_frei_typen(
           (select a.value::jsonb from public.app_state a where a.key = 'state:verwaltung')), '{}'));
$$;
revoke all on function public.eskalation_dokument_sache_1223(uuid, uuid) from public, anon, authenticated;
grant execute on function public.eskalation_dokument_sache_1223(uuid, uuid) to service_role;
comment on function public.eskalation_dokument_sache_1223(uuid, uuid) is
  'A5 23.12.2026 : Person und Nachweis für die Glocke eskalation_dokument_ablauf, nur für ein Konto, das diesen Nachweis schon sieht; nie ein medizinischer.';

create or replace function public.eskalation_dok_merken_1223()
returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
begin
  new.daten := coalesce(new.daten, '{}'::jsonb) || jsonb_build_object('esk_dok', new.ref_id);
  return new;
end $$;
revoke all on function public.eskalation_dok_merken_1223() from public, anon, authenticated;

create or replace function public.eskalation_dok_nennen_1223()
returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_dok uuid := (new.daten ->> 'esk_dok')::uuid;
  v_satz text;
  v_schl text;
begin
  new.daten := nullif(new.daten - 'esk_dok', '{}'::jsonb);
  begin   -- une cloche ne tombe jamais à cause de son texte : au pire, celui d'hier
    select s.satz, s.schluessel into v_satz, v_schl from public.eskalation_dokument_sache_1223(v_dok, new.empfaenger_id) s;
  exception when others then v_satz := null;
  end;
  if v_satz is null then return new; end if;
  new.text := concat_ws(' ', v_satz, new.text);
  new.quelle_id := left(v_schl || ':esk-' || coalesce(new.quelle_id, new.id::text), 200);
  -- benachrichtige_profil compare le texte d'hier : la même cloche, encore non lue, ne sonne pas deux fois
  if new.ref_id is not null and exists (select 1 from public.notifications x
       where x.empfaenger_id = new.empfaenger_id and x.typ = new.typ and x.ref_id = new.ref_id and x.titel is not distinct from new.titel
         and x.text = new.text and x.gelesen_am is null and x.zurueckgezogen_am is null) then
    return null;
  end if;
  return new;
end $$;
revoke all on function public.eskalation_dok_nennen_1223() from public, anon, authenticated;

drop trigger if exists trg_00_eskalation_dok_merken on public.notifications;
create trigger trg_00_eskalation_dok_merken before insert on public.notifications
  for each row when (new.typ = 'eskalation_dokument_ablauf' and new.ref_tabelle = 'ma_dokumente' and new.ref_id is not null)
  execute function public.eskalation_dok_merken_1223();
drop trigger if exists trg_02_eskalation_dok_nennen on public.notifications;
create trigger trg_02_eskalation_dok_nennen before insert on public.notifications
  for each row when (new.typ = 'eskalation_dokument_ablauf' and new.daten ? 'esk_dok')
  execute function public.eskalation_dok_nennen_1223();
