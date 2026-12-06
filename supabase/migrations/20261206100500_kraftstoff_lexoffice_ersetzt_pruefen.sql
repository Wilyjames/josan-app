-- =============================================================================
-- 20261206100500 · M10-L (06.12.2026) — Lexoffice : un ticket REMPLACÉ après un envoi possible ne repasse pas au vert
--  (mission 21 point 6 ; audit des circuits du 04.12, équipe B, défaut transmis B2 T3).
-- =============================================================================
-- LE DÉFAUT : kraftstoff_lexoffice_eintragen (20261201005140, l. 69-94) — Beleg envoyé (50 €, pièce f-alt) → Prüfung
--  rouverte → refusé (kraftstoff_lexoffice_zurueckziehen : statut gardé, zurueckgezogen_am posé, « Nicht mehr angenommen —
--  in Lexoffice prüfen ») → redéposé sur le même Beleg avec un AUTRE ticket du MÊME montant → Prüfung : l'upsert efface
--  zurueckgezogen_am, laisse statut et pièces (déjà envoyées) → la pastille dit « an Lexoffice gesendet » en vert, Lexware
--  garde le ticket refusé, rien ne demande de vérifier. (Montant différent : « Betrag geändert » le disait déjà.)
-- LE CORRECTIF, sous la clé SERVEUR read_from["kraftstoff:lexoffice_ersetzt_pruefen_1206"] (AUS = hier) :
--  clé AN, à la re-Prüfung d'une ligne dont un POST a pu partir (lexoffice_voucher_id connu, ou post_versucht — D1 de
--  005140) et dont le statut n'est ni wartet_freigabe ni verworfen, des pièces DIFFÉRENTES (comparées sans l'ordre)
--  GARDENT la marque du retrait : l'écran continue de dire « Nicht mehr angenommen — in Lexoffice prüfen ». Rien n'est
--  annulé ni renvoyé chez Lexware (aucune règle d'annulation n'est codée, comme en 005130). Mêmes pièces (le même ticket
--  réaccepté), ou rien n'a pu partir (Testlauf, wartet sans POST : la re-Freigabe reprend les pièces actuelles, N3) :
--  la marque s'efface, comme hier.
-- CE QUI CHANGE : le corps de kraftstoff_lexoffice_eintragen(text, text, text, text, text, text[]), et lui seul : celui de
--  20261201005140 repris tel quel, plus deux passages marqués « lot ersetzt-pruefen (20261206100500) » (la clé lue une
--  fois ; la colonne zurueckgezogen_am). Même signature, SECURITY DEFINER, search_path '', mêmes droits (aucun).
-- CE QUI NE CHANGE PAS : les migrations 005100–005150, la table, le déclencheur, les autres fonctions, l'écran, la paie.
--  Aucune donnée n'est lue ni écrite par ce fichier (aucun DELETE, aucun UPDATE).
-- GARDE (avant toute écriture) : 42883 si la fonction manque (20261201005140 d'abord) ; 55000 si le corps en place n'est ni
--  celui de 20261201005140 (md5 c459bcb5d0dadea1d4c275386d11a237) ni celui que pose ce fichier (md5 9eab1062cd4dc82437ea4d3662ae0fba : rejouable).
-- INVERSE : supabase/rollback/20261206100500_kraftstoff_lexoffice_ersetzt_pruefen_inverse.sql (55000 sous la clé AN).
-- Banc : src/__tests__/m10-b-transmis-1206/lexoffice-ersetzt-pruefen-pglite.test.js · fiche
--  docs/schalter/kraftstoff-lexoffice-ersetzt-pruefen-1206.md
-- =============================================================================
do $ersetzt$
declare
  v_md5 text;
begin
  if to_regprocedure('public.kraftstoff_lexoffice_eintragen(text, text, text, text, text, text[])') is null then
    raise exception '20261206100500 : kraftstoff_lexoffice_eintragen (20261201005140) does not exist' using errcode = '42883';
  end if;
  select md5(p.prosrc) into v_md5 from pg_proc p where p.oid = to_regprocedure('public.kraftstoff_lexoffice_eintragen(text, text, text, text, text, text[])');
  if v_md5 not in ('c459bcb5d0dadea1d4c275386d11a237', '9eab1062cd4dc82437ea4d3662ae0fba') then
    raise exception '20261206100500 : kraftstoff_lexoffice_eintragen porte un corps inconnu (md5 %) — ni celui de 20261201005140 ni celui de ce fichier ; rien n''est écrit', v_md5 using errcode = '55000';
  end if;
end
$ersetzt$;

-- kraftstoff_lexoffice_eintragen : le corps de 20261201005140 + la marque gardée (passages marqués)
create or replace function public.kraftstoff_lexoffice_eintragen(p_beleg text, p_teil text, p_betrag_roh text,
  p_am_roh text, p_ocr text, p_dateien text[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_schluessel text := coalesce(p_teil, p_beleg);
  v_nr     text;
  v_betrag numeric;
  v_am     timestamptz;
  -- lot ersetzt-pruefen (20261206100500) : la clé, lue une fois
  v_an     boolean := coalesce((select c.value ->> 'kraftstoff:lexoffice_ersetzt_pruefen_1206' from public.app_config c where c.key = 'read_from'), '') = 'an';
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
        -- lot ersetzt-pruefen (20261206100500) : clé AN, un ticket REMPLACÉ (autres pièces) sur une ligne dont un POST a pu
        -- partir (voucher connu ou post_versucht) GARDE la marque du retrait — « Nicht mehr angenommen — in Lexoffice prüfen » ;
        -- clé AUS, mêmes pièces, ou rien n'a pu partir : effacée, comme hier
        zurueckgezogen_am = case when v_an and b.zurueckgezogen_am is not null
                                  and b.status not in ('wartet_freigabe', 'verworfen')
                                  and (b.lexoffice_voucher_id is not null or b.post_versucht)
                                  and array(select x from unnest(b.datei_ids) x order by x)
                                      is distinct from array(select x from unnest(excluded.datei_ids) x order by x)
                                 then b.zurueckgezogen_am end,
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
$$;
revoke all on function public.kraftstoff_lexoffice_eintragen(text, text, text, text, text, text[]) from public, anon, authenticated, service_role;
