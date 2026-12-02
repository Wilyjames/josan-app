-- ============================================================
--  20261201005150 — M9 (01.12) lexoffice-tankbeleg : seconde revue M3 (N1, N3, N5 ; N7 côté fonction de bord).
--  005100–005140 intactes. Clé serveur kraftstoff:lexoffice_1201 (AUS = rien ne bouge).
--
--  N1 : un voucher TROUVÉ par numéro et adopté (réponse perdue, puis re-Prüfung / Freigabe / re-Freigabe) n'est jamais
--     « gesendet » en vert : la fonction de bord compare totalAmount et contactName de la voucherlist à ce qu'elle
--     AURAIT envoyé et le rend (p_adoption) ; ergebnis note adoptiert_am, betrag_lexoffice (ce que Lexware porte),
--     name_abweichend (booléen — le nom n'est JAMAIS stocké) et pruefen_grund ; l'écran dit « in Lexoffice prüfen ».
--  N3 : la re-Freigabe d'un abandon reprend les pièces ACTUELLES du Beleg / Teil (miroir) ; « datum_ungueltig » n'est
--     plus une cause corrigeable (la date n'est pas modifiable à l'écran ; le serveur la calcule toujours valide) ;
--     un abandon après 8 échecs passagers (5xx, réseau, délai, 401/403, 429, suche:netz/5xx, lauf:abgebrochen,
--     ergebnis:unvollstaendig) se reprend aussi — la recherche reste forcée si post_versucht (D1). suche:mehrdeutig : non.
--  N5 : réclamée en mode réel, une ligne perd trocken_am.
--  Inverse : supabase/rollback/20261201005150_kraftstoff_lexoffice_uebernahme_inverse.sql (55000 sous la clé) ;
--     après lui, redéployer la fonction de bord de 149d1cd358 (elle n'envoie pas p_adoption).
--  PAIE : aucun lien.
-- ============================================================

alter table public.kraftstoff_lexoffice_belege add column if not exists adoptiert_am timestamptz;
alter table public.kraftstoff_lexoffice_belege add column if not exists betrag_lexoffice numeric(12,2);
alter table public.kraftstoff_lexoffice_belege add column if not exists name_abweichend boolean;
alter table public.kraftstoff_lexoffice_belege add column if not exists pruefen_grund text;
do $$ begin
  alter table public.kraftstoff_lexoffice_belege add constraint kraftstoff_lexoffice_belege_pruefen_grund_form
    check (pruefen_grund is null or pruefen_grund ~ '^[a-z_]{1,40}$');
exception when duplicate_object then null; end $$;

-- N3 : datum_ungueltig retiré des causes corrigeables
create or replace function public.kraftstoff_lexoffice_korrigierbar(p_fehler text)
returns boolean
language sql
immutable
security definer
set search_path = ''
as $$
  select coalesce(p_fehler ~ '^(daten:(name_fehlt|betrag_ungueltig)$|datei:|voucher:(400|406|422):)', false)
$$;
revoke all on function public.kraftstoff_lexoffice_korrigierbar(text) from public, anon, authenticated, service_role;

-- N3 : ce qu'une re-Freigabe peut reprendre — le contenu corrigeable, ou un abandon après des échecs PASSAGERS
create or replace function public.kraftstoff_lexoffice_erneut_moeglich(p_fehler text)
returns boolean
language sql
immutable
security definer
set search_path = ''
as $$
  select public.kraftstoff_lexoffice_korrigierbar(p_fehler)
      or coalesce(p_fehler ~ '^(voucher|datei|suche):(zeit$|netz:|401:|403:|408:|429:|5[0-9][0-9]:)', false)
      or coalesce(p_fehler in ('lauf:abgebrochen', 'ergebnis:unvollstaendig'), false)
$$;
revoke all on function public.kraftstoff_lexoffice_erneut_moeglich(text) from public, anon, authenticated, service_role;

-- N1 : ergebnis reçoit l'adoption
drop function if exists public.kraftstoff_lexoffice_ergebnis(bigint, text, text, text, text, jsonb);
create or replace function public.kraftstoff_lexoffice_ergebnis(
  p_id          bigint,
  p_ergebnis    text,
  p_klasse      text default null,
  p_fehler      text default null,
  p_voucher_id  text default null,
  p_hochgeladen jsonb default '{}'::jsonb,
  p_adoption    jsonb default null
)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  r        public.kraftstoff_lexoffice_belege;
  v_fehler text := case when p_fehler ~ '^[A-Za-z0-9_.:-]{1,80}$' then p_fehler else 'fehler' end;
  v_hoch   jsonb;
  v_vid    text;
  v_alle   boolean;
  v_status text;
  v_naechst timestamptz;
begin
  select * into r from public.kraftstoff_lexoffice_belege b where b.id = p_id for update;
  if not found then
    return 'unbekannt';
  end if;
  if r.status not in ('wartet', 'fehler') then   -- jamais pour une ligne pas encore freigegeben, ni déjà close
    return r.status;
  end if;
  v_hoch := r.hochgeladen || case when jsonb_typeof(p_hochgeladen) = 'object' then p_hochgeladen else '{}'::jsonb end;
  v_vid := coalesce(r.lexoffice_voucher_id,                -- un voucher posé ne se remplace jamais
                    case when p_voucher_id ~ '^[0-9a-fA-F-]{36}$' then p_voucher_id end);
  v_alle := not exists (select 1 from unnest(r.datei_ids) x where not (v_hoch ? x));
  -- N1 : un voucher TROUVÉ par numéro (jamais créé par ce passage) : la ligne est marquée « in Lexoffice prüfen »,
  -- avec le montant que Lexware porte et un booléen pour le nom (le nom lui-même n'est JAMAIS stocké)
  if jsonb_typeof(p_adoption) = 'object' and v_vid is not null then
    update public.kraftstoff_lexoffice_belege
       set adoptiert_am = coalesce(adoptiert_am, now()),
           betrag_lexoffice = case when (p_adoption ->> 'betrag') ~ '^[0-9]{1,7}(\.[0-9]{1,2})?$' then (p_adoption ->> 'betrag')::numeric end,
           name_abweichend = coalesce((p_adoption ->> 'name_abweichend')::boolean, true),
           pruefen_grund = case when (p_adoption ->> 'grund') ~ '^[a-z_]{1,40}$' then p_adoption ->> 'grund' else 'uebernommen' end,
           aktualisiert_am = now()
     where id = p_id;
  end if;
  if p_ergebnis = 'gesendet' and v_vid is not null and v_alle then
    update public.kraftstoff_lexoffice_belege set status = 'gesendet', lexoffice_voucher_id = v_vid, hochgeladen = v_hoch,
      datei_hochgeladen = true, gesendet_am = coalesce(gesendet_am, now()), letzter_fehler = null, lease_bis = null,
      aktualisiert_am = now() where id = p_id;
    return 'gesendet';
  end if;
  if p_ergebnis = 'trocken' then
    update public.kraftstoff_lexoffice_belege set status = 'trocken', trocken_am = now(), lease_bis = null, aktualisiert_am = now()
     where id = p_id;
    return 'trocken';
  end if;
  -- fehler (ou un « gesendet » incomplet, traité comme une erreur passagère)
  if p_ergebnis = 'gesendet' then v_fehler := 'ergebnis:unvollstaendig'; end if;
  if r.zurueckgezogen_am is not null and v_vid is null then
    v_status := 'verworfen'; v_naechst := r.naechster_versuch;
  elsif coalesce(p_klasse, '') = 'dauerhaft' or r.versuche >= 8 then
    v_status := 'aufgegeben'; v_naechst := r.naechster_versuch;
  elsif coalesce(p_klasse, '') = 'schluessel' then
    v_status := 'fehler'; v_naechst := now() + interval '24 hours';
  else
    v_status := 'fehler';
    v_naechst := now() + case r.versuche when 1 then interval '1 minute' when 2 then interval '5 minutes'
                                         when 3 then interval '15 minutes' when 4 then interval '60 minutes'
                                         else interval '240 minutes' end;
  end if;
  update public.kraftstoff_lexoffice_belege set status = v_status, lexoffice_voucher_id = v_vid, hochgeladen = v_hoch,
    datei_hochgeladen = v_alle, letzter_fehler = v_fehler, naechster_versuch = v_naechst, lease_bis = null,
    aktualisiert_am = now() where id = p_id;
  return v_status;
end;
$$;
revoke all on function public.kraftstoff_lexoffice_ergebnis(bigint, text, text, text, text, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.kraftstoff_lexoffice_ergebnis(bigint, text, text, text, text, jsonb, jsonb) to service_role;

-- N5
create or replace function public.kraftstoff_lexoffice_holen(p_menge int default 10, p_modus text default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_n int := least(greatest(coalesce(p_menge, 10), 1), 50);
  v_echt boolean := coalesce(p_modus, 'echt') <> 'trocken';
  v jsonb;
begin
  if p_modus is not null and p_modus not in ('trocken', 'echt') then
    raise exception using errcode = '22023', message = 'p_modus: trocken oder echt';
  end if;
  if not public.kraftstoff_lexoffice_an() then
    return '[]'::jsonb;
  end if;
  update public.kraftstoff_lexoffice_belege b
     set status = 'verworfen', lease_bis = null, aktualisiert_am = now()
   where b.status in ('wartet', 'fehler') and b.zurueckgezogen_am is not null and b.lexoffice_voucher_id is null
     and (b.lease_bis is null or b.lease_bis <= now());
  -- un bail expiré après le 8e essai (fonction de bord tombée) : la ligne s'arrête, elle ne tourne pas sans fin
  update public.kraftstoff_lexoffice_belege b
     set status = 'aufgegeben', lease_bis = null, aktualisiert_am = now(),
         letzter_fehler = coalesce(b.letzter_fehler, 'lauf:abgebrochen')
   where b.status in ('wartet', 'fehler') and b.versuche >= 8 and (b.lease_bis is null or b.lease_bis <= now());
  with faellig as (
    select b.id, b.post_versucht as post_vorher from public.kraftstoff_lexoffice_belege b
     where b.status in ('wartet', 'fehler') and b.naechster_versuch <= now()
       and (b.lease_bis is null or b.lease_bis <= now())
       and (b.zurueckgezogen_am is null or b.lexoffice_voucher_id is not null)
       and (v_echt or b.trocken_am is null)   -- D4 : passée en trocken puis re-freigegeben, elle attend la clé
     order by b.naechster_versuch, b.id
     limit v_n
     for update skip locked),
  u as (
    update public.kraftstoff_lexoffice_belege b
       set versuche = b.versuche + 1, lease_bis = now() + interval '10 minutes', aktualisiert_am = now(),
           -- D1 : posé AVANT le POST (la réclamation précède tout appel) — persistant, jamais remis à false
           post_versucht = b.post_versucht or (v_echt and b.lexoffice_voucher_id is null),
           -- N5 : réclamée en mode RÉEL, la ligne n'attend plus la clé — « sobald scharf geschaltet » ne s'affiche plus
           trocken_am = case when v_echt then null else b.trocken_am end
      from faellig f where b.id = f.id
    returning b.*, f.post_vorher)
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', u.id, 'beleg_id', u.beleg_id, 'teil_id', u.teil_id, 'voucher_nummer', u.voucher_nummer, 'betrag', coalesce(u.betrag_manuell, u.betrag_gesendet),
           'beleg_datum', to_char(u.beleg_datum, 'YYYY-MM-DD'), 'kontakt_name', coalesce(u.bezeichnung, public.kraftstoff_lexoffice_name(u.beleg_id)),
           'lexoffice_voucher_id', u.lexoffice_voucher_id, 'datei_ids', to_jsonb(u.datei_ids),
           'hochgeladen', u.hochgeladen, 'versuche', u.versuche, 'suchen', u.post_vorher) order by u.naechster_versuch, u.id), '[]'::jsonb)
    into v from u;
  return v;
end;
$$;
revoke all on function public.kraftstoff_lexoffice_holen(int, text) from public, anon, authenticated;
grant execute on function public.kraftstoff_lexoffice_holen(int, text) to service_role;

-- N3
create or replace function public.kraftstoff_lexoffice_erneut_freigeben(p_beleg_id text, p_teil_id text default null,
  p_bezeichnung text default null, p_betrag numeric default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_id bigint := public.kraftstoff_lexoffice_tor(p_beleg_id, p_teil_id);
  r public.kraftstoff_lexoffice_belege;
  v_d jsonb;
  v_obj jsonb;
  v_dateien text[];
begin
  select * into r from public.kraftstoff_lexoffice_belege b where b.id = v_id for update;
  if r.lease_bis is not null and r.lease_bis > now() then
    raise exception using errcode = '55000', message = 'Wird gerade an Lexoffice gesendet — bitte gleich noch einmal';
  end if;
  if r.zurueckgezogen_am is not null or not (r.status = 'trocken'
       or (r.status = 'aufgegeben' and public.kraftstoff_lexoffice_erneut_moeglich(r.letzter_fehler))) then
    raise exception using errcode = '55000', message = 'Nicht erneut freigebbar — nur ein Testlauf oder ein korrigierbarer Fehler';
  end if;
  if p_bezeichnung is not null or p_betrag is not null then
    perform public.kraftstoff_lexoffice_werte_setzen(v_id, p_bezeichnung, p_betrag, auth.uid());
  end if;
  -- N3 : les pièces ACTUELLES du Beleg / du Teil (le miroir) — une pièce remplacée repart, pas l'ancienne
  select e.daten into v_d from public.kraftstoff_kv_eintraege e
   where e.quelle = 'state:fuelreq' and e.teil = 'belege' and e.eintrag_id = r.beleg_id;
  if r.teil_id is null then
    v_obj := v_d;
  else
    select x into v_obj from jsonb_array_elements(case when jsonb_typeof(v_d -> 'teile') = 'array' then v_d -> 'teile' else '[]'::jsonb end) x
     where jsonb_typeof(x) = 'object' and x ->> 'id' = r.teil_id limit 1;
  end if;
  v_dateien := case when v_obj is not null then public.kraftstoff_lexoffice_dateien(v_obj) end;
  update public.kraftstoff_lexoffice_belege
     set datei_ids = case when coalesce(cardinality(v_dateien), 0) > 0 then v_dateien else datei_ids end,
         status = 'wartet', versuche = 0, naechster_versuch = now(), letzter_fehler = null, lease_bis = null,
         betrag_gesendet = case when lexoffice_voucher_id is null then betrag_aktuell else betrag_gesendet end,
         freigegeben_von = auth.uid(), freigegeben_am = now(), aktualisiert_am = now(),
         aenderungen = aenderungen || jsonb_build_array(jsonb_build_object('feld', 'erneut_freigegeben', 'vorher', r.status,
           'nachher', 'wartet', 'von', auth.uid(), 'am', now(), 'grund', coalesce(r.letzter_fehler, r.status)))
   where id = v_id;
  return jsonb_build_object('beleg_id', r.beleg_id, 'teil_id', r.teil_id, 'status', 'wartet', 'vorher', r.status);
end;
$$;
revoke all on function public.kraftstoff_lexoffice_erneut_freigeben(text, text, text, numeric) from public, anon, service_role;
grant execute on function public.kraftstoff_lexoffice_erneut_freigeben(text, text, text, numeric) to authenticated;
