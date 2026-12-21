-- =============================================================================
-- M9 (30.11.2026) · C41 — UNE PSA REMISE À UN MITARBEITER, EN ATTENTE DE SA SIGNATURE (interrupteur AUS).
-- =============================================================================
-- CONSTAT (code et migrations, lecture seule) : aucune donnée ne dit « cette PSA a été remise à CE Mitarbeiter,
--  et il n'a pas encore signé ». Ce qui existe :
--   · psa_artikel / psa_bestellungen (20260912210000 §3.4-3.5, miroir de state:verwaltung) : le STOCK et les
--     commandes, sans Mitarbeiter ; la livraison pose une Kostenposition psa_kleidung dont mitarbeiterId est null ;
--   · psa_quittungen (§3.6, miroir de state:psaq, 20261027010600) : la seule « signature » PSA, une confirmation
--     « PSA vollständig » PAR EINSATZ (clé einsatz_ref unique), sans remise, sans quantité, sans article ;
--     le miroir efface ses lignes quand le KV les retire, et la porte e42_42 y interdit l'écriture REST.
--  Aucune des deux ne peut porter une remise sans changer de sens : il faut une table neuve.
--
-- CE QUE POSE CETTE MIGRATION (toute neuve : aucun objet existant redéfini) :
--  ① public.psa_ausgaben — UNE LIGNE = UNE remise de PSA à UN Mitarbeiter :
--     id, mitarbeiter_id (l'id du Mitarbeiter tel que le bureau le connaît — app:stammdaten, sans « ma: » —,
--     c'est celui de profiles.mitarbeiter_id et de glocke_empfaenger('ma:<id>')), artikel_ref (l'id d'article du
--     magasin, facultatif), artikel_name (l'article ou le type de PSA, obligatoire), menge (> 0), ausgegeben_am,
--     ausgegeben_von, unterschrieben_am (null = en attente), unterschrieben_von, unterschrift_sid (la Schicht — sid,
--     lib/schichtId.js — où la signature a été donnée, facultative), client_request_id (idempotence du bureau).
--     RLS : lecture par qui lit la PSA (psa.select : Verwaltung, Geschäftsführung, Administrator, Statistiker,
--     Teamleiter, Materialwirtschaft, QM — les rôles des tables PSA voisines), et par le Mitarbeiter pour SES
--     lignes seulement (app_state_eigene_ids(), la règle « c'est à moi » de la maison) ; AUCUNE policy d'écriture :
--     on n'écrit que par les deux portes ②③ (plus étroit que psa_bestellungen, qui laisse psa.write écrire en REST).
--  ② public.psa_ausgabe_anlegen(...) — le BUREAU enregistre une remise : psa.write (Verwaltung, Geschäftsführung,
--     Administrator), comme l'écriture de psa_bestellungen ; ausgegeben_am = maintenant, ou une date passée donnée
--     (jamais dans le futur) ; un même client_request_id rend la même ligne (double clic, nouvel essai).
--  ③ public.psa_ausgabe_unterschreiben(p_id, p_sid) — LE MITARBEITER signe : seulement SA remise, UNE seule fois
--     (verrou de ligne ; une deuxième signature est refusée, la première reste) ; heure et compte posés par le
--     serveur.
--  ④ public.psa_ausgabe_erinnern_ticken(p_jetzt) — le TICK (service_role) : une remise non signée depuis 7 jours
--     CALENDAIRES de Berlin (jour de p_jetzt − jour de ausgegeben_am ≥ 7) sonne UNE fois chez le Mitarbeiter
--     (chaque profil de glocke_empfaenger('ma:<id>')), par la porte EXISTANTE public.notification_upsert (appelée,
--     jamais modifiée), id stable « psa-ausgabe:<id>:7 », typ psa_ausgabe, wichtig, ziel {tab: profil} ;
--     une cloche déjà posée (lue, retirée ou non) n'est jamais reposée ; une remise signée ne sonne pas, et sa
--     cloche encore ouverte se retire (zurueckgezogen_am, jamais de DELETE). Inerte si waechter_uhr.aktiv = false.
--  L'INTERRUPTEUR : app_config.read_from["psa:ausgabe_signatur_1130"] = "an" (seule valeur qui allume).
--   AUS (défaut, clé absente) : ② et ③ refusent (« PSA-Ausgabe ist ausgeschaltet »), ④ ne lit ni n'écrit rien
--   ({"lauf":"aus"}) ; la table reste vide ; l'écran ne montre rien et n'appelle rien (le client lit la même clé).
--  LE JOB (migration séparée 20261130170210_psa_ausgabe_cron.sql) :
--    select cron.schedule('psa-ausgabe-erinnern', '23 6 * * *', $job$ select public.psa_ausgabe_erinnern_ticken(now()) $job$);
--   une fois par jour (07:23 Berlin l'hiver, 08:23 l'été) ; sous AUS la commande ne fait rien.
-- CE QU'ELLE NE FAIT PAS : le stock (psa_artikel.bestand) ne bouge pas ; psa_bestellungen, psa_quittungen, state:psaq
--  intouchés ; aucune fonction existante modifiée ; aucun droit nouveau sur une table existante ; aucun DELETE ;
--  rien de la paie ; app:stammdaten n'est pas lu (le Mitarbeiter est désigné par son id, l'écran le choisit).
-- DROITS : ②③④ SECURITY DEFINER, search_path '' ; revoke public, anon ; ②③ grant authenticated (ils jugent le
--  droit eux-mêmes) ; ④ revoke authenticated, grant service_role seul. Table : revoke public, anon, authenticated ;
--  grant select à authenticated (la RLS trie).
-- Une ligne de catalogue : public.tabellen_klassen ('psa_ausgaben', 'betrieb') — la classe de la table neuve.
-- Rejouable : create ... if not exists, create or replace, drop policy if exists, on conflict do update.
-- ROLLBACK : supabase/rollback/20261130170200_psa_ausgabe_signatur_inverse.sql (JAMAIS JOUÉ D'OFFICE).
-- Fiche : docs/schalter/psa-ausgabe-signatur-1130.md
-- Banc : src/modules/verwaltung/__tests__/psa-ausgabe-signatur-pglite.test.js
-- =============================================================================

-- ------------------------------------------------------------
-- ① LA TABLE
-- ------------------------------------------------------------
create table if not exists public.psa_ausgaben (
  id                 uuid primary key default gen_random_uuid(),
  mitarbeiter_id     text not null,
  artikel_ref        text,
  artikel_name       text not null,
  menge              numeric not null,
  ausgegeben_am      timestamptz not null default now(),
  ausgegeben_von     uuid references public.profiles (id) on delete set null,
  unterschrieben_am  timestamptz,
  unterschrieben_von uuid references public.profiles (id) on delete set null,
  unterschrift_sid   text,
  client_request_id  text unique,
  created_at         timestamptz not null default now(),
  constraint psa_ausgabe_ma check (char_length(btrim(mitarbeiter_id)) between 1 and 200 and mitarbeiter_id !~ '^ma:'),
  constraint psa_ausgabe_artikel check (char_length(btrim(artikel_name)) between 1 and 200),
  constraint psa_ausgabe_menge check (menge > 0),
  constraint psa_ausgabe_unterschrift check ((unterschrieben_am is null) = (unterschrieben_von is null))
);
create index if not exists psa_ausgaben_ma_idx on public.psa_ausgaben (mitarbeiter_id);
create index if not exists psa_ausgaben_offen_idx on public.psa_ausgaben (ausgegeben_am) where unterschrieben_am is null;
comment on table public.psa_ausgaben is
  '20261130170200 (C41) : une remise de PSA à un Mitarbeiter ; unterschrieben_am null = sa signature manque. Écrite seulement par psa_ausgabe_anlegen (bureau) et psa_ausgabe_unterschreiben (le Mitarbeiter, une fois). Sous read_from["psa:ausgabe_signatur_1130"].';

alter table public.psa_ausgaben enable row level security;
revoke all on table public.psa_ausgaben from public, anon, authenticated;
grant select on table public.psa_ausgaben to authenticated;

drop policy if exists psa_ausgaben_select on public.psa_ausgaben;
create policy psa_ausgaben_select on public.psa_ausgaben
  for select to authenticated
  using (
    (select public.authorize('psa.select'))
    or mitarbeiter_id = any ((select public.app_state_eigene_ids())::text[])
  );

-- sa classe, dans la migration qui la crée (garde src/lib/__tests__/wache1-jede-tabelle-sagt-ihre-klasse.test.js) :
-- de la SAISIE, la sortie d'usine la vide
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('psa_ausgaben', 'betrieb', 'C41 (30.11.2026, 20261130170200) : les remises de PSA à un Mitarbeiter et sa signature. Saisie : la sortie d''usine la vide.', null, 0)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

drop trigger if exists trg_99_audit on public.psa_ausgaben;
create trigger trg_99_audit after insert or update or delete on public.psa_ausgaben
  for each row execute function public.audit_zeile();

-- ------------------------------------------------------------
-- ② LE BUREAU ENREGISTRE UNE REMISE
-- ------------------------------------------------------------
create or replace function public.psa_ausgabe_anlegen(
  p_mitarbeiter_id    text,
  p_artikel_name      text,
  p_menge             numeric,
  p_artikel_ref       text default null,
  p_ausgegeben_am     timestamptz default null,
  p_client_request_id text default null
)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid  uuid := auth.uid();
  v_ma   text := regexp_replace(btrim(coalesce(p_mitarbeiter_id, '')), '^ma:', '');
  v_art  text := btrim(coalesce(p_artikel_name, ''));
  v_ruf  text := nullif(btrim(coalesce(p_client_request_id, '')), '');
  v_am   timestamptz := coalesce(p_ausgegeben_am, now());
  r      public.psa_ausgaben%rowtype;
begin
  if not coalesce((select c.value ->> 'psa:ausgabe_signatur_1130' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception using errcode = '42501', message = 'PSA-Ausgabe ist ausgeschaltet';
  end if;
  if v_uid is null or not public.authorize('psa.write') then
    raise exception using errcode = '42501', message = 'PSA-Ausgabe: keine Berechtigung';
  end if;
  if v_ma = '' or char_length(v_ma) > 200 then
    raise exception using errcode = '22023', message = 'PSA-Ausgabe: Mitarbeiter fehlt';
  end if;
  if v_art = '' or char_length(v_art) > 200 then
    raise exception using errcode = '22023', message = 'PSA-Ausgabe: Artikel fehlt';
  end if;
  if p_menge is null or p_menge <= 0 then
    raise exception using errcode = '22023', message = 'PSA-Ausgabe: Menge muss größer als 0 sein';
  end if;
  if v_am > now() + interval '5 minutes' then
    raise exception using errcode = '22023', message = 'PSA-Ausgabe: Ausgabedatum liegt in der Zukunft';
  end if;
  if v_ruf is not null then
    select * into r from public.psa_ausgaben a where a.client_request_id = v_ruf;
    if found then
      return jsonb_build_object('id', r.id, 'ausgegeben_am', r.ausgegeben_am, 'neu', false);
    end if;
  end if;
  insert into public.psa_ausgaben (mitarbeiter_id, artikel_ref, artikel_name, menge, ausgegeben_am, ausgegeben_von, client_request_id)
  values (v_ma, nullif(btrim(coalesce(p_artikel_ref, '')), ''), v_art, p_menge, v_am, v_uid, v_ruf)
  on conflict (client_request_id) do nothing
  returning * into r;
  if r.id is null then   -- deux envois simultanés de la même clé : le premier a gagné
    select * into r from public.psa_ausgaben a where a.client_request_id = v_ruf;
    return jsonb_build_object('id', r.id, 'ausgegeben_am', r.ausgegeben_am, 'neu', false);
  end if;
  return jsonb_build_object('id', r.id, 'ausgegeben_am', r.ausgegeben_am, 'neu', true);
end $$;
comment on function public.psa_ausgabe_anlegen(text, text, numeric, text, timestamptz, text) is
  'C41 (30.11.2026) : le bureau (psa.write) enregistre une remise de PSA à un Mitarbeiter. Sous read_from["psa:ausgabe_signatur_1130"] = "an".';
revoke execute on function public.psa_ausgabe_anlegen(text, text, numeric, text, timestamptz, text) from public, anon;
grant execute on function public.psa_ausgabe_anlegen(text, text, numeric, text, timestamptz, text) to authenticated;   -- juge psa.write lui-même

-- ------------------------------------------------------------
-- ③ LE MITARBEITER SIGNE SA REMISE, UNE FOIS
-- ------------------------------------------------------------
create or replace function public.psa_ausgabe_unterschreiben(p_id uuid, p_sid text default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_ids text[];
  r     public.psa_ausgaben%rowtype;
begin
  if not coalesce((select c.value ->> 'psa:ausgabe_signatur_1130' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception using errcode = '42501', message = 'PSA-Ausgabe ist ausgeschaltet';
  end if;
  if v_uid is null then
    raise exception using errcode = '42501', message = 'PSA-Ausgabe: nicht angemeldet';
  end if;
  v_ids := coalesce(public.app_state_eigene_ids(), '{}');
  select * into r from public.psa_ausgaben a where a.id = p_id for update;
  -- une remise inconnue et celle d'un autre se refusent pareil : l'id d'autrui ne se devine pas par la réponse
  if not found or not (r.mitarbeiter_id = any (v_ids) or ('ma:' || r.mitarbeiter_id) = any (v_ids)) then
    raise exception using errcode = '42501', message = 'PSA-Ausgabe: nicht deine Ausgabe';
  end if;
  if r.unterschrieben_am is not null then
    raise exception using errcode = '23505', message = 'PSA-Ausgabe: schon unterschrieben';
  end if;
  update public.psa_ausgaben a
     set unterschrieben_am = now(), unterschrieben_von = v_uid,
         unterschrift_sid = nullif(left(btrim(coalesce(p_sid, '')), 200), '')
   where a.id = p_id
  returning * into r;
  return jsonb_build_object('id', r.id, 'unterschrieben_am', r.unterschrieben_am);
end $$;
comment on function public.psa_ausgabe_unterschreiben(uuid, text) is
  'C41 (30.11.2026) : le Mitarbeiter signe SA remise de PSA, une seule fois. Sous read_from["psa:ausgabe_signatur_1130"] = "an".';
revoke execute on function public.psa_ausgabe_unterschreiben(uuid, text) from public, anon;
grant execute on function public.psa_ausgabe_unterschreiben(uuid, text) to authenticated;   -- ne signe que les lignes du compte appelant

-- ------------------------------------------------------------
-- ④ LE TICK : J+7 SANS SIGNATURE → UNE CLOCHE AU MITARBEITER
-- ------------------------------------------------------------
create or replace function public.psa_ausgabe_erinnern_ticken(p_jetzt timestamptz default now())
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_heute   date := (p_jetzt at time zone 'Europe/Berlin')::date;
  r         record;
  e         uuid;
  v_q       text;
  v_text    text;
  v_n       int;
  v_faellig int := 0;
  v_gesetzt int := 0;
  v_ohne    int := 0;
  v_weg     int := 0;
  v_alt     text := coalesce(current_setting('josan.intern', true), '');
begin
  -- l'interrupteur (AUS = rien, ni lu ni écrit)
  if not coalesce((select c.value ->> 'psa:ausgabe_signatur_1130' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return jsonb_build_object('lauf', 'aus');
  end if;
  if to_regclass('public.waechter_uhr') is not null
     and not coalesce((select u.aktiv from public.waechter_uhr u where u.id = 1), false) then
    return jsonb_build_object('lauf', 'uhr_aus');
  end if;

  perform set_config('josan.intern', 'on', true);
  for r in
    select a.id, a.mitarbeiter_id, a.artikel_name, a.menge, a.ausgegeben_am
      from public.psa_ausgaben a
     where a.unterschrieben_am is null
       and v_heute - (a.ausgegeben_am at time zone 'Europe/Berlin')::date >= 7
     order by a.ausgegeben_am, a.id
  loop
    v_faellig := v_faellig + 1;
    v_q := 'psa-ausgabe:' || r.id::text || ':7';
    v_text := trim_scale(r.menge)::text || ' × ' || r.artikel_name || ' am '
           || to_char((r.ausgegeben_am at time zone 'Europe/Berlin')::date, 'DD.MM.YYYY')
           || ' erhalten. Bitte im Profil unter „Meine Unterschriften“ unterschreiben.';
    v_n := 0;
    for e in select * from public.glocke_empfaenger('ma:' || r.mitarbeiter_id) loop
      v_n := v_n + 1;
      -- UNE fois par remise et par compte : une cloche déjà posée (lue, retirée ou non) n'est jamais reposée
      if exists (select 1 from public.notifications x where x.empfaenger_id = e and x.quelle_id = v_q) then
        continue;
      end if;
      perform public.notification_upsert(e, 'psa_ausgabe', 'wichtig'::public.notification_prioritaet,
        'PSA erhalten — bitte unterschreiben', v_text, '{"tab": "profil"}'::jsonb, v_q, null, false);
      v_gesetzt := v_gesetzt + 1;
    end loop;
    if v_n = 0 then v_ohne := v_ohne + 1; end if;
  end loop;
  -- signée depuis : sa cloche encore ouverte se retire (jamais un DELETE)
  update public.notifications n
     set zurueckgezogen_am = now()
   where n.typ = 'psa_ausgabe'
     and n.quelle_id like 'psa-ausgabe:%'
     and n.zurueckgezogen_am is null
     and exists (select 1 from public.psa_ausgaben a
                  where n.quelle_id = 'psa-ausgabe:' || a.id::text || ':7' and a.unterschrieben_am is not null);
  get diagnostics v_weg = row_count;
  perform set_config('josan.intern', v_alt, true);
  return jsonb_build_object('lauf', 'gelaufen', 'faellig', v_faellig, 'gesetzt', v_gesetzt,
    'ohne_empfaenger', v_ohne, 'zurueckgezogen', v_weg);
end $$;
comment on function public.psa_ausgabe_erinnern_ticken(timestamptz) is
  'C41 (30.11.2026) : une remise de PSA non signée depuis 7 jours (Berlin) sonne UNE fois chez le Mitarbeiter (notification_upsert, id psa-ausgabe:<id>:7) ; signée, sa cloche se retire. Sous read_from["psa:ausgabe_signatur_1130"] = "an". Job pg_cron psa-ausgabe-erinnern (20261130170210).';
revoke execute on function public.psa_ausgabe_erinnern_ticken(timestamptz) from public, anon, authenticated;
grant execute on function public.psa_ausgabe_erinnern_ticken(timestamptz) to service_role;
