-- =============================================================================
-- 20261223150300 · C2-EINSTELLEN W9 (23.12.2026, compte 2) — LES OBJECTIFS ONT UNE VALEUR STANDARD.
-- ÉCRITE SEULEMENT : COORD2 la pose, après l'app (une app d'hier dirait « von der Leitung » au lieu de « Standardwert »).
-- CONSTAT : ni but global, ni objectif par profil. L'app mesure, mais ne peut pas dire si c'est assez.
-- DEMANDE DU CHEF (23.12) : des données standard pour que tout tourne, visibles et modifiables.
-- CE QU'ELLE POSE :
--   · but global 95 % (la valeur que l'app recommande déjà : STARTWERTE, ch. 11) ;
--   · un objectif par profil, 15 lignes : le premier objectif du ch. 11 que l'app sait mesurer, « kein offener Fall » (0).
--   geaendert_von reste vide et la ligne porte la marque « standard » : l'app l'affiche « Standardwert ». Le premier geste d'une personne la remplace.
-- NE TOUCHE JAMAIS une valeur choisie ou remise à zéro par une personne. Aucune donnée de paie.
-- EFFET : le but global passe devant « aus den besten Wochen » pour les maillons Nachgewiesen à Bilanz. Aucun ordre, aucune cloche de plus.
-- INVERSE : supabase/rollback/20261223150300_ziele_standard_1223_inverse.sql (les lignes standard deviennent inactives, rien n'est effacé). Rejouable.
-- CONTRÔLE (0.95 et 15, tant que personne n'a rien changé ; puis true) :
--   select (select wert from public.zwilling_soll where ziel = 'gesamt' and aktiv), (select count(*) from public.zwilling_profilziel_soll where aktiv and geaendert_von is null);
--   select strpos(prosrc, '''standard''') > 0 from pg_proc where oid = 'public.zwilling_profilziel_soll_lesen()'::regprocedure;
-- BANC : src/__tests__/c2-einstellen-1223/ziele-standard-pglite.test.js
-- =============================================================================
do $greffe$
declare
  v_def text := pg_get_functiondef(to_regprocedure('public.zwilling_profilziel_soll_lesen()'));
  k_alt constant text := $a$'stand', s.geaendert_am)$a$;
  k_neu constant text := $n$'stand', s.geaendert_am, 'standard', s.geaendert_von is null)$n$;
begin
  if v_def is null then raise exception '20261223150300 : 20261213736100 fehlt' using errcode = 'P0001'; end if;
  if strpos(v_def, k_neu) > 0 then return; end if;
  if (length(v_def) - length(replace(v_def, k_alt, ''))) / length(k_alt) <> 1 then
    raise exception '20261223150300 : unbekannte Fassung von zwilling_profilziel_soll_lesen, nichts geändert' using errcode = 'P0001';
  end if;
  execute replace(v_def, k_alt, k_neu);
end
$greffe$;

-- le but global : seulement s'il n'y a pas de ligne, ou si c'est notre propre ligne standard rendue inactive par l'inverse
with neu as (
  insert into public.zwilling_soll as s (ziel, wert, einheit, art, abgeleitet, aktiv, geaendert_am, geaendert_von)
  values ('gesamt', 0.95, 'anteil', 'bestaetigt', '{"standard": true, "quelle": "Empfehlung der App"}'::jsonb, true, now(), null)
  on conflict (ziel) do update set aktiv = true, geaendert_am = now()
    where not s.aktiv and s.geaendert_von is null and s.abgeleitet @> '{"standard": true}'::jsonb
  returning ziel, wert, einheit)
insert into public.zwilling_soll_verlauf (ziel, vorher, nachher, von, von_profil)
select ziel, null, jsonb_build_object('geste', 'standard', 'wert', wert, 'einheit', einheit), null, null from neu;

-- un objectif par profil
with neu as (
  insert into public.zwilling_profilziel_soll as s (profil, ziel, wert, aktiv, geaendert_am, geaendert_von)
  values ('chefin', 'entscheidung_2t', 0, true, now(), null), ('teamleiter', 'ablauf_frist', 0, true, now(), null),
         ('master', 'konto_akte', 0, true, now(), null), ('einsatzleiter', 'unbesetzt', 0, true, now(), null),
         ('lohn', 'monatsabschluss', 0, true, now(), null), ('verwaltung', 'nachweis_schicht', 0, true, now(), null),
         ('lnb', 'ln_3t', 0, true, now(), null), ('projektmanager', 'lv_verbrauch', 0, true, now(), null),
         ('kraftstoff', 'beleg_48h', 0, true, now(), null), ('fuhrpark', 'tuev', 0, true, now(), null),
         ('material', 'bereit', 0, true, now(), null), ('unterkunft', 'entscheidung', 0, true, now(), null),
         ('fahrgemeinschaft', 'fahrt', 0, true, now(), null), ('qm', 'nk_5t', 0, true, now(), null),
         ('statistiker', 'wirtschaft', 0, true, now(), null)
  on conflict (profil, ziel) do update set aktiv = true, geaendert_am = now() where not s.aktiv and s.geaendert_von is null
  returning profil, ziel, wert)
insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
select 'soll', 'profilziel:' || profil || ':' || ziel, null, jsonb_build_object('wert', wert), 'Standardwert', null, null from neu;
