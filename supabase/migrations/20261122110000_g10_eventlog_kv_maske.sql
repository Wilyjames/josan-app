-- =============================================================================
-- 20261122110000 · G10-KV (M8, nuit du 22.11.2026 ; défaut n°794 du relevé E2) — LE JOURNAL KV NE REND PLUS LE
-- FIXGEHALT À QUI NE LIT PAS LA PAIE. RETRAIT D'ACCÈS : SOUS INTERRUPTEUR AUS.
-- =============================================================================
-- CONSTAT (PGlite, monde de toutes les migrations de la prod 1b24a72e31, droits de PRODUCTION ; relevé E2
--   n°794, banc G10 de m2/zero-g10-verlauf-maske-1111 adapté à la clé prod) : sous read_from["verlauf:lohn_verdeckt"]
--   = "an" (avec ou sans n° 26 verlauf:lohnsatz_maske), la ligne buero_kondition (Fixgehalt) et sa Richtigstellung
--   sortent encore à teamleiter et qm par la lecture KV du journal : les tranches app_state state:eventlog_tag_*
--   (et state:eventlog, state:eventlog_archiv_tag_*), jugées par app_state_lesbar (policy app_state_lesen, et
--   toutes les RPC qui l'appellent : kv_tabellen_lesen, kv_zeilen_lesen, archiv_marken_kandidaten,
--   verlauf_archiv_tage_lesen…). 20261112431350 (verlauf_lohn_maske_anwenden) ne ferme que la policy d'event_log
--   et les 4 RPC du Verlauf.
-- LA DÉCISION SUIVIE (propriétaire, 12.11, 431350) : la prod cache la LIGNE de paie entière, pas le seul montant.
--   Ici : la TRANCHE entière qui porte une telle ligne n'est plus lisible pour ce lecteur. On ne filtre PAS les
--   lignes dans la valeur : le client relit une tranche puis la réécrit entière (lib/verlauf.js, rotation de
--   logEreignisKv) ; une valeur filtrée réécrite effacerait la ligne de paie. Une tranche refusée, elle, ne se
--   réécrit pas (l'upsert REST d'une ligne invisible est refusé : 42501, et le client passe à la table — banc ⑥).
-- LA LIGNE « DE FIXGEHALT » : mot pour mot le client (src/modules/verlauf/lohnMaske.js) —
--   aktion ∈ GEHALT_AKTIONEN (buero_kondition, buero_kondition_entfernt), OU sa Richtigstellung (korrigiertGehalt :
--   aktion = eintrag_richtiggestellt, details objet, details.vorher.aktion — si vorher est un objet — ou
--   details.korrigierteAktion dans GEHALT_AKTIONEN). Une valeur qui nomme « buero_kondition » mais ne se lit pas
--   comme un tableau JSON : cachée (prudence). Une valeur qui ne le nomme pas : jamais lue au-delà de strpos.
-- QUI : une session connectée (auth.uid() non nul) SANS lohn.betraege_lesen et qui n'est pas une session MA —
--   le critère de verlauf_lohn_frei (431350). Avec les droits de prod, seuls teamleiter et qm lisaient ces tranches :
--   ce sont eux qui les perdent ; tous les autres comptes lisent octet pour octet comme avant (banc ④).
--   service_role et les tâches sans session (auth.uid() nul) : inchangés.
-- CE QUE CE FICHIER POSE (rejouable ; aucune donnée ; aucune table ; aucun déclencheur ; aucun droit neuf pour un client) :
--   ① une fonction NEUVE public.verlauf_kv_fix_verdeckt_1122(text) (STABLE, SECURITY DEFINER, search_path
--      public, pg_temp ; EXECUTE pour service_role seul — app_state_lesbar l'appelle en propriétaire) ;
--   ② UNE GREFFE de public.app_state_lesbar(text) sur la définition EN PLACE (en prod : la définition prod,
--      pg_get_functiondef après toutes les migrations de 1b24a72e31, md5 af411fa0e2b80d4e9eb7d78acd64a297 au PGlite).
--      Greffe et non copie, comme n°81 (20261122080000) et 433730 : une copie du corps effacerait en silence le geste
--      d'un autre lot. UNE ancre, sur une seule ligne (indifférente aux fins de ligne \r\n de la prod, cf. 431410),
--      comptée (≠ 1 → exception, rien n'est changé) ; fonction absente → NOTICE ; marqueur « 20261122110000 g10kv »
--      (rejouable). L'ANCRE est la branche nommée personal (09.10), le motif de 429930 : présente dans tous les
--      mondes, avec ou sans C15 E20 (20261031160300) et r35. La branche neuve vient JUSTE APRÈS les quatre branches
--      nommées (paie, taux, coûts, personal), avant smart-bilanz (429930) et le else : l'ordre du case reste la
--      règle des registres (T2 ③ : avant les nommées, seulement des branches à clé propre). Aucune branche plus haut
--      ne rouvre une tranche du journal : pour p_key = 'state:eventlog…', grundschluessel(p_key) = p_key n'est ni
--      state:finanzen, ni state:lohnsaetze, ni state:lohnkosten, et app_state_ist_lohn / app_state_ist_personal
--      rendent false — même verdict qu'en tête du case, pour chaque clé.
--      AUS : la fonction neuve rend false dès la clé lue → le case continue comme avant, même réponse pour chaque clé.
--      Ordre de pose (W4 reihenfolge) : greffe sur la tête posée après la 3.2 (429930 partage l'ancre) — déclarée
--      dans NACH_32, comme 429930 et 432350.
--   Signature, STABLE, SECURITY DEFINER, search_path, propriétaire, ACL de app_state_lesbar : inchangés (create or
--   replace garde l'OID et l'ACL ; aucun grant ni revoke sur elle). role_permissions intact.
-- COÛT : pour toute clé hors state:eventlog*, un starts_with de plus (la fonction neuve n'est pas appelée).
--   Pour une tranche du journal : l'interrupteur lu, puis (AN seulement) le droit et un strpos sur la valeur.
-- INTERRUPTEUR : app_config.read_from["verlauf:lohn_verdeckt_kv_1122"] = "an". Absente (aujourd'hui) ou toute
--   autre valeur : AUS. Indépendant de verlauf:lohn_verdeckt (431350). Fiche : docs/schalter/verlauf-lohn-verdeckt-kv-1122.md.
-- ALLUMAGE : staging d'abord ; poser ce fichier, PUIS
--   update public.app_config set value = value || '{"verlauf:lohn_verdeckt_kv_1122":"an"}'::jsonb where key = 'read_from';
-- ROLLBACK : immédiat : update public.app_config set value = value - 'verlauf:lohn_verdeckt_kv_1122' where key = 'read_from';
--   complet : supabase/rollback/20261122110000_g10_eventlog_kv_maske_inverse.sql (la greffe à l'envers, puis la
--   fonction neuve retirée ; app_state_lesbar revient à sa définition prod, à l'octet).
-- BANC : src/__tests__/g10-eventlog-kv-1122/g10-eventlog-kv-maske-pglite.test.js (G10KV_ROT=1 : le banc ROUGE AVANT).
-- DONNÉES : aucune lue ni écrite par ce fichier.
-- =============================================================================

-- ① le juge de la tranche ------------------------------------------------------------------------
create or replace function public.verlauf_kv_fix_verdeckt_1122(p_key text)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $fn$
declare
  v_wert text;
  v_j    jsonb;
begin
  if p_key is null or not starts_with(p_key, 'state:eventlog') then return false; end if;
  -- l'interrupteur : absent / autre valeur que « an » → AUS, rien n'est lu de plus
  if coalesce((select c.value ->> 'verlauf:lohn_verdeckt_kv_1122' from public.app_config c where c.key = 'read_from'), '') <> 'an' then
    return false;
  end if;
  -- service_role, tâches : pas de session, pas de retrait
  if auth.uid() is null then return false; end if;
  -- qui lit la paie (master, chefin, lohn en prod) ; la session MA garde sa propre lecture (verlauf_lohn_frei, 431350)
  if public.app_state_lese_recht('lohn.betraege_lesen') or public.app_state_ma_sitzung() then return false; end if;
  select s.value into v_wert from public.app_state s where s.key = p_key;
  if v_wert is null or strpos(v_wert, 'buero_kondition') = 0 then return false; end if;
  begin
    v_j := v_wert::jsonb;
  exception when others then
    return true;   -- illisible et nomme le Fixgehalt : cachée
  end;
  if jsonb_typeof(v_j) <> 'array' then return true; end if;
  -- lohnMaske.js : GEHALT_AKTIONEN, ou korrigiertGehalt
  return exists (
    select 1 from jsonb_array_elements(v_j) e(x)
     where jsonb_typeof(e.x) = 'object'
       and (e.x ->> 'aktion' in ('buero_kondition', 'buero_kondition_entfernt')
            or (e.x ->> 'aktion' = 'eintrag_richtiggestellt'
                and jsonb_typeof(e.x -> 'details') = 'object'
                and ((jsonb_typeof(e.x -> 'details' -> 'vorher') = 'object'
                      and e.x -> 'details' -> 'vorher' ->> 'aktion' in ('buero_kondition', 'buero_kondition_entfernt'))
                     or e.x -> 'details' ->> 'korrigierteAktion' in ('buero_kondition', 'buero_kondition_entfernt')))));
end
$fn$;
revoke all on function public.verlauf_kv_fix_verdeckt_1122(text) from public, anon, authenticated;
grant execute on function public.verlauf_kv_fix_verdeckt_1122(text) to service_role;

-- ② la greffe de app_state_lesbar ------------------------------------------------------------------
do $do$
declare
  v_f   constant text := 'public.app_state_lesbar(text)';
  v_oid regprocedure := to_regprocedure(v_f);
  v_def text;
  v_n   int;
  v_alt constant text := $a$              when public.app_state_ist_personal(p_key) then public.authorize('personal.select')$a$;
  v_neu constant text := $n$              when public.app_state_ist_personal(p_key) then public.authorize('personal.select')
              when /* 20261122110000 g10kv */ starts_with(p_key, 'state:eventlog') and public.verlauf_kv_fix_verdeckt_1122(p_key)
                   then false   -- read_from["verlauf:lohn_verdeckt_kv_1122"] = "an" : tranche du journal qui porte un Fixgehalt, lecteur sans lohn.betraege_lesen$n$;
begin
  if v_oid is null then raise notice '20261122110000 : % absente — rien', v_f; return; end if;
  v_def := pg_get_functiondef(v_oid);
  if position('20261122110000 g10kv' in v_def) > 0 then return; end if;
  v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
  if v_n <> 1 then raise exception '20261122110000 : ancre trouvée % fois dans % (attendu : 1)', v_n, v_f using errcode = 'P0001'; end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;
