-- =============================================================================
-- L7 · 30.11.2026 — C46-ANF : LA PORTE DE RÉPONSE EXIGE LA PIÈCE POUR TANKBELEG ET LN.
-- =============================================================================
-- CONSTAT (audit L7, nuit 30.11) : la décision D2 (src/modules/anforderungen/ENTSCHEIDUNGEN-1111.md)
--  dit qu'une Anforderung « Tankbeleg senden » / « Leistungsnachweis senden » ne se ferme QUE par la
--  réponse avec `beleg`. Les écrans la respectent (aucun bouton « erledigt » sans pièce ; les dépôts
--  ferment par ln/anforderungSchliessen.js et kraftstoff/anforderungSchliessen.js, interrupteurs EIN
--  en prod). La porte serveur, elle, acceptait `team_anforderung_antworten(id, '{}')` pour ces deux
--  types et posait « erledigt » : la Dispo voyait « erledigt » sans aucun document. Incohérence
--  client / serveur, correctif pur (aucun interrupteur).
-- CE QUI CHANGE : le corps de team_anforderung_antworten (repris de PROD, md5 prosrc
--  c5118008de3c45cdaaa2e883289f2251 = 20261108203000) reçoit UN bloc : pour ces deux types, une
--  réponse sans `beleg` est refusée (22023). Tous les autres types : octet pour octet comme avant.
--  Droits et search_path ré-émis à l'identique (prod : authenticated, service_role ; search_path '').
-- Rejouable (create or replace). ROLLBACK : supabase/rollback/20261130130000_l7_anforderung_beleg_pflicht_inverse.sql
-- Banc : src/__tests__/l7-1130/l7-server-pglite.test.js (L7_ROT=1 : rouge sans cette migration).
-- =============================================================================
create or replace function public.team_anforderung_antworten(p_id text, p_antwort jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  a public.team_anforderung%rowtype;
  d jsonb := coalesce(p_antwort, '{}'::jsonb);
  v_antwort jsonb := '{}'::jsonb;
  v_punkte jsonb;
  v_status text := 'erledigt';
  v_n integer;
begin
  if not public.team_ma_konto(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if not exists (select 1 from public.team_anforderung_empfaenger e where e.anforderung_id = p_id and e.profil = ich) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  select * into a from public.team_anforderung where id = p_id;
  if a.zurueckgezogen_am is not null then raise exception 'Zurückgezogen' using errcode = '22023'; end if;
  if jsonb_typeof(d) <> 'object' then raise exception 'Antwort ungültig' using errcode = '22023'; end if;
  if jsonb_typeof(d -> 'text') = 'string' and btrim(d ->> 'text') <> '' then
    v_antwort := v_antwort || jsonb_build_object('text', left(btrim(d ->> 'text'), 500));
  end if;
  if jsonb_typeof(d -> 'beleg') in ('string', 'number') and btrim(d ->> 'beleg') <> '' then
    v_antwort := v_antwort || jsonb_build_object('beleg', left(btrim(d ->> 'beleg'), 120));
  end if;
  if jsonb_typeof(d -> 'ja') = 'boolean' then
    v_antwort := v_antwort || jsonb_build_object('ja', (d ->> 'ja')::boolean);
  end if;
  -- L7 · 30.11.2026 (C46, ENTSCHEIDUNGEN-1111 D2) : « Tankbeleg senden » / « Leistungsnachweis senden »
  --  se ferme SEULEMENT par une réponse qui porte sa pièce (`beleg`). L'écran ne l'offrait déjà pas
  --  sans pièce ; la porte le disait autrement (une réponse `{}` fermait). Refus 22023, rien n'est écrit.
  if a.typ in ('tankbeleg_anfordern', 'ln_anfordern') and not (v_antwort ? 'beleg') then
    raise exception 'Beleg fehlt: diese Anfrage schließt nur mit dem Beleg' using errcode = '22023';
  end if;
  if a.typ = 'checkliste' then
    v_n := jsonb_array_length(a.details -> 'punkte');
    select coalesce(jsonb_agg(distinct (x #>> '{}')::int), '[]'::jsonb) into v_punkte
      from jsonb_array_elements(case when jsonb_typeof(d -> 'punkte') = 'array' then d -> 'punkte' else '[]'::jsonb end) x
     where jsonb_typeof(x) = 'number' and (x #>> '{}') ~ '^[0-9]+$' and (x #>> '{}')::int < v_n;
    v_antwort := v_antwort || jsonb_build_object('punkte', v_punkte);
    if jsonb_array_length(v_punkte) < v_n then v_status := 'offen'; end if;
  end if;
  update public.team_anforderung_empfaenger
     set antwort = v_antwort, status = v_status, beantwortet_am = now()
   where anforderung_id = p_id and profil = ich;
  insert into public.team_anforderung_verlauf (anforderung_id, profil, aktion) values (p_id, ich, 'beantwortet');
  return jsonb_build_object('id', p_id, 'status', v_status);
end $$;
revoke execute on function public.team_anforderung_antworten(text, jsonb) from public, anon;
grant execute on function public.team_anforderung_antworten(text, jsonb) to authenticated, service_role;
