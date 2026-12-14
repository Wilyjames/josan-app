-- =============================================================================
-- 20261214160000 · AUTO-GELD (Z1, 14.12.2026) — AUTOPILOT GELD, LOT 1 : LA FREIGABE LEXOFFICE DES TANKBELEGE PART SEULE,
--  AVEC AVERTISSEMENT ET 3 JOURS D'OPPOSITION.
-- =============================================================================
-- ORDRE : travail/Z1/AUTO-SYSTEME-1214.md (« tout le système tourne seul, sauf la paie »), domaine AUTO-GELD.
-- DÉCISION DE LA PROPRIÉTAIRE (14.12, relayée par DOK, corrigée en place — fichier non posé) : oui « avec
--  avertissement » ; droit d'opposition de 3 JOURS (72 Std. propres à cette porte, et non plus le délai du Netz) ;
--  avertissement au profil dès l'entrée dans le délai, rappels regroupés (une cloche par jour au plus), dernier
--  préavis 24 Std. avant ; la carte liste chaque Beleg avec son heure de Freigabe.
-- LE CONSTAT : un Tankbeleg geprüft entre dans kraftstoff_lexoffice_belege en « wartet_freigabe » (20261201005100) et
--  N'EN SORT QUE par un clic (kraftstoff_lexoffice_freigeben : « An Lexoffice freigeben »). Personne au poste → la file
--  attend. La pièce part chez un tiers (Lexware Office) : c'est irréversible côté Lexware.
-- CE QUE POSE CETTE MIGRATION (objets NEUFS seulement ; aucune fonction existante redéfinie, aucun droit existant touché) :
--  NIVEAU (interface d'AUTO, travail/AUTO/INTERFACE-1214.md) : public.geld_autopilot_darf(n) = autopilot_darf('geld', n)
--     du lecteur unique d'AUTO (20261214120400), appelé dynamiquement ; lecteur absent → faux (= aujourd'hui). La
--     Freigabe n'agit SEULE qu'au niveau ≥ 4 ; en dessous (1–3 : proposer / préparer et attendre le « Ja », qui est
--     ici le clic « An Lexoffice freigeben » d'aujourd'hui) : une cloche par jour « wartet auf deine Freigabe »,
--     rien ne part, aucune annonce n'est posée. Les 72 Std. restent attachées au geste (pas un réglage de la page).
--  ① public.geld_autopilot_an() : vrai SEULEMENT si read_from["autopilot:geld_1214"] = "an" ET la clé maîtresse
--     read_from["zwilling:autopilot_1214"] = "an" (posée par AUTO). Les deux AUS (ou l'une) = l'app d'aujourd'hui.
--  ② public.geld_autopilot_verlauf : la trace « automatisch » (et les Einsprüche), une ligne par geste, jamais effacée.
--     RLS ; LECTURE pour kraftstoff.bearbeiten / sonder.vollzugriff ; aucune écriture client ; rien pour anon.
--  ③ public.geld_lexoffice_einspruch : une ligne par unité Lexoffice arrêtée par un humain pendant le délai
--     (aufgehoben_am = l'Einspruch levé ; jamais de DELETE). RLS ; même lecture ; aucune écriture client.
--     public.geld_lexoffice_hinweis : quand l'unité a été annoncée (gewarnt_am) et rappelée (letzter_hinweis_am).
--     lexoffice_id = kraftstoff_lexoffice_belege.id SANS clé étrangère : le retrait complet du lot 20261201005100
--     (banc lexoffice-tankbeleg-1201 ⑦) joue nos inverses d'abord, puis retire sa table ; nos lignes restent, inertes.
--  LE DÉLAI : public.geld_lexoffice_frist_stunden() = 72 — LA seule ligne qui le porte. Il court depuis la DERNIÈRE
--     modification matérielle de l'unité (contre-audit ULTRA D2) : public.geld_lexoffice_frist (frist_ab), posée par le
--     déclencheur trg_97_geld_lexoffice_frist (AFTER UPDATE, additif) à chaque re-Prüfung (passage à « wartet_freigabe »),
--     changement de montant (betrag_aktuell / betrag_manuell), de pièces, de date, de désignation, de retrait, de
--     pruefen_grund ou de nom divergent. L'Abgleich (abgleich_am, aktualisiert_am) ne relance rien. Le déclencheur
--     n'écrit que dans geld_lexoffice_frist, seulement clés AN (AUS : rien), et n'arrête jamais l'écriture qui l'a
--     déclenché. Une annonce faite AVANT cette modification ne compte plus : l'unité est annoncée de nouveau.
--     L'EMPREINTE (contre-audit ULTRA D3, R5, R6) : à l'annonce, geld_lexoffice_hinweis garde
--     geld_lexoffice_abdruck(b) = md5 du statut et des colonnes matérielles (mêmes clés que le déclencheur, lues par
--     to_jsonb). Une annonce n'est VALABLE que si l'empreinte actuelle est identique ET qu'elle est postérieure à
--     frist_ab : une modification faite clés AUS (déclencheur muet), ou dont le repère n'a pas pu s'écrire, invalide
--     l'annonce. La Freigabe exige 72 Std. depuis une annonce valable, et l'UPDATE revérifie l'empreinte sur la ligne
--     qu'il modifie. Rien n'est écrit clés AUS.
--  ④ public.geld_lexoffice_auto_freigeben(p_jetzt) — le passage serveur (job pg_cron, propriétaire seul) :
--     clé AUS → {lauf:"aus"} AVANT toute autre lecture ; Lexoffice AUS (kraftstoff:lexoffice_1201) → {lauf:"lexoffice_aus"}.
--     (a) AVERTISSEMENT : chaque unité qui entre dans le délai est annoncée ; (b) DERNIER PRÉAVIS : chaque unité à moins
--     de 24 Std. de sa Freigabe est rappelée ; (a)+(b) tiennent dans UNE cloche par jour (Berlin) et par destinataire
--     (« Wird in 3 Tagen automatisch an Lexoffice freigegeben — Einspruch möglich »), au profil dispo:kraftstoff — à la
--     GF (dispo:chefin) s'il n'a aucun titulaire ; plafond 3 cloches geld_autopilot par destinataire et par jour ; une
--     unité arrivée après la cloche du jour est annoncée le lendemain. Aucun nom, aucun montant. Le plafond par
--     destinataire est celui du moteur : netz_motor_werte().max_glocken_pro_empfaenger_tag (3 par défaut).
--     (c) FREIGABE : une unité « wartet_freigabe » part en « wartet » (exactement ce que fait la Freigabe humaine :
--     betrag_gesendet = betrag_aktuell, freigegeben_am, naechster_versuch ; freigegeben_von reste NULL = « automatisch »)
--     quand : elle a été ANNONCÉE après sa dernière modification (frist_ab) et cette annonce date de 72 Std. (jamais de Freigabe sans
--     avertissement) ; aucun Einspruch ouvert ; pas retirée ; aucun « pruefen_grund », nom non divergent ; si la
--     vérification d'avance est allumée (kraftstoff:lexoffice_schon_da_1208), elle a été faite depuis la dernière
--     modification sans trouvaille ; montant > 0 (sinon un humain décide). L'UPDATE relit l'Einspruch (ULTRA D1). Plafond 25 par passage. Une trace « automatisch » au Verlauf par unité, avec la
--     raison. UNE cloche par jour « freigegeben » au même profil.
--  ⑤ public.geld_lexoffice_einspruch_setzen(beleg, teil, aufheben) — l'Einspruch humain pendant le délai
--     (Kraftstoff-Manager, GF, Admin : la porte kraftstoff_lexoffice_tor, 42501 sinon) ; clé AUS → 55000 ; seulement
--     une unité encore « wartet_freigabe » (sinon 55000 « schon freigegeben ») ; idempotent ; trace au Verlauf.
--     L'Einspruch rend la main : la Freigabe redevient le clic d'hier.
--  ⑥ public.geld_autopilot_heute() — la carte du domaine : clé AUS → {an:false} ; sinon des nombres et la liste
--     « Läuft bald automatisch » (beleg_id, teil_id, numéro de pièce, date, heure de Freigabe, Einspruch ouvert) — aucun nom, aucun montant.
--  ⑦ job pg_cron « geld-lexoffice-auto-freigabe », toutes les 15 min.
-- PAIE : rien lu, rien changé (aucune table ni fonction de paie ; Lohnabzug, Aufrechnung, Rückzahlung restent humains).
-- Aucun DELETE. Aucune clé allumée.
-- INVERSE : supabase/rollback/20261214160000_geld_autopilot_lexoffice_inverse.sql (retire le job et les fonctions ;
--  les quatre tables et leurs lignes restent — aucun effacement). ORDRE : l'inverse du lot 2 (20261214160100) AVANT
--  celui-ci.
-- BANC : src/__tests__/auto-geld-1214/geld-autopilot-lexoffice-pglite.test.js
-- =============================================================================

-- ① -------------------------------------------------------------------------------------------------------------
create or replace function public.geld_autopilot_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select c.value ->> 'zwilling:autopilot_1214' = 'an' from public.app_config c where c.key = 'read_from'), false)
     and coalesce((select c.value ->> 'autopilot:geld_1214' = 'an' from public.app_config c where c.key = 'read_from'), false)
$$;
revoke all on function public.geld_autopilot_an() from public, anon, authenticated, service_role;

-- le niveau du domaine geld, lu par le lecteur unique d'AUTO (absent → faux : le comportement d'aujourd'hui) -------
create or replace function public.geld_autopilot_darf(p_noetig int)
returns boolean language plpgsql stable security definer set search_path = '' as $$
declare
  v boolean;
begin
  if not public.geld_autopilot_an() or to_regprocedure('public.autopilot_darf(text,integer)') is null then
    return false;
  end if;
  execute 'select public.autopilot_darf($1, $2)' into v using 'geld', p_noetig;
  return coalesce(v, false);
end;
$$;
revoke all on function public.geld_autopilot_darf(int) from public, anon, authenticated, service_role;

-- ② -------------------------------------------------------------------------------------------------------------
create table if not exists public.geld_autopilot_verlauf (
  id          bigint generated always as identity primary key,
  art         text not null check (art in ('lexoffice_freigabe', 'einspruch', 'einspruch_aufgehoben')),
  ref         text not null check (char_length(ref) between 1 and 420),
  automatisch boolean not null,
  grund       text not null check (char_length(grund) between 1 and 300),
  von         uuid,
  am          timestamptz not null default now()
);
create index if not exists geld_autopilot_verlauf_am on public.geld_autopilot_verlauf (am);
alter table public.geld_autopilot_verlauf enable row level security;
revoke all on table public.geld_autopilot_verlauf from public, anon, authenticated;
grant select on table public.geld_autopilot_verlauf to authenticated;
drop policy if exists geld_autopilot_verlauf_lesen on public.geld_autopilot_verlauf;
create policy geld_autopilot_verlauf_lesen on public.geld_autopilot_verlauf for select to authenticated
  using ((select public.authorize('kraftstoff.bearbeiten') as w) or (select public.authorize('sonder.vollzugriff') as w));
comment on table public.geld_autopilot_verlauf is
  'AUTO-GELD (14.12.2026) : Spur jeder automatischen Geste des Geld-Autopiloten (und jedes Einspruchs), nie gelöscht.';

-- ③ -------------------------------------------------------------------------------------------------------------
create table if not exists public.geld_lexoffice_einspruch (
  lexoffice_id  bigint primary key,
  von           uuid not null,
  am            timestamptz not null default now(),
  aufgehoben_am timestamptz,
  aufgehoben_von uuid
);
alter table public.geld_lexoffice_einspruch enable row level security;
revoke all on table public.geld_lexoffice_einspruch from public, anon, authenticated;
grant select on table public.geld_lexoffice_einspruch to authenticated;
drop policy if exists geld_lexoffice_einspruch_lesen on public.geld_lexoffice_einspruch;
create policy geld_lexoffice_einspruch_lesen on public.geld_lexoffice_einspruch for select to authenticated
  using ((select public.authorize('kraftstoff.bearbeiten') as w) or (select public.authorize('sonder.vollzugriff') as w));
comment on table public.geld_lexoffice_einspruch is
  'AUTO-GELD (14.12.2026) : Einspruch gegen die automatische Lexoffice-Freigabe einer Einheit (aufgehoben_am statt Löschen).';

create table if not exists public.geld_lexoffice_hinweis (
  lexoffice_id      bigint primary key,
  gewarnt_am        timestamptz not null,
  letzter_hinweis_am timestamptz,
  abdruck           text not null check (char_length(abdruck) = 32)
);
alter table public.geld_lexoffice_hinweis enable row level security;
revoke all on table public.geld_lexoffice_hinweis from public, anon, authenticated;
grant select on table public.geld_lexoffice_hinweis to authenticated;
drop policy if exists geld_lexoffice_hinweis_lesen on public.geld_lexoffice_hinweis;
create policy geld_lexoffice_hinweis_lesen on public.geld_lexoffice_hinweis for select to authenticated
  using ((select public.authorize('kraftstoff.bearbeiten') as w) or (select public.authorize('sonder.vollzugriff') as w));
create table if not exists public.geld_lexoffice_frist (
  lexoffice_id bigint primary key,
  frist_ab     timestamptz not null
);
alter table public.geld_lexoffice_frist enable row level security;
revoke all on table public.geld_lexoffice_frist from public, anon, authenticated;
grant select on table public.geld_lexoffice_frist to authenticated;
drop policy if exists geld_lexoffice_frist_lesen on public.geld_lexoffice_frist;
create policy geld_lexoffice_frist_lesen on public.geld_lexoffice_frist for select to authenticated
  using ((select public.authorize('kraftstoff.bearbeiten') as w) or (select public.authorize('sonder.vollzugriff') as w));
comment on table public.geld_lexoffice_frist is
  'AUTO-GELD (14.12.2026) : letzte sachliche Änderung einer Lexoffice-Einheit (erneute Prüfung, Betrag, Belege, Datum …) — ab hier läuft die Einspruchsfrist neu.';

comment on table public.geld_lexoffice_hinweis is
  'AUTO-GELD (14.12.2026) : wann eine Einheit vor der automatischen Lexoffice-Freigabe angekündigt (gewarnt_am) und zuletzt erinnert wurde.';

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('geld_autopilot_verlauf', 'betrieb', 'AUTO-GELD (14.12) : Spur jeder automatischen Geste des Geld-Autopiloten und jedes Einspruchs, nie gelöscht.', null, 0),
      ('geld_lexoffice_einspruch', 'betrieb', 'AUTO-GELD (14.12) : Einspruch gegen die automatische Lexoffice-Freigabe, folgt kraftstoff_lexoffice_belege.', null, 0),
      ('geld_lexoffice_frist', 'betrieb', 'AUTO-GELD (14.12) : letzte sachliche Änderung einer Lexoffice-Einheit, Beginn der Einspruchsfrist, folgt kraftstoff_lexoffice_belege.', null, 0),
      ('geld_lexoffice_hinweis', 'betrieb', 'AUTO-GELD (14.12) : Ankündigung und letzte Erinnerung vor der automatischen Lexoffice-Freigabe, folgt kraftstoff_lexoffice_belege.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;

-- LE DÉLAI D'OPPOSITION DE CETTE PORTE : 3 jours (décision de la propriétaire, 14.12). La seule ligne qui le porte. --
create or replace function public.geld_lexoffice_frist_stunden()
returns int language sql immutable security definer set search_path = '' as $$
  select 72
$$;
revoke all on function public.geld_lexoffice_frist_stunden() from public, anon, authenticated, service_role;

-- le repère de la dernière modification matérielle (ULTRA D2) ------------------------------------------------------
create or replace function public.geld_lexoffice_frist_folgen()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  o jsonb;
  n jsonb;
begin
  begin
    if not public.geld_autopilot_an() then
      return null;   -- clés AUS : rien écrit, la base reste celle d'aujourd'hui
    end if;
    -- comparées par to_jsonb : aucune dépendance de colonne (les inverses des lots 1201/1208 retirent les leurs)
    o := to_jsonb(old);
    n := to_jsonb(new);
    if not ((n ->> 'status' = 'wartet_freigabe' and (o -> 'status') is distinct from (n -> 'status'))
            or exists (select 1 from unnest(array['betrag_aktuell', 'betrag_manuell', 'beleg_datum', 'datei_ids', 'bezeichnung',
                                                   'zurueckgezogen_am', 'pruefen_grund', 'name_abweichend', 'vorschau']) k
                        where (o -> k) is distinct from (n -> k))) then
      return null;
    end if;
    insert into public.geld_lexoffice_frist (lexoffice_id, frist_ab) values (new.id, now())
    on conflict (lexoffice_id) do update set frist_ab = excluded.frist_ab;
  exception when others then
    raise warning 'AUTO-GELD geld_lexoffice_frist_folgen : % (Einheit %)', sqlerrm, new.id;
  end;
  return null;
end;
$$;
revoke all on function public.geld_lexoffice_frist_folgen() from public, anon, authenticated, service_role;
drop trigger if exists trg_97_geld_lexoffice_frist on public.kraftstoff_lexoffice_belege;
create trigger trg_97_geld_lexoffice_frist after update on public.kraftstoff_lexoffice_belege
  for each row execute function public.geld_lexoffice_frist_folgen();

-- le début du délai d'une unité : son entrée, ou sa dernière modification matérielle -----------------------------
create or replace function public.geld_lexoffice_frist_ab(b public.kraftstoff_lexoffice_belege)
returns timestamptz language sql stable security definer set search_path = '' as $$
  select greatest(b.eingereiht_am, coalesce((select f.frist_ab from public.geld_lexoffice_frist f where f.lexoffice_id = b.id), b.eingereiht_am))
$$;
revoke all on function public.geld_lexoffice_frist_ab(public.kraftstoff_lexoffice_belege) from public, anon, authenticated, service_role;

-- l'empreinte matérielle d'une unité (statut + colonnes matérielles, lues par to_jsonb : aucune dépendance de colonne) ;
-- `vorschau` (HOTFIX 20261214161000, réglages « Vor dem Senden prüfen ») en fait partie : une surcharge posée = nouvelle annonce
create or replace function public.geld_lexoffice_abdruck(b public.kraftstoff_lexoffice_belege)
returns text language sql stable security definer set search_path = '' as $$
  select md5(coalesce((select jsonb_object_agg(k, to_jsonb(b) -> k)
                         from unnest(array['status', 'betrag_aktuell', 'betrag_manuell', 'beleg_datum', 'datei_ids', 'bezeichnung',
                                           'zurueckgezogen_am', 'pruefen_grund', 'name_abweichend', 'vorschau']) k), '{}'::jsonb)::text)
$$;
revoke all on function public.geld_lexoffice_abdruck(public.kraftstoff_lexoffice_belege) from public, anon, authenticated, service_role;

-- l'annonce valable d'une unité : même empreinte qu'aujourd'hui, et faite APRÈS le début du délai (sinon null) ----
create or replace function public.geld_lexoffice_gewarnt_am(b public.kraftstoff_lexoffice_belege)
returns timestamptz language sql stable security definer set search_path = '' as $$
  select h.gewarnt_am from public.geld_lexoffice_hinweis h
   where h.lexoffice_id = b.id and h.abdruck = public.geld_lexoffice_abdruck(b)
     and h.gewarnt_am >= public.geld_lexoffice_frist_ab(b)
$$;
revoke all on function public.geld_lexoffice_gewarnt_am(public.kraftstoff_lexoffice_belege) from public, anon, authenticated, service_role;

-- les unités que rien n'arrête (une seule règle pour le passage et pour la carte) ---------------------------------
create or replace function public.geld_lexoffice_auto_reif(b public.kraftstoff_lexoffice_belege)
returns boolean language sql stable security definer set search_path = '' as $$
  select b.status = 'wartet_freigabe' and b.zurueckgezogen_am is null and b.lexoffice_voucher_id is null
     and b.pruefen_grund is null and not coalesce(b.name_abweichend, false)
     and coalesce(b.betrag_manuell, b.betrag_aktuell) > 0
     and not exists (select 1 from public.geld_lexoffice_einspruch e where e.lexoffice_id = b.id and e.aufgehoben_am is null)
     and (not coalesce((select c.value ->> 'kraftstoff:lexoffice_schon_da_1208' = 'an' from public.app_config c where c.key = 'read_from'), false)
          or (b.abgleich_am is not null and b.abgleich_am >= b.aktualisiert_am and not coalesce(b.abgleich_treffer, false)))
$$;
revoke all on function public.geld_lexoffice_auto_reif(public.kraftstoff_lexoffice_belege) from public, anon, authenticated, service_role;

-- l'heure de Freigabe d'une unité : 72 Std. après son annonce valable (pas encore annoncée : 72 Std. après p_jetzt) -
create or replace function public.geld_lexoffice_freigabe_um(b public.kraftstoff_lexoffice_belege, p_jetzt timestamptz default now())
returns timestamptz language sql stable security definer set search_path = '' as $$
  select coalesce(public.geld_lexoffice_gewarnt_am(b), p_jetzt) + make_interval(hours => public.geld_lexoffice_frist_stunden())
$$;
revoke all on function public.geld_lexoffice_freigabe_um(public.kraftstoff_lexoffice_belege, timestamptz) from public, anon, authenticated, service_role;

-- le destinataire : le profil Kraftstoff, la GF s'il n'a aucun titulaire ----------------------------------------
create or replace function public.geld_autopilot_empfaenger()
returns text language sql stable security definer set search_path = '' as $$
  -- un titulaire Kraftstoff = un destinataire de la cloche « dispo:kraftstoff » que la règle de la maison retient pour ce
  -- profil (zwilling_hp_konten : Träger choisi → profil principal → secondaire) ; jamais `.drole =` lu en direct (garde
  -- hotfix-profil-1213-transversal ①). Sans titulaire : la GF.
  select case when exists (select 1 from public.glocke_empfaenger('dispo:kraftstoff') g
                             where g = any (public.zwilling_hp_konten('kraftstoff')))
              then 'dispo:kraftstoff' else 'dispo:chefin' end
$$;
revoke all on function public.geld_autopilot_empfaenger() from public, anon, authenticated, service_role;

-- une cloche geld_autopilot du jour, plafonnée (plafond du moteur par destinataire et par jour) ; rend le nombre posé
create or replace function public.geld_autopilot_glocke(p_typ text, p_quelle text, p_titel text, p_text text, p_jetzt timestamptz)
returns int language plpgsql volatile security definer set search_path = '' as $$
declare
  v_an text := public.geld_autopilot_empfaenger();
  v_ab timestamptz := ((p_jetzt at time zone 'Europe/Berlin')::date)::timestamp at time zone 'Europe/Berlin';
  v_max int := 3;
  w jsonb := '{}'::jsonb;
  e uuid;
  v_id uuid;
  v_n int := 0;
begin
  if to_regprocedure('public.netz_motor_werte()') is not null then
    w := coalesce(public.netz_motor_werte(), '{}'::jsonb);
  end if;
  if jsonb_typeof(w -> 'max_glocken_pro_empfaenger_tag') = 'number' then
    v_max := greatest(1, least(10, (w ->> 'max_glocken_pro_empfaenger_tag')::numeric::int));
  end if;
  perform set_config('josan.intern', 'on', true);
  foreach e in array array(select g from public.glocke_empfaenger(v_an) g) loop
    continue when (select count(*) from public.notifications n
                    where n.empfaenger_id = e and n.typ like 'geld\_autopilot%' and n.created_at >= v_ab) >= v_max;
    v_id := null;
    insert into public.notifications as n (empfaenger_id, an, typ, prioritaet, titel, text, ziel, quelle_id, absender_id)
    values (e, v_an, p_typ, 'info'::public.notification_prioritaet, p_titel, p_text, '{"view": "kraftstoff"}'::jsonb, p_quelle, null)
    on conflict (empfaenger_id, quelle_id) where quelle_id is not null do nothing
    returning n.id into v_id;
    if v_id is not null then v_n := v_n + 1; end if;
  end loop;
  perform set_config('josan.intern', '', true);
  return v_n;
end;
$$;
revoke all on function public.geld_autopilot_glocke(text, text, text, text, timestamptz) from public, anon, authenticated, service_role;

-- ④ -------------------------------------------------------------------------------------------------------------
create or replace function public.geld_lexoffice_auto_freigeben(p_jetzt timestamptz default now())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_h int;
  v_tage int;
  v_tag date := (p_jetzt at time zone 'Europe/Berlin')::date;
  r public.kraftstoff_lexoffice_belege;
  v_neu bigint[];
  v_letzt bigint[];
  v_n int := 0;
  v_glocken int := 0;
  v_hinweis int := 0;
  v_schon boolean;
  v_text text;
begin
  if not public.geld_autopilot_an() then
    return jsonb_build_object('lauf', 'aus');
  end if;
  if not public.kraftstoff_lexoffice_an() then
    return jsonb_build_object('lauf', 'lexoffice_aus');
  end if;
  v_h := public.geld_lexoffice_frist_stunden();
  v_tage := greatest(1, v_h / 24);

  -- niveau < 4 : proposer seulement — une cloche par jour, rien ne part, aucune annonce posée ---------------------
  if not public.geld_autopilot_darf(4) then
    v_n := (select count(*)::int from public.kraftstoff_lexoffice_belege b
             where b.status = 'wartet_freigabe' and public.geld_lexoffice_auto_reif(b));
    if v_n > 0 then
      v_hinweis := public.geld_autopilot_glocke('geld_autopilot_lexoffice_bereit', 'geld-auto-lexoffice-bereit:' || v_tag::text,
                     'Tankbelege warten auf deine Freigabe an Lexoffice',
                     v_n || ' Tankbeleg(e) geprüft und bereit. Freigabe an Lexoffice im Kraftstoff-Leitstand.', p_jetzt);
    end if;
    return jsonb_build_object('lauf', 'gelaufen', 'modus', 'vorschlag', 'bereit', v_n, 'hinweis_glocken', v_hinweis, 'freigegeben', 0);
  end if;

  -- (a) + (b) : l'avertissement et le dernier préavis, dans UNE cloche du jour ---------------------------------------
  select coalesce(array_agg(b.id order by b.id), '{}') into v_neu from public.kraftstoff_lexoffice_belege b
   where b.status = 'wartet_freigabe' and public.geld_lexoffice_auto_reif(b) and public.geld_lexoffice_gewarnt_am(b) is null;
  select coalesce(array_agg(b.id order by b.id), '{}') into v_letzt from public.kraftstoff_lexoffice_belege b
    join public.geld_lexoffice_hinweis h on h.lexoffice_id = b.id
   where b.status = 'wartet_freigabe' and public.geld_lexoffice_auto_reif(b) and h.letzter_hinweis_am is null
     and public.geld_lexoffice_gewarnt_am(b) is not null
     and public.geld_lexoffice_freigabe_um(b, p_jetzt) <= p_jetzt + interval '24 hours';
  if cardinality(v_neu) + cardinality(v_letzt) > 0 then
    v_schon := exists (select 1 from public.notifications n where n.quelle_id = 'geld-auto-lexoffice-hinweis:' || v_tag::text);
    if not v_schon then
      v_text := case when cardinality(v_neu) > 0 then
                  'Neu in der Frist: ' || cardinality(v_neu) || ' Tankbeleg(e). Wird in ' || v_tage
                  || ' Tagen automatisch an Lexoffice freigegeben — Einspruch möglich.' else '' end
             || case when cardinality(v_letzt) > 0 then
                  case when cardinality(v_neu) > 0 then ' ' else '' end || 'Letzte Erinnerung: ' || cardinality(v_letzt)
                  || ' Tankbeleg(e) werden in 24 Std. automatisch an Lexoffice freigegeben — Einspruch möglich.' else '' end
             || ' Einspruch im Kraftstoff-Leitstand (Lexoffice).';
      v_hinweis := public.geld_autopilot_glocke('geld_autopilot_lexoffice_hinweis', 'geld-auto-lexoffice-hinweis:' || v_tag::text,
                     'Tankbelege: automatische Freigabe an Lexoffice', v_text, p_jetzt);
      -- annoncées seulement si la cloche est partie (ou s'il n'y a personne à prévenir)
      if v_hinweis > 0 or not exists (select 1 from public.glocke_empfaenger(public.geld_autopilot_empfaenger())) then
        insert into public.geld_lexoffice_hinweis (lexoffice_id, gewarnt_am, abdruck)
        select b.id, p_jetzt, public.geld_lexoffice_abdruck(b) from public.kraftstoff_lexoffice_belege b where b.id = any (v_neu)
        on conflict (lexoffice_id) do update set gewarnt_am = excluded.gewarnt_am, abdruck = excluded.abdruck, letzter_hinweis_am = null;
        update public.geld_lexoffice_hinweis set letzter_hinweis_am = p_jetzt where lexoffice_id = any (v_letzt);
      end if;
    end if;
  end if;

  -- (c) la Freigabe ---------------------------------------------------------------------------------------------
  for r in select b.* from public.kraftstoff_lexoffice_belege b
             join public.geld_lexoffice_hinweis h on h.lexoffice_id = b.id
            where b.status = 'wartet_freigabe'
              and public.geld_lexoffice_gewarnt_am(b) <= p_jetzt - make_interval(hours => v_h)
              and public.geld_lexoffice_auto_reif(b)
            order by b.eingereiht_am, b.id
            limit 25
            for update of b skip locked loop
    update public.kraftstoff_lexoffice_belege as x
       set status = 'wartet', betrag_gesendet = betrag_aktuell, freigegeben_von = null, freigegeben_am = now(),
           naechster_versuch = now(), aktualisiert_am = now()
     where x.id = r.id and x.status = 'wartet_freigabe'
       and not exists (select 1 from public.geld_lexoffice_einspruch e where e.lexoffice_id = r.id and e.aufgehoben_am is null)
       and exists (select 1 from public.geld_lexoffice_hinweis h where h.lexoffice_id = r.id and h.abdruck = public.geld_lexoffice_abdruck(x));
    if found then
      v_n := v_n + 1;
      insert into public.geld_autopilot_verlauf (art, ref, automatisch, grund, von)
      values ('lexoffice_freigabe', r.beleg_id || coalesce(':' || r.teil_id, ''), true,
              'Automatisch an Lexoffice freigegeben: Einspruchsfrist von ' || v_tage || ' Tagen (' || v_h
              || ' Std.) seit der Ankündigung nach der letzten Änderung ohne Einspruch abgelaufen.', null);
    end if;
  end loop;
  if v_n > 0 then
    v_glocken := public.geld_autopilot_glocke('geld_autopilot_lexoffice', 'geld-auto-lexoffice:' || v_tag::text,
                   'Tankbelege automatisch an Lexoffice freigegeben',
                   'Heute wurden Tankbelege nach Ablauf der Einspruchsfrist automatisch an Lexoffice freigegeben. Übersicht im Kraftstoff-Leitstand.',
                   p_jetzt);
  end if;
  return jsonb_build_object('lauf', 'gelaufen', 'modus', 'allein', 'frist_stunden', v_h, 'angekuendigt', cardinality(v_neu),
    'erinnert', cardinality(v_letzt), 'hinweis_glocken', v_hinweis, 'freigegeben', v_n, 'glocken', v_glocken);
end;
$$;
comment on function public.geld_lexoffice_auto_freigeben(timestamptz) is
  'AUTO-GELD (14.12.2026) : annonce (une cloche par jour), puis libère seule vers Lexoffice les Tankbelege en wartet_freigabe après 72 Std. sans Einspruch et au moins 24 Std. après l''annonce (clés autopilot:geld_1214 + zwilling:autopilot_1214). Job pg_cron geld-lexoffice-auto-freigabe.';
revoke all on function public.geld_lexoffice_auto_freigeben(timestamptz) from public, anon, authenticated, service_role;

-- ⑤ -------------------------------------------------------------------------------------------------------------
create or replace function public.geld_lexoffice_einspruch_setzen(p_beleg_id text, p_teil_id text default null, p_aufheben boolean default false)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_id bigint;
  r public.kraftstoff_lexoffice_belege;
  v_offen boolean;
begin
  if not public.geld_autopilot_an() then
    raise exception using errcode = '55000', message = 'Der Geld-Autopilot ist nicht eingeschaltet';
  end if;
  v_id := public.kraftstoff_lexoffice_tor(p_beleg_id, p_teil_id);   -- Lexoffice AN, angemeldet, Kraftstoff-Manager/Leitung
  select * into r from public.kraftstoff_lexoffice_belege b where b.id = v_id for update;
  v_offen := exists (select 1 from public.geld_lexoffice_einspruch e where e.lexoffice_id = v_id and e.aufgehoben_am is null);
  if coalesce(p_aufheben, false) then
    if not v_offen then
      return jsonb_build_object('beleg_id', r.beleg_id, 'teil_id', r.teil_id, 'einspruch', false, 'schon', true);
    end if;
    update public.geld_lexoffice_einspruch set aufgehoben_am = now(), aufgehoben_von = auth.uid() where lexoffice_id = v_id;
    insert into public.geld_autopilot_verlauf (art, ref, automatisch, grund, von)
    values ('einspruch_aufgehoben', r.beleg_id || coalesce(':' || r.teil_id, ''), false,
            'Einspruch aufgehoben: die automatische Freigabe läuft wieder.', auth.uid());
    return jsonb_build_object('beleg_id', r.beleg_id, 'teil_id', r.teil_id, 'einspruch', false, 'schon', false);
  end if;
  if v_offen then
    return jsonb_build_object('beleg_id', r.beleg_id, 'teil_id', r.teil_id, 'einspruch', true, 'schon', true);
  end if;
  if r.status <> 'wartet_freigabe' then
    raise exception using errcode = '55000', message = 'Dieser Tankbeleg ist schon freigegeben — ein Einspruch ist nicht mehr möglich';
  end if;
  insert into public.geld_lexoffice_einspruch as x (lexoffice_id, von, am, aufgehoben_am, aufgehoben_von)
  values (v_id, auth.uid(), now(), null, null)
  on conflict (lexoffice_id) do update set von = excluded.von, am = excluded.am, aufgehoben_am = null, aufgehoben_von = null;
  insert into public.geld_autopilot_verlauf (art, ref, automatisch, grund, von)
  values ('einspruch', r.beleg_id || coalesce(':' || r.teil_id, ''), false,
          'Einspruch: dieser Tankbeleg wird nicht automatisch freigegeben, die Freigabe bleibt von Hand.', auth.uid());
  return jsonb_build_object('beleg_id', r.beleg_id, 'teil_id', r.teil_id, 'einspruch', true, 'schon', false);
end;
$$;
revoke all on function public.geld_lexoffice_einspruch_setzen(text, text, boolean) from public, anon, service_role;
grant execute on function public.geld_lexoffice_einspruch_setzen(text, text, boolean) to authenticated;

-- ⑥ -------------------------------------------------------------------------------------------------------------
create or replace function public.geld_autopilot_heute()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_ab timestamptz := ((now() at time zone 'Europe/Berlin')::date)::timestamp at time zone 'Europe/Berlin';
  v_allein boolean;
begin
  if not public.geld_autopilot_an() then
    return jsonb_build_object('an', false);
  end if;
  if auth.uid() is null or not (public.authorize('kraftstoff.bearbeiten') or public.authorize('sonder.vollzugriff')) then
    raise exception using errcode = '42501', message = 'Keine Berechtigung';
  end if;
  v_allein := public.geld_autopilot_darf(4);
  return jsonb_build_object(
    'an', true,
    'allein', v_allein,
    'frist_stunden', public.geld_lexoffice_frist_stunden(),
    'heute_automatisch', (select count(*)::int from public.geld_autopilot_verlauf v where v.automatisch and v.am >= v_ab),
    'wartet_auf_dich', (select count(*)::int from public.kraftstoff_lexoffice_belege b
                         where b.status = 'wartet_freigabe' and b.zurueckgezogen_am is null
                           and (b.pruefen_grund is not null or coalesce(b.name_abweichend, false) or coalesce(b.abgleich_treffer, false)
                                or exists (select 1 from public.geld_lexoffice_einspruch e where e.lexoffice_id = b.id and e.aufgehoben_am is null))),
    'demnaechst', (select count(*)::int from public.kraftstoff_lexoffice_belege b
                    where b.status = 'wartet_freigabe' and public.geld_lexoffice_auto_reif(b)),
    'liste', coalesce((select jsonb_agg(x.j order by x.um nulls last, x.id) from (
        select b.id, case when e.lexoffice_id is null and v_allein then public.geld_lexoffice_freigabe_um(b) end um,
               jsonb_build_object('beleg_id', b.beleg_id, 'teil_id', b.teil_id, 'voucher_nummer', b.voucher_nummer, 'beleg_datum', b.beleg_datum,
                 'freigabe_um', case when e.lexoffice_id is null and v_allein then public.geld_lexoffice_freigabe_um(b) end,
                 'einspruch', e.lexoffice_id is not null) j
          from public.kraftstoff_lexoffice_belege b
          left join public.geld_lexoffice_einspruch e on e.lexoffice_id = b.id and e.aufgehoben_am is null
         where b.status = 'wartet_freigabe' and (public.geld_lexoffice_auto_reif(b) or e.lexoffice_id is not null)
         order by 2 nulls last, b.id
         limit 50) x), '[]'::jsonb));
end;
$$;
revoke all on function public.geld_autopilot_heute() from public, anon, service_role;
grant execute on function public.geld_autopilot_heute() to authenticated;

-- ⑦ -------------------------------------------------------------------------------------------------------------
do $job$
begin
  if to_regprocedure('cron.schedule(text,text,text)') is not null then
    perform cron.schedule('geld-lexoffice-auto-freigabe', '4,19,34,49 * * * *', $c$ select public.geld_lexoffice_auto_freigeben(now()) $c$);
  else
    raise notice 'pg_cron absent — job "geld-lexoffice-auto-freigabe" à planifier au staging/prod.';
  end if;
end
$job$;
