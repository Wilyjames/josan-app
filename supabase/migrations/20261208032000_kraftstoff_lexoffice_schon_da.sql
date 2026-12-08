-- =============================================================================
-- 20261208032000_kraftstoff_lexoffice_schon_da.sql — M3 (08.12.2026), ordre de la propriétaire :
--  « les Tankbeleg qui sont déjà dans Lexoffice doivent être signalés dans l'app.. quand un Beleg est déjà dans Lexoffice
--    ça doit être signalé ».
-- SOUS LA CLÉ SERVEUR read_from["kraftstoff:lexoffice_schon_da_1208"] (absente = AUS). AUS : aucune fonction neuve ne fait
--  rien (55000 / [] / {}), aucune fonction EXISTANTE n'est redéfinie — holen, ergebnis, freigeben, eintragen, ticken
--  restent ceux d'hier, à l'octet. La table gagne un statut permis et des colonnes vides.
--
-- CE QUE POSE CE FICHIER :
--   ① statut permis « bereits_in_lexoffice » (contrainte kraftstoff_lexoffice_belege_status_check étendue) : la fonction
--      de bord a trouvé chez Lexware, AVANT de créer le voucher, un voucher du MÊME montant (au cent) daté à ±1 jour
--      (téléversé à la main, autre numéro) — rien n'a été créé. holen ne prend jamais ce statut (wartet / fehler seuls),
--      ergebnis non plus : la ligne s'arrête là.
--   ② colonnes (nullable / défaut) : schon_da_voucher_id, schon_da_nummer, schon_da_datum, schon_da_betrag,
--      schon_da_name_gleich, schon_da_anzahl, schon_da_vorher (le statut d'avant la marque), schon_da_am ;
--      doch_senden (le « Doch senden » humain : la fonction de bord ne cherche plus) ; erledigt_am / erledigt_von
--      (« Als erledigt markieren ») ; abgleich_am / abgleich_treffer (dernier Abgleich à blanc) ;
--      kraftstoff_lexoffice_uhr.letzter_abgleich (un Abgleich toutes les 2 min au plus). Le NOM trouvé chez Lexware n'est
--      jamais stocké (un booléen seulement).
--   ③ fonctions NEUVES (definer, search_path '') :
--      · kraftstoff_lexoffice_schon_da_an() — la clé ;
--      · kraftstoff_lexoffice_schon_da_melden(id, treffer, quelle) — service_role : « versand » (ligne réclamée par holen,
--        sans voucher) ou « abgleich » (à blanc : wartet_freigabe / trocken / wartet / fehler sans voucher, sans POST
--        tenté, sans bail, pas retirée, pas « doch senden ») ; treffer → bereits_in_lexoffice ; null → abgleich_am seul ;
--      · kraftstoff_lexoffice_schon_da_flags(ids) — service_role : { id: true } des lignes « doch senden » ;
--      · kraftstoff_lexoffice_abgleich_holen(menge) — service_role : les lignes à comparer (le nom lu à l'envoi, jamais
--        stocké, comme holen) ;
--      · kraftstoff_lexoffice_doch_senden(beleg, teil) / kraftstoff_lexoffice_erledigt(beleg, teil) — authenticated,
--        même garde que la Freigabe (kraftstoff_lexoffice_tor : clé 1201, compte, kraftstoff.bearbeiten ou
--        sonder.vollzugriff) + la clé 1208 ; journal `aenderungen` ;
--      · kraftstoff_lexoffice_abgleichen() — authenticated, même droit : appelle la fonction de bord (pg_net, secret du
--        Vault « lexoffice_tankbeleg_schluessel », comme ticken) avec {"aktion":"abgleichen"} ; elle ne crée JAMAIS rien.
-- PAIE : aucun lien (aucune table ni fonction Lohn, aucun Konto, rien dans state:fuelreq).
-- Bancs : src/__tests__/lexoffice-schon-da-1208/ ; fiche docs/schalter/kraftstoff-lexoffice-schon-da-1208.md
-- Inverse : supabase/rollback/20261208032000_kraftstoff_lexoffice_schon_da_inverse.sql (jamais joué d'office).
-- Rejouable.
-- =============================================================================

-- ① ---------------------------------------------------------------------------------
alter table public.kraftstoff_lexoffice_belege drop constraint if exists kraftstoff_lexoffice_belege_status_check;
alter table public.kraftstoff_lexoffice_belege add constraint kraftstoff_lexoffice_belege_status_check
  check (status in ('wartet_freigabe', 'wartet', 'gesendet', 'fehler', 'trocken', 'aufgegeben', 'verworfen', 'bereits_in_lexoffice'));

-- ② ---------------------------------------------------------------------------------
alter table public.kraftstoff_lexoffice_belege add column if not exists schon_da_voucher_id text;
alter table public.kraftstoff_lexoffice_belege add column if not exists schon_da_nummer text;
alter table public.kraftstoff_lexoffice_belege add column if not exists schon_da_datum date;
alter table public.kraftstoff_lexoffice_belege add column if not exists schon_da_betrag numeric(12,2);
alter table public.kraftstoff_lexoffice_belege add column if not exists schon_da_name_gleich boolean;
alter table public.kraftstoff_lexoffice_belege add column if not exists schon_da_anzahl int;
alter table public.kraftstoff_lexoffice_belege add column if not exists schon_da_vorher text;
alter table public.kraftstoff_lexoffice_belege add column if not exists schon_da_am timestamptz;
alter table public.kraftstoff_lexoffice_belege add column if not exists doch_senden boolean not null default false;
alter table public.kraftstoff_lexoffice_belege add column if not exists erledigt_am timestamptz;
alter table public.kraftstoff_lexoffice_belege add column if not exists erledigt_von uuid;
alter table public.kraftstoff_lexoffice_belege add column if not exists abgleich_am timestamptz;
alter table public.kraftstoff_lexoffice_belege add column if not exists abgleich_treffer boolean;
do $$ begin
  alter table public.kraftstoff_lexoffice_belege add constraint kraftstoff_lexoffice_belege_schon_da_form check (
    (schon_da_voucher_id is null or schon_da_voucher_id ~ '^[0-9a-fA-F-]{36}$')
    and (schon_da_nummer is null or schon_da_nummer ~ '^[A-Za-z0-9 _./#-]{1,40}$')
    and (schon_da_anzahl is null or schon_da_anzahl between 1 and 99)
    and (schon_da_vorher is null or schon_da_vorher in ('wartet_freigabe', 'wartet', 'fehler', 'trocken')));
exception when duplicate_object then null; end $$;
alter table public.kraftstoff_lexoffice_uhr add column if not exists letzter_abgleich timestamptz;

-- ③ ---------------------------------------------------------------------------------
create or replace function public.kraftstoff_lexoffice_schon_da_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select value->>'kraftstoff:lexoffice_schon_da_1208' from public.app_config where key='read_from'),'') = 'an'
$$;
revoke all on function public.kraftstoff_lexoffice_schon_da_an() from public, anon, authenticated, service_role;

-- Les lignes qu'un Abgleich à blanc peut marquer (rien n'a pu partir, personne ne la tient, pas de « doch senden »).
create or replace function public.kraftstoff_lexoffice_abgleichbar(b public.kraftstoff_lexoffice_belege)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select b.lexoffice_voucher_id is null and not b.post_versucht and not b.doch_senden and b.zurueckgezogen_am is null
     and (b.lease_bis is null or b.lease_bis <= now())
     and b.status in ('wartet_freigabe', 'trocken', 'wartet', 'fehler')
$$;
revoke all on function public.kraftstoff_lexoffice_abgleichbar(public.kraftstoff_lexoffice_belege) from public, anon, authenticated, service_role;

create or replace function public.kraftstoff_lexoffice_schon_da_melden(p_id bigint, p_treffer jsonb, p_quelle text)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  r public.kraftstoff_lexoffice_belege;
  v_ok boolean;
  v_vid text; v_nr text; v_datum date; v_betrag numeric; v_anzahl int;
begin
  if p_quelle is null or p_quelle not in ('versand', 'abgleich') then
    raise exception using errcode = '22023', message = 'p_quelle: versand oder abgleich';
  end if;
  if not (public.kraftstoff_lexoffice_an() and public.kraftstoff_lexoffice_schon_da_an()) then
    raise exception using errcode = '55000', message = 'Lexoffice-Abgleich ist nicht eingeschaltet';
  end if;
  select * into r from public.kraftstoff_lexoffice_belege b where b.id = p_id for update;
  if not found then
    return 'unbekannt';
  end if;
  if p_quelle = 'versand' then
    -- la ligne réclamée par CE passage (bail en cours), sans voucher : rien n'a été créé
    v_ok := r.status in ('wartet', 'fehler') and r.lexoffice_voucher_id is null and r.lease_bis is not null and not r.doch_senden;
  else
    v_ok := public.kraftstoff_lexoffice_abgleichbar(r);
  end if;
  if not v_ok then
    return r.status;
  end if;
  if jsonb_typeof(p_treffer) is distinct from 'object' then
    -- aucun voucher semblable : seul l'Abgleich à blanc le note
    if p_quelle = 'abgleich' then
      update public.kraftstoff_lexoffice_belege set abgleich_am = now(), abgleich_treffer = false, aktualisiert_am = now() where id = p_id;
    end if;
    return r.status;
  end if;
  v_vid := case when (p_treffer ->> 'voucher_id') ~ '^[0-9a-fA-F-]{36}$' then lower(p_treffer ->> 'voucher_id') end;
  v_nr := case when (p_treffer ->> 'nummer') ~ '^[A-Za-z0-9 _./#-]{1,40}$' then p_treffer ->> 'nummer' end;
  begin
    v_datum := case when (p_treffer ->> 'datum') ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then (p_treffer ->> 'datum')::date end;
  exception when others then v_datum := null; end;
  v_betrag := case when (p_treffer ->> 'betrag') ~ '^[0-9]{1,7}(\.[0-9]{1,2})?$' then (p_treffer ->> 'betrag')::numeric end;
  v_anzahl := case when (p_treffer ->> 'anzahl') ~ '^[0-9]{1,2}$' then greatest(1, (p_treffer ->> 'anzahl')::int) else 1 end;
  update public.kraftstoff_lexoffice_belege
     set status = 'bereits_in_lexoffice', schon_da_vorher = r.status, schon_da_am = now(),
         schon_da_voucher_id = v_vid, schon_da_nummer = v_nr, schon_da_datum = v_datum, schon_da_betrag = v_betrag,
         schon_da_name_gleich = case when jsonb_typeof(p_treffer -> 'name_gleich') = 'boolean' then (p_treffer ->> 'name_gleich')::boolean end,
         schon_da_anzahl = v_anzahl, abgleich_am = case when p_quelle = 'abgleich' then now() else abgleich_am end,
         abgleich_treffer = case when p_quelle = 'abgleich' then true else abgleich_treffer end,
         lease_bis = null, letzter_fehler = null, aktualisiert_am = now()
   where id = p_id;
  return 'bereits_in_lexoffice';
end;
$$;
revoke all on function public.kraftstoff_lexoffice_schon_da_melden(bigint, jsonb, text) from public, anon, authenticated;
grant execute on function public.kraftstoff_lexoffice_schon_da_melden(bigint, jsonb, text) to service_role;

create or replace function public.kraftstoff_lexoffice_schon_da_flags(p_ids bigint[])
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select case when not public.kraftstoff_lexoffice_schon_da_an() then '{}'::jsonb
    else coalesce((select jsonb_object_agg(b.id::text, true) from public.kraftstoff_lexoffice_belege b
                    where b.id = any(coalesce(p_ids, '{}')) and b.doch_senden), '{}'::jsonb) end
$$;
revoke all on function public.kraftstoff_lexoffice_schon_da_flags(bigint[]) from public, anon, authenticated;
grant execute on function public.kraftstoff_lexoffice_schon_da_flags(bigint[]) to service_role;

create or replace function public.kraftstoff_lexoffice_abgleich_holen(p_menge int default 200)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v jsonb;
begin
  if not (public.kraftstoff_lexoffice_an() and public.kraftstoff_lexoffice_schon_da_an()) then
    return '[]'::jsonb;
  end if;
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', x.id, 'voucher_nummer', x.voucher_nummer,
           'betrag', coalesce(x.betrag_manuell, case when x.status = 'wartet_freigabe' then x.betrag_aktuell else x.betrag_gesendet end, x.betrag_aktuell),
           'beleg_datum', to_char(x.beleg_datum, 'YYYY-MM-DD'),
           'kontakt_name', coalesce(x.bezeichnung, public.kraftstoff_lexoffice_name(x.beleg_id))) order by x.beleg_datum, x.id), '[]'::jsonb)
    into v
    from (select b.* from public.kraftstoff_lexoffice_belege b
           where public.kraftstoff_lexoffice_abgleichbar(b)
           order by b.beleg_datum, b.id
           limit least(greatest(coalesce(p_menge, 200), 1), 500)) x;
  return v;
end;
$$;
revoke all on function public.kraftstoff_lexoffice_abgleich_holen(int) from public, anon, authenticated;
grant execute on function public.kraftstoff_lexoffice_abgleich_holen(int) to service_role;

-- « Doch senden » : la décision humaine de passer outre — la ligne repart (wartet), la fonction de bord ne cherche plus.
create or replace function public.kraftstoff_lexoffice_doch_senden(p_beleg_id text, p_teil_id text default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_id bigint := public.kraftstoff_lexoffice_tor(p_beleg_id, p_teil_id);
  r public.kraftstoff_lexoffice_belege;
begin
  if not public.kraftstoff_lexoffice_schon_da_an() then
    raise exception using errcode = '55000', message = 'Lexoffice-Abgleich ist nicht eingeschaltet';
  end if;
  select * into r from public.kraftstoff_lexoffice_belege b where b.id = v_id for update;
  if r.status <> 'bereits_in_lexoffice' or r.erledigt_am is not null or r.zurueckgezogen_am is not null then
    raise exception using errcode = '55000', message = 'Nur ein Beleg „bereits in Lexoffice“, der nicht erledigt ist, kann doch gesendet werden';
  end if;
  update public.kraftstoff_lexoffice_belege
     set status = 'wartet', doch_senden = true, versuche = 0, naechster_versuch = now(), letzter_fehler = null, lease_bis = null,
         betrag_gesendet = case when lexoffice_voucher_id is null then betrag_aktuell else betrag_gesendet end,
         freigegeben_von = auth.uid(), freigegeben_am = now(), aktualisiert_am = now(),
         aenderungen = aenderungen || jsonb_build_array(jsonb_build_object('feld', 'doch_senden', 'vorher', r.status,
           'nachher', 'wartet', 'von', auth.uid(), 'am', now(), 'grund', coalesce(r.schon_da_nummer, 'ohne_nummer')))
   where id = v_id;
  return jsonb_build_object('beleg_id', r.beleg_id, 'teil_id', r.teil_id, 'status', 'wartet', 'doch_senden', true);
end;
$$;
revoke all on function public.kraftstoff_lexoffice_doch_senden(text, text) from public, anon, service_role;
grant execute on function public.kraftstoff_lexoffice_doch_senden(text, text) to authenticated;

-- « Als erledigt markieren » : le Beleg est déjà chez Lexware, rien ne partira ; la ligne passe au vert.
create or replace function public.kraftstoff_lexoffice_erledigt(p_beleg_id text, p_teil_id text default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_id bigint := public.kraftstoff_lexoffice_tor(p_beleg_id, p_teil_id);
  r public.kraftstoff_lexoffice_belege;
begin
  if not public.kraftstoff_lexoffice_schon_da_an() then
    raise exception using errcode = '55000', message = 'Lexoffice-Abgleich ist nicht eingeschaltet';
  end if;
  select * into r from public.kraftstoff_lexoffice_belege b where b.id = v_id for update;
  if r.status <> 'bereits_in_lexoffice' then
    raise exception using errcode = '55000', message = 'Nur ein Beleg „bereits in Lexoffice“ kann als erledigt markiert werden';
  end if;
  if r.erledigt_am is not null then
    return jsonb_build_object('beleg_id', r.beleg_id, 'teil_id', r.teil_id, 'status', r.status, 'erledigt_am', r.erledigt_am, 'schon', true);
  end if;
  update public.kraftstoff_lexoffice_belege
     set erledigt_am = now(), erledigt_von = auth.uid(), aktualisiert_am = now(),
         aenderungen = aenderungen || jsonb_build_array(jsonb_build_object('feld', 'erledigt', 'vorher', r.status,
           'nachher', r.status, 'von', auth.uid(), 'am', now(), 'grund', coalesce(r.schon_da_nummer, 'ohne_nummer')))
   where id = v_id;
  return jsonb_build_object('beleg_id', r.beleg_id, 'teil_id', r.teil_id, 'status', r.status, 'erledigt_am', now(), 'schon', false);
end;
$$;
revoke all on function public.kraftstoff_lexoffice_erledigt(text, text) from public, anon, service_role;
grant execute on function public.kraftstoff_lexoffice_erledigt(text, text) to authenticated;

-- « Mit Lexoffice abgleichen » (Büro) : la fonction de bord compare les lignes en attente, À BLANC (jamais un POST).
create or replace function public.kraftstoff_lexoffice_abgleichen()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  u public.kraftstoff_lexoffice_uhr;
  v_offen int;
  v_schluessel text;
begin
  if not (public.kraftstoff_lexoffice_an() and public.kraftstoff_lexoffice_schon_da_an()) then
    raise exception using errcode = '55000', message = 'Lexoffice-Abgleich ist nicht eingeschaltet';
  end if;
  if auth.uid() is null then
    raise exception using errcode = '42501', message = 'Nicht angemeldet';
  end if;
  if not (public.authorize('kraftstoff.bearbeiten') or public.authorize('sonder.vollzugriff')) then
    raise exception using errcode = '42501', message = 'Keine Berechtigung — nur der Kraftstoff-Manager (oder die Leitung) gleicht mit Lexoffice ab';
  end if;
  select count(*)::int into v_offen from public.kraftstoff_lexoffice_belege b where public.kraftstoff_lexoffice_abgleichbar(b);
  if v_offen = 0 then
    return jsonb_build_object('status', 'nichts', 'offen', 0);
  end if;
  select * into u from public.kraftstoff_lexoffice_uhr where id = 1 for update;
  if not found then
    return jsonb_build_object('status', 'uhr_fehlt', 'offen', v_offen);
  end if;
  if u.letzter_abgleich is not null and u.letzter_abgleich > now() - interval '2 minutes' then
    return jsonb_build_object('status', 'laeuft', 'offen', v_offen, 'seit', u.letzter_abgleich);
  end if;
  if u.edge_url is null then
    return jsonb_build_object('status', 'url_fehlt', 'offen', v_offen);
  end if;
  if to_regprocedure('net.http_post(text,jsonb,jsonb,jsonb,integer)') is null then
    return jsonb_build_object('status', 'pg_net_fehlt', 'offen', v_offen);
  end if;
  if to_regclass('vault.decrypted_secrets') is not null then
    execute 'select s.decrypted_secret from vault.decrypted_secrets s where s.name = $1' into v_schluessel
      using 'lexoffice_tankbeleg_schluessel';
  end if;
  if v_schluessel is null then
    return jsonb_build_object('status', 'schluessel_fehlt', 'offen', v_offen);
  end if;
  execute 'select net.http_post(url := $1, body := $2, headers := $3, timeout_milliseconds := $4)'
    using u.edge_url, '{"aktion":"abgleichen"}'::jsonb,
          jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || v_schluessel),
          120000;
  update public.kraftstoff_lexoffice_uhr set letzter_abgleich = now() where id = 1;
  return jsonb_build_object('status', 'aufgerufen', 'offen', v_offen);
end;
$$;
revoke all on function public.kraftstoff_lexoffice_abgleichen() from public, anon, service_role;
grant execute on function public.kraftstoff_lexoffice_abgleichen() to authenticated;
