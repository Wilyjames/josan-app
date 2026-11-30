-- =============================================================================
-- M9 (01.12.2026) · C41 suite 2 — LA CLOCHE D'UNE REMISE STORNÉE SE RETIRE TOUT DE SUITE (interrupteur AUS).
-- =============================================================================
-- CONSTAT : depuis 20261130235200, une remise de PSA stornée ne sonne plus, mais la cloche « PSA erhalten —
--  bitte unterschreiben » déjà posée chez le Mitarbeiter (tick J+7) ne se retire qu'au tick SUIVANT (job
--  psa-ausgabe-erinnern, une fois par jour, 06:23 UTC). Jusque-là, il voit une demande de signature pour une PSA
--  qu'il n'a jamais reçue, et l'écran « Meine Unterschriften » ne la montre plus : la cloche mène dans le vide.
--
-- CE QUE POSE CETTE MIGRATION :
--  ① public.psa_storno_glocke_zurueckziehen(p_id uuid) — NEUVE, interne (aucun rôle client ne l'exécute) :
--     · interrupteur read_from["psa:storno_glocke_sofort_1201"] = "an", sinon rend 0 sans rien lire ni écrire ;
--     · seulement une remise STORNÉE (storniert_am posé) ; sinon 0 ;
--     · retire ses cloches encore ouvertes (typ psa_ausgabe, quelle_id psa-ausgabe:<id>:7) chez TOUS les
--       destinataires : zurueckgezogen_am = now(), JAMAIS un DELETE ; sous la marque josan.intern (la garde
--       notification_update_schutz la reconnaît), rendue ensuite à sa valeur d'avant ;
--     · rend le nombre de cloches retirées ; un rejeu ne retire plus rien.
--  ② create or replace public.psa_ausgabe_stornieren(uuid, text) — MÊME signature, MÊME corps que 20261130235200
--     à DEUX lignes près (le banc fait le diff des corps) : un « perform » de ① après le storno neuf, et un autre
--     dans la branche idempotente (un storno posé avant l'allumage retire sa cloche au prochain clic).
--     Le jsonb rendu est inchangé (mêmes clés, mêmes valeurs) : l'écran ne bouge pas.
-- L'INTERRUPTEUR : app_config.read_from["psa:storno_glocke_sofort_1201"] = "an" (seule valeur qui allume).
--   AUS (défaut, clé absente) : ① rend 0 sans rien toucher ; ② fait exactement ce qu'elle faisait. Le tick, qui
--   retire de toute façon ces cloches au passage suivant, n'est pas redéfini.
-- CE QU'ELLE NE FAIT PAS : psa_ausgabe_erinnern_ticken, psa_ausgabe_anlegen / _unterschreiben, notification_upsert,
--  glocke_zurueckziehen, la garde des notifications : inchangés ; aucune colonne, aucune table ; aucun DELETE, DROP ou
--  TRUNCATE de données ; aucun droit sur un objet existant (create or replace garde ceux de ②) ; rien de la paie.
-- DROITS : ① SECURITY DEFINER, search_path '' ; revoke public, anon, authenticated (appelée par ② seulement, qui
--  juge psa.write elle-même).
-- Rejouable : create or replace.
-- ROLLBACK : supabase/rollback/20261201000100_psa_storno_glocke_sofort_inverse.sql (JAMAIS JOUÉ D'OFFICE).
-- Fiche : docs/schalter/psa-storno-glocke-sofort-1201.md
-- Banc : src/modules/verwaltung/__tests__/psa-storno-glocke-sofort-pglite.test.js
-- =============================================================================

-- ------------------------------------------------------------
-- ① LE RETRAIT DES CLOCHES D'UNE REMISE STORNÉE
-- ------------------------------------------------------------
create or replace function public.psa_storno_glocke_zurueckziehen(p_id uuid)
returns int
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_n   int := 0;
  v_alt text;
begin
  if not coalesce((select c.value ->> 'psa:storno_glocke_sofort_1201' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return 0;
  end if;
  if not exists (select 1 from public.psa_ausgaben a where a.id = p_id and a.storniert_am is not null) then
    return 0;
  end if;
  v_alt := coalesce(current_setting('josan.intern', true), '');
  perform set_config('josan.intern', 'on', true);
  update public.notifications n
     set zurueckgezogen_am = now()
   where n.typ = 'psa_ausgabe'
     and n.quelle_id = 'psa-ausgabe:' || p_id::text || ':7'
     and n.zurueckgezogen_am is null;
  get diagnostics v_n = row_count;
  perform set_config('josan.intern', v_alt, true);
  return v_n;
end $$;
comment on function public.psa_storno_glocke_zurueckziehen(uuid) is
  '20261201000100 : retire (zurueckgezogen_am, jamais un DELETE) les cloches encore ouvertes d''une remise de PSA stornée. Appelée par psa_ausgabe_stornieren. Sous read_from["psa:storno_glocke_sofort_1201"] = "an", sinon 0.';
revoke execute on function public.psa_storno_glocke_zurueckziehen(uuid) from public, anon, authenticated;

-- ------------------------------------------------------------
-- ② LE STORNO : MÊME CORPS, LE RETRAIT EN PLUS
-- ------------------------------------------------------------
create or replace function public.psa_ausgabe_stornieren(p_id uuid, p_grund text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_g   text := btrim(coalesce(p_grund, ''));
  r     public.psa_ausgaben%rowtype;
begin
  if not coalesce((select c.value ->> 'psa:ausgabe_storno_bestand_1201' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception using errcode = '55000', message = 'PSA-Storno ist ausgeschaltet';
  end if;
  if v_uid is null or not public.authorize('psa.write') then
    raise exception using errcode = '42501', message = 'PSA-Storno: keine Berechtigung';
  end if;
  if char_length(v_g) < 3 or char_length(v_g) > 200 then
    raise exception using errcode = '22023', message = 'PSA-Storno: Grund ist Pflicht (3 bis 200 Zeichen)';
  end if;
  select * into r from public.psa_ausgaben a where a.id = p_id for update;
  if not found then
    raise exception using errcode = 'P0002', message = 'PSA-Storno: Ausgabe nicht gefunden';
  end if;
  if r.storniert_am is not null then   -- idempotent : le premier storno reste, son motif aussi
    perform public.psa_storno_glocke_zurueckziehen(r.id);   -- 20261201000100 : sa cloche ouverte se retire (inerte sous AUS)
    return jsonb_build_object('id', r.id, 'storniert_am', r.storniert_am, 'neu', false,
      'artikel_ref', r.artikel_ref, 'menge', r.menge);
  end if;
  if r.unterschrieben_am is not null then
    raise exception using errcode = '23514',
      message = 'PSA-Storno: schon unterschrieben — die PSA ist beim Mitarbeiter, das ist eine Rückgabe, kein Storno';
  end if;
  update public.psa_ausgaben a
     set storniert_am = now(), storniert_von = v_uid, storno_grund = v_g
   where a.id = p_id
  returning * into r;
  perform public.psa_storno_glocke_zurueckziehen(r.id);   -- 20261201000100 : sa cloche ouverte se retire tout de suite (inerte sous AUS)
  return jsonb_build_object('id', r.id, 'storniert_am', r.storniert_am, 'neu', true,
    'artikel_ref', r.artikel_ref, 'menge', r.menge);
end $$;
comment on function public.psa_ausgabe_stornieren(uuid, text) is
  '20261130235200 : le bureau (psa.write) annule une remise de PSA non signée, motif Pflicht ; la ligne reste. Sous read_from["psa:ausgabe_storno_bestand_1201"] = "an". 20261201000100 : sa cloche ouverte se retire tout de suite sous read_from["psa:storno_glocke_sofort_1201"] = "an".';
-- droits de ② : create or replace garde ceux de 20261130235200 (revoke public, anon ; grant authenticated) — rien n'est redit ici.
