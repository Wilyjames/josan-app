-- =============================================================================
-- 20261014170000_urgence_1410_mitarbeiter_liest_und_server_adressiert.sql
-- URGENCE du 14.10.2026 : le Mitarbeiter lit son plan sans exception, et un
-- avis du serveur porte son adresse (il n'est plus jeté par le lecteur).
-- =============================================================================
-- CE QUI A ÉTÉ MESURÉ (staging, sous l'identité d'un compte `mitarbeiter`,
-- même code et même interrupteur que la production : read_from.planung =
-- tables depuis le 10.10).
--   ① authorize('plan.select') = false (le rôle mitarbeiter n'a AUCUNE ligne
--      dans role_permissions) → plan_woche_lesen levait 42501 « Keine
--      Berechtigung, den Wochenplan zu lesen » pour CHAQUE semaine, chez 71
--      comptes salariés, à chaque chargement. Le client (5074eaaf2) lit
--      désormais la copie KV sur ce refus ; ici, le serveur dit la même chose
--      SANS exception : `woche: null, grund: 'kein_recht'`. Un refus reste un
--      refus nommé (refus = motif), mais il ne remplit plus le journal
--      d'erreurs de 71 × N lignes par jour.
--   ② En production, 74 lignes de `notifications` portent une adresse `an`
--      VIDE (56 pour des comptes Mitarbeiter, toutes non lues, du 02.10 au
--      14.10) : « Neue Schicht am … bitte bestätigen » (33, déclencheur
--      trg_70_benachrichtigung sur zuweisungen, juillet), unterkunft_pruefung_
--      kandidat (16), dokument_ablauf (14), … Elles viennent des aides
--      serveur de juillet (benachrichtige_profil / _mitarbeiter / _rolle), pas
--      de l'app. En mode kv elles n'ont JAMAIS été visibles (le client lisait
--      le magasin) ; en mode tables le lecteur les jette (passtZuWho exige une
--      adresse). Une seconde source d'avis, parallèle au flux Bestätigung de
--      l'app, qui s'accumule en silence.
--
-- LA RÈGLE POSÉE ICI : UN AVIS DU SERVEUR PORTE SON ADRESSE, COMME CEUX DE
-- L'APP. Les gardiens LAUF 4 (gardien-textes-figes, gardien-ln-anfordern) et
-- le registre des liens (writeWeek > tabelle:notifications) tiennent ces
-- portes serveur pour des portes vraies : on ne les tait pas, on les adresse.
-- `benachrichtige_profil`, point d'insertion UNIQUE des trois aides de
-- juillet, pose désormais `an` depuis le profil destinataire — la forme que
-- `passtZuWho` (notifications/logic.js) lit : `ma:<id KV>` pour un compte
-- mitarbeiter, `dispo:<drole>` pour la Disposition, `konto:<uuid>` sinon — et
-- `quelle_id` (= id), sans quoi « gelesen » et les réponses du client
-- (`_setzen`, par quelle_id) ne retrouvent pas la ligne. Les lignes déjà
-- écrites sans adresse sont RETIRÉES (zurueckgezogen_am), jamais effacées :
-- périmées (Schichten du 05.10…), sans quelle_id, jamais vues ; la sonde
-- d'appareil (push_probe) garde la sienne.
--
-- RETOUR ARRIÈRE : rejouer 20260717100000 §benachrichtige_profil et
-- 20261010100000 §plan_woche_lesen ; `update public.notifications set
-- zurueckgezogen_am = null where daten->>'zurueckgezogen_grund' =
-- 'server_ohne_adresse_1410'`.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- ① plan_woche_lesen : un refus de droit se dit, il ne se lève plus.
-- ---------------------------------------------------------------------------
create or replace function public.plan_woche_lesen(p_tag text)
returns jsonb
language plpgsql stable
security definer set search_path = public, pg_temp
as $$
declare
  v_w      public.plan_wochen%rowtype;
  v_blocks jsonb := '[]'::jsonb;
  v_hashes jsonb := '[]'::jsonb;
  v_b      record;
  v_d      jsonb;
  v_p      jsonb;
  v_pi     int;
  v_zeile  jsonb;
  v_t      int;
  v_max    int;
begin
  -- 14.10.2026 : sans plan.select ni plan.write (Mitarbeiter, Statistiker…),
  -- la réponse est « pas de semaine lisible ici », nommée, sans exception.
  -- Le client lit alors la copie KV (planung.js, istRechtRefus / readWeek).
  if not (public.authorize('plan.select') or public.authorize('plan.write')) then
    return jsonb_build_object('woche', null, 'gelesen', null, 'version', null,
                              'grund', 'kein_recht');
  end if;
  select * into v_w from public.plan_wochen where tag = p_tag and deleted_at is null;
  if not found or v_w.kopf is null then
    return jsonb_build_object('woche', null, 'gelesen', null, 'version', null);
  end if;

  for v_b in
    select * from public.plan_bloecke where woche_id = v_w.id order by block_index
  loop
    select coalesce(max(wochentag), -1) into v_max from public.schichten where block_id = v_b.id;
    v_d := '[]'::jsonb;
    for v_t in 0..v_max loop
      v_d := v_d || jsonb_build_array(coalesce(
        (select s.roh from public.schichten s where s.block_id = v_b.id and s.wochentag = v_t),
        'null'::jsonb));
    end loop;
    v_p := '[]'::jsonb;
    for v_pi in 0..(v_b.zeilen_anzahl - 1) loop
      v_zeile := '[]'::jsonb;
      for v_t in 0..6 loop
        v_zeile := v_zeile || jsonb_build_array(coalesce(
          (select z.roh from public.schicht_zeilen z join public.schichten s on s.id = z.schicht_id
            where s.block_id = v_b.id and s.wochentag = v_t and z.zeilen_index = v_pi),
          'null'::jsonb));
      end loop;
      v_p := v_p || jsonb_build_array(v_zeile);
    end loop;
    v_blocks := v_blocks || jsonb_build_array(
      coalesce(v_b.kasten, '{}'::jsonb)
        || jsonb_build_object('d', v_d, 'p', v_p, 'm', coalesce(v_b.material, '[]'::jsonb)));
    v_hashes := v_hashes || to_jsonb(v_b.inhalt_hash);
  end loop;

  return jsonb_build_object(
    'woche',   v_w.kopf || jsonb_build_object('blocks', v_blocks),
    'gelesen', jsonb_build_object('struktur', v_w.struktur_hash, 'bloecke', v_hashes),
    'version', v_w.version);
end $$;

revoke execute on function public.plan_woche_lesen(text) from public, anon;
grant execute on function public.plan_woche_lesen(text) to authenticated, service_role;
comment on function public.plan_woche_lesen(text) is
  'Wortlaut 532 : rend la semaine compacte (forme packWeek) relue des tables, et les empreintes lues à renvoyer à plan_woche_schreiben. Sans plan.select ni plan.write : { woche: null, grund: ''kein_recht'' }, sans exception (urgence 14.10.2026) — le client lit alors la copie KV.';

-- ---------------------------------------------------------------------------
-- ② benachrichtige_profil : l'avis du serveur porte son adresse et sa source.
--    Même signature, même type de retour. benachrichtige_mitarbeiter et
--    benachrichtige_rolle (juillet) passent par elle et restent telles quelles.
--    Marqueur « adresse_1410 » pour l'auto-contrôle.
-- ---------------------------------------------------------------------------
create or replace function public.benachrichtige_profil(
  p_empfaenger  uuid,
  p_typ         text,
  p_prioritaet  public.notification_prioritaet,
  p_titel       text,
  p_text        text default null,
  p_ref_tabelle text default null,
  p_ref_id      uuid default null
) returns uuid
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_id uuid := gen_random_uuid();
  v_an text;
begin
  -- adresse_1410 : l'adresse que le lecteur de la cloche (passtZuWho) attend.
  select case
           when p.role = 'mitarbeiter' and coalesce(p.mitarbeiter_id, '') <> '' then 'ma:' || p.mitarbeiter_id
           when p.role = 'disposition' and coalesce(p.drole, '') <> '' then 'dispo:' || p.drole
           else 'konto:' || p.id::text
         end
    into v_an
    from public.profiles p
   where p.id = p_empfaenger;
  if v_an is null then
    v_an := 'konto:' || p_empfaenger::text;
  end if;
  insert into public.notifications (id, empfaenger_id, an, quelle_id, typ, prioritaet, titel, text, ref_tabelle, ref_id)
  values (v_id, p_empfaenger, v_an, v_id::text, p_typ, p_prioritaet, p_titel, p_text, p_ref_tabelle, p_ref_id);
  return v_id;
end $$;

revoke execute on function public.benachrichtige_profil(uuid, text, public.notification_prioritaet, text, text, text, uuid) from public, anon, authenticated;
grant execute on function public.benachrichtige_profil(uuid, text, public.notification_prioritaet, text, text, text, uuid) to service_role;
comment on function public.benachrichtige_profil(uuid, text, public.notification_prioritaet, text, text, text, uuid) is
  'Point d''insertion unique des avis du serveur. Depuis le 14.10.2026 (urgence) : pose `an` depuis le profil (ma:<id KV> / dispo:<drole> / konto:<uuid>) et `quelle_id` (= id), la forme que le lecteur de la cloche attend.';

-- ---------------------------------------------------------------------------
-- ③ Les lignes déjà écrites sans adresse sont retirées, pas effacées. La
--    sonde d'appareil (push_probe) est la seule ligne légitime sans adresse.
--    Idempotent : une ligne déjà retirée n'est pas touchée.
-- ---------------------------------------------------------------------------
update public.notifications
   set zurueckgezogen_am = now(),
       daten = coalesce(daten, '{}'::jsonb) || jsonb_build_object('zurueckgezogen_grund', 'server_ohne_adresse_1410')
 where an is null
   and typ is distinct from 'push_probe'
   and zurueckgezogen_am is null;

-- ---------------------------------------------------------------------------
-- ④ Auto-contrôle : la migration se relit elle-même.
-- ---------------------------------------------------------------------------
do $$
begin
  if exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
              where n.nspname = 'public' and p.proname = 'plan_woche_lesen'
                and p.prosrc like '%Keine Berechtigung, den Wochenplan zu lesen%') then
    raise exception 'urgence 1410 : plan_woche_lesen lève encore au lieu de dire kein_recht';
  end if;
  if not exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                  where n.nspname = 'public' and p.proname = 'benachrichtige_profil'
                    and p.prosrc like '%adresse_1410%') then
    raise exception 'urgence 1410 : benachrichtige_profil n''adresse pas ses avis';
  end if;
  if exists (select 1 from public.notifications
              where an is null and typ is distinct from 'push_probe' and zurueckgezogen_am is null) then
    raise exception 'urgence 1410 : il reste un avis sans adresse encore ouvert';
  end if;
end $$;
