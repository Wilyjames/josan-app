-- =============================================================================
-- 20261031099600 · K4-GPT-PERF-WELLE (30.10.2026, Koordinator #43 6517876057,
-- Auflagen K4-PRÜFER-W #43 6521578784) — DER KOPF EINER FICHE, VOM SERVER.
--
-- BEFUND (Audit 33 H2) : nach JEDER Schreibung von state:dokumente laden die
-- Menü-Köpfe (master, chefin, teamleiter, lnb, qm) den GANZEN Stand neu
-- (dokumente_koepfe_stand_lesen ; Staging 3,88 MB, Prod ≈ 1,4 MB).
-- Nach der EIGENEN Fiche (dokument_setzen) braucht der Client nur den Kopf
-- DIESER Fiche, die Zahl und den Stempel der Zeile — so, wie der Server sie
-- nach dem Schreiben hält (trg_97, auch auf dem Weg der MA-Wache trg_15 :
-- `josan.dokument_ma_dok`). Darum KEIN Nachrechnen im Client : eine still
-- umgenähte Fiche (Kundenmodus, MA-Gerät, Hotfix 20261031099500) kommt so,
-- wie der Server sie trägt, in die Köpfe.
--
-- CE QUI CHANGE (aucun droit, aucune écriture) :
--   dokumente_kopf_stand_fiche(p_id) — lecture STABLE, SECURITY INVOKER : la
--   ligne state:dokumente sous la RLS de l'appelant (comme
--   dokumente_koepfe_stand_lesen, sans détoaster la valeur) ; le stand gardé
--   seulement s'il est À JOUR (gueltig, même version, même heure, même
--   longueur) et à ids uniques (`eindeutig`). Rend
--   { version, am, frisch: true, n, laenge, pos, kopf } (pos 0-basé, null si
--   l'id n'y est pas) ou { version, am, frisch: false } ; null sans ligne.
--   Quelques centaines d'octets au lieu du stand entier.
-- Rejouable : create or replace.
-- RÜCKWEG : drop function if exists public.dokumente_kopf_stand_fiche(text);
--   (le client retombe sur la lecture entière : porte absente = PGRST202).
-- Bank : src/__tests__/k4-welle/k4-welle-kopf-stand-fiche-pglite.test.js
-- =============================================================================
create or replace function public.dokumente_kopf_stand_fiche(p_id text)
returns jsonb
language plpgsql
stable
security invoker
set search_path = public, pg_temp
as $$
declare
  v_version bigint;
  v_am      timestamptz;
  v_laenge  bigint;
  v_liste   jsonb;
  v_n       bigint;
  v_ids     text[];
  v_pos     integer;
begin
  if p_id is null or p_id = '' then return null; end if;
  -- la ligne sous la RLS de l'appelant ; octet_length ne détoaste pas
  select a.version, a.updated_at, octet_length(a.value) into v_version, v_am, v_laenge
    from public.app_state a
   where a.key = 'state:dokumente' and a.value is not null;
  if not found then return null; end if;
  select s.liste, s.n, s.ids into v_liste, v_n, v_ids
    from public.dokumente_kopf_stand s
   where s.key = 'state:dokumente' and s.gueltig and s.eindeutig is true and s.ids is not null
     and jsonb_typeof(s.liste) = 'array'
     and s.version = v_version and s.am is not distinct from v_am and s.laenge = v_laenge;
  if not found then
    return jsonb_build_object('version', v_version, 'am', v_am, 'frisch', false);
  end if;
  v_pos := array_position(v_ids, p_id);
  return jsonb_build_object('version', v_version, 'am', v_am, 'frisch', true, 'n', v_n,
    'laenge', jsonb_array_length(v_liste),
    'pos', case when v_pos is null then null else v_pos - 1 end,
    'kopf', case when v_pos is null then null else v_liste -> (v_pos - 1) end);
end;
$$;
revoke all on function public.dokumente_kopf_stand_fiche(text) from public, anon;
grant execute on function public.dokumente_kopf_stand_fiche(text) to authenticated, service_role;
