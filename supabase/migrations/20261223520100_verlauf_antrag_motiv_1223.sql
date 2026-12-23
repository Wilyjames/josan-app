-- =============================================================================
-- 20261223520100 · A3-PERSONAL (23.12.2026) — LE MOTIF D'UN ANTRAG, DANS LE VERLAUF.
-- ÉCRITE SEULEMENT : COORD2 la pose en staging, puis en production, avec 20261223520000 (l'ordre entre les deux est libre).
--
-- POURQUOI. Un refus, un retrait et une demande de changement de congé écrivent leur motif au Verlauf (colonne grund).
--   verlauf_antraege_sicht (418650) laisse passer la ligne ENTIÈRE à qui porte sonder.antraege_alle_sehen, et verlauf_seite,
--   verlauf_zu_refs et verlauf_richtigstellungen la rendent à qui porte verlauf.alle_lesen, même sans l'écran Verlauf.
--   Avec les droits de production, einsatzleiter, lohn et verwaltung recevaient donc le motif que 20261118090000 leur cache.
-- QUOI. La ligne reste (qui, quand, quel type, quel statut) ; seul `grund` devient vide pour qui n'a pas le droit du motif :
--     urlaub, sonderurlaub, urlaub_aenderung_* → sonder.antrag_urlaub ; krank → personal.gesundheit_lesen ;
--     gespraech, sonstige, sonst               → sonder.antrag_sonstige ;
--     « Abwesenheit » (un retrait, dont la ligne ne dit pas le type) → les trois droits.
--   Lisibles comme hier : mes gestes, les lignes à mon nom, la session Mitarbeiter, les autres types, les autres domaines.
-- SOUS LA CLÉ EXISTANTE antraege:motiv_nur_entscheider (en production : an). Éteinte : rien n'est caché.
-- DROITS : aucun élargi, aucun retiré dans role_permissions. DONNÉES : aucune lue ni écrite.
-- COMMENT : une greffe sur les définitions EN PLACE (« l.grund, » compté : 2, 2 et 3), comme 418650 ; un autre compte arrête tout.
-- COÛT : les droits sont lus une fois par requête ; par ligne, des comparaisons de texte.
-- RESTE : les vieilles tranches KV du journal (state:eventlog_archiv_tag_*) ne sont pas filtrées.
-- INVERSE : supabase/rollback/20261223520100_verlauf_antrag_motiv_1223_inverse.sql. REJOUABLE.
-- BANC : src/__tests__/antraege-motiv-1117/verlauf-motiv-1223-pglite.test.js
-- =============================================================================

-- ① ce que la session peut lire : null = tout
create or replace function public.verlauf_antrag_motiv_typen()
returns text[]
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v text[] := '{}';
begin
  if not coalesce((select c.value ->> 'antraege:motiv_nur_entscheider' = 'an' from public.app_config c where c.key = 'read_from'), false)
     or public.app_state_ma_sitzung() then
    return null;
  end if;
  if public.authorize('sonder.antrag_urlaub') then v := v || 'urlaub'::text; end if;
  if public.authorize('personal.gesundheit_lesen') then v := v || 'krank'::text; end if;
  if public.authorize('sonder.antrag_sonstige') then v := v || 'sonstige'::text; end if;
  return v;
end
$$;
revoke all on function public.verlauf_antrag_motiv_typen() from public, anon;
grant execute on function public.verlauf_antrag_motiv_typen() to authenticated, service_role;

-- ② le motif d'une ligne, ou rien
create or replace function public.verlauf_antrag_grund(p_typen text[], p_ich uuid, p_name text, p_domaene text, p_aktion text, p_ref text, p_akteur uuid, p_grund text)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select case
    when p_grund is null or p_typen is null or coalesce(p_domaene, '') <> 'antraege' then p_grund
    when p_akteur = p_ich or lower(btrim(substring(p_ref from '"name"\s*:\s*"([^"\\]*)"'))) = p_name then p_grund
    when case
           when left(coalesce(p_aktion, ''), 16) = 'urlaub_aenderung' then 'urlaub' = any (p_typen)
           else case substring(p_ref from '"typ"\s*:\s*"([^"\\]*)"')
             when 'urlaub' then 'urlaub' = any (p_typen)
             when 'sonderurlaub' then 'urlaub' = any (p_typen)
             when 'krank' then 'krank' = any (p_typen)
             when 'gespraech' then 'sonstige' = any (p_typen)
             when 'sonstige' then 'sonstige' = any (p_typen)
             when 'sonst' then 'sonstige' = any (p_typen)
             when 'Abwesenheit' then p_typen @> array['urlaub', 'krank', 'sonstige']
             else true end
         end then p_grund
    else null end
$$;
revoke all on function public.verlauf_antrag_grund(text[], uuid, text, text, text, text, uuid, text) from public, anon;
grant execute on function public.verlauf_antrag_grund(text[], uuid, text, text, text, text, uuid, text) to authenticated, service_role;

-- ③ la greffe
do $greffe$
declare
  r     record;
  v_def text;
  v_n   int;
  v_alt constant text := ' l.grund,';
  v_neu constant text := ' public.verlauf_antrag_grund((select public.verlauf_antrag_motiv_typen()), (select auth.uid()), (select public.app_state_eigener_name()), coalesce(l.payload ->> ''domaene_roh'', l.domaene), l.aktion, l.ref_text, l.akteur, l.grund),';
begin
  for r in select x.name, x.soll, p.oid
             from (values ('verlauf_seite', 2), ('verlauf_zu_refs', 2), ('verlauf_richtigstellungen', 3)) x(name, soll)
             left join pg_proc p on p.proname = x.name and p.pronamespace = 'public'::regnamespace loop
    if r.oid is null then raise exception 'verlauf-antrag-motiv : % introuvable', r.name using errcode = 'P0001'; end if;
    v_def := replace(pg_get_functiondef(r.oid), v_neu, v_alt);   -- rejeu : on repart du texte d'avant
    v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
    if v_n <> r.soll then
      raise exception 'verlauf-antrag-motiv : % : % lectures du motif, % attendues', r.name, v_n, r.soll using errcode = 'P0001';
    end if;
    execute replace(v_def, v_alt, v_neu);
  end loop;
end
$greffe$;
