-- =============================================================================
-- NETZ · LOT T3 (M10-A6, 04.12.2026) — UN FAIT = UN SEUL SIGNAL, QUI NE SONNE QU'UNE FOIS PAR PERSONNE.
-- Concept Josan-Netz §4, règles 2 et 3 (docs/KONZEPT-JOSAN-NETZ-2026-11-28.md) ; Anforderung (39) « pas de doublons
-- ni de bruit » ; Anforderung (160) : on ne fait JAMAIS taire une alerte.
-- Clé : read_from["netz:signal_einmal_1204"] (serveur ET client), livrée AUS. Fiche : docs/schalter/netz-signal-einmal-1204.md.
--
-- QUOI. Les neuf faits du tableau des doublons (TÜV, Führerschein, besoin en véhicules, retour de matériel, stock bas,
--  matériel non reçu, Tankanfrage, Beleg manquant, facture manquante) arrivent à la même personne par plusieurs
--  cloches : deux TYPES pour le même fait (fz_tuev et fahrzeug_tuev ; tankbeleg_mahnung et tankbeleg_fehlt), ou le
--  MÊME message par deux adresses (deux rôles, ou un rôle et le compte : « …:dispo:fuhrpark » et « …:dispo:chefin »).
--  Le client replie ces cloches en UNE ligne (src/lib/zwilling/signalEinmal.js, même clé). Ici : la part que le
--  client ne peut pas tenir — le PUSH. Une cloche de ces types, née (ou réarmée) alors que la MÊME personne a déjà
--  une cloche OUVERTE du même signal et du même objet, au moins aussi urgente, naît SANS PUSH :
--  push_gesendet_am = now(), push_ergebnis = 'einmal'. C'est le geste de trg_05_dispo_dm_stumm (20261108240100) et de
--  p_vor_start (notification_upsert), rien de neuf.
--
-- CE QUI NE CHANGE JAMAIS, clé AN comprise :
--  · la ligne EXISTE, non lue, à son heure : rien n'est jeté (pas de « return null » : la réponse de l'émetteur est
--    celle d'hier), rien n'est marqué lu, rien n'est retiré. Si la première cloche disparaît, celle-ci est au panneau ;
--  · une cloche PLUS URGENTE que toutes celles déjà ouvertes sonne (une escalade est une nouvelle) ;
--  · le MÊME type pour une AUTRE émission (un autre palier : 30 jours, puis 7 ; 3, 7, 14 jours de Beleg) sonne : c'est
--    la relance de son propre émetteur, pas un doublon — même si un autre type du même fait est ouvert. Ne se tait que :
--    la MÊME émission par une autre adresse, ou la PREMIÈRE émission d'un AUTRE type du même fait ;
--  · une cloche dont l'objet ne se lit pas dans son id sonne (dans le doute, ça sonne) ; tous les autres types de
--    cloche : la fonction rend la ligne à sa première instruction, SANS lire la clé ni aucune table.
--
-- CLÉ AUS (absente, « aus », tout sauf « an ») : pour les dix types de la liste, UNE lecture de app_config, puis la
--  ligne est rendue telle quelle — aucun autre objet lu, rien d'écrit de plus. Les lignes naissent à l'octet d'hier
--  (banc : mêmes émissions sur la base sans cette migration, colonnes comparées une à une).
--
-- OBJETS : 4 fonctions neuves (SECURITY DEFINER, search_path ''), 1 déclencheur neuf sur public.notifications.
--  Aucune fonction existante redéfinie, aucune table, aucune colonne, aucun droit sur un objet existant, 0 DELETE.
-- JUMELLE CLIENT : src/lib/zwilling/signalEinmal.js (`glockeSignal`, `glockeAusgabe`) — même liste, mêmes formes ;
--  le banc netz-signal-einmal-1204-pglite compare les deux, cas par cas.
-- INVERSE : supabase/rollback/20261204200600_netz_signal_einmal_inverse.sql (jamais joué d'office ; 55000 sous clé AN).
-- Rejouable (create or replace ; drop trigger if exists).
-- =============================================================================

-- ① la clé (garde canonique T12)
create or replace function public.netz_signal_einmal_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select value->>'netz:signal_einmal_1204' from public.app_config where key='read_from'),'') = 'an'
$$;
revoke execute on function public.netz_signal_einmal_an() from public, anon, authenticated;
grant execute on function public.netz_signal_einmal_an() to service_role;

-- ② l'ÉMISSION d'une cloche : son id d'émetteur sans l'adresse de fin (même règle que glockeAusgabe).
create or replace function public.netz_signal_einmal_ausgabe(p_quelle text)
returns text
language sql
immutable
security definer
set search_path = ''
as $$
  select regexp_replace(btrim(coalesce(p_quelle, '')), ':(dispo:[a-z0-9_]+|ma:[^:]+|konto:[0-9a-fA-F-]+|dispo|kf)$', '')
$$;
revoke execute on function public.netz_signal_einmal_ausgabe(text) from public, anon, authenticated;
grant execute on function public.netz_signal_einmal_ausgabe(text) to service_role;

-- ③ le SIGNAL UNIQUE d'une cloche : « <signal>:<objet> », ou null (type hors liste, id d'une autre forme, objet
--    illisible). Liste FERMÉE, la même que EINMAL_GLOCKE_TYPEN (signalEinmal.js) ; formes d'id relevées dans les
--    émetteurs (citées dans signalEinmal.js). tankbeleg_fehlt : aucun émetteur vivant → jamais d'objet.
create or replace function public.netz_signal_einmal_von(p_typ text, p_quelle text)
returns text
language plpgsql
immutable
security definer
set search_path = ''
as $$
declare
  v_sig  text;
  v_pre  text;
  v_teil boolean := true;
  v_q    text := btrim(coalesce(p_quelle, ''));
  v_rest text;
  v_obj  text;
begin
  case p_typ
    when 'fz_tuev'                    then v_sig := 'fahrzeug_tuev_laeuft_ab';         v_pre := 'fz-tuev:';
    when 'fahrzeug_tuev'              then v_sig := 'fahrzeug_tuev_laeuft_ab';         v_pre := 'fz-tuev-anfrage:';
    when 'fz_fuehrerschein'           then v_sig := 'fuehrerschein_laeuft_ab';         v_pre := 'fz-fs:';
    when 'fz_bedarf'                  then v_sig := 'fahrzeug_bedarf';                 v_pre := 'fz-bedarf:';            v_teil := false;
    when 'material_rueckgabe_faellig' then v_sig := 'material_rueckgabe_ueberfaellig'; v_pre := 'material-rg-faellig:';  v_teil := false;
    when 'material_bestand_niedrig'   then v_sig := 'bestand_niedrig';                 v_pre := 'material-bestand:';     v_teil := false;
    when 'material_nicht_erhalten'    then v_sig := 'material_nicht_bereit';           v_pre := 'mat-nicht-erhalten:';   v_teil := false;
    when 'kraftstoff_anfrage'         then v_sig := 'kraftstoff_offen';                v_pre := 'ks-anfrage:';
    when 'tankbeleg_mahnung'          then v_sig := 'beleg_fehlt';                     v_pre := 'ks-beleg-mahnung:';
    else return null;
  end case;
  if left(v_q, length(v_pre)) <> v_pre then return null; end if;
  v_rest := substr(public.netz_signal_einmal_ausgabe(v_q), length(v_pre) + 1);
  v_obj := case when v_teil then split_part(v_rest, ':', 1) else v_rest end;
  if v_obj is null or v_obj !~ '^[^[:space:]]{1,140}$' then return null; end if;
  return v_sig || ':' || v_obj;
end;
$$;
revoke execute on function public.netz_signal_einmal_von(text, text) from public, anon, authenticated;
grant execute on function public.netz_signal_einmal_von(text, text) to service_role;

-- ④ le déclencheur : la cloche d'un fait déjà sonné chez cette personne naît sans push.
create or replace function public.netz_signal_einmal_glocke()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_sig  text;
  v_aus  text;
  v_obj  text;
  v_pres text[];
  v_gl   text[];   -- candidats exacts : <préfixe><objet>
  v_wie  text[];   -- candidats LIKE   : <préfixe><objet>:%   (objet échappé)
begin
  -- hors de la liste fermée : rien n'est lu, pas même la clé
  if new.typ is null or new.typ not in ('fz_tuev', 'fahrzeug_tuev', 'fz_fuehrerschein', 'fz_bedarf', 'material_rueckgabe_faellig',
       'material_bestand_niedrig', 'material_nicht_erhalten', 'kraftstoff_anfrage', 'tankbeleg_mahnung', 'tankbeleg_fehlt') then
    return new;
  end if;
  -- seulement une cloche PERSONNELLE qui va sonner : née maintenant, ou réarmée (le conflit des émetteurs remet
  -- push_gesendet_am à null) ; jamais une ligne déjà muette, lue, retirée, ni une mise à jour de l'horloge des push
  if new.empfaenger_id is null or new.quelle_id is null or new.push_gesendet_am is not null
     or new.gelesen_am is not null or new.zurueckgezogen_am is not null
     or not (tg_op = 'INSERT' or (old.push_gesendet_am is not null and new.push_gesendet_am is null)) then
    return new;
  end if;
  if not public.netz_signal_einmal_an() then return new; end if;
  v_sig := public.netz_signal_einmal_von(new.typ, new.quelle_id);
  if v_sig is null then return new; end if;   -- objet illisible : dans le doute, ça sonne
  v_aus := public.netz_signal_einmal_ausgabe(new.quelle_id);
  -- le PRÉ-FILTRE (perf) : une cloche du même fait commence par un préfixe de ce signal suivi de l'objet, puis rien ou
  -- « : » ; il ne fait que réduire les lignes que le juge exact (netz_signal_einmal_von) regarde ensuite
  v_obj := substr(v_sig, strpos(v_sig, ':') + 1);
  v_pres := case split_part(v_sig, ':', 1)
    when 'fahrzeug_tuev_laeuft_ab'         then array['fz-tuev:', 'fz-tuev-anfrage:']
    when 'fuehrerschein_laeuft_ab'         then array['fz-fs:']
    when 'fahrzeug_bedarf'                 then array['fz-bedarf:']
    when 'material_rueckgabe_ueberfaellig' then array['material-rg-faellig:']
    when 'bestand_niedrig'                 then array['material-bestand:']
    when 'material_nicht_bereit'           then array['mat-nicht-erhalten:']
    when 'kraftstoff_offen'                then array['ks-anfrage:']
    when 'beleg_fehlt'                     then array['ks-beleg-mahnung:']
  end;
  if v_pres is null then return new; end if;
  select array_agg(p || v_obj),
         array_agg(p || replace(replace(replace(v_obj, '\', '\\'), '%', '\%'), '_', '\_') || ':%')
    into v_gl, v_wie
    from unnest(v_pres) p;
  if exists (
    select 1 from public.notifications x
     where x.empfaenger_id = new.empfaenger_id
       and x.id <> new.id
       and x.typ in ('fz_tuev', 'fahrzeug_tuev', 'fz_fuehrerschein', 'fz_bedarf', 'material_rueckgabe_faellig',
                     'material_bestand_niedrig', 'material_nicht_erhalten', 'kraftstoff_anfrage', 'tankbeleg_mahnung')
       and x.quelle_id is not null
       and (x.quelle_id = any(v_gl) or x.quelle_id like any(v_wie))
       and x.gelesen_am is null and x.zurueckgezogen_am is null and x.abgelehnt_am is null
       and (x.sichtbar_ab is null or x.sichtbar_ab <= now())     -- une cloche planifiée n'a pas encore sonné
       and x.prioritaet >= new.prioritaet                        -- info < wichtig < kritisch : une plus urgente sonne
       and public.netz_signal_einmal_von(x.typ, x.quelle_id) = v_sig
       and (public.netz_signal_einmal_ausgabe(x.quelle_id) = v_aus          -- la même émission, par une autre adresse
            or (x.typ <> new.typ                                            -- un autre type du même fait…
                and not exists (                                            -- …sauf si ce type a déjà émis pour cet objet : alors
                  select 1 from public.notifications y                      --    c'est la relance de son propre émetteur (autre palier)
                   where y.empfaenger_id = new.empfaenger_id
                     and y.id <> new.id
                     and y.typ = new.typ
                     and y.quelle_id is not null
                     and (y.quelle_id = any(v_gl) or y.quelle_id like any(v_wie))
                     and public.netz_signal_einmal_von(y.typ, y.quelle_id) = v_sig
                     and public.netz_signal_einmal_ausgabe(y.quelle_id) <> v_aus)))
  ) then
    -- la ligne reste, non lue, à son heure (même réponse à l'émetteur) ; seul le push ne part pas
    new.push_gesendet_am := now();
    new.push_ergebnis    := 'einmal';
  end if;
  return new;
end;
$$;
revoke execute on function public.netz_signal_einmal_glocke() from public, anon, authenticated;

drop trigger if exists trg_06_netz_signal_einmal on public.notifications;
create trigger trg_06_netz_signal_einmal before insert or update on public.notifications
  for each row execute function public.netz_signal_einmal_glocke();

comment on function public.netz_signal_einmal_glocke() is
  'Netz T3 (M10, 04.12.2026): ein Fakt läutet einmal je Person. Unter read_from netz:signal_einmal_1204 = an entsteht die Glocke eines der neun Doppel-Signale ohne Push (push_ergebnis einmal), wenn dieselbe Person schon eine offene, mindestens so dringende Glocke desselben Signals und Objekts hat (anderer Typ, oder dieselbe Ausgabe über eine andere Adresse). Die Zeile bleibt, ungelesen. Schalter AUS: Zeile unverändert.';
