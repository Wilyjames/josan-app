-- ============================================================================
--  WORTLAUT 477 (08.10.2026) : CINQ FONCTIONS DE REPRISE REPRENNENT, AU
--  STAGING, LE CORPS QUE LE DEPOT ET LA PRODUCTION PORTENT DEPUIS LE 12.09.
--
--  « tu doisaussi untersuchen le systeme de notification...et les migration si
--  tout es ok sinon tu les verbessern et les optimise » (Wilfrid, CEO, 08.10.2026)
--
--  CE QUI A ETE MESURE, EN LECTURE SEULE, LE 08.10.2026 (audit
--  docs/AUTOPILOT/MIGRATION-477/AUDIT.md). Les registres des deux mondes
--  inscrivent 20260912150000, 20260912170000 et 20260912200000 comme posees.
--  En production, le corps de ces cinq fonctions est, octet pour octet (retours
--  chariot retires), celui du depot : il parcourt le magasin par
--  public.als_array et public.als_objekt (migration 20260912135000). Au
--  staging, le corps est une version ANTERIEURE du meme fichier : il parcourt
--  par coalesce(..., '[]'::jsonb), qui ne rattrape que le null SQL et laisse
--  passer un scalaire jusqu'a « cannot extract elements from a scalar ». Le
--  registre du staging disait donc « posee » d'une migration dont l'effet
--  n'etait pas celui du fichier : une migration enregistree qui n'etait pas
--  appliquee telle qu'ecrite.
--
--  CE QUE CE FICHIER FAIT. Il repose les cinq definitions EXACTES du depot
--  (copiees des trois fichiers d'origine, lignes indiquees a chaque bloc) et
--  les droits d'execution que ces fichiers posent. Au staging, le corps change.
--  En production, rien ne change : le corps est deja celui-ci, et create or
--  replace d'un texte identique ne bouge ni le corps, ni les droits.
--
--  REJOUABLE : create or replace, revoke et grant sont idempotents.
--  RETOUR : docs/AUTOPILOT/MIGRATION-477/retour/20261008100000-retour-staging.sql
--  porte les cinq definitions du staging d'AVANT, telles que lues le 08.10.
--  En production, il n'y a rien a retourner.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1) public.reprise_material_aus_kv, copie de supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql, lignes 912 a 1146.
-- ----------------------------------------------------------------------------
create or replace function public.reprise_material_aus_kv()
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v          jsonb;
  v_doppelt  text;
  n_art int; n_bew int; n_rg int; n_vs int; n_qr int; n_jn int; n_tb int;
begin
  select value::jsonb into v from public.app_state where key = 'state:material';
  if v is null then
    return jsonb_build_object('quelle', 'state:material', 'gefunden', false);
  end if;

  -- GARDE, et elle refuse au lieu de fusionner en silence : material_katalog
  -- identifie un article par son NOM (unique, P1), le KV par son ID. Deux
  -- articles KV de même nom ne peuvent pas coexister — c'est un arbitrage
  -- humain, pas une décision de migration.
  select string_agg(nm, ', ') into v_doppelt from (
    select lower(btrim(a->>'name')) as nm
    from jsonb_array_elements(public.als_array(v->'inventar')) a
    group by 1 having count(*) > 1
  ) d;
  if v_doppelt is not null then
    raise exception 'Reprise Material abgebrochen — derselbe Artikelname mehrfach im KV: % (material_katalog.name ist unique)', v_doppelt
      using errcode = '23505';
  end if;

  -- 1) Les articles que le planning avait déjà créés PAR LEUR NOM reçoivent
  --    l'identité KV : sans cela l'upsert par source_key buterait sur le nom.
  update public.material_katalog k
     set source_key = a->>'id'
    from jsonb_array_elements(public.als_array(v->'inventar')) a
   where k.source_key is null
     and lower(btrim(k.name)) = lower(btrim(a->>'name'));

  -- 2) L'inventaire.
  insert into public.material_katalog as k
    (source_key, name, einheit, min_bestand, aktiv, kategorie, gruppe,
     bestand_gesamt, preis, standort, notiz, lager, qr_anzahl, stammdatum,
     kv_erstellt_am)
  select a->>'id',
         btrim(a->>'name'),
         coalesce(nullif(btrim(coalesce(a->>'einheit', '')), ''), 'Stück'),
         coalesce(nullif(a->>'mindest', '')::numeric, 0),
         true,
         nullif(btrim(coalesce(a->>'kategorie', '')), ''),
         nullif(btrim(coalesce(a->>'gruppe', '')), ''),
         coalesce(nullif(a->>'bestand', '')::numeric, 0),
         coalesce(nullif(a->>'preis', '')::numeric, 0),
         nullif(btrim(coalesce(a->>'standort', '')), ''),
         nullif(btrim(coalesce(a->>'notiz', '')), ''),
         nullif(btrim(coalesce(a->>'lager', '')), ''),
         nullif(a->>'qrAnzahl', '')::numeric,
         coalesce((a->>'stammdatum')::boolean, false),
         nullif(a->>'createdAt', '')::timestamptz
  from jsonb_array_elements(public.als_array(v->'inventar')) a
  on conflict (source_key) do update set
    name = excluded.name, einheit = excluded.einheit,
    min_bestand = excluded.min_bestand, kategorie = excluded.kategorie,
    gruppe = excluded.gruppe, bestand_gesamt = excluded.bestand_gesamt,
    preis = excluded.preis, standort = excluded.standort, notiz = excluded.notiz,
    lager = excluded.lager, qr_anzahl = excluded.qr_anzahl,
    stammdatum = excluded.stammdatum, updated_at = now();
  get diagnostics n_art = row_count;

  -- 3) Les mouvements. Le nom de chantier est conservé TEL QUEL ; la FK n'est
  --    posée que lorsqu'elle se résout — un chantier introuvable ne fait pas
  --    perdre le mouvement.
  insert into public.material_bewegungen as b
    (source_key, material_id, baustelle_id, baustelle_name, typ, richtung,
     menge, wer, empfaenger, empfaenger_id, empfaenger_geplant,
     abweichung_grund, einheit_nr, foto_id, foto_name, uebergabe_art, zustand,
     geplant_fuer, grund, notiz, quelle, transfer_id, von_baustelle,
     nach_baustelle, absender, annahme, menge_erhalten, menge_abgelehnt,
     empfang_bestaetigt, empfang_zustand, empfang_maengel, empfang_notiz,
     empfang_foto_id, annahme_von, erste_annahme, erste_menge_erhalten,
     annahme_korrigiert_von, annahme_korrigiert_grund, storniert,
     storniert_von, storniert_ts, storno_von, fehlgeschlagen, fehlschlag_von,
     rueckgabe_id, rueckgabe_eingereicht_ts, pruefer, pruef_notiz, pruef_ts,
     freigegeben_von, gebucht_am, kv_rest)
  select bw->>'id', k.id, bs.id,
         nullif(btrim(coalesce(bw->>'baustelle', '')), ''),
         (case when bw->>'typ' in ('ausgabe','rueckgabe','transfer','verlust','schaden')
               then bw->>'typ' else 'ausgabe' end)::public.material_bewegung_typ,
         (case when bw->>'typ' = 'rueckgabe' then 'rueck' else 'hin' end)::public.material_richtung,
         coalesce(nullif(bw->>'menge', '')::numeric, 1),
         nullif(btrim(coalesce(bw->>'wer', '')), ''),
         nullif(btrim(coalesce(bw->>'empfaenger', '')), ''),
         nullif(btrim(coalesce(bw->>'empfaengerId', '')), ''),
         nullif(btrim(coalesce(bw->>'empfaengerGeplant', '')), ''),
         nullif(btrim(coalesce(bw->>'abweichungGrund', '')), ''),
         nullif(bw->>'einheitNr', '')::int,
         nullif(bw->>'fotoId', ''), nullif(bw->>'fotoName', ''),
         coalesce(nullif(bw->>'uebergabeArt', ''), 'direkt'),
         coalesce(nullif(bw->>'zustand', ''), 'einsatzbereit'),
         nullif(bw->>'geplantFuer', '')::date,
         nullif(btrim(coalesce(bw->>'grund', '')), ''),
         nullif(btrim(coalesce(bw->>'notiz', '')), ''),
         nullif(bw->>'quelle', ''), nullif(bw->>'transferId', ''),
         nullif(btrim(coalesce(bw->>'vonBaustelle', '')), ''),
         nullif(btrim(coalesce(bw->>'nachBaustelle', '')), ''),
         nullif(btrim(coalesce(bw->>'absender', '')), ''),
         nullif(bw->>'annahme', '')::public.material_annahme,
         nullif(bw->>'mengeErhalten', '')::numeric,
         nullif(bw->>'mengeAbgelehnt', '')::numeric,
         (bw->>'empfangBestaetigt')::boolean,
         nullif(bw->>'empfangZustand', ''), nullif(bw->>'empfangMaengel', ''),
         nullif(bw->>'empfangNotiz', ''), nullif(bw->>'empfangFotoId', ''),
         nullif(bw->>'annahmeVon', ''),
         nullif(bw->>'ersteAnnahme', '')::public.material_annahme,
         nullif(bw->>'ersteMengeErhalten', '')::numeric,
         nullif(bw->>'annahmeKorrigiertVon', ''),
         nullif(bw->>'annahmeKorrigiertGrund', ''),
         coalesce((bw->>'storniert')::boolean, false),
         nullif(bw->>'storniertVon', ''),
         nullif(bw->>'storniertTs', '')::timestamptz,
         nullif(bw->>'stornoVon', ''),
         coalesce((bw->>'fehlgeschlagen')::boolean, false),
         nullif(bw->>'fehlschlagVon', ''),
         nullif(bw->>'rueckgabeId', ''),
         nullif(bw->>'rueckgabeEingereichtTs', '')::timestamptz,
         nullif(bw->>'pruefer', ''), nullif(bw->>'pruefNotiz', ''),
         nullif(bw->>'pruefTs', '')::timestamptz,
         nullif(bw->>'freigegebenVon', ''),
         nullif(bw->>'ts', '')::timestamptz,
         bw - array['id','artikelId','typ','menge','baustelle','wer','empfaenger',
                    'empfaengerId','empfaengerGeplant','abweichungGrund','einheitNr',
                    'fotoId','fotoName','uebergabeArt','zustand','geplantFuer','grund',
                    'notiz','quelle','transferId','vonBaustelle','nachBaustelle',
                    'absender','annahme','mengeErhalten','mengeAbgelehnt',
                    'empfangBestaetigt','empfangZustand','empfangMaengel',
                    'empfangNotiz','empfangFotoId','annahmeVon','ersteAnnahme',
                    'ersteMengeErhalten','annahmeKorrigiertVon','annahmeKorrigiertGrund',
                    'storniert','storniertVon','storniertTs','stornoVon',
                    'fehlgeschlagen','fehlschlagVon','rueckgabeId',
                    'rueckgabeEingereichtTs','pruefer','pruefNotiz','pruefTs',
                    'freigegebenVon','ts']
  from jsonb_array_elements(public.als_array(v->'bewegungen')) bw
  join public.material_katalog k on k.source_key = bw->>'artikelId'
  left join public.baustellen bs
         on lower(btrim(bs.name)) = lower(btrim(coalesce(bw->>'baustelle', '')))
        and bs.deleted_at is null
  on conflict (source_key) do nothing;
  get diagnostics n_bew = row_count;

  -- 4) Les demandes de restitution.
  insert into public.material_rueckgaben as r
    (source_key, material_id, baustelle_id, baustelle_name, menge, einheit_nr,
     ma_id, mitarbeiter_id, ma_name, foto_id, foto_name, zustand, notiz,
     status, pruefer, pruef_notiz, pruef_ts, kv_erstellt_am, kv_rest)
  select rg->>'id', k.id, bs.id, btrim(rg->>'baustelle'),
         coalesce(nullif(rg->>'menge', '')::numeric, 1),
         nullif(rg->>'einheitNr', '')::int,
         nullif(rg->>'maId', ''), ma.id, btrim(rg->>'maName'),
         rg->>'fotoId', nullif(rg->>'fotoName', ''),
         coalesce(nullif(rg->>'zustand', ''), 'einsatzbereit'),
         nullif(rg->>'notiz', ''),
         coalesce(nullif(rg->>'status', ''), 'pruefung')::public.material_rueckgabe_status,
         nullif(rg->>'pruefer', ''), nullif(rg->>'pruefNotiz', ''),
         nullif(rg->>'pruefTs', '')::timestamptz,
         nullif(rg->>'createdAt', '')::timestamptz,
         rg - array['id','artikelId','baustelle','menge','einheitNr','maId','maName',
                    'fotoId','fotoName','zustand','notiz','status','pruefer',
                    'pruefNotiz','pruefTs','createdAt']
  from jsonb_array_elements(public.als_array(v->'rueckgaben')) rg
  join public.material_katalog k on k.source_key = rg->>'artikelId'
  left join public.baustellen bs
         on lower(btrim(bs.name)) = lower(btrim(coalesce(rg->>'baustelle', '')))
        and bs.deleted_at is null
  left join public.mitarbeiter ma
         on lower(btrim(ma.name)) = lower(btrim(coalesce(rg->>'maName', '')))
        and ma.deleted_at is null
  on conflict (source_key) do nothing;
  get diagnostics n_rg = row_count;

  -- 5) Les décisions du radar.
  insert into public.material_vorschlag_entscheidungen as e
    (vorschlag_key, status, wer, notiz, entschieden_am)
  select kv.key,
         (kv.value::jsonb ->>'status')::public.material_entscheidung,
         nullif(kv.value::jsonb ->>'wer', ''), nullif(kv.value::jsonb ->>'notiz', ''),
         coalesce(nullif(kv.value::jsonb ->>'ts', '')::timestamptz, now())
  from jsonb_each(public.als_objekt(v->'vorschlagEntscheidungen')) kv
  where kv.value::jsonb ->>'status' in ('akzeptiert', 'abgelehnt')
  on conflict (vorschlag_key) do update set
    status = excluded.status, wer = excluded.wer, notiz = excluded.notiz,
    entschieden_am = excluded.entschieden_am, updated_at = now();
  get diagnostics n_vs = row_count;

  -- 6) Le réglage QR par catégorie.
  insert into public.material_qr_kategorien as q (kategorie, einzel_qr)
  select kv.key, coalesce((kv.value)::text::boolean, false)
  from jsonb_each(public.als_objekt(v->'qrEinzelKategorien')) kv
  on conflict (kategorie) do update set
    einzel_qr = excluded.einzel_qr, updated_at = now();
  get diagnostics n_qr = row_count;

  -- 7) Le journal interne.
  insert into public.material_journal as j
    (source_key, aktion, ziel_id, material_id, artikel_key, artikel_name,
     kategorie, baustelle_name, menge, wer, empfaenger, ma_id, zustand, notiz,
     pruef_notiz, grund, foto_id, foto_name, vorher, nachher, daten,
     geschehen_am)
  select a->>'id', coalesce(nullif(a->>'aktion', ''), 'unbekannt'),
         nullif(a->>'zielId', ''), k.id, nullif(a->>'artikelId', ''),
         nullif(a->>'artikel', ''), nullif(a->>'kategorie', ''),
         nullif(btrim(coalesce(a->>'baustelle', '')), ''),
         nullif(a->>'menge', '')::numeric,
         nullif(a->>'wer', ''), nullif(a->>'empfaenger', ''),
         nullif(a->>'maId', ''), nullif(a->>'zustand', ''),
         nullif(a->>'notiz', ''), nullif(a->>'pruefNotiz', ''),
         nullif(a->>'grund', ''), nullif(a->>'fotoId', ''),
         nullif(a->>'fotoName', ''),
         a->'vorher', a->'nachher', a->'daten',
         coalesce(nullif(a->>'ts', '')::timestamptz, now())
  from jsonb_array_elements(public.als_array(v->'audit')) a
  left join public.material_katalog k on k.source_key = a->>'artikelId'
  on conflict (source_key) do nothing;
  get diagnostics n_jn = row_count;

  -- 8) Les pierres tombales des Stammdaten.
  insert into public.material_stammdaten_tombstones (source_key)
  select t.value::jsonb #>> '{}'
  from jsonb_array_elements(public.als_array(v->'geloeschteStammdaten')) t
  on conflict (source_key) do nothing;
  get diagnostics n_tb = row_count;

  return jsonb_build_object(
    'quelle', 'state:material', 'gefunden', true,
    'artikel', n_art, 'bewegungen', n_bew, 'rueckgaben', n_rg,
    'vorschlaege', n_vs, 'qr_kategorien', n_qr, 'journal', n_jn,
    'tombstones', n_tb);
end $$;

revoke execute on function public.reprise_material_aus_kv() from public, anon, authenticated;
grant  execute on function public.reprise_material_aus_kv() to service_role;

-- ----------------------------------------------------------------------------
-- 2) public.reprise_durchfuehrung_aus_kv, copie de supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql, lignes 1158 a 1351.
-- ----------------------------------------------------------------------------
create or replace function public.reprise_durchfuehrung_aus_kv()
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v jsonb;
  n_df int := 0; n_ek int := 0; n_ist int := 0; n_anw int := 0; n_sm int := 0;
  n_unlesbar int := 0;
begin
  -- 1) state:durchfuehrung
  select value::jsonb into v from public.app_state where key = 'state:durchfuehrung';
  if v is not null then
    insert into public.durchfuehrung_befunde as d
      (woche_tag, block_idx, tag_idx, pos_idx, ma_schluessel, ma_name, ma_id,
       mitarbeiter_id, status, grund_id, notiz, akteur, festgestellt_am,
       zugeordnet_von, zugeordnet_am, schicht_id, kv_rest)
    select x.woche, x.bl, x.tg, x.po, x.maschl,
           coalesce(nullif(x.eintrag->>'maName', ''), x.maschl),
           nullif(x.eintrag->>'maId', ''), ma.id,
           (x.eintrag->>'st')::public.durchfuehrung_befund,
           nullif(btrim(coalesce(x.eintrag->>'grundId', '')), ''),
           nullif(x.eintrag->>'notiz', ''),
           coalesce(nullif(x.eintrag->>'akteur', ''), 'Einsatzplanung'),
           coalesce(nullif(x.eintrag->>'ts', '')::timestamptz, now()),
           nullif(x.eintrag->>'zugeordnetVon', ''),
           nullif(x.eintrag->>'zugeordnetAm', '')::timestamptz,
           s.id,
           x.eintrag - array['st','ts','akteur','grundId','notiz','maId','maName',
                            'zugeordnetVon','zugeordnetAm']
    from (
      select substring(aussen.key from '^(.*)_[^_]*$')                    as woche,
             substring(aussen.key from '_([^_]*)$')                       as maschl,
             (regexp_match(innen.key, '^b(\d+):t(\d+):p(\d+)$'))[1]::int  as bl,
             (regexp_match(innen.key, '^b(\d+):t(\d+):p(\d+)$'))[2]::int  as tg,
             (regexp_match(innen.key, '^b(\d+):t(\d+):p(\d+)$'))[3]::int  as po,
             innen.value                                                  as eintrag
      from jsonb_each(v) aussen
      cross join lateral jsonb_each(public.als_objekt(aussen.value::jsonb ->'schichten')) innen
      where innen.key ~ '^b\d+:t\d+:p\d+$'
        and innen.value::jsonb ->>'st' in ('durchgefuehrt', 'nicht_durchgefuehrt')
    ) x
    left join public.mitarbeiter ma on ma.source_key = 'ma:' || x.maschl and ma.deleted_at is null
    left join public.schichten  s  on s.source_key = 'plan:' || x.woche || ':b' || x.bl::text || ':t' || x.tg::text
    on conflict (woche_tag, block_idx, tag_idx, pos_idx, ma_schluessel) do update set
      status = excluded.status, grund_id = excluded.grund_id,
      notiz = excluded.notiz, akteur = excluded.akteur,
      festgestellt_am = excluded.festgestellt_am, updated_at = now();
    get diagnostics n_df = row_count;
  end if;

  -- 2) state:elkontrolle
  select value::jsonb into v from public.app_state where key = 'state:elkontrolle';
  if v is not null then
    insert into public.einsatz_kontrollen as e
      (woche_tag, block_idx, tag_idx, status, wer, bemerkung, entschieden_am,
       schicht_id, kv_rest)
    select x.woche, x.bl, x.tg,
           (x.eintrag->>'status')::public.kontroll_entscheidung,
           nullif(x.eintrag->>'wer', ''), nullif(x.eintrag->>'bemerkung', ''),
           coalesce(nullif(x.eintrag->>'ts', '')::timestamptz, now()),
           s.id,
           x.eintrag - array['status','wer','bemerkung','ts']
    from (
      select split_part(kv.key, '|', 1)        as woche,
             split_part(kv.key, '|', 2)::int   as bl,
             split_part(kv.key, '|', 3)::int   as tg,
             kv.value                          as eintrag
      from jsonb_each(v) kv
      where kv.key ~ '^[^|]+\|\d+\|\d+$'
        and kv.value::jsonb ->>'status' in ('bestaetigt', 'abgeschlossen')
    ) x
    left join public.schichten s
           on s.source_key = 'plan:' || x.woche || ':b' || x.bl::text || ':t' || x.tg::text
    on conflict (woche_tag, block_idx, tag_idx) do update set
      status = excluded.status, wer = excluded.wer,
      bemerkung = excluded.bemerkung, entschieden_am = excluded.entschieden_am,
      updated_at = now();
    get diagnostics n_ek = row_count;
  end if;

  -- 3) state:ist
  select value::jsonb into v from public.app_state where key = 'state:ist';
  if v is not null then
    insert into public.ist_zeiten as i
      (woche_tag, block_idx, tag_idx, pos_idx, von, bis, status, motiv,
       plan_minuten, gemeldet_am, schicht_id, kv_rest)
    select x.woche, x.bl, x.tg, x.po,
           nullif(x.eintrag->>'von', ''), nullif(x.eintrag->>'bis', ''),
           coalesce(nullif(x.eintrag->>'st', ''), 'offen')::public.ist_status,
           nullif(x.eintrag->>'motiv', ''),
           nullif(x.eintrag->>'plan', '')::int,
           coalesce(nullif(x.eintrag->>'ts', '')::timestamptz, now()),
           s.id,
           x.eintrag - array['von','bis','st','motiv','plan','ts']
    from (
      select (regexp_match(kv.key, '^(.*)_(\d+)_(\d+)_(\d+)$'))[1]      as woche,
             (regexp_match(kv.key, '^(.*)_(\d+)_(\d+)_(\d+)$'))[2]::int as bl,
             (regexp_match(kv.key, '^(.*)_(\d+)_(\d+)_(\d+)$'))[3]::int as tg,
             (regexp_match(kv.key, '^(.*)_(\d+)_(\d+)_(\d+)$'))[4]::int as po,
             kv.value                                                    as eintrag
      from jsonb_each(v) kv
      where kv.key ~ '^.*_\d+_\d+_\d+$'
        and jsonb_typeof(kv.value::jsonb) = 'object'
    ) x
    left join public.schichten s
           on s.source_key = 'plan:' || x.woche || ':b' || x.bl::text || ':t' || x.tg::text
    on conflict (woche_tag, block_idx, tag_idx, pos_idx) do update set
      von = excluded.von, bis = excluded.bis, status = excluded.status,
      motiv = excluded.motiv, plan_minuten = excluded.plan_minuten,
      gemeldet_am = excluded.gemeldet_am, updated_at = now();
    get diagnostics n_ist = row_count;
  end if;

  -- 4) state:anwesen — LE BLOB SE COUPE EN DEUX, selon le fait qu'il porte.
  select value::jsonb into v from public.app_state where key = 'state:anwesen';
  if v is not null then
    -- 4.a) le constat (SAKRA / Einsatzleitung)
    insert into public.anwesenheit_befunde as a
      (woche_tag, block_idx, tag_idx, pos_idx, status, grund, quelle, melder,
       gemeldet_am, schicht_id, kv_rest)
    select x.woche, x.bl, x.tg, x.po,
           x.st::public.anwesenheit_befund,
           nullif(x.eintrag->>'grund', ''),
           (case when x.eintrag->>'von' = 'sakra' then 'sakra' else 'einsatzleitung' end)::public.anwesenheit_quelle,
           nullif(x.eintrag->>'name', ''),
           coalesce(nullif(x.eintrag->>'ts', '')::timestamptz, now()),
           s.id,
           x.eintrag - array['st','ts','name','von','grund']
    from (
      select (regexp_match(kv.key, '^(.*)_(\d+)_(\d+)_(\d+)$'))[1]      as woche,
             (regexp_match(kv.key, '^(.*)_(\d+)_(\d+)_(\d+)$'))[2]::int as bl,
             (regexp_match(kv.key, '^(.*)_(\d+)_(\d+)_(\d+)$'))[3]::int as tg,
             (regexp_match(kv.key, '^(.*)_(\d+)_(\d+)_(\d+)$'))[4]::int as po,
             case when jsonb_typeof(kv.value::jsonb) = 'object' then kv.value::jsonb ->>'st'
                  else kv.value::jsonb #>> '{}' end                             as st,
             case when jsonb_typeof(kv.value::jsonb) = 'object' then kv.value::jsonb
                  else '{}'::jsonb end                                   as eintrag
      from jsonb_each(v) kv
      where kv.key ~ '^.*_\d+_\d+_\d+$'
    ) x
    left join public.schichten s
           on s.source_key = 'plan:' || x.woche || ':b' || x.bl::text || ':t' || x.tg::text
    where x.st in ('anwesend', 'abwesend')
    on conflict (woche_tag, block_idx, tag_idx, pos_idx) do update set
      status = excluded.status, grund = excluded.grund,
      quelle = excluded.quelle, melder = excluded.melder,
      gemeldet_am = excluded.gemeldet_am, updated_at = now();
    get diagnostics n_anw = row_count;

    -- 4.b) la parole du Mitarbeiter sur lui-même
    insert into public.anwesenheit_selbstmeldungen as a
      (woche_tag, block_idx, tag_idx, pos_idx, ma_name, mitarbeiter_id, status,
       gemeldet_am, schicht_id, kv_rest)
    select x.woche, x.bl, x.tg, x.po,
           nullif(x.eintrag->>'name', ''), ma.id,
           x.st::public.anwesenheit_selbst,
           coalesce(nullif(x.eintrag->>'ts', '')::timestamptz, now()),
           s.id,
           x.eintrag - array['st','ts','name','von','grund']
    from (
      select (regexp_match(kv.key, '^(.*)_(\d+)_(\d+)_(\d+)$'))[1]      as woche,
             (regexp_match(kv.key, '^(.*)_(\d+)_(\d+)_(\d+)$'))[2]::int as bl,
             (regexp_match(kv.key, '^(.*)_(\d+)_(\d+)_(\d+)$'))[3]::int as tg,
             (regexp_match(kv.key, '^(.*)_(\d+)_(\d+)_(\d+)$'))[4]::int as po,
             case when jsonb_typeof(kv.value::jsonb) = 'object' then kv.value::jsonb ->>'st'
                  else kv.value::jsonb #>> '{}' end                             as st,
             case when jsonb_typeof(kv.value::jsonb) = 'object' then kv.value::jsonb
                  else '{}'::jsonb end                                   as eintrag
      from jsonb_each(v) kv
      where kv.key ~ '^.*_\d+_\d+_\d+$'
    ) x
    left join public.mitarbeiter ma
           on lower(btrim(ma.name)) = lower(btrim(coalesce(x.eintrag->>'name', '')))
          and ma.deleted_at is null
    left join public.schichten s
           on s.source_key = 'plan:' || x.woche || ':b' || x.bl::text || ':t' || x.tg::text
    where x.st in ('unterwegs', 'vorort', 'feierabend')
    on conflict (woche_tag, block_idx, tag_idx, pos_idx) do update set
      status = excluded.status, ma_name = excluded.ma_name,
      gemeldet_am = excluded.gemeldet_am, updated_at = now();
    get diagnostics n_sm = row_count;

    select count(*) into n_unlesbar
    from jsonb_each(v) kv
    where kv.key !~ '^.*_\d+_\d+_\d+$';
  end if;

  return jsonb_build_object(
    'durchfuehrung_befunde', n_df, 'einsatz_kontrollen', n_ek,
    'ist_zeiten', n_ist, 'anwesenheit_befunde', n_anw,
    'anwesenheit_selbstmeldungen', n_sm,
    'anwesen_schluessel_unlesbar', n_unlesbar);
end $$;

revoke execute on function public.reprise_durchfuehrung_aus_kv() from public, anon, authenticated;
grant  execute on function public.reprise_durchfuehrung_aus_kv() to service_role;

-- ----------------------------------------------------------------------------
-- 3) public.reprise_lohn_buero_aus_kv, copie de supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql, lignes 1021 a 1388.
-- ----------------------------------------------------------------------------
create or replace function public.reprise_lohn_buero_aus_kv(p_prefix text default '')
returns table (tabelle text, uebernommen bigint)
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare v jsonb; n bigint;
begin
  perform set_config('josan.intern', 'on', true);

  -- 11.1) state:lohn → lohn_abrechnungen
  select value into v from public.app_state where key = p_prefix || 'state:lohn';
  with q as (
    insert into public.lohn_abrechnungen
      (mitarbeiter_ref, mitarbeiter_id, name, monat, datei_ref, dateiname,
       freigegeben, hochgeladen_am, source_key)
    select e->>'maId', public.lohn_ma_uuid(e->>'maId'), e->>'name', e->>'monat',
           nullif(e->>'fileId', ''), e->>'fname',
           coalesce((e->>'freigegeben')::boolean, false),
           coalesce((e->>'ts')::timestamptz, now()),
           p_prefix || 'state:lohn|' || (e->>'id')
      from jsonb_array_elements(case when jsonb_typeof(v) = 'array' then v else '[]'::jsonb end) e
     where public.ist_monat(e->>'monat')
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'lohn_abrechnungen'; uebernommen := n; return next;

  -- 11.2) state:lohnabschluss → lohn_abrechnungsstand
  --       { "YYYY-MM": { <maId|nom>: "ts" | null } } ; null = décoché.
  select value into v from public.app_state where key = p_prefix || 'state:lohnabschluss';
  with q as (
    insert into public.lohn_abrechnungsstand
      (monat, mitarbeiter_ref, mitarbeiter_id, abgerechnet, abgerechnet_am, source_key)
    select m.key, r.key, public.lohn_ma_uuid(r.key),
           jsonb_typeof(r.value::jsonb) = 'string',
           case when jsonb_typeof(r.value::jsonb) = 'string' then (r.value::jsonb #>> '{}')::timestamptz end,
           p_prefix || 'state:lohnabschluss|' || m.key || '|' || r.key
      from jsonb_each(public.als_objekt(v)) m,
           lateral jsonb_each(case when jsonb_typeof(m.value::jsonb) = 'object' then m.value::jsonb else '{}'::jsonb end) r
     where public.ist_monat(m.key)
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'lohn_abrechnungsstand'; uebernommen := n; return next;

  -- 11.3) state:lohnkonfig → lohn_konfig (un réglage par ligne)
  select value into v from public.app_state where key = p_prefix || 'state:lohnkonfig';
  with q as (
    insert into public.lohn_konfig (schluessel, wert, source_key)
    select k.key, k.value, p_prefix || 'state:lohnkonfig|' || k.key
      from jsonb_each(public.als_objekt(v)) k
     where k.key in ('ausfallBezahltZuschlaege', 'nurBestaetigt', 'rundung', 'zielStundenWoche')
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'lohn_konfig'; uebernommen := n; return next;

  -- 11.4) state:lohnsaetze → cinq tables de barème
  select value into v from public.app_state where key = p_prefix || 'state:lohnsaetze';

  --  a) loehne[maId].std                → grundlohn
  --  b) loehne[maId][<Funktion>]        → funktionssatz (taux fixe)
  --  c) loehne[maId].zusaetze[<code>]   → eigener_zusatz
  with q as (
    insert into public.lohn_stundensaetze (mitarbeiter_ref, mitarbeiter_id, art, funktion, satz, source_key)
    select * from (
      select ma.key, public.lohn_ma_uuid(ma.key), 'grundlohn'::public.lohn_satz_art, null::text,
             (ma.value::jsonb ->>'std')::numeric,
             p_prefix || 'state:lohnsaetze|loehne|' || ma.key || '|grundlohn'
        from jsonb_each(public.als_objekt(v->'loehne')) ma
       where (ma.value::jsonb ->>'std') ~ '^-?[0-9]+([.,][0-9]+)?$'
      union all
      select ma.key, public.lohn_ma_uuid(ma.key), 'funktionssatz', f.key,
             (f.value::jsonb #>> '{}')::numeric,
             p_prefix || 'state:lohnsaetze|loehne|' || ma.key || '|funktionssatz|' || f.key
        from jsonb_each(public.als_objekt(v->'loehne')) ma,
             lateral jsonb_each(case when jsonb_typeof(ma.value::jsonb) = 'object' then ma.value::jsonb else '{}'::jsonb end) f
       where f.key not in ('std', 'zusaetze')
         and (f.value::jsonb #>> '{}') ~ '^-?[0-9]+([.][0-9]+)?$'
      union all
      select ma.key, public.lohn_ma_uuid(ma.key), 'eigener_zusatz', z.key,
             (z.value::jsonb #>> '{}')::numeric,
             p_prefix || 'state:lohnsaetze|loehne|' || ma.key || '|eigener_zusatz|' || z.key
        from jsonb_each(public.als_objekt(v->'loehne')) ma,
             lateral jsonb_each(case when jsonb_typeof(ma.value::jsonb ->'zusaetze') = 'object'
                                     then ma.value::jsonb ->'zusaetze' else '{}'::jsonb end) z
       where (z.value::jsonb #>> '{}') ~ '^-?[0-9]+([.][0-9]+)?$'
    ) s
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'lohn_stundensaetze'; uebernommen := n; return next;

  with q as (
    insert into public.lohn_funktionszusaetze (funktion, zusatz, source_key)
    select f.key, (f.value::jsonb #>> '{}')::numeric,
           p_prefix || 'state:lohnsaetze|funktionsZusaetze|' || f.key
      from jsonb_each(public.als_objekt(v->'funktionsZusaetze')) f
     where (f.value::jsonb #>> '{}') ~ '^-?[0-9]+([.][0-9]+)?$'
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'lohn_funktionszusaetze'; uebernommen := n; return next;

  with q as (
    insert into public.lohn_zuschlagsregeln
      (regel_ref, name, proz, typ, von, bis, tage, aktiv, lohnart, gueltig_ab, source_key)
    select r->>'id', coalesce(r->>'name', r->>'id'),
           coalesce(nullif(r->>'proz', '')::numeric, 0),
           coalesce(nullif(r->>'typ', ''), 'tag'),
           nullif(r->>'von', '')::time, nullif(r->>'bis', '')::time,
           coalesce((select array_agg((t #>> '{}')::int)
                       from jsonb_array_elements(public.als_array(r->'tage')) t), '{}'),
           coalesce((r->>'aktiv')::boolean, true),
           nullif(r->>'lohnart', '')::int,
           case when (r->>'gueltigAb') ~ '^\d{4}-\d{2}-\d{2}$' then (r->>'gueltigAb')::date end,
           p_prefix || 'state:lohnsaetze|zuschlaege|regeln|' || (r->>'id')
             || coalesce('|' || nullif(r->>'gueltigAb', ''), '')
      from jsonb_array_elements(public.als_array(v->'zuschlaege'->'regeln')) r
     where nullif(r->>'id', '') is not null
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'lohn_zuschlagsregeln'; uebernommen := n; return next;

  with q as (
    insert into public.lohn_feiertage (datum, source_key)
    select (d #>> '{}')::date, p_prefix || 'state:lohnsaetze|zuschlaege|feiertage|' || (d #>> '{}')
      from jsonb_array_elements(public.als_array(v->'zuschlaege'->'feiertage')) d
     where (d #>> '{}') ~ '^\d{4}-\d{2}-\d{2}$'
    on conflict (datum) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'lohn_feiertage'; uebernommen := n; return next;

  with q as (
    insert into public.lohn_vma_regeln (gueltig_ab, modus, satz, schwelle, lohnart, source_key)
    select case when (v->'vma'->>'gueltigAb') ~ '^\d{4}-\d{2}-\d{2}$'
                then (v->'vma'->>'gueltigAb')::date else date '1970-01-01' end,
           case when v->'vma'->>'modus' = 'auszahlung' then 'auszahlung' else 'hinweis' end::public.vma_modus,
           coalesce(nullif(v->'vma'->>'satz', '')::numeric, 14),
           coalesce(nullif(coalesce(v->'vma'->>'schwelle', v->'vma'->>'abStunden'), '')::numeric, 8),
           nullif(v->'vma'->>'lohnart', '')::int,
           p_prefix || 'state:lohnsaetze|vma|'
             || coalesce(nullif(v->'vma'->>'gueltigAb', ''), '1970-01-01')
     where jsonb_typeof(v->'vma') = 'object'
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'lohn_vma_regeln'; uebernommen := n; return next;

  -- 11.5) state:lohnfreigabe → lohn_freigaben ; clef « monat|maId »
  select value into v from public.app_state where key = p_prefix || 'state:lohnfreigabe';
  with q as (
    insert into public.lohn_freigaben
      (monat, mitarbeiter_ref, mitarbeiter_id, name, status, freigegeben_von, freigabe_ts,
       zurueck_von, zurueck_ts, zurueck_grund, source_key)
    select f.value::jsonb ->>'monat', f.value::jsonb ->>'mitarbeiterId', public.lohn_ma_uuid(f.value::jsonb ->>'mitarbeiterId'),
           f.value::jsonb ->>'name',
           case when f.value::jsonb ->>'status' = 'freigegeben' then 'freigegeben'
                else 'zurückgenommen' end::public.lohn_freigabe_status,
           f.value::jsonb ->>'freigegebenVon', nullif(f.value::jsonb ->>'freigabeTs', '')::timestamptz,
           f.value::jsonb ->>'freigabeZurueckVon', nullif(f.value::jsonb ->>'freigabeZurueckTs', '')::timestamptz,
           -- Une reprise ancienne sans motif ne peut pas entrer sans mentir :
           -- on inscrit qu'il manque, on n'en invente pas un.
           case when f.value::jsonb ->>'status' <> 'freigegeben'
                then coalesce(nullif(btrim(f.value::jsonb ->>'freigabeZurueckGrund'), ''),
                              'Grund nicht erfasst (Übernahme aus state:lohnfreigabe)') end,
           p_prefix || 'state:lohnfreigabe|' || f.key
      from jsonb_each(public.als_objekt(v)) f
     where public.ist_monat(f.value::jsonb ->>'monat')
       and nullif(f.value::jsonb ->>'mitarbeiterId', '') is not null
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'lohn_freigaben'; uebernommen := n; return next;

  -- 11.6) state:lohnklaerung → lohn_klaerungsfaelle
  select value into v from public.app_state where key = p_prefix || 'state:lohnklaerung';
  with q as (
    insert into public.lohn_klaerungsfaelle
      (nummer, monat, name, schicht_ref, grund, frist, status, frage, frage_ts,
       antwort, antwort_von, antwort_ts, entscheidung, geklaert_von, geklaert_ts,
       freigegeben_von, freigabe_ts, verworfen, verworfen_von, verworfen_ts,
       verworfen_grund, angelegt_von, created_at, source_key)
    select nullif(e->>'nummer', '')::int,
           nullif(e->>'monat', ''), e->>'name', nullif(e->>'schicht', ''), e->>'grund',
           case when (e->>'frist') ~ '^\d{4}-\d{2}-\d{2}$' then (e->>'frist')::date end,
           coalesce(nullif(e->>'status', ''), 'Klärung erforderlich')::public.lohn_klaerung_status,
           e->>'frage', nullif(e->>'frageTs', '')::timestamptz,
           e->>'antwort', e->>'antwortVon', nullif(e->>'antwortTs', '')::timestamptz,
           e->>'entscheidung', e->>'geklaertVon', nullif(e->>'geklaertTs', '')::timestamptz,
           e->>'freigegebenVon', nullif(e->>'freigabeTs', '')::timestamptz,
           coalesce((e->>'verworfen')::boolean, false),
           e->>'verworfenVon', nullif(e->>'verworfenTs', '')::timestamptz,
           case when coalesce((e->>'verworfen')::boolean, false)
                then coalesce(nullif(btrim(e->>'verworfenGrund'), ''),
                              'Grund nicht erfasst (Übernahme aus state:lohnklaerung)') end,
           e->>'von', coalesce(nullif(e->>'createdAt', '')::timestamptz, now()),
           p_prefix || 'state:lohnklaerung|' || (e->>'id')
      from jsonb_array_elements(case when jsonb_typeof(v) = 'array' then v else '[]'::jsonb end) e
     where nullif(e->>'name', '') is not null and nullif(e->>'grund', '') is not null
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'lohn_klaerungsfaelle'; uebernommen := n; return next;

  -- 11.7) state:lohnexporte.items → lohn_exporte
  select value into v from public.app_state where key = p_prefix || 'state:lohnexporte';
  with q as (
    insert into public.lohn_exporte
      (schluessel, kanal, monat, typ, art, modul, dateiname, mitarbeiter_ref, mitarbeiter_id,
       personen, ohne_freigabe, umfang, herkunft, pruefsumme, summe_quelle, status,
       akteur, rolle, abgelegt_am, ersetzt_am, source_key)
    select coalesce(nullif(e->>'schluessel', ''),
                    concat_ws('|', e->>'monat', e->>'typ', e->>'mitarbeiter')),
           case when e->>'kanal' = 'buero' then 'buero' else 'baustelle' end::public.lohn_export_kanal,
           nullif(e->>'monat', ''), e->>'typ', e->>'art', e->>'modul',
           coalesce(nullif(e->>'datei', ''),
                    concat_ws(' ', coalesce(nullif(e->>'typ', ''), 'Datei'), e->>'monat', e->>'mitarbeiter')),
           nullif(e->>'mitarbeiter', ''), public.lohn_ma_uuid(e->>'mitarbeiter'),
           nullif(e->>'personen', '')::int, nullif(e->>'ohneFreigabe', '')::int,
           nullif(e->>'umfang', ''), coalesce(nullif(e->>'herkunft', ''), 'Lohn-Export'),
           e->>'pruefsumme', e->>'summeQuelle',
           case when e->>'status' = 'archiviert' then 'archiviert' else 'aktuell' end::public.lohn_export_stand,
           e->>'akteur', e->>'rolle',
           coalesce(nullif(e->>'ts', '')::timestamptz, now()),
           nullif(e->>'ersetztAm', '')::timestamptz,
           p_prefix || 'state:lohnexporte|' || (e->>'id')
      from jsonb_array_elements(
             case when jsonb_typeof(v->'items') = 'array' then v->'items' else '[]'::jsonb end) e
     where nullif(e->>'typ', '') is not null
       and (e->>'typ') in ('DATEV','CSV','PDF','Excel','Nachweis','Verlauf')
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'lohn_exporte'; uebernommen := n; return next;
  -- Le chaînage remplaçant → remplacé se repose une fois les lignes en place.
  update public.lohn_exporte a
     set ersetzt_durch = b.id
    from public.lohn_exporte b, public.app_state s,
         lateral jsonb_array_elements(
           case when jsonb_typeof(s.value::jsonb ->'items') = 'array' then s.value::jsonb ->'items' else '[]'::jsonb end) e
   where s.key = p_prefix || 'state:lohnexporte'
     and a.source_key = p_prefix || 'state:lohnexporte|' || (e->>'id')
     and b.source_key = p_prefix || 'state:lohnexporte|' || (e->>'ersetztDurch')
     and a.ersetzt_durch is null;

  -- 11.8) state:nachweis → lohn_nachweis_azk ; clef « maId|monat »
  select value into v from public.app_state where key = p_prefix || 'state:nachweis';
  with q as (
    insert into public.lohn_nachweis_azk
      (monat, mitarbeiter_ref, mitarbeiter_id, azk_vormonat, autor, erfasst_am, grund, source_key)
    select split_part(k.key, '|', 2), split_part(k.key, '|', 1),
           public.lohn_ma_uuid(split_part(k.key, '|', 1)),
           nullif(k.value::jsonb ->>'azkVormonat', '')::numeric,
           k.value::jsonb ->>'autor',
           coalesce(nullif(k.value::jsonb ->>'datum', '')::timestamptz, now()),
           k.value::jsonb ->>'grund',
           p_prefix || 'state:nachweis|' || k.key
      from jsonb_each(public.als_objekt(v)) k
     where public.ist_monat(split_part(k.key, '|', 2))
       and nullif(split_part(k.key, '|', 1), '') is not null
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'lohn_nachweis_azk'; uebernommen := n; return next;

  -- 11.9) state:bueroabschluss → buero_monatsabschluss (+ son verlauf)
  --       AVANT buero_zeiten : le verrou du §6 doit connaître les mois clos.
  select value into v from public.app_state where key = p_prefix || 'state:bueroabschluss';
  with q as (
    insert into public.buero_monatsabschluss (monat, status, schnappschuss, von, ts, source_key)
    select m.key,
           case when coalesce(m.value::jsonb ->>'status', 'offen') = 'offen' then 'offen'
                else 'geschlossen' end::public.monatsstand,
           m.value::jsonb ->'schnappschuss', m.value::jsonb ->>'von',
           coalesce(nullif(m.value::jsonb ->>'ts', '')::timestamptz, now()),
           p_prefix || 'state:bueroabschluss|' || m.key
      from jsonb_each(public.als_objekt(v)) m
     where public.ist_monat(m.key)
       -- Un mois dit « geschlossen » SANS photo ne peut pas entrer clos : la
       -- contrainte le refuserait. Il entre OUVERT, et la ligne de reprise le
       -- dit. On ne fabrique pas une photo qui n'a pas été prise.
       and (coalesce(m.value::jsonb ->>'status', 'offen') = 'offen' or m.value ? 'schnappschuss')
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'buero_monatsabschluss'; uebernommen := n; return next;

  with q as (
    insert into public.buero_abschluss_verlauf (monat, aktion, akteur, ts, source_key)
    select m.key,
           case when h.value::jsonb ->>'aktion' = 'geschlossen' then 'geschlossen'
                else 'wieder_geoeffnet' end,
           h.value::jsonb ->>'akteur',
           coalesce(nullif(h.value::jsonb ->>'ts', '')::timestamptz, now()),
           p_prefix || 'state:bueroabschluss|' || m.key || '|verlauf|' || h.ordinality
      from jsonb_each(public.als_objekt(v)) m,
           lateral jsonb_array_elements(
             case when jsonb_typeof(m.value::jsonb ->'verlauf') = 'array'
                  then m.value::jsonb ->'verlauf' else '[]'::jsonb end) with ordinality h(value, ordinality)
     where exists (select 1 from public.buero_monatsabschluss b where b.monat = m.key)
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'buero_abschluss_verlauf'; uebernommen := n; return next;

  -- 11.10) state:buerokonfig → buero_konditionen
  --        Le KV ne porte AUCUNE date d'effet : la condition reprise vaut
  --        « depuis toujours » (1970-01) pour ne rien antidater ni écraser.
  select value into v from public.app_state where key = p_prefix || 'state:buerokonfig';
  with q as (
    insert into public.buero_konditionen
      (mitarbeiter_ref, mitarbeiter_id, gueltig_ab, modus, fixgehalt,
       stunden_tag, stunden_woche, stunden_monat, notiz, gesetzt_von, gesetzt_ts, source_key)
    select k.key, public.lohn_ma_uuid(k.key), '1970-01',
           case when k.value::jsonb ->>'modus' = 'fix' then 'fix' else 'stunden' end::public.buero_lohn_modus,
           nullif(k.value::jsonb ->>'fixgehalt', '')::numeric,
           nullif(k.value::jsonb ->>'stundenTag', '')::numeric,
           nullif(k.value::jsonb ->>'stundenWoche', '')::numeric,
           nullif(k.value::jsonb ->>'stundenMonat', '')::numeric,
           k.value::jsonb ->>'notiz', k.value::jsonb ->>'von',
           coalesce(nullif(k.value::jsonb ->>'ts', '')::timestamptz, now()),
           p_prefix || 'state:buerokonfig|' || k.key
      from jsonb_each(public.als_objekt(v)) k
     where jsonb_typeof(k.value::jsonb) = 'object'
       and (k.value::jsonb ->>'modus' <> 'fix' or nullif(k.value::jsonb ->>'fixgehalt', '') is not null)
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'buero_konditionen'; uebernommen := n; return next;

  -- 11.11) state:buero → buero_zeiten (corbeille comprise)
  select value into v from public.app_state where key = p_prefix || 'state:buero';
  with q as (
    insert into public.buero_zeiten
      (mitarbeiter_ref, mitarbeiter_id, datum, von, bis, stunden, notiz, akteur, erfasst_am,
       geprueft, geprueft_von, geprueft_ts,
       geprueft_zurueck_von, geprueft_zurueck_ts, geprueft_zurueck_grund,
       geloescht, geloescht_von, geloescht_am, loesch_grund, source_key)
    select e->>'maId', public.lohn_ma_uuid(e->>'maId'), (e->>'datum')::date,
           nullif(e->>'von', '')::time, nullif(e->>'bis', '')::time,
           (e->>'stunden')::numeric, e->>'notiz', e->>'akteur',
           coalesce(nullif(e->>'ts', '')::timestamptz, now()),
           (e->'geprueft') is not null and jsonb_typeof(e->'geprueft') = 'object',
           e->'geprueft'->>'von', nullif(e->'geprueft'->>'ts', '')::timestamptz,
           e->'gepruefetZurueck'->>'von', nullif(e->'gepruefetZurueck'->>'ts', '')::timestamptz,
           case when jsonb_typeof(e->'gepruefetZurueck') = 'object'
                then coalesce(nullif(btrim(e->'gepruefetZurueck'->>'grund'), ''),
                              'Grund nicht erfasst (Übernahme aus state:buero)') end,
           coalesce((e->>'geloescht')::boolean, false),
           e->>'geloeschtVon', nullif(e->>'deletedAt', '')::timestamptz,
           case when coalesce((e->>'geloescht')::boolean, false)
                then coalesce(nullif(btrim(e->>'loeschGrund'), ''),
                              'Grund nicht erfasst (Übernahme aus state:buero)') end,
           p_prefix || 'state:buero|' || (e->>'id')
      from jsonb_array_elements(case when jsonb_typeof(v) = 'array' then v else '[]'::jsonb end) e
     where (e->>'datum') ~ '^\d{4}-\d{2}-\d{2}$'
       and (e->>'stunden') ~ '^[0-9]+([.][0-9]+)?$' and (e->>'stunden')::numeric > 0
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'buero_zeiten'; uebernommen := n; return next;

  perform set_config('josan.intern', '', true);
  return;
end $$;

revoke all on function public.reprise_lohn_buero_aus_kv(text) from public, anon, authenticated;

-- ----------------------------------------------------------------------------
-- 4) public.reprise_lohn_buero_pruefen, copie de supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql, lignes 1400 a 1458.
-- ----------------------------------------------------------------------------
create or replace function public.reprise_lohn_buero_pruefen(p_prefix text default '')
returns table (couloir text, im_kv bigint, in_tabellen bigint)
language sql stable
security definer set search_path = public, pg_temp
as $$
  with kv as (select key, value from public.app_state)
  select 'state:lohn',
         (select count(*) from kv, lateral jsonb_array_elements(
            case when jsonb_typeof(kv.value::jsonb)='array' then kv.value::jsonb else '[]'::jsonb end)
           where kv.key = p_prefix||'state:lohn'),
         (select count(*) from public.lohn_abrechnungen)
  union all select 'state:lohnabschluss',
         (select count(*) from kv, lateral jsonb_each(public.als_objekt(kv.value::jsonb)) m,
            lateral jsonb_each(case when jsonb_typeof(m.value::jsonb)='object' then m.value::jsonb else '{}'::jsonb end)
           where kv.key = p_prefix||'state:lohnabschluss'),
         (select count(*) from public.lohn_abrechnungsstand)
  union all select 'state:lohnkonfig',
         (select count(*) from kv, lateral jsonb_each(public.als_objekt(kv.value::jsonb))
           where kv.key = p_prefix||'state:lohnkonfig'),
         (select count(*) from public.lohn_konfig)
  union all select 'state:lohnsaetze',
         (select count(*) from kv where kv.key = p_prefix||'state:lohnsaetze'),
         (select count(*) from public.lohn_stundensaetze)
       + (select count(*) from public.lohn_funktionszusaetze)
       + (select count(*) from public.lohn_zuschlagsregeln)
       + (select count(*) from public.lohn_feiertage)
       + (select count(*) from public.lohn_vma_regeln)
  union all select 'state:lohnfreigabe',
         (select count(*) from kv, lateral jsonb_each(public.als_objekt(kv.value::jsonb))
           where kv.key = p_prefix||'state:lohnfreigabe'),
         (select count(*) from public.lohn_freigaben)
  union all select 'state:lohnklaerung',
         (select count(*) from kv, lateral jsonb_array_elements(
            case when jsonb_typeof(kv.value::jsonb)='array' then kv.value::jsonb else '[]'::jsonb end)
           where kv.key = p_prefix||'state:lohnklaerung'),
         (select count(*) from public.lohn_klaerungsfaelle)
  union all select 'state:lohnexporte',
         (select count(*) from kv, lateral jsonb_array_elements(
            case when jsonb_typeof(kv.value::jsonb ->'items')='array' then kv.value::jsonb ->'items' else '[]'::jsonb end)
           where kv.key = p_prefix||'state:lohnexporte'),
         (select count(*) from public.lohn_exporte)
  union all select 'state:nachweis',
         (select count(*) from kv, lateral jsonb_each(public.als_objekt(kv.value::jsonb))
           where kv.key = p_prefix||'state:nachweis'),
         (select count(*) from public.lohn_nachweis_azk)
  union all select 'state:buero',
         (select count(*) from kv, lateral jsonb_array_elements(
            case when jsonb_typeof(kv.value::jsonb)='array' then kv.value::jsonb else '[]'::jsonb end)
           where kv.key = p_prefix||'state:buero'),
         (select count(*) from public.buero_zeiten)
  union all select 'state:buerokonfig',
         (select count(*) from kv, lateral jsonb_each(public.als_objekt(kv.value::jsonb))
           where kv.key = p_prefix||'state:buerokonfig'),
         (select count(*) from public.buero_konditionen)
  union all select 'state:bueroabschluss',
         (select count(*) from kv, lateral jsonb_each(public.als_objekt(kv.value::jsonb))
           where kv.key = p_prefix||'state:bueroabschluss'),
         (select count(*) from public.buero_monatsabschluss);
$$;

revoke all on function public.reprise_lohn_buero_pruefen(text) from public, anon;
grant execute on function public.reprise_lohn_buero_pruefen(text) to authenticated;

-- ----------------------------------------------------------------------------
-- 5) public.uebernahme_chat_notif_dateien, copie de supabase/migrations/20260912200000_chat_notif_dateien_je_zeile.sql, lignes 859 a 1213.
-- ----------------------------------------------------------------------------
create or replace function public.uebernahme_chat_notif_dateien()
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v      jsonb;
  r      record;
  e      jsonb;
  z      jsonb;
  k      text;
  v_konv uuid;
  v_typ  text;
  v_post uuid;
  v_txt  text;
  n_datei int := 0; n_bild int := 0; n_chat int := 0; n_msg int := 0;
  n_les  int := 0; n_mit int := 0; n_post int := 0; n_emp int := 0;
  n_notif int := 0; n_quitt int := 0; n_foto int := 0; n_korb int := 0;
  n_status int := 0; n_archiv int := 0;
begin
  -- (a) LES FICHIERS. file:<id> porte un objet {name,type,data} ;
  --     foto:<id> porte la data URL NUE (App.jsx:12028 et 14778) : deux formes,
  --     une seule table, et aucune des deux n est devinée.
  for r in select s.key as kk, s.value as vv from public.app_state s
            where (s.key like 'file:%' or s.key like 'foto:%')
              and s.value is not null and s.value <> 'null'
              and s.key not like 'demo:%'
  loop
    begin
      v := r.vv::jsonb;
      if jsonb_typeof(v) = 'string' then
        v_txt := v #>> '{}';
        insert into public.dateien (bucket, pfad, name, mime, inhalt, klassifikation,
               source_key, groesse_bytes)
        values ('kv', 'kv/' || r.kk, r.kk,
                nullif(substring(v_txt from '^data:([^;,]+)'), ''),
                v_txt,
                case when r.kk like 'foto:%' then 'portrait' else 'datei' end,
                r.kk, length(v_txt))
        on conflict (source_key) where source_key is not null do nothing;
      else
        insert into public.dateien (bucket, pfad, name, mime, inhalt, klassifikation,
               source_key, groesse_bytes)
        values ('kv', 'kv/' || r.kk, coalesce(v->>'name', r.kk), v->>'type', v->>'data',
                case when r.kk like 'foto:%' then 'portrait' else 'datei' end,
                r.kk, length(coalesce(v->>'data', '')))
        on conflict (source_key) where source_key is not null do nothing;
      end if;
      n_datei := n_datei + 1;
    exception when others then
      raise notice 'Datei % uebersprungen: %', r.kk, sqlerrm;
    end;
  end loop;

  -- (b) LES PORTRAITS. Le pointeur quitte app:stammdaten et state:dispoprofiles.
  for r in select d.id as did, d.source_key as sk from public.dateien d
            where d.source_key like 'foto:%'
  loop
    insert into public.profilbilder (inhaber_art, inhaber_id, mitarbeiter_id, datei_id, source_key)
    values (
      case when r.sk like 'foto:d:%' then 'zugang' else 'mitarbeiter' end::public.bild_inhaber_art,
      case when r.sk like 'foto:d:%' then lower(substring(r.sk from 8)) else substring(r.sk from 6) end,
      case when r.sk like 'foto:d:%' then null
           else (select m.id from public.mitarbeiter m where m.source_key = substring(r.sk from 6)) end,
      r.did, r.sk)
    on conflict (inhaber_art, inhaber_id) do nothing;
    n_bild := n_bild + 1;
  end loop;

  -- (c) LE CHAT. Les fils, puis leurs messages, puis les lectures. L archivage
  --     vient à la fin (voir l en-tête du §15).
  for r in select s.key as kk, s.value as vv from public.app_state s
            where s.key like 'chat:konv:%' and s.value is not null and s.value <> 'null'
              and s.key not like 'demo:%'
  loop
    begin
      v := r.vv::jsonb;
      k := substring(r.kk from 11);
      v_typ := case left(k, 2)
                 when 'a_' then 'abteilung'
                 when 'b_' then 'baustelle'
                 when 's_' then 'schicht'
                 when 'd_' then 'direkt'
                 else 'gruppe' end;
      insert into public.konversationen (typ, status, source_key, abteilung_id,
             mitarbeiter_id, woche_tag, block_index, tag_index)
      values (v_typ::public.konversation_typ, 'aktiv', k,
              case when v_typ = 'abteilung' then substring(k from '^a_([^_]+)_') end,
              case when v_typ = 'abteilung' then substring(k from '^a_[^_]+_(.+)$') end,
              substring(k from '^[bs]_(.+)_b[0-9]+'),
              nullif(substring(k from '_b([0-9]+)'), '')::int,
              nullif(substring(k from '_t([0-9]+)$'), '')::int)
      on conflict (source_key) where source_key is not null do nothing;
      select kv.id into v_konv from public.konversationen kv where kv.source_key = k;
      n_chat := n_chat + 1;

      for e in select jsonb_array_elements(public.als_array(v->'messages'))
      loop
        -- La contrainte du fil exige un texte, une pièce, ou un retrait. Un
        -- message qui n a aucun des trois n est pas une bulle : on ne
        -- l invente pas, et on ne fait pas échouer le fil pour lui.
        continue when coalesce(nullif(e->>'text', ''), e->>'dateiId', e->>'dateiName') is null
                  and not coalesce((e->>'zurueckgezogen')::boolean, false);
        insert into public.nachrichten (konversation_id, text, von_name, von_rolle, von_ma_id,
               sende_schluessel, source_id, datei_source_id, datei_name, gepinnt,
               zurueckgezogen, zurueckgezogen_am, bearbeitet_am, created_at)
        values (v_konv, nullif(e->>'text', ''), e->>'vonName', e->>'vonRolle', e->>'vonId',
                nullif(e->>'sendeSchluessel', ''), e->>'id',
                nullif(e->>'dateiId', ''), nullif(e->>'dateiName', ''),
                coalesce((e->>'gepinnt')::boolean, false),
                coalesce((e->>'zurueckgezogen')::boolean, false),
                nullif(e->>'zurueckgezogenAm', '')::timestamptz,
                nullif(e->>'bearbeitetAm', '')::timestamptz,
                coalesce(nullif(e->>'ts', '')::timestamptz, now()))
        on conflict (konversation_id, source_id) do nothing;
        n_msg := n_msg + 1;

        for z in select jsonb_array_elements(public.als_array(e->'gelesenVon'))
        loop
          insert into public.nachricht_lesungen (nachricht_id, leser_id)
          select n.id, z #>> '{}' from public.nachrichten n
           where n.konversation_id = v_konv and n.source_id = e->>'id'
          on conflict do nothing;
          n_les := n_les + 1;
        end loop;
      end loop;
    exception when others then
      raise notice 'Konversation % uebersprungen: %', r.kk, sqlerrm;
    end;
  end loop;

  -- (d) LE FIL MITARBEITER VERS DISPOSITION.
  select s.value::jsonb into v from public.app_state s where s.key = 'state:msgs';
  for e in select jsonb_array_elements(public.als_array(v))
  loop
    insert into public.mitteilungen (source_id, mitarbeiter_source_id, mitarbeiter_id,
           mitarbeiter_name, richtung, von_name, thema, text, gesendet_am,
           gelesen_dispo, gelesen_ma, bearbeitet_am)
    values (e->>'id', e->>'maId',
            (select m.id from public.mitarbeiter m where m.source_key = e->>'maId'),
            e->>'name',
            case when e->>'from' = 'ma' then 'ma' else 'dispo' end::public.mitteilung_richtung,
            e->>'von', e->>'topic', coalesce(e->>'text', ''),
            coalesce(nullif(e->>'ts', '')::timestamptz, now()),
            coalesce((e->>'rd')::boolean, false),
            coalesce((e->>'rm')::boolean, false),
            nullif(e->>'edit', '')::timestamptz)
    on conflict (source_id) do nothing;
    n_mit := n_mit + 1;
  end loop;

  -- (e) LE COURRIER INTERNE, et ses destinataires un par un.
  select s.value::jsonb into v from public.app_state s where s.key = 'state:dispomsgs';
  for e in select jsonb_array_elements(public.als_array(v))
  loop
    insert into public.interne_post (source_id, von_email, von_name, text, gesendet_am)
    values (e->>'id', lower(e->>'from'), e->>'fromName', coalesce(e->>'text', ''),
            coalesce(nullif(e->>'ts', '')::timestamptz, now()))
    on conflict (source_id) do nothing;
    select p.id into v_post from public.interne_post p where p.source_id = e->>'id';
    n_post := n_post + 1;

    for z in select jsonb_array_elements(public.als_array(e->'to'))
    loop
      insert into public.interne_post_empfaenger (post_id, empfaenger, art, gelesen)
      values (v_post, lower(z #>> '{}'), 'an',
              jsonb_exists(coalesce(e->'readBy', '[]'::jsonb), z #>> '{}'))
      on conflict (post_id, empfaenger) do nothing;
      n_emp := n_emp + 1;
    end loop;
    for z in select jsonb_array_elements(public.als_array(e->'cc'))
    loop
      insert into public.interne_post_empfaenger (post_id, empfaenger, art, gelesen)
      values (v_post, lower(z #>> '{}'), 'cc',
              jsonb_exists(coalesce(e->'readBy', '[]'::jsonb), z #>> '{}'))
      on conflict (post_id, empfaenger) do nothing;
      n_emp := n_emp + 1;
    end loop;
    -- Un readBy qui ne correspond à aucun destinataire est tout de même une
    -- lecture : on ne jette pas une trace parce qu on ne sait pas la ranger.
    for z in select jsonb_array_elements(public.als_array(e->'readBy'))
    loop
      insert into public.interne_post_empfaenger (post_id, empfaenger, art, gelesen)
      values (v_post, lower(z #>> '{}'), 'leser', true)
      on conflict (post_id, empfaenger) do update
        set gelesen = true
        where interne_post_empfaenger.gelesen = false;
      n_emp := n_emp + 1;
    end loop;
  end loop;

  -- (f) LA CLOCHE.
  select s.value::jsonb into v from public.app_state s where s.key = 'state:notifv2';
  for e in select jsonb_array_elements(public.als_array(v))
  loop
    insert into public.notifications (source_id, an, typ, prioritaet, titel, text,
           ziel, deadline, created_at)
    values (e->>'id', coalesce(e->>'an', 'global'), coalesce(e->>'typ', 'hinweis'),
            case e->>'prioritaet'
              when 'wichtig'  then 'wichtig'
              when 'kritisch' then 'kritisch'
              else 'info' end::public.notification_prioritaet,
            coalesce(nullif(e->>'titel', ''), nullif(e->>'typ', ''), 'Meldung'),
            e->>'text', e->'ziel',
            nullif(e->>'deadline', '')::timestamptz,
            coalesce(nullif(e->>'created_at', '')::timestamptz, now()))
    on conflict (source_id) where source_id is not null do nothing;
    n_notif := n_notif + 1;
  end loop;

  -- (g) LES ACCUSÉS, un par (avis, lecteur). L ancien format global (id vers
  --     {g,b}, sans espace de destinataire) est repris sous le lecteur
  --     « global » : il a existé, il ne se jette pas.
  select s.value::jsonb into v from public.app_state s where s.key = 'state:notifstatus';
  for k in select jsonb_object_keys(coalesce(v, '{}'::jsonb))
  loop
    if k like 'ma:%' or k like 'dispo:%' or k like 'konto:%' or k = 'global' then
      if jsonb_typeof(v->k) = 'object' then
        for r in select q.key as nid, q.value as st from jsonb_each(v->k) q
        loop
          insert into public.notification_quittungen (notification_id, notif_source_id,
                 leser, gelesen_am, bestaetigt_am, ablehnung_grund)
          values ((select n.id from public.notifications n where n.source_id = r.nid),
                  r.nid, k,
                  nullif(r.st->>'g', '')::timestamptz,
                  nullif(r.st->>'b', '')::timestamptz,
                  nullif(r.st->>'ag', ''))
          on conflict (notif_source_id, leser) do nothing;
          n_quitt := n_quitt + 1;
        end loop;
      end if;
    elsif jsonb_typeof(v->k) = 'object' then
      insert into public.notification_quittungen (notification_id, notif_source_id,
             leser, gelesen_am, bestaetigt_am, ablehnung_grund)
      values ((select n.id from public.notifications n where n.source_id = k),
              k, 'global',
              nullif(v->k->>'g', '')::timestamptz,
              nullif(v->k->>'b', '')::timestamptz,
              nullif(v->k->>'ag', ''))
      on conflict (notif_source_id, leser) do nothing;
      n_quitt := n_quitt + 1;
    end if;
  end loop;

  -- (h) LES PHOTOS DE CHANTIER, dossier par dossier.
  select s.value::jsonb into v from public.app_state s where s.key = 'state:baustellenfotos';
  for k in select jsonb_object_keys(coalesce(v, '{}'::jsonb))
  loop
    continue when k is null or k = '' or k = 'undefined';
    for e in select jsonb_array_elements(public.als_array(v->k))
    loop
      continue when coalesce(e->>'id', e->>'fileId') is null;
      insert into public.baustellen_fotos (source_id, baustelle_key, datei_source_id,
             datei_id, name, notiz, von, aufgenommen_am,
             wiederhergestellt_am, wiederhergestellt_von, wiederhergestellt_grund)
      values (coalesce(e->>'id', 'foto-' || (e->>'fileId')), k, e->>'fileId',
              (select d.id from public.dateien d where d.source_key = 'file:' || (e->>'fileId')),
              coalesce(nullif(e->>'name', ''), 'Foto'), e->>'note', e->>'von',
              coalesce(nullif(e->>'ts', '')::timestamptz, now()),
              nullif(e->>'wiederhergestelltAm', '')::timestamptz,
              e->>'wiederhergestelltVon', e->>'wiederhergestelltGrund')
      on conflict (baustelle_key, source_id) do nothing;
      n_foto := n_foto + 1;
    end loop;
  end loop;

  -- (i) LA CORBEILLE DES PHOTOS : la même table, l état « retirée ».
  select s.value::jsonb into v from public.app_state s
   where s.key = 'state:baustellenfotos_papierkorb';
  for e in select jsonb_array_elements(public.als_array(v))
  loop
    continue when coalesce(e->>'baustelleKey', '') = '';
    continue when coalesce(e->>'id', e->>'fileId') is null;
    insert into public.baustellen_fotos (source_id, baustelle_key, datei_source_id,
           datei_id, name, notiz, von, aufgenommen_am,
           geloescht_am, geloescht_von, geloescht_grund)
    values (coalesce(e->>'id', 'foto-' || (e->>'fileId')), e->>'baustelleKey', e->>'fileId',
            (select d.id from public.dateien d where d.source_key = 'file:' || (e->>'fileId')),
            coalesce(nullif(e->>'name', ''), 'Foto'), e->>'note', e->>'von',
            coalesce(nullif(e->>'ts', '')::timestamptz, now()),
            coalesce(nullif(e->>'deletedAt', '')::timestamptz, now()),
            e->>'geloeschtVon', e->>'geloeschtGrund')
    on conflict (baustelle_key, source_id) do nothing;
    n_korb := n_korb + 1;
  end loop;

  -- (j) LE SUIVI DE TRAVAIL DES PIÈCES.
  select s.value::jsonb into v from public.app_state s where s.key = 'state:dateien_status';
  for k in select jsonb_object_keys(coalesce(v, '{}'::jsonb))
  loop
    continue when jsonb_typeof(v->k) <> 'object';
    insert into public.datei_bearbeitung (stueck_id, status, notiz, bearbeiter, gesetzt_am, datei_id)
    values (k,
            case v->k->>'status'
              when 'in_bearbeitung' then 'in_bearbeitung'
              when 'bearbeitet'     then 'bearbeitet'
              when 'archiviert'     then 'archiviert'
              when 'geloescht'      then 'geloescht'
              else 'neu' end::public.datei_status,
            nullif(v->k->>'notiz', ''), nullif(v->k->>'bearbeiter', ''),
            coalesce(nullif(v->k->>'ts', '')::timestamptz, now()),
            (select d.id from public.dateien d where d.source_key = 'file:' || k))
    on conflict (stueck_id) do nothing;
    n_status := n_status + 1;
  end loop;

  -- (k) L ARCHIVE DES PIÈCES D UN CHANTIER DISPARU.
  select s.value::jsonb into v from public.app_state s where s.key = 'state:dateien_archiv';
  for k in select jsonb_object_keys(coalesce(v, '{}'::jsonb))
  loop
    continue when jsonb_typeof(v->k) <> 'object';
    insert into public.dokument_archiv (source_id, dok_id, datei_source_id, datei_id,
           name, kategorie, bezug, datum, wer, herkunft, quelle_bleibt,
           entfallene_baustelle, quell_key, entfallen_am, entfallen_grund, archiviert_von)
    values (k, coalesce(nullif(v->k->>'dokId', ''), 'entfallen:' || k),
            nullif(v->k->>'dateiId', ''),
            (select d.id from public.dateien d where d.source_key = 'file:' || (v->k->>'dateiId')),
            coalesce(nullif(v->k->>'name', ''), 'Dokument'),
            coalesce(nullif(v->k->>'kategorie', ''), 'sonstige'),
            nullif(v->k->>'bezug', ''),
            nullif(v->k->>'datum', '')::date,
            nullif(v->k->>'wer', ''),
            v->k->'herkunft',
            coalesce((v->k->>'quelleBleibt')::boolean, false),
            nullif(v->k->>'entfalleneBaustelle', ''),
            nullif(v->k->>'quellKey', ''),
            coalesce(nullif(v->k->>'entfallenAm', '')::timestamptz, now()),
            nullif(v->k->>'entfallenGrund', ''),
            nullif(v->k->>'archiviertVon', ''))
    on conflict (source_id) do nothing;
    n_archiv := n_archiv + 1;
  end loop;

  -- (l) ET SEULEMENT MAINTENANT, l archivage des fils : le garde du fil archivé
  --     aurait refusé chacun de leurs messages.
  update public.konversationen kv
     set status        = 'archiviert',
         archiviert_am = coalesce(kv.archiviert_am,
                          nullif(s.value::jsonb->>'archiviertAm', '')::timestamptz, now()),
         archiviert_von = coalesce(kv.archiviert_von, s.value::jsonb->>'archiviertVon'),
         archiv_grund   = coalesce(kv.archiv_grund, s.value::jsonb->>'archivGrund')
    from public.app_state s
   where s.key = 'chat:konv:' || kv.source_key
     and kv.source_key is not null
     and kv.status = 'aktiv'
     and (s.value::jsonb->>'archiviertAm') is not null;

  return jsonb_build_object(
    'dateien', n_datei, 'profilbilder', n_bild,
    'konversationen', n_chat, 'nachrichten', n_msg, 'lesungen', n_les,
    'mitteilungen', n_mit, 'interne_post', n_post, 'empfaenger', n_emp,
    'notifications', n_notif, 'quittungen', n_quitt,
    'baustellen_fotos', n_foto, 'papierkorb', n_korb,
    'datei_bearbeitung', n_status, 'dokument_archiv', n_archiv);
end $$;

revoke execute on function public.uebernahme_chat_notif_dateien() from public, anon, authenticated;
grant execute on function public.uebernahme_chat_notif_dateien() to service_role;
