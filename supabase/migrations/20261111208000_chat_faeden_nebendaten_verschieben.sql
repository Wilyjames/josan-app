-- =============================================================================
-- rev-chat-1111 · D3 (audit mod-chat, repository.js bloeckeVerschieben) — 11.11.2026.
-- NE PAS POSER sans le runbook docs/schalter/chat-nebendaten.md. Rien n'est appliqué.
-- =============================================================================
-- CONSTAT : dupliquer un Kasten insère un bloc ; les fils de chat bi ≥ abBi de la
--  semaine glissent de +1 (chat/repository.js bloeckeVerschieben : la clé KV
--  chat:konv:<von> est recopiée sous chat:konv:<nach>). Mais les données posées
--  À CÔTÉ du fil, rangées au serveur par la clé du fil (`schluessel`), restaient
--  sous l'ANCIENNE clé : réactions (team_reaktionen), Umfragen (ma_chat_umfragen),
--  Termine (ma_chat_termine), Sprachnachrichten (ma_chat_sprachnachrichten).
--  Après la duplication elles disparaissaient du fil — ou, pire, s'attachaient au
--  fil d'un AUTRE chantier qui reprenait l'ancien index.
-- QUOI (rejouable, idempotent) :
--  ① chat_nebendaten_an() : l'interrupteur. app_config.read_from["chat_nebendaten"]
--    = "ein" ; absent = AUS (la fonction ② ne fait rien et le dit).
--  ② chat_faeden_nebendaten_verschieben(p_paare jsonb) : [{von, nach}, …] dans
--    l'ordre du client (index décroissant : jamais de collision). Pour chaque paire,
--    UPDATE schluessel = '<préfixe>chat:konv:<nach>' là où il valait
--    '<préfixe>chat:konv:<von>' (préfixe demo: gardé). Une réaction qui existerait
--    déjà sous la cible (même message, même profil) reste où elle est : AUCUNE ligne
--    supprimée, aucune valeur autre que la clé changée.
-- DROITS : seul un compte qui porte plan.write (celui qui duplique le Kasten) ;
--  anon refusé. Aucune table neuve, aucun droit de table changé, pas de DELETE.
-- CLIENT : chat/repository.js bloeckeVerschieben appelle ② après les clés KV,
--  au mieux (RPC absente → 42883/PGRST202 → rien, comme avant la migration).
-- ROLLBACK : drop function if exists public.chat_faeden_nebendaten_verschieben(jsonb);
--  drop function if exists public.chat_nebendaten_an(); (les clés déjà déplacées
--  suivent leur fil : les remettre serait les ré-orpheliner).
-- Banc : src/__tests__/rev-chat-1111/d3-nebendaten-verschieben-pglite.test.js
-- =============================================================================

create or replace function public.chat_nebendaten_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select c.value ->> 'chat_nebendaten' = 'ein'
                     from public.app_config c
                    where c.key = 'read_from' and jsonb_typeof(c.value) = 'object'), false);
$$;
comment on function public.chat_nebendaten_an() is
  'rev-chat D3 (11.11.2026) : interrupteur de chat_faeden_nebendaten_verschieben. app_config.read_from["chat_nebendaten"] = "ein" ; absent = AUS.';
revoke all on function public.chat_nebendaten_an() from public, anon, authenticated;
grant execute on function public.chat_nebendaten_an() to service_role;

create or replace function public.chat_faeden_nebendaten_verschieben(p_paare jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  p    jsonb;
  v    text;
  n    text;
  pre  text;
  zahl int := 0;
  c    int;
begin
  if auth.uid() is null or not public.authorize('plan.write') then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if jsonb_typeof(p_paare) is distinct from 'array' or jsonb_array_length(p_paare) > 500 then
    raise exception 'Paare ungültig' using errcode = '22023';
  end if;
  if exists (select 1 from jsonb_array_elements(p_paare) as t(x)
              where jsonb_typeof(x) is distinct from 'object'
                 or coalesce(x ->> 'von', '') !~ '^[bsd]_[A-Za-z0-9_.:-]{1,190}$'
                 or coalesce(x ->> 'nach', '') !~ '^[bsd]_[A-Za-z0-9_.:-]{1,190}$'
                 or x ->> 'von' = x ->> 'nach') then
    raise exception 'Paar ungültig' using errcode = '22023';
  end if;
  if not public.chat_nebendaten_an() then
    return jsonb_build_object('aus', true, 'verschoben', 0);
  end if;
  for p in select x from jsonb_array_elements(p_paare) as t(x) loop
    v := p ->> 'von';
    n := p ->> 'nach';
    foreach pre in array array['', 'demo:'] loop
      update public.team_reaktionen r set schluessel = pre || 'chat:konv:' || n
       where r.schluessel = pre || 'chat:konv:' || v
         and not exists (select 1 from public.team_reaktionen t
                          where t.schluessel = pre || 'chat:konv:' || n
                            and t.nachricht_id = r.nachricht_id and t.profil = r.profil);
      get diagnostics c = row_count; zahl := zahl + c;
      update public.ma_chat_umfragen set schluessel = pre || 'chat:konv:' || n where schluessel = pre || 'chat:konv:' || v;
      get diagnostics c = row_count; zahl := zahl + c;
      update public.ma_chat_termine set schluessel = pre || 'chat:konv:' || n where schluessel = pre || 'chat:konv:' || v;
      get diagnostics c = row_count; zahl := zahl + c;
      update public.ma_chat_sprachnachrichten set schluessel = pre || 'chat:konv:' || n where schluessel = pre || 'chat:konv:' || v;
      get diagnostics c = row_count; zahl := zahl + c;
    end loop;
  end loop;
  return jsonb_build_object('aus', false, 'verschoben', zahl);
end $$;
comment on function public.chat_faeden_nebendaten_verschieben(jsonb) is
  'rev-chat D3 (11.11.2026) : après bloeckeVerschieben, les réactions, Umfragen, Termine et Sprachnachrichten suivent leur fil (clé von → nach). plan.write ; interrupteur chat_nebendaten (AUS par défaut). Aucune suppression.';
revoke all on function public.chat_faeden_nebendaten_verschieben(jsonb) from public, anon;
grant execute on function public.chat_faeden_nebendaten_verschieben(jsonb) to authenticated, service_role;
