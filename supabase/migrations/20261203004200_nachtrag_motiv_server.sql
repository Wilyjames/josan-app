-- =============================================================================
-- 20261203004200_nachtrag_motiv_server.sql — M11 (03.12.2026), NACHTRAG-MODELL-1203, revue M3 point 8.
-- Clé SERVEUR : read_from['projekte:nachtrag_motiv_server_1203'] = 'an'. Absente = AUS = RIEN ne change.
-- =============================================================================
-- BEFUND
--   La décision du propriétaire (09.08, n°115) « un refus exige son motif » et AUD-D14-005 (04.11) « un storno porte
--   son motif » ne vivent QUE dans le client : la commande nachtragEinreichen (src/lib/befehle.metier.js) et l'écran.
--   Au serveur, trg_18 nachtrag_entscheiden (20261104070000 / 20261104100200 / 20261109110200) juge le DROIT et le
--   CHEMIN, trg_18_pj02 (20261108209810) juge schreiben.nachtrag ; aucune garde ne lit la notiz du verlauf.
--   Inventaire du code (03.12, envoyé à M3 avant cette migration) : le SEUL écrivain d'un statut sur state:nachtraege
--   est projekteRepository.nachtragStatus, qui pousse toujours une ligne de verlauf { von, nach, akteur, notiz, ts } ;
--   ses appelants vers abgelehnt / storniert (la commande, le geste du Nachtrag-Modell) exigent tous le motif.
-- WAS
--   trg_18f_nachtrag_motiv_server (BEFORE INSERT OR UPDATE sur app_state, clés state:nachtraege / demo:state:nachtraege).
--   Sous la clé, une entrée dont le statut DEVIENT 'abgelehnt' ou 'storniert' (depuis n'importe quel statut, ou qui
--   naît ainsi) doit porter une DERNIÈRE ligne de verlauf dont la notiz n'est pas vide (espaces retirés) ; sinon
--   23514 (check_violation) avec un motif lisible. Décision M3 (03.12) : tout passage vers abgelehnt ET tout passage
--   vers storniert — la même règle que la commande.
--   Passe sans rien analyser :
--    · clé AUS (absente ou ≠ 'an') — la garde ne fait rien ;
--    · une écriture dont la nouvelle valeur ne contient ni « abgelehnt » ni « storniert » (chemin rapide, texte) ;
--    · une entrée dont le statut ne CHANGE pas (un Nachtrag déjà abgelehnt ou storniert, même sans motif, n'est jamais
--      rejugé : l'historique reste écrivable) ; un retrait ; le service (pas de claims authenticated/anon) ;
--      une valeur illisible ou qui n'est pas une liste (jugée par les autres gardes).
--   Un INSERT (upsert de la clé) est jugé contre la ligne EXISTANTE de la clé.
-- ORDRE : BEFORE, nom trg_18f… → après trg_18 (droit/chemin), trg_18_pj02, trg_18b, trg_18d (ordre alphabétique) :
--   un refus de droit reste nommé par sa propre garde.
-- PROBE : un BEFORE de plus sur app_state → dokumente_probe_wachen_angleichen() à la fin (règle de 20261103171100).
-- SÉCURITÉ : SECURITY DEFINER, search_path = '' (tout est qualifié) ; revoke all à public, anon, authenticated.
-- DONNÉES : aucune lue hors de la clé jugée et de read_from, aucune écrite ; aucun DELETE/DROP/TRUNCATE de données.
-- REJOUABLE : create or replace, drop trigger if exists.
-- FICHE : docs/schalter/projekte-nachtrag-motiv-server-1203.md · ETAT-CIBLE.json (T12) : prod/staging null (AUS).
-- BANC : src/modules/projekte/__tests__/nachtrag-motiv-server-pglite.test.js (M11_MOTIV_OHNE=1 → rouge).
-- INVERSE : supabase/rollback/20261203004200_nachtrag_motiv_server_inverse.sql — JAMAIS JOUÉ D'OFFICE (acte de M3),
--   refuse 55000 tant que la clé est « an ».
-- =============================================================================

create or replace function public.nachtrag_motiv_server_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select coalesce((select c.value ->> 'projekte:nachtrag_motiv_server_1203' from public.app_config c where c.key = 'read_from'), '') = 'an'
$function$;
revoke all on function public.nachtrag_motiv_server_an() from public, anon, authenticated;
comment on function public.nachtrag_motiv_server_an() is
  'M11 (03.12.2026) : la clé serveur projekte:nachtrag_motiv_server_1203 (read_from) est-elle « an » ?';

create or replace function public.app_state_nachtrag_motiv_server()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_neu_text text;
  v_alt_text text;
  v_rolle    text;
  v_alt      jsonb;
  v_neu      jsonb;
  v_id       text;
  v_nach     text;
begin
  if tg_op = 'UPDATE' and new.value is not distinct from old.value then return new; end if;
  if not public.nachtrag_motiv_server_an() then return new; end if;                       -- AUS : rien ne change
  v_neu_text := coalesce(new.value::text, '');
  -- chemin rapide : aucun des deux statuts jugés dans la nouvelle valeur → rien n'est analysé
  if strpos(v_neu_text, 'abgelehnt') = 0 and strpos(v_neu_text, 'storniert') = 0 then return new; end if;
  v_rolle := coalesce(nullif(current_setting('request.jwt.claims', true), '')::json ->> 'role', '');
  if v_rolle not in ('authenticated', 'anon') then return new; end if;                    -- le service n'est pas jugé
  begin
    v_neu := new.value::jsonb;
  exception when others then
    return new;                                                                            -- illisible : les autres gardes
  end;
  if v_neu is null or jsonb_typeof(v_neu) <> 'array' then return new; end if;
  if tg_op = 'UPDATE' then
    v_alt_text := old.value::text;
  else
    select s.value::text into v_alt_text from public.app_state s where s.key = new.key;
  end if;
  begin
    v_alt := v_alt_text::jsonb;
  exception when others then
    v_alt := null;
  end;
  if v_alt is null or jsonb_typeof(v_alt) <> 'array' then v_alt := '[]'::jsonb; end if;

  with alt as (
    select a.e ->> 'id' as id, a.e ->> 'status' as st
      from jsonb_array_elements(v_alt) a(e)
     where jsonb_typeof(a.e) = 'object' and coalesce(a.e ->> 'id', '') <> '')
  select coalesce(nullif(n.e ->> 'id', ''), '(ohne id)'), n.e ->> 'status' into v_id, v_nach
    from jsonb_array_elements(v_neu) n(e)
    left join lateral (select x.st from alt x where x.id = n.e ->> 'id' limit 1) a on true
   where jsonb_typeof(n.e) = 'object'
     and n.e ->> 'status' in ('abgelehnt', 'storniert')
     and a.st is distinct from (n.e ->> 'status')
     and btrim(coalesce(case when jsonb_typeof(n.e -> 'verlauf') = 'array' then (n.e -> 'verlauf') -> -1 ->> 'notiz' end, '')) = ''
   limit 1;
  if v_id is not null then
    raise exception 'nachtrag_motiv_fehlt: %', case when v_nach = 'storniert'
        then 'Eine Stornierung braucht ihren Grund — er steht im Verlauf des Nachtrags (' || v_id || ')'
        else 'Eine Ablehnung braucht ihren Grund — er steht im Verlauf des Nachtrags (' || v_id || ')' end
      using errcode = '23514', hint = 'projekte:nachtrag_motiv_server_1203';
  end if;
  return new;
end
$function$;
revoke all on function public.app_state_nachtrag_motiv_server() from public, anon, authenticated;
comment on function public.app_state_nachtrag_motiv_server() is
  'M11 (03.12.2026), sous read_from projekte:nachtrag_motiv_server_1203 = an : sur state:nachtraege / demo:state:nachtraege, un Nachtrag qui DEVIENT abgelehnt ou storniert exige une dernière ligne de verlauf avec notiz non vide (23514 sinon). AUS : rien.';

drop trigger if exists trg_18f_nachtrag_motiv_server on public.app_state;
create trigger trg_18f_nachtrag_motiv_server
  before insert or update on public.app_state
  for each row
  when (new.key in ('state:nachtraege', 'demo:state:nachtraege'))
  execute function public.app_state_nachtrag_motiv_server();

-- la Probe de la porte directe porte les mêmes BEFORE que app_state (règle de 20261103171100)
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
