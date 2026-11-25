-- =============================================================================
-- 20261125360000 · TAGESBERICHT — PURGE (Q5) : E4 ZIELGESPRÄCHE. Lève R1 et la part E4 de R2 du vote k97p de la
-- purge A+3 (M3, 20261125T105528Z-M3-M8_ersatz-m3-1v9o) : « chaque lot étend la purge par sa propre migration et
-- son propre vote ». À poser AVANT d'allumer read_from["tagesbericht:aufbewahrung_loeschen"].
--  R1 : E4 (20261125300000, posée avant A+3) crée tagesbericht_zielgespraech_ziele.ziel_id NOT NULL →
--       tagesbericht_ziele, sans ON DELETE ; la purge l'ignorait : un objectif échu cité par un entretien faisait
--       lever 23503 et annulait TOUTE la purge réelle.
--  R2 : tagesbericht_zielgespraeche et tagesbericht_zielgespraech_ziele n'étaient jamais purgées.
-- La dernière définition de tagesbericht_aufbewahrung_purgen est celle de D4 (20261125320000, 13 tables ; ni G1
-- 260000/340000 ni F2 280000/350000 ne la redéfinissent) : l'extension vit donc ICI.
-- =============================================================================
-- CE QUE CE FICHIER FAIT (rejouable ; AUCUNE table, AUCUNE donnée touchée à la pose, AUCUN droit neuf ou retiré ;
-- AUCUNE écriture dans le journal ni dans l'état partagé de l'app) :
--  ⓪ GARDE : la purge de D4 posée (son corps vise tagesbericht_uebergaben) ET les tables d'E4 posées ; sinon la
--    migration s'arrête (P0001) sans rien poser.
--  ① tagesbericht_aufbewahrung_purgen(date, boolean) : le corps POSÉ PAR D4 (20261125320000) MOT POUR MOT, avec
--    des LIGNES AJOUTÉES seulement (aucune ligne de D4 modifiée) ; la liste fermée passe de 13 à 15 tables :
--      · tagesbericht_zielgespraech_ziele  échu = le lien d'un entretien échu ; part AVANT l'entretien
--                                          (gespraech_id) et AVANT tagesbericht_ziele (ziel_id) ;
--      · tagesbericht_zielgespraeche       échu = datum (le jour de l'entretien, date de Berlin) < grenze ;
--                                          part après ses liens, avant tagesbericht_ziele ;
--      · la fermeture `bleibt` des objectifs gagne une branche : un objectif cité par un lien d'un entretien
--        GARDÉ (datum >= grenze) reste (avec, par folgt_auf, ceux qu'il cite) — un lien restant ne cite donc
--        jamais un objectif effacé : 23503 impossible.
--    Les nouvelles tables entrent dans le LOCK (réel seulement, même ordre que les DELETE), vorher, faellig,
--    geloescht et nachher ; mêmes verrous : service_role seul, à blanc par défaut, la clé propre
--    tagesbericht:aufbewahrung_loeschen (absente = AUS), Stichtag 01.01.2026 .. heute (22023),
--    vorher − geloescht = nachher et au réel geloescht = faellig (P0001 sinon, tout annulé), protocole sans
--    contenu (des entiers par table). SECURITY DEFINER, search_path ''. Jamais 40001.
--  ② le commentaire de la fonction nomme les 15 tables ; les droits de D4 répétés MOT POUR MOT (inchangés).
--
-- PAIE : aucun lien. Aucune table ni fonction de Lohn, d'Urlaub, d'Abwesenheit, de Zeitbefund ou du Stundenzettel.
-- ROLLBACK : supabase/rollback/20261125360000_tagesbericht_purge_zielgespraech_inverse.sql remet le corps de D4 À
-- L'OCTET (md5 du prosrc égal, ACL égale). Banc : src/modules/tagesbericht/__tests__/purge-e4-g1-pglite.test.js
-- =============================================================================

-- ⓪ ---------------------------------------------------------------------------
do $garde$
begin
  if to_regprocedure('public.tagesbericht_aufbewahrung_purgen(date,boolean)') is null
     or position('tagesbericht_uebergaben' in (select p.prosrc from pg_catalog.pg_proc p
                   where p.oid = to_regprocedure('public.tagesbericht_aufbewahrung_purgen(date,boolean)'))) = 0 then
    raise exception 'D4 (20261125320000_tagesbericht_uebergabe) doit être posée avant 20261125360000 : la purge de D4 manque'
      using errcode = 'P0001';
  end if;
  if to_regclass('public.tagesbericht_zielgespraeche') is null
     or to_regclass('public.tagesbericht_zielgespraech_ziele') is null then
    raise exception 'E4 (20261125300000_tagesbericht_zielgespraech) doit être posée avant 20261125360000 : tagesbericht_zielgespraeche ou tagesbericht_zielgespraech_ziele manque'
      using errcode = 'P0001';
  end if;
end
$garde$;

-- ① ---------------------------------------------------------------------------
-- tagesbericht_aufbewahrung_purgen : corps POSÉ PAR D4 (20261125320000) MOT POUR MOT, + les seules lignes E4.
create or replace function public.tagesbericht_aufbewahrung_purgen(p_stichtag date default null,
  p_ausfuehren boolean default false)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  heute date := public.tagesbericht_heute();
  s date := coalesce(p_stichtag, public.tagesbericht_heute());
  aus boolean := coalesce(p_ausfuehren, false);
  grenze date;
  v_ziele uuid[];
  vorher jsonb;
  faellig jsonb;
  nachher jsonb;
  geloescht jsonb;
  n int;
  t text;
  z jsonb;
begin
  if s > heute then
    raise exception 'Stichtag liegt in der Zukunft' using errcode = '22023';
  end if;
  if s < date '2026-01-01' then
    raise exception 'Stichtag vor dem 01.01.2026 (vor dem Tagesbericht)' using errcode = '22023';
  end if;
  grenze := make_date(extract(year from s)::int - 3, 1, 1);
  if aus and not coalesce((select c.value ->> 'tagesbericht:aufbewahrung_loeschen' = 'an'
                             from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Löschen nur mit tagesbericht:aufbewahrung_loeschen = an' using errcode = '42501';
  end if;
  if aus then
    -- RÉEL seulement : les tables de la LISTE FERMÉE, et elles seules ; aucune écriture entre AVANT et APRÈS
    lock table public.tagesbericht_eintraege, public.tagesbericht_tage, public.tagesbericht_erinnerungen,
      public.tagesbericht_rueckmeldungen, public.tagesbericht_faden_gelesen, public.tagesbericht_gf_punkte,
      public.tagesbericht_weitergaben, public.tagesbericht_ziel_messpunkte, public.tagesbericht_ziel_schritte,
      public.tagesbericht_zielgespraech_ziele, public.tagesbericht_zielgespraeche,
      public.tagesbericht_ziele, public.tagesbericht_absagen, public.tagesbericht_uebergaben, public.tagesbericht_fenster
      in share row exclusive mode;
  end if;
  -- E : les objectifs échus (bis < grenze), SAUF ceux qu'un objectif gardé cite (folgt_auf) ou qu'une entrée gardée
  -- cite (ziel_id) — fermeture récursive ; rien n'est réécrit pour en libérer un
  -- E4 (20261125300000 ; purge 20261125360000) : ni ceux qu'un entretien GARDÉ cite (zielgespraech_ziele.ziel_id)
  with recursive bleibt(id) as (
    select x.id from public.tagesbericht_ziele x
     where x.bis >= grenze
        or exists (select 1 from public.tagesbericht_eintraege e join public.tagesbericht_tage g on g.id = e.tag_id
                    where e.ziel_id = x.id and g.datum >= grenze)
        or exists (select 1 from public.tagesbericht_zielgespraech_ziele l join public.tagesbericht_zielgespraeche zg
                     on zg.id = l.gespraech_id where l.ziel_id = x.id and zg.datum >= grenze)
    union
    select x.folgt_auf from public.tagesbericht_ziele x join bleibt b on b.id = x.id where x.folgt_auf is not null
  )
  select coalesce(array_agg(x.id), '{}'::uuid[]) into v_ziele
    from public.tagesbericht_ziele x where x.id not in (select b.id from bleibt b);
  -- AVANT et dû : UNE requête (à blanc, sans verrou, les deux restent cohérents)
  select jsonb_build_object(
           'tagesbericht_eintraege', (select count(*) from public.tagesbericht_eintraege),
           'tagesbericht_tage', (select count(*) from public.tagesbericht_tage),
           'tagesbericht_erinnerungen', (select count(*) from public.tagesbericht_erinnerungen),
           'tagesbericht_rueckmeldungen', (select count(*) from public.tagesbericht_rueckmeldungen),
           'tagesbericht_faden_gelesen', (select count(*) from public.tagesbericht_faden_gelesen),
           'tagesbericht_gf_punkte', (select count(*) from public.tagesbericht_gf_punkte),
           'tagesbericht_weitergaben', (select count(*) from public.tagesbericht_weitergaben),
           'tagesbericht_ziel_messpunkte', (select count(*) from public.tagesbericht_ziel_messpunkte),
           'tagesbericht_ziel_schritte', (select count(*) from public.tagesbericht_ziel_schritte),
           'tagesbericht_zielgespraech_ziele', (select count(*) from public.tagesbericht_zielgespraech_ziele),
           'tagesbericht_zielgespraeche', (select count(*) from public.tagesbericht_zielgespraeche),
           'tagesbericht_ziele', (select count(*) from public.tagesbericht_ziele),
           'tagesbericht_absagen', (select count(*) from public.tagesbericht_absagen),
           'tagesbericht_uebergaben', (select count(*) from public.tagesbericht_uebergaben),
           'tagesbericht_fenster', (select count(*) from public.tagesbericht_fenster)),
         jsonb_build_object(
           'tagesbericht_eintraege', (select count(*) from public.tagesbericht_eintraege e
                                        join public.tagesbericht_tage g on g.id = e.tag_id where g.datum < grenze),
           'tagesbericht_tage', (select count(*) from public.tagesbericht_tage g where g.datum < grenze),
           'tagesbericht_erinnerungen', (select count(*) from public.tagesbericht_erinnerungen r where r.tag < grenze),
           'tagesbericht_rueckmeldungen', (select count(*) from public.tagesbericht_rueckmeldungen r where r.datum < grenze),
           'tagesbericht_faden_gelesen', (select count(*) from public.tagesbericht_faden_gelesen r where r.datum < grenze),
           'tagesbericht_gf_punkte', (select count(*) from public.tagesbericht_gf_punkte r where r.datum < grenze),
           'tagesbericht_weitergaben', (select count(*) from public.tagesbericht_weitergaben r where r.datum < grenze),
           'tagesbericht_ziel_messpunkte', (select count(*) from public.tagesbericht_ziel_messpunkte r
                                              where r.datum < grenze or r.ziel_id = any (v_ziele)),
           'tagesbericht_ziel_schritte', (select count(*) from public.tagesbericht_ziel_schritte r where r.ziel_id = any (v_ziele)),
           'tagesbericht_zielgespraech_ziele', (select count(*) from public.tagesbericht_zielgespraech_ziele l
                                                  join public.tagesbericht_zielgespraeche zg on zg.id = l.gespraech_id
                                                 where zg.datum < grenze),
           'tagesbericht_zielgespraeche', (select count(*) from public.tagesbericht_zielgespraeche zg where zg.datum < grenze),
           'tagesbericht_ziele', cardinality(v_ziele),
           'tagesbericht_absagen', (select count(*) from public.tagesbericht_absagen r where r.datum < grenze),
           'tagesbericht_uebergaben', (select count(*) from public.tagesbericht_uebergaben u
                                         join public.tagesbericht_fenster w on w.id = u.fenster_id
                                        where coalesce(w.bis, (w.archiviert_am at time zone 'Europe/Berlin')::date) < grenze),
           'tagesbericht_fenster', (select count(*) from public.tagesbericht_fenster r where r.bis < grenze))
    into vorher, faellig;
  nachher := vorher;   -- à blanc : rien effacé, APRÈS = AVANT par construction (aucune fausse alarme sans verrou)
  geloescht := (select jsonb_object_agg(x.key, 0) from jsonb_each(vorher) x);
  if aus then
    -- EXCEPTION NOMMÉE (Q5) : chaque table de la liste fermée, les lignes qui citent d'abord
    delete from public.tagesbericht_eintraege e using public.tagesbericht_tage g
     where e.tag_id = g.id and g.datum < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_eintraege', n);
    delete from public.tagesbericht_tage g where g.datum < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_tage', n);
    delete from public.tagesbericht_erinnerungen r where r.tag < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_erinnerungen', n);
    delete from public.tagesbericht_rueckmeldungen r where r.datum < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_rueckmeldungen', n);
    delete from public.tagesbericht_faden_gelesen r where r.datum < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_faden_gelesen', n);
    delete from public.tagesbericht_gf_punkte r where r.datum < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_gf_punkte', n);
    delete from public.tagesbericht_weitergaben r where r.datum < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_weitergaben', n);
    delete from public.tagesbericht_ziel_messpunkte r where r.datum < grenze or r.ziel_id = any (v_ziele);
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_ziel_messpunkte', n);
    delete from public.tagesbericht_ziel_schritte r where r.ziel_id = any (v_ziele);
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_ziel_schritte', n);
    -- E4 (20261125300000 ; purge 20261125360000) : un entretien est échu quand son jour (datum) est avant grenze ;
    -- ses liens partent AVANT lui (gespraech_id) et AVANT les objectifs (ziel_id → ziele, sans ON DELETE) ;
    -- un objectif cité par un entretien gardé est dans `bleibt` : jamais 23503
    delete from public.tagesbericht_zielgespraech_ziele l using public.tagesbericht_zielgespraeche zg
     where zg.id = l.gespraech_id and zg.datum < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_zielgespraech_ziele', n);
    delete from public.tagesbericht_zielgespraeche zg where zg.datum < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_zielgespraeche', n);
    delete from public.tagesbericht_ziele r where r.id = any (v_ziele);
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_ziele', n);
    delete from public.tagesbericht_absagen r where r.datum < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_absagen', n);
    -- D4 : les Übergabe-Notizen échues AVANT les fenêtres (clé étrangère uebergaben.fenster_id → fenster, sans
    -- ON DELETE) ; toute fenêtre échue (bis < grenze) a ses notes échues aussi (dernier jour = bis)
    delete from public.tagesbericht_uebergaben u using public.tagesbericht_fenster w
     where w.id = u.fenster_id and coalesce(w.bis, (w.archiviert_am at time zone 'Europe/Berlin')::date) < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_uebergaben', n);
    delete from public.tagesbericht_fenster r where r.bis < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_fenster', n);
    nachher := jsonb_build_object(
      'tagesbericht_eintraege', (select count(*) from public.tagesbericht_eintraege),
      'tagesbericht_tage', (select count(*) from public.tagesbericht_tage),
      'tagesbericht_erinnerungen', (select count(*) from public.tagesbericht_erinnerungen),
      'tagesbericht_rueckmeldungen', (select count(*) from public.tagesbericht_rueckmeldungen),
      'tagesbericht_faden_gelesen', (select count(*) from public.tagesbericht_faden_gelesen),
      'tagesbericht_gf_punkte', (select count(*) from public.tagesbericht_gf_punkte),
      'tagesbericht_weitergaben', (select count(*) from public.tagesbericht_weitergaben),
      'tagesbericht_ziel_messpunkte', (select count(*) from public.tagesbericht_ziel_messpunkte),
      'tagesbericht_ziel_schritte', (select count(*) from public.tagesbericht_ziel_schritte),
      'tagesbericht_zielgespraech_ziele', (select count(*) from public.tagesbericht_zielgespraech_ziele),
      'tagesbericht_zielgespraeche', (select count(*) from public.tagesbericht_zielgespraeche),
      'tagesbericht_ziele', (select count(*) from public.tagesbericht_ziele),
      'tagesbericht_absagen', (select count(*) from public.tagesbericht_absagen),
      'tagesbericht_uebergaben', (select count(*) from public.tagesbericht_uebergaben),
      'tagesbericht_fenster', (select count(*) from public.tagesbericht_fenster));
  end if;
  -- COMPTE AVANT / APRÈS, table par table : vorher − geloescht = nachher, et au réel geloescht = faellig
  for t in select x.key from jsonb_each(vorher) x loop
    if (vorher ->> t)::int - (geloescht ->> t)::int <> (nachher ->> t)::int
       or (aus and (geloescht ->> t)::int <> (faellig ->> t)::int) then
      raise exception 'Zählung vor/nach stimmt nicht — nichts gelöscht' using errcode = 'P0001';   -- tout est annulé
    end if;
  end loop;
  z := jsonb_build_object('stichtag', s, 'grenze', grenze, 'ausgefuehrt', aus, 'vorher', vorher,
    'faellig', faellig, 'geloescht', geloescht, 'nachher', nachher);
  insert into public.tagesbericht_loeschprotokoll (stichtag, grenze, ausgefuehrt, zahlen)
  values (s, grenze, aus, z);
  return z;
end;
$$;
comment on function public.tagesbericht_aufbewahrung_purgen(date, boolean) is
  'Tagesbericht A+ (Q5) + A+3 : Aufbewahrungslöschung, GESCHLOSSENE LISTE (tagesbericht_eintraege, _tage, _erinnerungen, _rueckmeldungen, _faden_gelesen, _gf_punkte, _weitergaben, _ziel_messpunkte, _ziel_schritte, _zielgespraech_ziele, _zielgespraeche, _ziele, _absagen, _fenster, _uebergaben — D4 20261125320000, vor _fenster gelöscht ; E4 20261125360000 : Zielgespräch mit datum vor der Grenze, Verknüpfungen zuerst, vor _ziele ; ein von einem behaltenen Zielgespräch zitiertes Ziel bleibt), Tag des Jahres J bis 31.12.(J+3); Übergabe-Notiz: letzter Tag ihres Fensters. Standard: Probelauf (ohne Sperre). Echt nur mit read_from tagesbericht:aufbewahrung_loeschen = an. Stichtag 01.01.2026 bis heute. Nur service_role.';
revoke all on function public.tagesbericht_aufbewahrung_purgen(date, boolean) from public, anon, authenticated;
grant execute on function public.tagesbericht_aufbewahrung_purgen(date, boolean) to service_role;
