-- =============================================================================
-- 20261217410200 · C14 (17.12.2026) · SÉCURITÉ ③ — UNE MESURE « UNE SEULE MAIN » N'EST ACCEPTÉE QUE SI L'ÉTAPE A VRAIMENT
-- ÉTÉ EXÉCUTÉE (preuve côté serveur). Clé NEUVE read_from["sicherheit:eine_hand_beweis_1217"] = "an" (AUS par défaut).
-- Fiche : docs/schalter/sicherheit-eine-hand-beweis-1217.md. ÉCRITE SEULEMENT : la coordination l'applique.
-- Repose sur 20261217410000 (le journal public.sicherheit_journal_1217) et 20261213650100 (dernière définition).
--
-- CONSTAT (audit 2, C13 : 20261213120000 ; la garde de 650100 réserve l'écriture au serveur et à la Leitung, mais ne vérifie
--   pas la mesure) : zwilling_eine_hand_messen(element, schluessel, ergebnis) accepte toute clé de la forme
--   « <16 hexa>|<kette>#<nr>|<rang> ». Des clés INVENTÉES écrivent autant de mesures « ausgefuehrt » qu'on veut : elles
--   gonflent l'historique d'autonomie de la ligne (zwilling_autonomie_messen), donc le Regler et la Stufe 5.
-- LA PREUVE (clé AN) : le client mesure une étape juste après l'avoir écrite dans state:ketten (repository.js : sSet puis
--   eineHandMessen) ; la clé y renvoie : <16 hexa> = l'empreinte FNV-1a du dossier (eineHand.js huelle, recalculée ici à
--   l'identique : c14_huelle), <kette> = le type du dossier, <nr> = l'étape (position dans le dossier, ou son champ nr),
--   <rang> = le rang de l'exécution posé sur l'étape. La mesure n'est acceptée que s'il existe dans state:ketten un dossier
--   de ce type, de cette empreinte, dont l'étape <nr> porte ce rang et le stand qui correspond (ausgefuehrt ↔ erledigt,
--   fehler ↔ fehlgeschlagen). Sinon : { gemessen: false, grund: "ohne_beleg" }, AUCUNE ligne de zwilling_eine_hand_spur,
--   AUCUN appel à zwilling_autonomie_messen (ni autonomie, ni Stufe 5), et une ligne « abgelehnt » au journal (sans
--   exception, pour que la trace reste). La preuve vaut aussi pour « fehler » : une erreur inventée ne descend pas une ligne.
-- AUS : c14_hand_beweis_an() est faux, la ligne ajoutée ne fait rien : la sortie d'hier (banc ②).
-- Le corps : celui de 20261213650100, plus UNE ligne après la recherche de la ligne du catalogue.
-- 650100 ou 410000 absente (mondes de banc) : rien n'est redéfini.
-- ADDITIF : quatre fonctions neuves, une redéfinie (même signature, SECURITY DEFINER, search_path '', mêmes droits). Aucune
--   table, aucune donnée existante, aucun DELETE, aucune paie. Les mesures déjà écrites ne sont pas réévaluées (rien n'est
--   effacé) : à lire en agrégat par la coordination si elle le veut.
-- INVERSE : supabase/rollback/20261217410200_c14_hand_beweis_inverse.sql (corps de 650100 à l'octet ; fonctions retirées ;
--   le journal reste).
-- BANC : src/__tests__/c14-securite-1217/3-hand-beweis-pglite.test.js
-- =============================================================================

create or replace function public.c14_hand_beweis_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'sicherheit:eine_hand_beweis_1217' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.c14_hand_beweis_an() from public, anon;
grant execute on function public.c14_hand_beweis_an() to authenticated, service_role;

-- l'empreinte du client (eineHand.js huelle) : deux FNV-1a 32 bits (graines 2166136261 et 374761393) sur les unités UTF-16
create or replace function public.c14_huelle(p_text text)
returns text language plpgsql immutable security definer set search_path = '' as $$
declare
  h1 bigint := 2166136261;
  h2 bigint := 374761393;
  c int;
  u int;
  i int;
  e int[] := '{}';
begin
  for i in 1 .. coalesce(length(p_text), 0) loop
    c := ascii(substr(p_text, i, 1));
    if c > 65535 then
      c := c - 65536;
      e := e || (55296 + (c >> 10)) || (56320 + (c & 1023));
    else
      e := e || c;
    end if;
  end loop;
  foreach u in array e loop
    h1 := ((h1 # u) * 16777619) % 4294967296;
    h2 := ((h2 # u) * 16777619) % 4294967296;
  end loop;
  return lpad(to_hex(h1), 8, '0') || lpad(to_hex(h2), 8, '0');
end;
$$;
revoke all on function public.c14_huelle(text) from public, anon, authenticated, service_role;

-- la preuve : vrai seulement si state:ketten porte l'exécution que la clé décrit
create or replace function public.c14_hand_beleg(p_element text, p_schluessel text, p_ergebnis text)
returns boolean language plpgsql stable security definer set search_path = '' as $$
declare
  v_ketten jsonb;
  v_kette text := split_part(coalesce(p_element, ''), '#', 1);
  v_nr text := split_part(coalesce(p_element, ''), '#', 2);
  v_huelle text := split_part(coalesce(p_schluessel, ''), '|', 1);
  v_rang text := split_part(coalesce(p_schluessel, ''), '|', 3);
  v_stand text := case p_ergebnis when 'ausgefuehrt' then 'erledigt' when 'fehler' then 'fehlgeschlagen' end;
begin
  if v_stand is null or v_kette = '' or v_nr !~ '^[0-9]{1,2}$' or v_rang !~ '^[0-9]{1,9}$' then return false; end if;
  begin
    v_ketten := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:ketten'), ''), '[]')::jsonb;
  exception when others then return false;
  end;
  if jsonb_typeof(v_ketten) is distinct from 'array' then return false; end if;
  return exists (
    select 1
      from jsonb_array_elements(v_ketten) d(x)
      cross join lateral jsonb_array_elements(case when jsonb_typeof(d.x -> 'schritte') = 'array' then d.x -> 'schritte' else '[]'::jsonb end)
                 with ordinality s(v, o)
     where jsonb_typeof(d.x) = 'object' and d.x ->> 'kette' = v_kette
       and jsonb_typeof(s.v) = 'object'
       and (s.o::text = v_nr or s.v ->> 'nr' = v_nr)
       and s.v ->> 'stand' = v_stand
       and s.v ->> 'rang' = v_rang
       and public.c14_huelle(d.x ->> 'id') = v_huelle);
end;
$$;
revoke all on function public.c14_hand_beleg(text, text, text) from public, anon, authenticated, service_role;

-- le refus : journalisé, sans exception
create or replace function public.c14_hand_abgelehnt(p_element text, p_schluessel text, p_ergebnis text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  insert into public.sicherheit_journal_1217 (punkt, geste, wer, rolle, ergebnis, detail)
  values ('eine_hand', 'messen', auth.uid(), nullif(coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', ''), ''), 'abgelehnt',
          jsonb_build_object('element', p_element, 'schluessel', p_schluessel, 'ergebnis', p_ergebnis, 'grund', 'ohne_beleg'));
  return jsonb_build_object('gemessen', false, 'grund', 'ohne_beleg');
end;
$$;
revoke all on function public.c14_hand_abgelehnt(text, text, text) from public, anon, authenticated, service_role;

do $c14h$
begin
  if to_regprocedure('public.zwilling_eine_hand_messen(text,text,text)') is null or to_regprocedure('public.zwilling_messung_hand()') is null
     or to_regclass('public.sicherheit_journal_1217') is null then
    raise notice '20261217410200 : 20261213650100 ou 20261217410000 absente — zwilling_eine_hand_messen n''est pas redéfinie';
    return;
  end if;
  execute $c14$create or replace function public.zwilling_eine_hand_messen(p_element text, p_schluessel text, p_ergebnis text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_kat text;
  v_neu int;
begin
  ich := public.zwilling_messung_hand();
  if ich is not null then
    perform public.zwilling_eine_hand_garde();
  elsif not public.zwilling_alle_sinne_an() then
    raise exception 'Die eine Hand ist ausgeschaltet' using errcode = '55000';
  end if;
  if coalesce(p_ergebnis, '') not in ('ausgefuehrt', 'fehler') or coalesce(p_schluessel, '') !~ '^[0-9a-f]{16}\|[a-z_]{2,40}#[0-9]{1,2}\|[0-9]{1,9}$'
     or split_part(p_schluessel, '|', 2) is distinct from p_element then
    raise exception 'Ungültige Messung' using errcode = '22023';
  end if;
  select a.katalog_id into v_kat from public.zwilling_anker a where a.art = 'kette' and a.element = p_element;
  if v_kat is null then return jsonb_build_object('gemessen', false, 'grund', 'ohne_zeile'); end if;
  if public.c14_hand_beweis_an() then if not public.c14_hand_beleg(p_element, p_schluessel, p_ergebnis) then return public.c14_hand_abgelehnt(p_element, p_schluessel, p_ergebnis); end if; end if;   -- C14 ③ : clé AN → sans preuve dans le dossier, refusée, journalisée, jamais comptée ; AUS : rien
  insert into public.zwilling_eine_hand_spur (schluessel, element, katalog_id, ergebnis, von) values (p_schluessel, p_element, v_kat, p_ergebnis, ich)
  on conflict (schluessel) do nothing;
  get diagnostics v_neu = row_count;
  if v_neu = 0 then return jsonb_build_object('gemessen', false, 'grund', 'schon_gemessen'); end if;
  perform public.zwilling_autonomie_messen(v_kat, p_ergebnis);
  return jsonb_build_object('gemessen', true, 'katalog_id', v_kat);
end;
$$$c14$;
  execute $c14$revoke all on function public.zwilling_eine_hand_messen(text, text, text) from public, anon$c14$;
  execute $c14$grant execute on function public.zwilling_eine_hand_messen(text, text, text) to authenticated, service_role$c14$;
end
$c14h$;
