-- =============================================================================
-- 20261224013200_fakt_katalogzeile_1224 · JUMEAU-2 (24.12.2026, COORD 15:39Z : « les 83 faits sans katalog_id retrouvent leur ligne du catalogue »).
-- CONSTAT (production, comptes seuls) : 83 faits ouverts sans ligne : assistent/ln_fehlt 42, ereignis/planaenderung 13, ereignis/schicht_offen 10,
--  ereignis/aufnahme 6, kompass/stunden_ohne_lv 5, ereignis/frist_droht 4, kompass/ln_zeitbefund_offen 3. Le bureau y lisait « Offener Punkt ohne Katalogzeile ».
-- CAUSE : les portes qui les écrivent (zwilling_ereignis_melden, v2_ereignisse_r10_ticken, zwilling_vorwarnung_melden, le client pour les autres) ne donnent
--  jamais katalog_id ; et quatre sortes n'avaient aucune ligne.
-- ICI : ① quatre lignes de catalogue, avec les profils qui portent DÉJÀ ces faits (aucun destinataire de plus) ; ② leurs ancres ; ③ un déclencheur : un fait
--  écrit sans ligne la cherche (préavis de Frist : la ligne de son fait ; règle ; événement) ; introuvable : reste vide, jamais deviné ; ④ les faits ouverts.
-- INVERSE : supabase/rollback/20261224013200_fakt_katalogzeile_1224_inverse.sql · BANC : src/__tests__/jumeau2-1224/fakt-katalogzeile-pglite.test.js
-- =============================================================================
insert into public.zwilling_katalog (id, domaene, modul, bildschirm, eintrag, erklaerung, ausloeser, heute, art, profile, profile_vorschlag, herkunft)
values
  ('2a1e000001', 'planung', 'einsatzsteuerung', 'Wochenplan', 'Plan geändert: Folgen prüfen', 'Une semaine déjà envoyée a changé : chaque métier touché regarde ce que cela change chez lui.', 'Schicht verschoben oder geändert', '',
   'meldung', array['unterkunft', 'material', 'fahrgemeinschaft', 'fuhrpark', 'projektmanager'], array['unterkunft', 'material', 'fahrgemeinschaft', 'fuhrpark', 'projektmanager'], 'vorschlag'),
  ('2a1e000002', 'planung', 'durchfuehrung', 'Durchführung', 'Schicht nicht beendet: Feierabend fehlt', 'La vacation est passée et personne n''a dit « Feierabend ».', 'Ende der Schicht ohne Feierabend', '',
   'meldung', array['einsatzleiter', 'lnb'], array['einsatzleiter', 'lnb'], 'vorschlag'),
  ('2a1e000003', 'leistung', 'lib/entscheidungen.js', 'Projekte', 'Stunden ohne LV-Position: Nachtrag prüfen', 'Des heures ont été faites dans une fonction que le LV ne connaît pas.', 'Quelle stundenOhneLv', '',
   'meldung', array['projektmanager'], array['projektmanager'], 'vorschlag'),
  ('2a1e000004', 'leistung', 'lib/entscheidungen.js', 'Leistungsnachweise', 'Zeiten passen nicht zum Leistungsnachweis', 'L''heure réelle et le Leistungsnachweis ne disent pas la même chose.', 'Quelle lnZeitbefundOffen', '',
   'meldung', array['lnb'], array['lnb'], 'vorschlag')
on conflict (id) do nothing;

-- « sicher » faux pour les deux événements : zwilling_ereignis_profile garde sa propre liste
insert into public.zwilling_anker (art, element, katalog_id, sicher, notiz)
values ('ereignis', 'planaenderung', '2a1e000001', false, '20261224013200'), ('ereignis', 'schicht_offen', '2a1e000002', false, '20261224013200'),
       ('regel', 'stunden_ohne_lv', '2a1e000003', true, '20261224013200'), ('regel', 'ln_zeitbefund_offen', '2a1e000004', true, '20261224013200')
on conflict (art, element) do nothing;

-- La ligne du catalogue d un fait, ou null.
create or replace function public.zwilling_fakt_katalogzeile(p_quelle text, p_herkunft text, p_regel text, p_daten jsonb)
returns text language sql stable security definer set search_path = '' as $$
  select case
    when p_regel = 'frist_droht' then (select s.katalog_id from public.zwilling_fakten s where s.id = p_daten ->> 'quelle_fakt')
    when p_quelle = 'ereignis' then (select a.katalog_id from public.zwilling_anker a where a.art = 'ereignis' and a.element = p_herkunft)
    when p_quelle in ('assistent', 'kompass') then (select a.katalog_id from public.zwilling_anker a where a.art = 'regel' and a.element = p_regel)
  end;
$$;
revoke all on function public.zwilling_fakt_katalogzeile(text, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.zwilling_fakt_katalogzeile(text, text, text, jsonb) to service_role;

create or replace function public.zwilling_fakt_katalogzeile_setzen()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  new.katalog_id := public.zwilling_fakt_katalogzeile(new.quelle, new.herkunft, new.regel, new.daten);
  return new;
end;
$$;
revoke all on function public.zwilling_fakt_katalogzeile_setzen() from public, anon, authenticated;

drop trigger if exists zwilling_fakt_katalogzeile_1224 on public.zwilling_fakten;
create trigger zwilling_fakt_katalogzeile_1224 before insert or update on public.zwilling_fakten
  for each row when (new.katalog_id is null and new.offen) execute function public.zwilling_fakt_katalogzeile_setzen();

-- les faits ouverts : d'abord les faits eux-mêmes, puis les préavis (ils prennent la ligne de leur fait)
update public.zwilling_fakten z set katalog_id = k.id
  from (select f.id as fakt, public.zwilling_fakt_katalogzeile(f.quelle, f.herkunft, f.regel, f.daten) as id from public.zwilling_fakten f
         where f.offen and f.katalog_id is null and f.regel is distinct from 'frist_droht') k
 where z.id = k.fakt and k.id is not null;
update public.zwilling_fakten z set katalog_id = k.id
  from (select f.id as fakt, public.zwilling_fakt_katalogzeile(f.quelle, f.herkunft, f.regel, f.daten) as id from public.zwilling_fakten f
         where f.offen and f.katalog_id is null and f.regel = 'frist_droht') k
 where z.id = k.fakt and k.id is not null;
