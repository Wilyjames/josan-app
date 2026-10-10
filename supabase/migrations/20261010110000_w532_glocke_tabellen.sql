-- =============================================================================
-- 20261010110000_w532_glocke_tabellen.sql
-- Wortlaut 532, domaine 2 : la cloche passe à la table `notifications`.
-- =============================================================================
-- Concept docs/KONZEPT-TABELLEN-MIGRATION-2026-10-10.md §4. Wilfrid, 10.10 :
-- « on suit tes vorschlag » (le planning bascule en production après sa
-- mesure ; la cloche se construit pendant ce temps).
--
-- CE QUI EXISTAIT : la table `notifications` (une ligne par avis ET par
-- destinataire, statut lu/accusé sur la ligne, RLS « le destinataire seul »),
-- la fonction de bord `notify` (routage an: → comptes) et `notification_upsert`
-- (service_role seul). Le magasin `state:notifv2` portait TOUTES les cloches de
-- la maison dans une seule valeur, et `state:notifstatus` TOUS les « lu » de
-- tout le monde : chaque clic « gelesen » réécrivait un objet partagé.
--
-- CE QUE CE FICHIER AJOUTE :
--   ① trois colonnes : `daten` (les champs propres d'un avis que la table ne
--     nomme pas : von, fakten, dateien, dateiId, dokumentId…), `abgelehnt_am`
--     et `ablehnung_grund` (le refus inline, porté jusqu'ici par le statut KV) ;
--   ② glocke_empfaenger(an) : le routage de `notify`, en SQL, avec UNE règle
--     de plus, celle du magasin : l'Administrator (profil « master ») reçoit
--     aussi chaque « dispo:<profil> » (SIEHT_ALLE_DISPO, notifications/logic.js) ;
--   ③ glocke_senden(liste) : UNE transaction pour tout un lot ; réémettre à
--     l'identique n'est pas émettre (l'avis garde son âge et son « lu ») ; un
--     avis changé repart non lu, avec un created_at neuf (la cloche le voit
--     arriver, ankunft.js), et redevient à pousser ;
--   ④ glocke_zurueckziehen(ids) : le retrait de l'émetteur, chez TOUS les
--     destinataires de l'avis.
--
-- CE FICHIER NE BASCULE RIEN : read_from.notifications reste « kv ». Idempotent.
-- =============================================================================

alter table public.notifications
  add column if not exists daten            jsonb,
  add column if not exists abgelehnt_am     timestamptz,
  add column if not exists ablehnung_grund  text;

comment on column public.notifications.daten is
  'Wortlaut 532 : les champs propres de l''avis que la table ne nomme pas (von, fakten, dateien, dateiId, dokumentId…), tels que l''émetteur les a posés. La cloche les restitue tels quels.';

create index if not exists notifications_quelle_idx on public.notifications (quelle_id) where quelle_id is not null;

-- La garde des lignes (20260925090000) laisse passer une écriture SANS session
-- (la fonction de bord `notify`, service_role) et réserve au destinataire
-- gelesen_am / bestaetigt_am. Les portes ③ et ④ écrivent DANS la session de
-- l'émetteur : elles posent la marque interne de la maison (josan.intern,
-- comme les cascades des triggers) et la garde la reconnaît. Le reste de la
-- garde est repris À L'IDENTIQUE.
create or replace function public.notification_update_schutz()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if public.jwt_rolle() is null
     or coalesce(current_setting('josan.intern', true), '') = 'on' then
    return new;
  end if;
  if new.id               is distinct from old.id
     or new.empfaenger_id is distinct from old.empfaenger_id
     or new.typ           is distinct from old.typ
     or new.prioritaet    is distinct from old.prioritaet
     or new.titel         is distinct from old.titel
     or new.text          is distinct from old.text
     or new.ref_tabelle   is distinct from old.ref_tabelle
     or new.ref_id        is distinct from old.ref_id
     or new.ziel          is distinct from old.ziel
     or new.quelle_id     is distinct from old.quelle_id
     or new.absender_id   is distinct from old.absender_id
     or new.push_gesendet_am       is distinct from old.push_gesendet_am
     or new.push_ergebnis          is distinct from old.push_ergebnis
     or new.push_versuche          is distinct from old.push_versuche
     or new.push_naechster_versuch is distinct from old.push_naechster_versuch
     or new.push_beansprucht_bis   is distinct from old.push_beansprucht_bis
     or new.push_rest              is distinct from old.push_rest
     or new.created_at    is distinct from old.created_at
     -- Wortlaut 532 : le contenu propre de l'avis non plus
     or new.daten         is distinct from old.daten
     or new.an            is distinct from old.an then
    raise exception 'Nur gelesen_am/bestaetigt_am dürfen vom Empfänger geändert werden'
      using errcode = '42501';
  end if;
  return new;
end $$;


-- ---------------------------------------------------------------------------
-- ② Le routage. Mêmes formes que `notify` (supabase/functions/notify/index.ts) :
--    konto:<uuid> · ma:* · ma:<id KV> · dispo · dispo:<profil>.
--    Rend les comptes ACTIFS visés ; une adresse inconnue ne rend personne.
-- ---------------------------------------------------------------------------
create or replace function public.glocke_empfaenger(p_an text)
returns setof uuid
language sql stable
security definer set search_path = public, pg_temp
as $$
  select p.id from public.profiles p
   where p.aktiv
     and case
       when p_an like 'konto:%' then
         p.id::text = substr(p_an, 7)
       when p_an = 'ma:*' then
         p.role = 'mitarbeiter'
       when p_an like 'ma:%' then
         p.mitarbeiter_id = substr(p_an, 4) and substr(p_an, 4) <> ''
       when p_an = 'dispo' then
         p.role = 'disposition'
       when p_an like 'dispo:%' and substr(p_an, 7) <> '' then
         p.role = 'disposition'
         and (p.drole = substr(p_an, 7) or substr(p_an, 7) = any (coalesce(p.droles, '{}'))
              -- l'Administrator voit chaque cloche de la Disposition (SIEHT_ALLE_DISPO)
              or p.drole = 'master' or 'master' = any (coalesce(p.droles, '{}')))
       else false
     end
$$;
revoke execute on function public.glocke_empfaenger(text) from public, anon, authenticated;
grant execute on function public.glocke_empfaenger(text) to service_role;


-- ---------------------------------------------------------------------------
-- ③ L'émission. `p_liste` : un tableau d'avis de la forme de la cloche
--    ({ id, an, typ, prioritaet, titel, text, ziel, deadline, …autres }).
--    Rend { geschrieben, empfaenger } : avis écrits ou changés, et lignes de
--    destinataires touchées. Un avis sans destinataire n'écrit rien et ne lève
--    pas (le client dit déjà « ohne Empfänger » à la console).
-- ---------------------------------------------------------------------------
create or replace function public.glocke_senden(p_liste jsonb)
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_uid       uuid := auth.uid();
  v_rolle     text;
  v_n         jsonb;
  v_an        text;
  v_quelle    text;
  v_prio      text;
  v_titel     text;
  v_daten     jsonb;
  v_deadline  timestamptz;
  v_emp       uuid;
  v_id        uuid;
  v_geschr    int := 0;
  v_zeilen    int := 0;
begin
  if v_uid is null then
    raise exception 'Nicht angemeldet' using errcode = '28000';
  end if;
  if p_liste is null or jsonb_typeof(p_liste) <> 'array' then
    raise exception 'Liste fehlt' using errcode = '22023';
  end if;
  select role into v_rolle from public.profiles where id = v_uid and aktiv;
  if v_rolle is null then
    raise exception 'Kein aktives Profil' using errcode = '42501';
  end if;
  perform set_config('josan.intern', 'on', true);

  for v_n in select value from jsonb_array_elements(p_liste) loop
    if jsonb_typeof(v_n) <> 'object' then continue; end if;
    v_an := btrim(coalesce(v_n ->> 'an', ''));
    if v_an = '' then continue; end if;
    -- la diffusion à TOUS les salariés reste à la Disposition (même règle que notify)
    if v_an = 'ma:*' and v_rolle <> 'disposition' then
      raise exception 'Keine Berechtigung' using errcode = '42501';
    end if;
    v_quelle := nullif(left(btrim(coalesce(v_n ->> 'id', '')), 160), '');
    if v_quelle is null then v_quelle := 'nx-' || gen_random_uuid()::text; end if;
    v_prio := case lower(btrim(coalesce(v_n ->> 'prioritaet', '')))
                when 'kritisch' then 'kritisch'
                when 'wichtig' then 'wichtig'
                when 'hoch' then 'wichtig'      -- n°344 : « hoch » est entendu comme « wichtig »
                else 'info' end;
    v_titel := left(coalesce(nullif(btrim(coalesce(v_n ->> 'titel', '')), ''), 'Benachrichtigung'), 200);
    begin
      v_deadline := nullif(v_n ->> 'deadline', '')::timestamptz;
    exception when others then v_deadline := null;
    end;
    -- tout ce que la table ne nomme pas voyage dans `daten`
    v_daten := v_n - 'id' - 'an' - 'typ' - 'prioritaet' - 'titel' - 'text' - 'ziel' - 'deadline'
                   - 'created_at' - 'gelesen_am' - 'bestaetigt_am' - 'abgelehnt_am' - 'ablehnung_grund';
    if v_daten = '{}'::jsonb then v_daten := null; end if;

    for v_emp in select public.glocke_empfaenger(v_an) loop
      v_id := null;
      insert into public.notifications as n
        (empfaenger_id, an, typ, prioritaet, titel, text, ziel, deadline, daten, quelle_id, absender_id)
      values (v_emp, v_an, left(coalesce(nullif(btrim(coalesce(v_n ->> 'typ', '')), ''), 'nachricht'), 60),
              v_prio::public.notification_prioritaet, v_titel,
              nullif(left(coalesce(v_n ->> 'text', ''), 2000), ''),
              case when jsonb_typeof(v_n -> 'ziel') = 'object' then v_n -> 'ziel' end,
              v_deadline, v_daten, v_quelle, v_uid)
      on conflict (empfaenger_id, quelle_id) where quelle_id is not null
      do update set
        an = excluded.an, typ = excluded.typ, prioritaet = excluded.prioritaet,
        titel = excluded.titel, text = excluded.text, ziel = excluded.ziel,
        deadline = excluded.deadline, daten = excluded.daten, absender_id = excluded.absender_id,
        -- un avis CHANGÉ repart : non lu, non accusé, non refusé, né maintenant
        created_at = now(), gelesen_am = null, bestaetigt_am = null,
        abgelehnt_am = null, ablehnung_grund = null, zurueckgezogen_am = null,
        push_gesendet_am = null, push_ergebnis = null, push_versuche = 0,
        push_naechster_versuch = null, push_beansprucht_bis = null, push_rest = null
      where (n.typ, n.prioritaet, n.titel, n.text, n.ziel, n.daten, n.deadline)
            is distinct from (excluded.typ, excluded.prioritaet, excluded.titel, excluded.text,
                              excluded.ziel, excluded.daten, excluded.deadline)
         or n.zurueckgezogen_am is not null
      returning n.id into v_id;
      if v_id is not null then v_zeilen := v_zeilen + 1; end if;
    end loop;
    v_geschr := v_geschr + 1;
  end loop;

  perform set_config('josan.intern', '', true);
  return jsonb_build_object('geschrieben', v_geschr, 'empfaenger', v_zeilen);
end $$;
revoke execute on function public.glocke_senden(jsonb) from public, anon;
grant execute on function public.glocke_senden(jsonb) to authenticated, service_role;


-- ---------------------------------------------------------------------------
-- ④ Le retrait. « La notification disparaît quand le problème est RÉSOLU »
--    (§11.1, 08.08) : l'émetteur la retire chez tous ses destinataires. Rend le
--    nombre de lignes retirées ; un id inconnu ne retire rien et ne lève pas.
-- ---------------------------------------------------------------------------
create or replace function public.glocke_zurueckziehen(p_ids text[])
returns int
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare v_n int;
begin
  if auth.uid() is null then
    raise exception 'Nicht angemeldet' using errcode = '28000';
  end if;
  perform set_config('josan.intern', 'on', true);
  update public.notifications
     set zurueckgezogen_am = now()
   where quelle_id = any (coalesce(p_ids, '{}'))
     and zurueckgezogen_am is null;
  get diagnostics v_n = row_count;
  perform set_config('josan.intern', '', true);
  return v_n;
end $$;
revoke execute on function public.glocke_zurueckziehen(text[]) from public, anon;
grant execute on function public.glocke_zurueckziehen(text[]) to authenticated, service_role;

comment on function public.glocke_senden(jsonb) is
  'Wortlaut 532 : émet un lot d''avis de la cloche vers leurs destinataires (routage de notify + l''Administrator pour dispo:<profil>), en une transaction. Réémettre à l''identique n''écrit rien ; un avis changé repart non lu, né maintenant, à pousser.';
comment on function public.glocke_zurueckziehen(text[]) is
  'Wortlaut 532 : retire des avis (par leur id d''émetteur) chez tous leurs destinataires.';
