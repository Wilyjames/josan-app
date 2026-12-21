-- =============================================================================
-- INVERSE de 20261206100500_kraftstoff_lexoffice_ersetzt_pruefen.sql (M10-L, mission 21 pt 6) — JAMAIS JOUÉ D'OFFICE.
-- GARDE, avant toute écriture :
--  · 55000 tant que read_from["kraftstoff:lexoffice_ersetzt_pruefen_1206"] = "an" (l'éteindre d'abord) ;
--  · 55000 si le corps en place de kraftstoff_lexoffice_eintragen n'est ni celui que pose 20261206100500
--    (md5 9eab1062cd4dc82437ea4d3662ae0fba) ni celui que cet inverse rend (md5 c459bcb5d0dadea1d4c275386d11a237, rejouable) : un corps posé plus tard
--    ne s'efface pas sans un mot.
-- Fonction ABSENTE (005140⁻¹ / 005100⁻¹ déjà joués) : rien n'est fait — l'inverse ne la recrée pas.
-- Sinon : rend à kraftstoff_lexoffice_eintragen le corps de 20261201005140 À L'OCTET (prosrc identique ; seul le
--  délimiteur du texte change : $f$), droits réémis à l'identique. Aucune donnée touchée. Rejouable.
--  À jouer AVANT 20261201005140⁻¹ (ordre inverse de la pose).
-- =============================================================================
do $inv$
declare
  v_md5 text;
begin
  if coalesce((select c.value ->> 'kraftstoff:lexoffice_ersetzt_pruefen_1206' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'inverse 20261206100500 : la clé kraftstoff:lexoffice_ersetzt_pruefen_1206 est AN — l''éteindre d''abord' using errcode = '55000';
  end if;
  if to_regprocedure('public.kraftstoff_lexoffice_eintragen(text, text, text, text, text, text[])') is null then
    raise notice 'inverse 20261206100500 : kraftstoff_lexoffice_eintragen absente — rien à rendre';
    return;
  end if;
  select md5(p.prosrc) into v_md5 from pg_proc p where p.oid = to_regprocedure('public.kraftstoff_lexoffice_eintragen(text, text, text, text, text, text[])');
  if v_md5 not in ('9eab1062cd4dc82437ea4d3662ae0fba', 'c459bcb5d0dadea1d4c275386d11a237') then
    raise exception 'inverse 20261206100500 : kraftstoff_lexoffice_eintragen ne porte pas la marque du lot ersetzt-pruefen (md5 %) — rien n''est écrit', v_md5 using errcode = '55000';
  end if;
  -- le corps de 20261201005140, à l'octet
  execute $ddl$
create or replace function public.kraftstoff_lexoffice_eintragen(p_beleg text, p_teil text, p_betrag_roh text,
  p_am_roh text, p_ocr text, p_dateien text[])
returns void
language plpgsql
security definer
set search_path = ''
as $f$
declare
  v_schluessel text := coalesce(p_teil, p_beleg);
  v_nr     text;
  v_betrag numeric;
  v_am     timestamptz;
begin
  begin
    v_betrag := round(p_betrag_roh::numeric, 2);
  exception when others then v_betrag := null; end;
  begin
    v_am := p_am_roh::timestamptz;
  exception when others then v_am := null; end;
  v_nr := public.kraftstoff_lexoffice_nummer(v_schluessel, 10);
  if exists (select 1 from public.kraftstoff_lexoffice_belege b where b.voucher_nummer = v_nr
              and (b.beleg_id, coalesce(b.teil_id, '')) is distinct from (p_beleg, coalesce(p_teil, ''))) then
    v_nr := public.kraftstoff_lexoffice_nummer(v_schluessel, 16);   -- collision exclue par l'index unique : on allonge
  end if;
  insert into public.kraftstoff_lexoffice_belege as b
    (beleg_id, teil_id, voucher_nummer, betrag_gesendet, betrag_aktuell, beleg_datum, datei_ids)
  values (p_beleg, p_teil, v_nr, v_betrag, v_betrag, public.kraftstoff_lexoffice_datum(p_ocr, v_am), coalesce(p_dateien, '{}'))
  on conflict (beleg_id, (coalesce(teil_id, ''))) do update
    set betrag_aktuell    = excluded.betrag_aktuell,
        betrag_gesendet   = case when b.status in ('wartet_freigabe', 'verworfen') then excluded.betrag_gesendet else b.betrag_gesendet end,
        beleg_datum       = case when b.status in ('wartet_freigabe', 'verworfen') then excluded.beleg_datum else b.beleg_datum end,
        datei_ids         = case when b.status in ('wartet_freigabe', 'verworfen') then excluded.datei_ids else b.datei_ids end,
        status            = case when b.status = 'verworfen' then 'wartet_freigabe' else b.status end,
        freigegeben_von   = case when b.status = 'verworfen' then null else b.freigegeben_von end,
        freigegeben_am    = case when b.status = 'verworfen' then null else b.freigegeben_am end,
        versuche          = case when b.status = 'verworfen' then 0 else b.versuche end,
        letzter_fehler    = case when b.status = 'verworfen' then null else b.letzter_fehler end,
        zurueckgezogen_am = null,
        -- D6 : la ligne repart de zéro — Bezeichnung et Betrag modifiés s'effacent (la Freigabe repropose le nom par défaut et
        -- le NOUVEAU montant geprüft), consignés au journal (von = null : le système, à la re-Prüfung)
        bezeichnung       = case when b.status = 'verworfen' then null else b.bezeichnung end,
        betrag_manuell    = case when b.status = 'verworfen' then null else b.betrag_manuell end,
        aenderungen       = case when b.status = 'verworfen' then b.aenderungen
                              || case when b.bezeichnung is not null then jsonb_build_array(jsonb_build_object('feld', 'bezeichnung',
                                   'vorher', b.bezeichnung, 'nachher', null, 'von', null, 'am', now(), 'grund', 'neu_geprueft')) else '[]'::jsonb end
                              || case when b.betrag_manuell is not null then jsonb_build_array(jsonb_build_object('feld', 'betrag',
                                   'vorher', b.betrag_manuell, 'nachher', null, 'von', null, 'am', now(), 'grund', 'neu_geprueft')) else '[]'::jsonb end
                            else b.aenderungen end,
        aktualisiert_am   = now()
    where b.betrag_aktuell is distinct from excluded.betrag_aktuell
       or b.status = 'verworfen' or b.zurueckgezogen_am is not null
       or (b.status = 'wartet_freigabe' and (b.beleg_datum is distinct from excluded.beleg_datum
                                             or b.datei_ids is distinct from excluded.datei_ids));
end;
$f$;
$ddl$;
  execute 'revoke all on function public.kraftstoff_lexoffice_eintragen(text, text, text, text, text, text[]) from public, anon, authenticated, service_role';
end
$inv$;
