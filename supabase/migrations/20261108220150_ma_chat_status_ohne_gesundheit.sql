-- =============================================================================
-- LAUF 4 · B.ma2 · t-1b — LE STATUT NE PORTE PLUS D'EMOJI DE SANTÉ
-- (07.11.2026, voie hotfix ; remarque 1 de C.aud-droits sur t-1, verdict 8nvr :
-- 🤒 laissait le Mitarbeiter afficher une donnée de santé aux membres de ses
-- fils — Art. 9 DSGVO ; l'hypothèse la plus sûre est de le retirer). Plage A.
-- =============================================================================
-- QUOI : la liste fixe perd 🤒 (CHECK de la table + garde de ma_chat_status_setzen) ;
--  un statut qui le portait le perd (la ligne reste : on vide, on n'efface pas).
--  Rien d'autre ne change : mêmes droits, mêmes RPC, même porte du fil.
-- Rejouable. ROLLBACK : rejouer 20261108220000 (CHECK et fonction d'origine).
-- Banc : src/__tests__/ma-chat-plus/status-pglite.test.js ⑦ (🤒 refusé).
-- =============================================================================

update public.ma_chat_status set emoji = null, geaendert_am = now() where emoji = '🤒';

alter table public.ma_chat_status drop constraint if exists ma_chat_status_emoji_check;
alter table public.ma_chat_status add constraint ma_chat_status_emoji_check
  check (emoji is null or emoji in ('🟢', '🚗', '🚧', '☕', '🌴', '🔕', '⏰', '👍', '📞'));

create or replace function public.ma_chat_status_setzen(p_emoji text, p_text text, p_bis timestamptz default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  e   text := nullif(btrim(coalesce(p_emoji, '')), '');
  t   text := nullif(btrim(regexp_replace(coalesce(p_text, ''), '[[:space:]]+', ' ', 'g')), '');
begin
  if ich is null or not public.team_ma_konto(ich) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if e is not null and e not in ('🟢', '🚗', '🚧', '☕', '🌴', '🔕', '⏰', '👍', '📞') then
    raise exception 'Status-Emoji nicht erlaubt' using errcode = '22023';
  end if;
  if t is not null and (char_length(t) > 60 or t ~ '[[:cntrl:]]') then
    raise exception 'Status-Text zu lang' using errcode = '22023';
  end if;
  if p_bis is not null and (p_bis <= now() or p_bis > now() + interval '8 days') then
    raise exception 'Status-Ende ungültig' using errcode = '22023';
  end if;
  insert into public.ma_chat_status as s (profil, emoji, text, bis, geaendert_am)
  values (ich, e, t, case when e is null and t is null then null else p_bis end, now())
  on conflict (profil) do update
    set emoji = excluded.emoji, text = excluded.text, bis = excluded.bis, geaendert_am = now();
  return jsonb_build_object('emoji', e, 'text', t, 'bis', case when e is null and t is null then null else p_bis end);
end;
$$;
revoke execute on function public.ma_chat_status_setzen(text, text, timestamptz) from public, anon;
grant execute on function public.ma_chat_status_setzen(text, text, timestamptz) to authenticated, service_role;
