-- =============================================================================
-- 20261213661000 · N3 · A5 (= ligne 159 de C, concept ch. 7, manque (1)) — L'ÉVÉNEMENT DU JOURNAL DÉMARRE SON ABLAUF
-- (Z1, lot N3 « reste Q2 », 13.12.2026 ; clé n3:q2_reste_1213, AUS par défaut).
--
-- LE MANQUE. Un événement du journal (zwilling_fakten, porte zwilling_ereignis_melden / zwilling_ausfall_melden, corps de
-- 20261213110500) prévient les bons profils ; l'Ablauf de l'étape 6 qui lui correspond se lançait ENSUITE À LA MAIN. La
-- comparaison au modèle existe (zwilling_ablauf_kontrolle, 20261213080000) ; la simulation sur la copie commune (manque 2)
-- est à HF3, pas ici.
--
-- CE QUI CHANGE (clé AN seulement) : quand l'événement ARRIVE (ou se rouvre), la porte qui l'écrit pose la proposition
-- « starten » de l'Ablauf qui lui correspond dans la file du Netz (tagesbericht_netz_vorschlaege). Le moteur du Netz en fait
-- ce qu'il fait de toute proposition, AVEC LES NIVEAUX D'AUTONOMIE EXISTANTS (netz_motor_stufe + une seule main,
-- 20261213120000) : niveau 2/3 avec la ligne du catalogue au niveau 4 → il démarre seul (étape 1 ouverte, porteur prévenu) ;
-- en dessous → « wartet auf Ja » (la Leitung dit Ja dans les propositions du Netz) ; étape de paie → niveau 0, JAMAIS
-- automatique (stufe 0 posée ici, et netz_motor_stufe la rend 0 au moment d'agir). Le fait fermé ou disparu ferme la
-- proposition (« signal_weg », netz_motor_fakt_da : le groupe « zwilling » est lu par netz_motor_ereignisse, clé AN).
--
-- LA CORRESPONDANCE (les Abläufe du catalogue, liens S03/S12/S17/S21/S30/R04 de drahtVorschlaege.js) :
--   neuer_auftrag   → starten neue_baustelle          baustellenende  → starten baustellenende
--   aufnahme        → starten neueinstellung          nachweis_ablauf → starten nachweis_ablauf (Nachweis / TÜV)
--   ausfall         → starten abwesenheit_ersatz      ln_abgelehnt    → melden ln_anforderung, étape 4 (Rücklauf klären)
--   planaenderung   → AUCUN Ablauf au catalogue : rien n'est démarré (dit dans le rapport).
--   krankmeldung, arbeitsunfall → JAMAIS : la porte les refuse déjà (42501) ; une Schicht découverte passe par « ausfall »,
--   qui ne porte AUCUN motif. Ici non plus : aucun motif, aucun type d'absence, aucune donnée de santé n'est lu ni écrit.
--   Un modèle absent ou archivé : rien n'est posé (et rien n'est tracé : il partira quand le modèle existera).
--
-- UNE FOIS : un même événement ne lance JAMAIS deux fois la même Kette — table de trace n3_ereignis_start, clé
-- (fait, geste, Ablauf) ; une réouverture, un second envoi, un second poste : rien de plus. Sous la trace, l'index unique de la
-- file du Netz (tagesbericht_netz_vorschlaege_einmal) et l'identité du Vorgang (netz_motor_vorgang_oeffnen) tiennent aussi.
--
-- ADDITIF : une table neuve (classe betrieb, RLS armée, aucun accès direct, jamais effacée), six fonctions neuves, trois corps
-- redéfinis (create or replace, mêmes signatures, mêmes droits) : chacun est le corps EN VIGUEUR recopié À L'OCTET plus des
-- lignes marquées « -- N3 A5 » SEULEMENT (le banc le prouve : corps sans ces lignes = celui d'hier). Clé AUS : la porte
-- d'hier (la ligne ajoutée rend sans rien lire), la lage du moteur d'hier. Aucune table de paie lue, aucun DELETE.
-- Droits : les portes gardent leur garde (zwilling_zustand_garde, qui tient le plan pour « ausfall ») ; la lecture
-- n3_ereignis_starts_lesen : Geschäftsführung, Administrator, Einsatzleitung PAR LEUR PROFIL PRINCIPAL ; 42501 sinon ;
-- clé netz:qv_vorschlaege_1203 AN : l'Einsatzleitung ne voit que les Abläufe de ses fonctions (règle du Netz), la Leitung tout.
-- ROLLBACK : supabase/rollback/20261213661000_n3_ereignis_start_inverse.sql (rend les trois corps d'hier, garde la table).
-- BANCS : src/__tests__/n3-q2-1213/7-ereignis-start-pglite.test.js, 7-ereignis-start-file.test.js
-- =============================================================================

-- ① la trace : un événement, un geste, un Ablauf — une seule fois ---------------------------------------------------------
create table if not exists public.n3_ereignis_start (
  fakt_id      text not null check (fakt_id ~ '^[a-z0-9_:.#|-]{3,200}$'),
  tun          text not null check (tun in ('starten', 'melden')),
  ablauf_id    text not null check (ablauf_id ~ '^[a-z0-9_]{2,40}$'),
  nr           int  not null check (nr between 1 and 8),
  art          text not null check (art ~ '^[a-z_]{2,40}$'),
  anlass       text not null check (anlass ~ '^[A-Za-z0-9_:#./-]{1,200}$'),
  vorschlag_id uuid,
  stufe        int check (stufe is null or stufe between 0 and 1),
  angelegt_am  timestamptz not null default now(),
  primary key (fakt_id, tun, ablauf_id)
);
comment on table public.n3_ereignis_start is
  'N3 A5 (13.12.2026) : quel événement du journal a posé quelle proposition du Netz (une seule fois). Nur über RPC. Nie löschen.';
alter table public.n3_ereignis_start enable row level security;
revoke all on table public.n3_ereignis_start from public, anon, authenticated;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('n3_ereignis_start', 'betrieb', 'N3 A5 (13.12) : Spur, welches Ereignis welchen Ablauf-Vorschlag gestellt hat (einmal), aus dem Betrieb.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;

-- ② la clé, la correspondance, l'objet --------------------------------------------------------------------------------------
create or replace function public.n3_ereignis_start_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'n3:q2_reste_1213' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.n3_ereignis_start_an() from public, anon, authenticated;
grant execute on function public.n3_ereignis_start_an() to service_role;

-- l'Ablauf de l'étape 6 qui correspond à un événement ; null = aucun (planaenderung) ou jamais (santé)
create or replace function public.n3_ereignis_start_ziel(p_art text)
returns jsonb language sql immutable security definer set search_path = '' as $$
  select case p_art
    when 'neuer_auftrag'   then '{"tun": "starten", "ablauf": "neue_baustelle", "nr": 1}'::jsonb
    when 'baustellenende'  then '{"tun": "starten", "ablauf": "baustellenende", "nr": 1}'::jsonb
    when 'aufnahme'        then '{"tun": "starten", "ablauf": "neueinstellung", "nr": 1}'::jsonb
    when 'nachweis_ablauf' then '{"tun": "starten", "ablauf": "nachweis_ablauf", "nr": 1}'::jsonb
    when 'ausfall'         then '{"tun": "starten", "ablauf": "abwesenheit_ersatz", "nr": 1}'::jsonb
    when 'ln_abgelehnt'    then '{"tun": "melden", "ablauf": "ln_anforderung", "nr": 4}'::jsonb
  end;
$$;
revoke all on function public.n3_ereignis_start_ziel(text) from public, anon, authenticated;
grant execute on function public.n3_ereignis_start_ziel(text) to service_role;

-- la clé d'objet dans la file du Netz (la référence du journal est déjà hachée par le poste ; on garde lettres, chiffres, _ . -)
create or replace function public.n3_ereignis_objekt(p_ref text)
returns text language sql immutable security definer set search_path = '' as $$
  select left(regexp_replace(coalesce(p_ref, ''), '[^A-Za-z0-9_.-]', '_', 'g'), 120);
$$;
revoke all on function public.n3_ereignis_objekt(text) from public, anon, authenticated;
grant execute on function public.n3_ereignis_objekt(text) to service_role;

-- ③ le démarrage : appelé par les deux portes du journal, juste après l'écriture du fait ----------------------------------
-- Rend { vorschlag, stufe } | { grund } | null. Ne lève jamais : une panne ici ne fait pas échouer l'événement (il reste écrit).
create or replace function public.n3_ereignis_start(p_fakt_id text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  f public.zwilling_fakten;
  z jsonb;
  v_obj text;
  v_q text;
  v_anl text;
  v_st int;
  v_vid uuid;
  v_n int;
begin
  if not public.n3_ereignis_start_an() then return null; end if;
  select * into f from public.zwilling_fakten x where x.id = p_fakt_id;
  if f.id is null or not f.offen or f.quelle <> 'ereignis' then return null; end if;
  z := public.n3_ereignis_start_ziel(f.herkunft);
  if z is null then return jsonb_build_object('grund', 'ohne_ablauf'); end if;
  begin
    if to_regclass('public.tagesbericht_netz_vorschlaege') is null or to_regclass('public.tagesbericht_ablaeufe') is null
       or not exists (select 1 from public.tagesbericht_ablaeufe a where a.id = z ->> 'ablauf' and a.archiviert_am is null) then
      return jsonb_build_object('grund', 'ohne_modell');
    end if;
    v_obj := public.n3_ereignis_objekt(f.objekt_ref);
    if v_obj = '' then return jsonb_build_object('grund', 'ohne_objekt'); end if;
    v_q := 'ereignis:zwilling:' || f.herkunft;
    v_anl := 'zwilling:' || f.herkunft || ':' || v_obj;
    insert into public.n3_ereignis_start (fakt_id, tun, ablauf_id, nr, art, anlass)
    values (f.id, z ->> 'tun', z ->> 'ablauf', (z ->> 'nr')::int, f.herkunft, v_anl)
    on conflict do nothing;
    get diagnostics v_n = row_count;
    if v_n = 0 then return jsonb_build_object('grund', 'schon'); end if;
    -- la paie : niveau 0, jamais automatique (le moteur la rejuge aussi au moment d'agir)
    v_st := case when public.netz_motor_schutz(z ->> 'ablauf', (z ->> 'nr')::int, v_q) = 'paie' then 0 else 1 end;
    insert into public.tagesbericht_netz_vorschlaege (tun, ablauf_id, nr, anlass, quelle, draht_id, stufe)
    values (z ->> 'tun', z ->> 'ablauf', (z ->> 'nr')::int, v_anl, v_q, null, v_st)
    on conflict do nothing
    returning id into v_vid;
    update public.n3_ereignis_start s set vorschlag_id = v_vid, stufe = v_st
     where s.fakt_id = f.id and s.tun = z ->> 'tun' and s.ablauf_id = z ->> 'ablauf';
    return jsonb_build_object('vorschlag', v_vid, 'stufe', v_st);
  exception when others then
    return jsonb_build_object('grund', 'fehler');
  end;
end;
$$;
revoke all on function public.n3_ereignis_start(text) from public, anon, authenticated;
grant execute on function public.n3_ereignis_start(text) to service_role;

-- les événements ouverts, vus par le moteur du Netz (groupe « zwilling ») : { typ: zwilling:<art>, objekt }
create or replace function public.n3_ereignis_netz_liste()
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(distinct jsonb_build_object('typ', 'zwilling:' || f.herkunft, 'objekt', public.n3_ereignis_objekt(f.objekt_ref))), '[]'::jsonb)
    from public.zwilling_fakten f
   where f.offen and f.quelle = 'ereignis' and public.n3_ereignis_start_ziel(f.herkunft) is not null
     and public.n3_ereignis_objekt(f.objekt_ref) <> '';
$$;
revoke all on function public.n3_ereignis_netz_liste() from public, anon, authenticated;
grant execute on function public.n3_ereignis_netz_liste() to service_role;

-- la lecture du bureau : ce que les événements ont démarré (ou attendent), sans nom, sans motif
create or replace function public.n3_ereignis_starts_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid := auth.uid();
  v_drole text;
  v_rollen text[];
  v_fel text[];
  v_fabt text[];
begin
  if not public.n3_ereignis_start_an() then raise exception 'Ausgeschaltet' using errcode = '55000'; end if;
  if ich is null or not exists (select 1 from public.profiles p where p.id = ich and p.role = 'disposition' and coalesce(p.aktiv, true)
                                   and p.drole in ('chefin', 'master', 'einsatzleiter')) then
    raise exception 'Nur Geschäftsführung, Administrator oder Einsatzleitung' using errcode = '42501';
  end if;
  v_drole := (select pr.drole from public.profiles pr where pr.id = ich);   -- INV : la garde est passée, le profil principal de l'appelant
  -- INV (13.12, ordre Z1) : clé netz:qv_vorschlaege_1203 AN → l'Einsatzleitung ne voit que les départs des Abläufe de ses
  -- fonctions, avec la règle de tagesbericht_netz_vorschlaege_lesen (20261203000200) : une étape de l'Ablauf tenue par une
  -- fonction de l'Einsatzleitung, ou par une fonction d'une de ses Abteilungen à l'étape même du départ. La Leitung
  -- (Geschäftsführung, Administrator) garde tout ; clé AUS : tout, comme hier.
  if v_drole not in ('chefin', 'master') and public.netz_qv_vorschlaege_an() then
    v_rollen := coalesce(public.aktuelle_rollen(), '{}');
    select coalesce(array_agg(fa.funktion_id) filter (where public.rolle_aus_drole('disposition', fa.rolle)::text = 'einsatzleiter'), '{}'),
           coalesce(array_agg(fa.funktion_id) filter (where public.rolle_aus_drole('disposition', fa.rolle)::text = any (v_rollen)), '{}')
      into v_fel, v_fabt
      from public.tagesbericht_funktion_abteilungen fa
      join public.tagesbericht_funktionen f on f.id = fa.funktion_id;
  end if;
  return jsonb_build_object('starts', coalesce((
    select jsonb_agg(jsonb_build_object(
             'art', s.art, 'tun', s.tun, 'ablauf', s.ablauf_id, 'nr', s.nr, 'stufe', s.stufe,
             'name', left(coalesce((select a.name from public.tagesbericht_ablaeufe a where a.id = s.ablauf_id), s.ablauf_id), 120),
             'stand', coalesce((select v.stand from public.tagesbericht_netz_vorschlaege v where v.id = s.vorschlag_id), 'ohne'),
             'gestartet', exists (select 1 from public.netz_motor_vorgaenge g where g.ablauf_id = s.ablauf_id and g.anlass = s.anlass and g.nr = s.nr),
             'am', s.angelegt_am) order by s.angelegt_am desc)
      from (select * from public.n3_ereignis_start e
             where v_fel is null
                or exists (select 1 from public.tagesbericht_ablaeufe a
                             cross join lateral jsonb_array_elements(a.schritte) with ordinality st(value, i)
                            where a.id = e.ablauf_id
                              and (st.value ->> 'funktion_id' = any (v_fel)
                                   or (st.value ->> 'funktion_id' = any (v_fabt)
                                       and coalesce(case when jsonb_typeof(st.value -> 'nr') = 'number' then (st.value ->> 'nr')::numeric end, st.i::numeric) = e.nr)))
             order by e.angelegt_am desc limit 50) s), '[]'::jsonb));
end;
$$;
revoke all on function public.n3_ereignis_starts_lesen() from public, anon;
grant execute on function public.n3_ereignis_starts_lesen() to authenticated, service_role;

-- ④ zwilling_ereignis_melden : corps EN VIGUEUR (20261213110500) À L'OCTET + 1 ligne « -- N3 A5 » ---------------------------
create or replace function public.zwilling_ereignis_melden(p_art text, p_objekt_art text, p_objekt_ref text, p_titel text, p_frist date default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_prof text[];
  v_id text;
  v_titel text;
begin
  ich := public.zwilling_zustand_garde();
  if p_art in ('krankmeldung', 'arbeitsunfall', 'ausfall') then
    -- santé : jamais par cette porte (ni type, ni motif) ; une Schicht découverte passe par zwilling_ausfall_melden
    raise exception 'Dieses Ereignis läuft über die Ausfallmeldung' using errcode = '42501';
  end if;
  v_prof := public.zwilling_ereignis_profile(p_art);
  v_titel := public.zwilling_ereignis_titel(p_art, p_frist);
  if v_prof is null or v_titel is null then raise exception 'Unbekanntes Ereignis' using errcode = '22023'; end if;
  if coalesce(p_objekt_ref, '') !~ '^[A-Za-z0-9_:.#|-]{1,120}$'
     or p_objekt_art not in ('person', 'schicht', 'baustelle', 'lv_position', 'fahrzeug', 'unterkunft', 'ln', 'dokument', 'projekt') then
    raise exception 'Ungültiges Ereignis' using errcode = '22023';
  end if;
  v_id := lower('ereignis:' || p_art || ':' || p_objekt_art || ':' || p_objekt_ref);
  if v_id !~ '^[a-z0-9_:.#|-]{3,200}$' then raise exception 'Ungültiges Ereignis' using errcode = '22023'; end if;
  insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, frist, schwere, inhaber, geschuetzt, melder)
  values (v_id, 'ereignis', p_art, p_art, p_objekt_art, p_objekt_ref, v_titel, p_frist, 'orange', v_prof, false, array[ich])
  on conflict (id) do update
    set titel = excluded.titel, frist = excluded.frist, letzte_am = now(),
        offen = z.offen or excluded.frist is distinct from z.frist,
        geschlossen_am = case when z.offen or excluded.frist is distinct from z.frist then null else z.geschlossen_am end;
  perform public.n3_ereignis_start(v_id);   -- N3 A5 : clé n3:q2_reste_1213 AN — l'événement démarre l'Ablauf qui lui correspond (AUS : rien)
  return jsonb_build_object('id', v_id, 'profile', to_jsonb(v_prof));
end;
$$;
revoke all on function public.zwilling_ereignis_melden(text, text, text, text, date) from public, anon;
grant execute on function public.zwilling_ereignis_melden(text, text, text, text, date) to authenticated, service_role;

-- ⑤ zwilling_ausfall_melden : corps EN VIGUEUR (20261213110500) À L'OCTET + 1 ligne « -- N3 A5 » ----------------------------
create or replace function public.zwilling_ausfall_melden(p_schicht_ref text, p_tag date, p_handelt text default 'einsatzleiter')
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_id text;
  v_handelt text := coalesce(nullif(btrim(p_handelt), ''), 'einsatzleiter');
  v_prof text[];
begin
  ich := public.zwilling_zustand_garde();
  -- qui écrit le plan (la porte qui découvre la Schicht) : Geschäftsführung, Administrator, Einsatzleitung, Teamleiter
  if not (public.zwilling_konto_profile(ich) && array['chefin', 'master', 'einsatzleiter', 'teamleiter']::text[]) then
    raise exception 'Nur wer den Plan führt' using errcode = '42501';
  end if;
  if coalesce(p_schicht_ref, '') !~ '^[0-9a-f]{16}$' or p_tag is null or not (v_handelt = any (public.zwilling_buero_profile())) then
    raise exception 'Ungültige Ausfallmeldung' using errcode = '22023';
  end if;
  v_id := 'ereignis:ausfall:schicht:' || p_schicht_ref;
  select coalesce(array_agg(distinct x order by x), '{}'::text[]) into v_prof
    from unnest(public.zwilling_ereignis_profile('ausfall') || v_handelt) x;
  insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, daten, frist, schwere, inhaber, geschuetzt, melder)
  values (v_id, 'ereignis', 'ausfall', 'ausfall', 'schicht', p_schicht_ref, public.zwilling_ereignis_titel('ausfall', p_tag),
          jsonb_build_object('tag', to_char(p_tag, 'YYYY-MM-DD'), 'handelt', v_handelt, 'ziel', 'plan',
                             'ursache', 'Ersatz finden oder Einsatz anpassen'),
          p_tag, 'rot', v_prof, false, array[ich])
  on conflict (id) do update
    set titel = excluded.titel, daten = excluded.daten, frist = excluded.frist, letzte_am = now(),
        inhaber = (select coalesce(array_agg(distinct y order by y), '{}'::text[]) from unnest(z.inhaber || excluded.inhaber) y),
        offen = z.offen or excluded.frist is distinct from z.frist,
        geschlossen_am = case when z.offen or excluded.frist is distinct from z.frist then null else z.geschlossen_am end;
  perform public.n3_ereignis_start(v_id);   -- N3 A5 : clé n3:q2_reste_1213 AN — l'événement démarre l'Ablauf qui lui correspond (AUS : rien)
  return jsonb_build_object('id', v_id, 'profile', to_jsonb(v_prof));
end;
$$;
revoke all on function public.zwilling_ausfall_melden(text, date, text) from public, anon;
grant execute on function public.zwilling_ausfall_melden(text, date, text) to authenticated, service_role;

-- ⑥ netz_motor_ereignisse : corps EN VIGUEUR (20261204200230) À L'OCTET + 4 lignes « -- N3 A5 » -----------------------------
create or replace function public.netz_motor_ereignisse()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  g text;
  r jsonb;
  v_gelesen jsonb := '[]'::jsonb;
  v_liste jsonb := '[]'::jsonb;
begin
  foreach g in array array['fuhrpark', 'rechnung', 'verwaltung', 'projektierung', 'plan'] loop
    if to_regprocedure('public.tagesbericht_netz_ereignisse_' || g || '()') is null then continue; end if;
    begin
      execute format('select public.%I()', 'tagesbericht_netz_ereignisse_' || g) into r;
    exception when others then
      r := null;
    end;
    if jsonb_typeof(r) = 'array' then
      v_gelesen := v_gelesen || to_jsonb(g);
      v_liste := v_liste || coalesce((select jsonb_agg(jsonb_build_object('typ', e ->> 'typ', 'objekt', e ->> 'objekt'))
                                        from jsonb_array_elements(r) e
                                       where jsonb_typeof(e) = 'object' and starts_with(coalesce(e ->> 'typ', ''), g || ':')), '[]'::jsonb);
    end if;
  end loop;
  -- les groupes du lot T2, chacun SEULEMENT sous sa clé (AUS : rien lu, rien ajouté : la lage d'hier)   -- lot T2
  foreach g in array array(select x.g from unnest(array['kette', 'regel']) x(g)   -- lot T2
                            where coalesce((select c.value ->> case x.g when 'kette' then 'netz:kette_start_d2_1204' else 'netz:regel_server_1204' end   -- lot T2
                                              from public.app_config c where c.key = 'read_from'), '') = 'an') loop   -- lot T2
    if to_regprocedure('public.tagesbericht_netz_ereignisse_' || g || '()') is null then continue; end if;   -- lot T2
    begin   -- lot T2
      execute format('select public.%I()', 'tagesbericht_netz_ereignisse_' || g) into r;   -- lot T2
    exception when others then   -- lot T2
      r := null;   -- lot T2
    end;   -- lot T2
    if jsonb_typeof(r) = 'array' then   -- lot T2
      v_gelesen := v_gelesen || to_jsonb(g);   -- lot T2
      v_liste := v_liste || coalesce((select jsonb_agg(jsonb_build_object('typ', e ->> 'typ', 'objekt', e ->> 'objekt'))   -- lot T2
                                        from jsonb_array_elements(r) e   -- lot T2
                                       where jsonb_typeof(e) = 'object' and starts_with(coalesce(e ->> 'typ', ''), g || ':')), '[]'::jsonb);   -- lot T2
    end if;   -- lot T2
  end loop;   -- lot T2
  if public.n3_ereignis_start_an() then   -- N3 A5 : le groupe « zwilling » (les événements du journal), clé AN seulement (AUS : la lage d'hier)
    v_gelesen := v_gelesen || to_jsonb('zwilling'::text);   -- N3 A5
    v_liste := v_liste || public.n3_ereignis_netz_liste();   -- N3 A5
  end if;   -- N3 A5
  return jsonb_build_object('gelesen', v_gelesen, 'liste', v_liste);
end;
$$;
revoke all on function public.netz_motor_ereignisse() from public, anon, authenticated;
grant execute on function public.netz_motor_ereignisse() to service_role;
