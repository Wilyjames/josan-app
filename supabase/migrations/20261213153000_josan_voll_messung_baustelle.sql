-- =============================================================================
-- 20261213153000 · JOSAN VOLL — LES « JA » MESURÉS, LE STOPP D'UNE BAUSTELLE DANS LE SIMULATEUR COMMUN
-- (Z1, lot J3, 13.12.2026 ; clé josan:voll_handeln_1213). Fiche : docs/schalter/josan-voll-handeln-1213.md (§ J3).
-- Dépend de 20261213030000 (catalogue, aides de profil), 20261213090000 (Regler, autonomie, simulateur).
--
-- ① LES « JA » DE JOSAN. Rien n'écrivait zwilling_autonomie_messung quand une personne disait « Ja » à un Auftrag de
--   Josan : le serveur exige 10 exécutions mesurées en 28 jours pour qu'une ligne puisse monter au niveau 3, donc
--   Erinnern / Nachricht senden (8636d4653c), Im Plan schreiben (7b889101aa), Verfügbarkeit fragen (5cea2bb215) et
--   Unterkunft entscheiden (b1feaac1e1) restaient pour toujours « seulement préparés ».
--   · zwilling_josan_ja : le journal de chaque « Ja » exécuté et de son issue — « ausgefuehrt » (réussi), « abgebrochen »
--     (une étape a refusé ou échoué : annulé), « korrigiert » (l'humain l'a défait ensuite). Un fait ne compte qu'une
--     fois (unique : compte, lauf, phase). Nie löschen.
--   · zwilling_josan_ja_messen(auftrag, lauf, ausgang, vorbereitet) : SECURITY DEFINER, contrôle de droit (connecté ;
--     un compte du bureau pour les lignes du bureau, un compte actif pour les deux lignes du Mitarbeiter), la ligne du
--     catalogue déduite par le SERVEUR de l'Auftrag (jamais fournie par l'appareil), puis zwilling_autonomie_messen
--     (ausgefuehrt → ausgefuehrt, abgebrochen → fehler, korrigiert → korrigiert).
--   · LA MONTÉE N'EST JAMAIS AUTOMATIQUE : la mesure ne touche pas zwilling_autonomie. Elle rend seulement possible
--     (zwilling_autonomie_verlauf.erlaubt = 3) ce que la Geschäftsführung décide dans le Regler (zwilling_autonomie_setzen,
--     inchangé : clé du Regler, Geschäftsführung seule).
-- ② LE STOPP D'UNE BAUSTELLE. Le simulateur commun ne connaissait que « frist » et « vertretung ». Nouvelle sorte
--   « baustelle_stopp » : l'appareil apporte ce qu'il mesure sur le Wochenplan (heures et Schichten sur 4 semaines,
--   personnes et Fahrzeuge libérés, LV, Unterkunft — des NOMBRES, aucun nom de personne) ; le serveur les borne et
--   calcule les profils touchés sur le catalogue commun. Un stopp de Baustelle est TOUJOURS une Übung (modus training) :
--   il ne s'« applique » pas dans le Regler, il se décide dans le plan.
--   Seuls changements d'objets existants (sans perte) : la contrainte zwilling_szenario.art est ÉLARGIE d'une valeur ;
--   zwilling_szenario_rechnen et zwilling_szenario_speichern sont remplacées par leur texte d'hier + la sorte neuve
--   (les branches « frist » et « vertretung » sont recopiées au caractère près). L'inverse rend les textes d'hier.
-- AUS (clé absente ou ≠ « an ») : zwilling_josan_ja_messen répond 55000 ; « baustelle_stopp » reste soumise à la garde
-- du Regler comme les deux autres sortes, et l'app d'hier ne la demande jamais.
-- AUCUNE table de paie n'est lue. Aucune donnée de santé, aucun motif d'absence.
-- =============================================================================

-- ① ------------------------------------------------------------------------------------------------------------------
create table if not exists public.zwilling_josan_ja (
  id          bigint generated always as identity primary key,
  lauf        text not null check (length(lauf) between 1 and 120),
  auftrag     text not null check (auftrag ~ '^[a-z][a-z-]{2,40}$'),
  katalog_id  text not null references public.zwilling_katalog (id),
  vorbereitet boolean not null default false,
  ausgang     text not null check (ausgang in ('ausgefuehrt', 'abgebrochen', 'korrigiert')),
  phase       text generated always as (case when ausgang = 'korrigiert' then 'korrektur' else 'lauf' end) stored,
  von         uuid not null,
  am          timestamptz not null default now(),
  unique (von, lauf, phase)
);
comment on table public.zwilling_josan_ja is
  'Z1 J3 (13.12.2026) : chaque « Ja » exécuté d''un Auftrag de Josan et son issue (ausgefuehrt, abgebrochen, korrigiert). Nur über RPC. Nie löschen.';
alter table public.zwilling_josan_ja enable row level security;
revoke all on table public.zwilling_josan_ja from public, anon, authenticated;
create index if not exists zwilling_josan_ja_von_am on public.zwilling_josan_ja (von, am);
-- Z1 fusion (13.12) : la classe de la table, dans la migration QUI LA CRÉE (wache1 ①, règle de t4 : ce qui naît de
--   l'exploitation = betrieb, vidé par une sortie d'usine).
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('zwilling_josan_ja', 'betrieb', 'Zwilling (13.12) : Journal jedes ausgeführten Ja und seines Ausgangs, aus dem Betrieb (Autonomie-Messung).', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;

create or replace function public.josan_voll_handeln_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'josan:voll_handeln_1213' from public.app_config where key = 'read_from'), '') = 'an';
$$;

-- les 18 Aufträge et leur ligne du catalogue (lib/assistent/wissen/vollHandeln.js AUFTRAG_ZEILEN, recopié) ; null : inconnu
create or replace function public.zwilling_josan_auftrag_zeile(p_auftrag text)
returns text language sql immutable security definer set search_path = '' as $$
  select case p_auftrag
    when 'tankbeleg-hochladen' then '9c0a071882'
    when 'urlaub-beantragen' then '9b376beb9c' when 'krank-melden' then '9b376beb9c' when 'material-anfragen' then '9b376beb9c'
    when 'ersatz-suchen' then '599fa6d9fc'
    when 'veille-setzen' then '756b7f7980'
    when 'erinnern' then '8636d4653c' when 'nachricht-senden' then '8636d4653c'
    when 'verfuegbarkeit-fragen' then '5cea2bb215'
    when 'ln-vorbereiten' then 'eeff4c629a'
    when 'monat-pruefen' then '0b90588354'
    when 'plan-schreiben' then '7b889101aa'
    when 'unterkunft-buchen' then 'b1feaac1e1'
    when 'oeffnen' then '95d0a1f080'
    when 'nachtrag-anlegen' then 'e73f5c47b3'
    when 'aufgabe-zuweisen' then '9963932999'
    when 'fahrzeug-zuweisen' then '0cbe5a38d1'
    when 'fahrgemeinschaft-zusammenstellen' then 'bdca9bbecc'
  end;
$$;

create or replace function public.zwilling_josan_ja_messen(p_auftrag text, p_lauf text, p_ausgang text, p_vorbereitet boolean default false)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid := auth.uid();
  v_zeile text;
  v_erst public.zwilling_josan_ja%rowtype;
  v_n int;
begin
  if ich is null then raise exception 'Nicht angemeldet' using errcode = '42501'; end if;
  if not public.josan_voll_handeln_an() then raise exception 'Ausgeschaltet' using errcode = '55000'; end if;
  v_zeile := public.zwilling_josan_auftrag_zeile(p_auftrag);
  if v_zeile is null or p_lauf is null or length(btrim(p_lauf)) not between 1 and 120
     or p_ausgang is null or p_ausgang not in ('ausgefuehrt', 'abgebrochen', 'korrigiert')
     or not exists (select 1 from public.zwilling_katalog where id = v_zeile) then
    raise exception 'Ungültige Meldung' using errcode = '22023';
  end if;
  -- le droit : les deux lignes du Mitarbeiter (Tankbeleg, Antrag) pour un compte actif ; toutes les autres pour le bureau
  if v_zeile in ('9c0a071882', '9b376beb9c') then
    if not exists (select 1 from public.profiles p where p.id = ich and coalesce(p.aktiv, true)) then
      raise exception 'Kein aktives Konto' using errcode = '42501';
    end if;
  elsif cardinality(public.zwilling_konto_profile(ich)) = 0 then
    raise exception 'Nur für das Büro' using errcode = '42501';
  end if;
  if p_ausgang = 'korrigiert' then
    -- on ne corrige que SON Ja réussi, du même Auftrag, dans la fenêtre de mesure
    select * into v_erst from public.zwilling_josan_ja j where j.von = ich and j.lauf = btrim(p_lauf) and j.phase = 'lauf';
    if not found or v_erst.ausgang <> 'ausgefuehrt' or v_erst.katalog_id <> v_zeile or v_erst.am < now() - interval '28 days' then
      raise exception 'Kein ausgeführter Auftrag zu korrigieren' using errcode = '22023';
    end if;
  elsif (select count(*) from public.zwilling_josan_ja j where j.von = ich and j.am >= now() - interval '1 day') >= 200 then
    raise exception 'Zu viele Meldungen heute' using errcode = '54000';
  end if;
  insert into public.zwilling_josan_ja (lauf, auftrag, katalog_id, vorbereitet, ausgang, von)
  values (btrim(p_lauf), p_auftrag, v_zeile, coalesce(p_vorbereitet, false), p_ausgang, ich)
  on conflict (von, lauf, phase) do nothing;
  get diagnostics v_n = row_count;
  if v_n = 1 then
    perform public.zwilling_autonomie_messen(v_zeile, case p_ausgang when 'abgebrochen' then 'fehler' else p_ausgang end);
  end if;
  -- la mesure ne règle RIEN : le niveau reste celui que la Geschäftsführung a posé (ou le départ)
  return jsonb_build_object('zeile', v_zeile, 'neu', v_n = 1, 'stufe', public.zwilling_autonomie_stufe(v_zeile),
                            'verlauf', public.zwilling_autonomie_verlauf(v_zeile));
end;
$$;

do $j3a$
begin
  revoke all on function public.josan_voll_handeln_an() from public, anon, authenticated;
  revoke all on function public.zwilling_josan_auftrag_zeile(text) from public, anon, authenticated;
  grant execute on function public.josan_voll_handeln_an() to service_role;
  grant execute on function public.zwilling_josan_auftrag_zeile(text) to service_role;
  revoke all on function public.zwilling_josan_ja_messen(text, text, text, boolean) from public, anon;
  grant execute on function public.zwilling_josan_ja_messen(text, text, text, boolean) to authenticated, service_role;
end;
$j3a$;

-- ② ------------------------------------------------------------------------------------------------------------------
-- la contrainte élargie d'une valeur (aucune ligne touchée)
alter table public.zwilling_szenario drop constraint if exists zwilling_szenario_art_check;
alter table public.zwilling_szenario add constraint zwilling_szenario_art_check check (art in ('frist', 'vertretung', 'baustelle_stopp'));
comment on table public.zwilling_szenario is 'Z1 (13.12.2026) : un scénario sur la copie commune (Fristen, Vertretung, Baustellen-Stopp — J3) ; training = jamais appliqué. Nie löschen.';

-- « baustelle_stopp » : {"baustelle": t, "von": "YYYY-MM-DD", "bis": "YYYY-MM-DD" (≤ 28 jours),
--   "plan": {"beauftragt": h, "geplant": h, "schichten": n, "personen": n},
--   "lv": [{"anr": t, "stunden": h}, …] (≤ 50), "unterkunft": {"haeuser": n, "betten": n, "belegungen": n} | null,
--   "fahrzeuge": {"frei": n} | null}
-- → les mêmes nombres, bornés, et les profils touchés : pour chaque profil du bureau, les lignes du catalogue des
--   domaines que ce stopp touche (plan et LN dès qu'une heure tombe ; projets si un LV est nommé ; Unterkunft, Fuhrpark
--   si une maison ou un Fahrzeug est libéré).
create or replace function public.zwilling_baustelle_stopp_rechnen(p_eingaben jsonb)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_b text := btrim(coalesce(p_eingaben ->> 'baustelle', ''));
  v_von date;
  v_bis date;
  v_plan jsonb := p_eingaben -> 'plan';
  v_lv jsonb := coalesce(p_eingaben -> 'lv', '[]'::jsonb);
  v_uk jsonb := p_eingaben -> 'unterkunft';
  v_fz jsonb := p_eingaben -> 'fahrzeuge';
  v_module text[] := '{}';
  v_bereiche text[] := '{}';
  v_je jsonb;
  v_zeilen int;
begin
  if jsonb_typeof(p_eingaben) is distinct from 'object' or length(v_b) not between 1 and 120
     or coalesce(p_eingaben ->> 'von', '') !~ '^\d{4}-\d{2}-\d{2}$' or coalesce(p_eingaben ->> 'bis', '') !~ '^\d{4}-\d{2}-\d{2}$' then
    raise exception 'Ungültiges Szenario' using errcode = '22023';
  end if;
  begin v_von := (p_eingaben ->> 'von')::date; v_bis := (p_eingaben ->> 'bis')::date;
  exception when others then raise exception 'Ungültiges Szenario' using errcode = '22023'; end;
  if v_bis < v_von or v_bis - v_von > 27
     or jsonb_typeof(v_plan) is distinct from 'object'
     or exists (select 1 from unnest(array['beauftragt', 'geplant', 'schichten', 'personen']) f
                 where jsonb_typeof(v_plan -> f) is distinct from 'number' or (v_plan ->> f)::numeric < 0 or (v_plan ->> f)::numeric > 100000)
     or (v_plan ->> 'geplant')::numeric > (v_plan ->> 'beauftragt')::numeric
     or (v_plan ->> 'schichten')::numeric <> trunc((v_plan ->> 'schichten')::numeric) or (v_plan ->> 'personen')::numeric <> trunc((v_plan ->> 'personen')::numeric)
     or jsonb_typeof(v_lv) <> 'array' or jsonb_array_length(v_lv) > 50
     or exists (select 1 from jsonb_array_elements(v_lv) e
                 where jsonb_typeof(e) <> 'object' or length(btrim(coalesce(e ->> 'anr', ''))) not between 1 and 40
                    or jsonb_typeof(e -> 'stunden') is distinct from 'number' or (e ->> 'stunden')::numeric < 0 or (e ->> 'stunden')::numeric > 100000)
     or (v_uk is not null and jsonb_typeof(v_uk) <> 'null' and (jsonb_typeof(v_uk) <> 'object'
         or exists (select 1 from unnest(array['haeuser', 'betten', 'belegungen']) f
                     where jsonb_typeof(v_uk -> f) is distinct from 'number' or (v_uk ->> f)::numeric < 0 or (v_uk ->> f)::numeric > 100000
                        or (v_uk ->> f)::numeric <> trunc((v_uk ->> f)::numeric))))
     or (v_fz is not null and jsonb_typeof(v_fz) <> 'null' and (jsonb_typeof(v_fz) <> 'object' or jsonb_typeof(v_fz -> 'frei') is distinct from 'number'
         or (v_fz ->> 'frei')::numeric < 0 or (v_fz ->> 'frei')::numeric > 100000 or (v_fz ->> 'frei')::numeric <> trunc((v_fz ->> 'frei')::numeric))) then
    raise exception 'Ungültiges Szenario' using errcode = '22023';
  end if;
  if jsonb_typeof(v_uk) = 'null' then v_uk := null; end if;
  if jsonb_typeof(v_fz) = 'null' then v_fz := null; end if;
  -- les domaines touchés, déduits des nombres (jamais de l'appareil)
  if (v_plan ->> 'beauftragt')::numeric > 0 then
    v_bereiche := v_bereiche || array['plan', 'ln'];
    v_module := v_module || array['einsatzsteuerung', 'bestaetigung', 'durchfuehrung', 'legacy/App.jsx (PlanEdit · Wochenplan)', 'ln'];
  end if;
  if jsonb_array_length(v_lv) > 0 then v_bereiche := v_bereiche || 'projekte'::text; v_module := v_module || array['projekte', 'projektierung']; end if;
  if v_uk is not null and (v_uk ->> 'haeuser')::int > 0 then v_bereiche := v_bereiche || 'unterkunft'::text; v_module := v_module || 'unterkunft'::text; end if;
  if v_fz is not null and (v_fz ->> 'frei')::int > 0 then v_bereiche := v_bereiche || 'fuhrpark'::text; v_module := v_module || 'fuhrpark'::text; end if;
  with z as (select k.id, public.zwilling_zeile_profile(k.profile) p from public.zwilling_katalog k where k.modul = any (v_module))
  select coalesce((select jsonb_object_agg(b, n) from (select b, (select count(*) from z where b = any (z.p))::int n
                                                         from unnest(public.zwilling_buero_profile()) b) x where n > 0), '{}'::jsonb),
         (select count(*)::int from z)
    into v_je, v_zeilen;
  return jsonb_build_object('art', 'baustelle_stopp', 'baustelle', v_b, 'fenster', jsonb_build_object('von', v_von, 'bis', v_bis),
    'plan', jsonb_build_object('beauftragt', round((v_plan ->> 'beauftragt')::numeric, 1), 'geplant', round((v_plan ->> 'geplant')::numeric, 1),
                               'schichten', (v_plan ->> 'schichten')::int, 'personen', (v_plan ->> 'personen')::int),
    'lv', jsonb_build_object('positionen', jsonb_array_length(v_lv),
                             'liste', coalesce((select jsonb_agg(jsonb_build_object('anr', btrim(e ->> 'anr'), 'stunden', round((e ->> 'stunden')::numeric, 1)))
                                                  from jsonb_array_elements(v_lv) e), '[]'::jsonb)),
    'unterkunft', v_uk, 'fahrzeuge', v_fz, 'bereiche', to_jsonb(v_bereiche),
    'profile', jsonb_build_object('je_profil', v_je, 'zeilen', v_zeilen));
end;
$$;

-- le simulateur commun : le texte d'hier (20261213090000), plus la sorte « baustelle_stopp »
create or replace function public.zwilling_szenario_rechnen(p_art text, p_eingaben jsonb)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_modelle text[];
  v_out jsonb := '[]'::jsonb;
  m text;
  v_f jsonb;
  v_abw text[];
  v_vt jsonb;
  v_basis jsonb;
begin
  if p_art = 'frist' then
    if jsonb_typeof(p_eingaben -> 'fristen') is distinct from 'array' or jsonb_array_length(p_eingaben -> 'fristen') = 0
       or jsonb_array_length(p_eingaben -> 'fristen') > 20
       or exists (select 1 from jsonb_array_elements(p_eingaben -> 'fristen') e
                   where coalesce(e ->> 'modell', '') !~ '^[a-z0-9_]{2,40}$' or coalesce(e ->> 'nr', '') !~ '^[1-8]$'
                      or coalesce(e ->> 'wert', '') !~ '^\d+(\.\d+)?$' or (e ->> 'wert')::numeric <= 0 or (e ->> 'wert')::numeric > 365) then
      raise exception 'Ungültiges Szenario' using errcode = '22023';
    end if;
    select array_agg(distinct e ->> 'modell') into v_modelle from jsonb_array_elements(p_eingaben -> 'fristen') e;
    foreach m in array v_modelle loop
      select coalesce(jsonb_object_agg(e ->> 'nr', (e ->> 'wert')::numeric), '{}'::jsonb) into v_f
        from jsonb_array_elements(p_eingaben -> 'fristen') e where e ->> 'modell' = m;
      v_out := v_out || jsonb_build_array(jsonb_build_object('modell', m,
        'name', coalesce((select a.name from public.tagesbericht_ablaeufe a where a.id = m), m),
        'heute', public.zwilling_ablauf_rejeu(m, '{}'::jsonb, 28), 'simuliert', public.zwilling_ablauf_rejeu(m, v_f, 28)));
    end loop;
    return jsonb_build_object('art', 'frist', 'modelle', v_out, 'tage', 28);
  elsif p_art = 'vertretung' then
    if jsonb_typeof(p_eingaben -> 'abwesend') is distinct from 'array'
       or exists (select 1 from jsonb_array_elements_text(p_eingaben -> 'abwesend') x where not (x = any (public.zwilling_buero_profile())))
       or (p_eingaben ? 'vertretung' and jsonb_typeof(p_eingaben -> 'vertretung') <> 'object')
       or exists (select 1 from jsonb_each_text(coalesce(p_eingaben -> 'vertretung', '{}'::jsonb)) x
                   where not (x.key = any (public.zwilling_buero_profile())) or (x.value is not null and (not (x.value = any (public.zwilling_buero_profile())) or x.value = x.key))) then
      raise exception 'Ungültiges Szenario' using errcode = '22023';
    end if;
    select coalesce(array_agg(x), '{}'::text[]) into v_abw from jsonb_array_elements_text(p_eingaben -> 'abwesend') x;
    -- la Vertretung d'aujourd'hui, puis celle du scénario par-dessus
    select coalesce(jsonb_object_agg(v.profil, v.vertretung), '{}'::jsonb) into v_basis from public.zwilling_vertretung v where v.vertretung is not null;
    v_vt := v_basis || coalesce(p_eingaben -> 'vertretung', '{}'::jsonb);
    return jsonb_build_object('art', 'vertretung', 'abwesend', to_jsonb(v_abw),
      'heute', public.zwilling_vertretung_last(v_abw, v_basis), 'simuliert', public.zwilling_vertretung_last(v_abw, v_vt));
  elsif p_art = 'baustelle_stopp' then   -- J3 (13.12.2026)
    return public.zwilling_baustelle_stopp_rechnen(p_eingaben);
  end if;
  raise exception 'Unbekannte Szenario-Art' using errcode = '22023';
end;
$$;

-- enregistrer : le texte d'hier ; un Baustellen-Stopp n'est qu'une Übung (il se décide dans le plan, pas dans le Regler)
create or replace function public.zwilling_szenario_speichern(p_titel text, p_art text, p_modus text, p_eingaben jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_erg jsonb;
  v_id uuid;
begin
  ich := public.zwilling_regler_garde();
  if p_modus not in ('entwurf', 'training') or coalesce(btrim(p_titel), '') = '' or length(p_titel) > 120 then
    raise exception 'Ungültiges Szenario' using errcode = '22023';
  end if;
  if p_art = 'baustelle_stopp' and p_modus <> 'training' then   -- J3 (13.12.2026)
    raise exception 'Ein Baustellen-Stopp bleibt eine Übung — entschieden wird im Plan' using errcode = '0A000';
  end if;
  if p_modus = 'entwurf' and public.zwilling_regler_leitung(ich) is null then
    raise exception 'Nur Geschäftsführung oder Administrator' using errcode = '42501';
  end if;
  v_erg := public.zwilling_szenario_rechnen(p_art, p_eingaben);
  insert into public.zwilling_szenario (titel, art, modus, eingaben, ergebnis, erstellt_von)
  values (btrim(p_titel), p_art, p_modus, p_eingaben, v_erg, ich) returning id into v_id;
  return jsonb_build_object('id', v_id, 'ergebnis', v_erg);
end;
$$;

do $j3b$
begin
  revoke all on function public.zwilling_baustelle_stopp_rechnen(jsonb) from public, anon, authenticated;
  grant execute on function public.zwilling_baustelle_stopp_rechnen(jsonb) to service_role;
  revoke all on function public.zwilling_szenario_rechnen(text, jsonb) from public, anon, authenticated;
  grant execute on function public.zwilling_szenario_rechnen(text, jsonb) to service_role;
  revoke all on function public.zwilling_szenario_speichern(text, text, text, jsonb) from public, anon;
  grant execute on function public.zwilling_szenario_speichern(text, text, text, jsonb) to authenticated, service_role;
end;
$j3b$;
