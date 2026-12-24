-- 24.12.2026 (MA-3, audit F2) — DEUX BAUTAGEBUCH DU MÊME JOUR DANS LA MÊME FRACTION DE SECONDE : AUCUN NE REMPLACE L'AUTRE.
-- L'app relit l'entrée, réunit, puis envoie (ma:zwei_geraete_1224). Entre la lecture et l'envoi, un autre téléphone pouvait écrire : le dernier
-- remplaçait champ par champ. Ici l'app dit quel stand elle a lu (geaendert_am, null = « rien ») : si l'entrée a bougé, RIEN n'est écrit et le
-- stand courant revient ; l'app réunit de nouveau et renvoie. Deux premières entrées en même temps : le verrou les met l'une après l'autre.
-- Les droits, les contrôles et l'écriture restent ceux de bautagebuch_schreiben, appelée telle quelle.
-- Rejouable. Inverse : drop function if exists public.bautagebuch_schreiben_stand(uuid, text, int, int, jsonb, timestamptz);
--   (l'app sans cette porte prend l'ancienne, comme avant).
create or replace function public.bautagebuch_schreiben_stand(p_id uuid, p_week text, p_bi int, p_d int, p_eintrag jsonb, p_stand timestamptz default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_ort record;
  v_key text;
  alt public.bautagebuch_eintraege;
begin
  perform public.bautagebuch_wer(p_week, p_bi, p_d);
  select * into v_ort from public.bautagebuch_ort(p_week, p_bi, p_d);
  v_key := public.app_state_ma_namensschluessel(v_ort.baustelle);
  perform pg_advisory_xact_lock(hashtextextended('bautagebuch|' || v_key || '|' || v_ort.tag::text, 0));
  select * into alt from public.bautagebuch_eintraege a
   where a.archiviert_am is null and a.baustelle_schluessel = v_key and a.tag = v_ort.tag
   for update;
  if alt.geaendert_am is distinct from p_stand then
    return jsonb_build_object('veraltet', true, 'eintrag', case when alt.id is null then null else to_jsonb(alt) end);
  end if;
  return public.bautagebuch_schreiben(p_id, p_week, p_bi, p_d, p_eintrag);
end;
$$;
revoke execute on function public.bautagebuch_schreiben_stand(uuid, text, int, int, jsonb, timestamptz) from public, anon;
grant execute on function public.bautagebuch_schreiben_stand(uuid, text, int, int, jsonb, timestamptz) to authenticated, service_role;
