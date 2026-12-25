-- =============================================================================
-- 20261224018300 · Z1 (25.12.2026) — VIER WERTE NACH DEM, WAS WIRKLICH PASSIERT IST. Anordnung des Chefs, 25.12.2026 (« change toi même … selon ton vorschlag »).
-- ÉCRITE SEULEMENT : COORD la pose. Mesure : zwilling_zeiten_lesen_1225 en production, 25.12. 09:20, 90 jours (comptes seulement).
--   ① Tankbeleg geprüft :              48 → 96 Stunden   (61 von 96 rechtzeitig statt 51 ; jamais plus du double du Standard)
--   ② Leistungsnachweis da (Woche) :    3 → 4 Werktage   (30 von 35 statt 26)
--   ③ LN fehlt, Erinnerung :            7 → 10 Tage      (32 von 35 kommen bis dahin von allein)
--   ④ Ziel LN-Management, LN zu spät :  0 → 21 Fälle     (zuletzt 42 ; der erste Schritt ist die Hälfte)
-- Tout le reste garde sa valeur, avec la raison dans l'écran « Schwellen » (Zusagen 1 et 3 Tage, Messung 24 Stunden, Nachweise 30 Tage, quatorze autres Ziele).
-- NE TOUCHE PAS : une valeur déjà choisie par une personne ; l'argent (Vorschuss), la paie, les droits, les niveaux de l'autopilote.
-- La valeur d'avant est écrite dans zwilling_regler_verlauf ; « Rückgängig » marche dans l'écran, ligne par ligne. Rejouable : au deuxième passage, rien.
-- INVERSE : supabase/rollback/20261224018300_zwilling_zeiten_werte_1225_inverse.sql
-- =============================================================================
do $w$
declare
  k_grund constant text := 'Anordnung des Chefs, 25.12.2026: ';
  r record;
  v_alt int;
begin
  for r in select * from (values
      ('objektiv', 'beleg_48h', 96, 'stunden', '61 von 96 Tankbelegen waren in 96 Stunden geprüft, in 48 Stunden nur 51.'),
      ('objektiv', 'ln_3t', 4, 'werktage', '30 von 35 Leistungsnachweisen waren in 4 Werktagen da, in 3 Werktagen nur 26.'),
      ('relance', 'ln_nachweis', 10, 'tage', '32 von 35 Leistungsnachweisen kamen in 10 Tagen von allein.')) t(art, element, wert, einheit, warum) loop
    if exists (select 1 from public.zwilling_regler_verlauf v where v.art = 'frist' and v.ziel = r.art || ':' || r.element || '@firma') then continue; end if;   -- déjà réglé une fois, par une personne ou par ce fichier
    insert into public.zwilling_frist (art, element, portee, portee_ref, wert, einheit, herkunft, aktiv, geaendert_am, geaendert_von)
    values (r.art, r.element, 'firma', '', r.wert, r.einheit, 'leitung', true, now(), null)
    on conflict (art, element, portee, portee_ref) do nothing;
    if found then
      insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
      values ('frist', r.art || ':' || r.element || '@firma', null, jsonb_build_object('wert', r.wert, 'einheit', r.einheit), k_grund || r.warum, null, null);
    end if;
  end loop;
  -- seulement la ligne standard : personne ne l'a encore changée
  select s.wert into v_alt from public.zwilling_profilziel_soll s where s.profil = 'lnb' and s.ziel = 'ln_3t' and s.aktiv and s.geaendert_von is null and s.wert = 0 for update;
  if v_alt is not null and not exists (select 1 from public.zwilling_regler_verlauf v where v.ziel = 'profilziel:lnb:ln_3t' and v.grund is distinct from 'Standardwert') then
    update public.zwilling_profilziel_soll set wert = 21, geaendert_am = now() where profil = 'lnb' and ziel = 'ln_3t';
    insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
    values ('soll', 'profilziel:lnb:ln_3t', jsonb_build_object('wert', v_alt), jsonb_build_object('wert', 21), k_grund || 'Zuletzt fehlten 42. Der erste Schritt ist die Hälfte.', null, null);
  end if;
end
$w$;
-- CONTRÔLE (3 lignes, puis 21, puis 4) :
--   select art, element, wert, einheit from public.zwilling_frist where aktiv and portee = 'firma' and geaendert_von is null;
--   select wert from public.zwilling_profilziel_soll where profil = 'lnb' and ziel = 'ln_3t' and aktiv;
--   select count(*) from public.zwilling_regler_verlauf where grund like 'Anordnung des Chefs, 25.12.2026: %';
