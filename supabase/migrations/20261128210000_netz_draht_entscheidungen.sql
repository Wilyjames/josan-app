-- =============================================================================
-- 20261128210000 · NETZ 1b — LES DÉCISIONS DE LA PROPRIÉTAIRE SUR LES LIENS DU RÉSEAU (concept Josan-Netz ;
-- m9/zwilling-ablauf). BROUILLON M9 — À POSER PAR M3 SEULEMENT, après son GO écrit sur le bus (règle de la
-- propriétaire du 28.11 : M9 écrit en base SOUS LE CONTRÔLE de M3 ; staging d'abord, prod sur un GO séparé).
--
-- UNE SEULE SOURCE (condition 2) : les liens PROPOSÉS vivent dans le code (src/lib/zwilling/drahtVorschlaege.js,
-- id « S07 », « U01 »…) ; cette table ne les recopie PAS. Elle garde seulement la DÉCISION de la Geschäftsführung
-- sur chaque id : ja / nein / offen, et le NIVEAU voulu. Le client fusionne : un lien vaut s'il est proposé ET « ja ».
--
-- LE NIVEAU (P5, condition 1) : 0 Aus, 1 Vorschlagen. Le CHECK `stufe between 0 and 1` est le plafond EN BASE :
-- ouvrir 2 (mit Einspruch) ou 3 (Automatisch) demande une migration neuve, après la décision écrite de la
-- propriétaire ET le GO du coordinateur. Aucun réglage d'écran ne peut le dépasser.
--
-- CE QUE CE FICHIER POSE (rejouable ; AUCUNE donnée existante touchée ; aucun DELETE ; aucun droit neuf hors des
-- deux RPC ci-dessous) :
--  ① la table tagesbericht_draht_entscheidungen, RLS ACTIVÉE, AUCUNE policy, tout REVOKÉ (service_role : select,
--    insert, update ; jamais delete) — aucune colonne de texte libre (aucun nom, aucune note) ;
--  ② tagesbericht_draehte_lesen() → jsonb : toutes les décisions (Leitung et Büro : le réseau est le même pour tous) ;
--  ③ tagesbericht_draht_entscheiden(p_draht_id, p_entscheidung, p_stufe, p_version) → jsonb : la Leitung seule
--    (42501 sinon) ; version optimiste (PT409) ; un rejeu identique rend la ligne telle quelle.
--  Portes : tagesbericht_ablauf_konto() (module ET read_from["tagesbericht:ablauf"] = "an", sinon 42501).
-- PAIE : aucun lien (aucune table ni fonction de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel).
-- Inverse : supabase/rollback/20261128210000_netz_draht_entscheidungen_inverse.sql (les fonctions tombent ; la table
-- RESTE avec ses décisions et se relit au re-aller).
-- Banc : src/lib/zwilling/__tests__/netz-1b-draht-entscheidungen-pglite.test.js
-- =============================================================================

do $n1b$
begin
  if to_regprocedure('public.tagesbericht_ablauf_konto()') is null then
    raise exception '20261125270000 (Ablauf) doit être posée avant 20261128210000 : tagesbericht_ablauf_konto() manque'
      using errcode = 'P0001';
  end if;
end
$n1b$;

-- ① ---------------------------------------------------------------------------
create table if not exists public.tagesbericht_draht_entscheidungen (
  draht_id      text primary key check (draht_id ~ '^[A-Z][0-9]{2,3}$'),
  entscheidung  text not null default 'offen' check (entscheidung in ('ja', 'nein', 'offen')),
  stufe         int  not null default 1 check (stufe between 0 and 1),
  version       int  not null default 1 check (version >= 1),
  erstellt_am   timestamptz not null default now(),
  geaendert_am  timestamptz not null default now(),
  geaendert_von uuid
);
comment on table public.tagesbericht_draht_entscheidungen is
  'Netz 1b : Entscheidung der Geschäftsführung je vorgeschlagener Verbindung (Id aus dem Code). Stufe höchstens 1 (Vorschlagen). Nur über RPC. Nie löschen.';

alter table public.tagesbericht_draht_entscheidungen enable row level security;
revoke all on public.tagesbericht_draht_entscheidungen from public, anon, authenticated, service_role;
grant select, insert, update on public.tagesbericht_draht_entscheidungen to service_role;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('tagesbericht_draht_entscheidungen', 'betrieb', 'Netz 1b : Entscheidungen der Geschäftsführung zu den Verbindungen zwischen Abläufen, Signalen und Ereignissen.', null, 0)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- ② ---------------------------------------------------------------------------
create or replace function public.tagesbericht_draht_json(p_id text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('draht_id', d.draht_id, 'entscheidung', d.entscheidung, 'stufe', d.stufe,
                            'version', d.version, 'geaendert_am', d.geaendert_am)
    from public.tagesbericht_draht_entscheidungen d where d.draht_id = p_id;
$$;
revoke all on function public.tagesbericht_draht_json(text) from public, anon, authenticated;
grant execute on function public.tagesbericht_draht_json(text) to service_role;

create or replace function public.tagesbericht_draehte_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_ablauf_konto();
begin
  return coalesce((select jsonb_agg(public.tagesbericht_draht_json(d.draht_id) order by d.draht_id)
                     from public.tagesbericht_draht_entscheidungen d), '[]'::jsonb);
end;
$$;
comment on function public.tagesbericht_draehte_lesen() is
  'Netz 1b : alle Entscheidungen zu den vorgeschlagenen Verbindungen (Leitung und Büro).';
revoke all on function public.tagesbericht_draehte_lesen() from public, anon;
grant execute on function public.tagesbericht_draehte_lesen() to authenticated, service_role;

-- ③ ---------------------------------------------------------------------------
create or replace function public.tagesbericht_draht_entscheiden(p_draht_id text, p_entscheidung text, p_stufe int, p_version int)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_ablauf_konto();
  v_alt public.tagesbericht_draht_entscheidungen;
begin
  if v_konto <> 'leitung' then
    raise exception 'Keine Berechtigung — über Verbindungen entscheidet die Geschäftsführung' using errcode = '42501';
  end if;
  if p_draht_id is null or p_draht_id !~ '^[A-Z][0-9]{2,3}$' then
    raise exception 'Verbindung ungültig: Kennung' using errcode = '22023';
  end if;
  if p_entscheidung is null or p_entscheidung not in ('ja', 'nein', 'offen') then
    raise exception 'Entscheidung ungültig (ja, nein, offen)' using errcode = '22023';
  end if;
  if p_stufe is null or p_stufe not between 0 and 1 then
    raise exception 'Stufe ungültig: höchstens 1 (Vorschlagen) — höhere Stufen sind nicht freigegeben' using errcode = '22023';
  end if;

  select * into v_alt from public.tagesbericht_draht_entscheidungen d where d.draht_id = p_draht_id for update;
  if not found then
    if p_version is not null then
      raise exception 'Verbindung unbekannt — bitte neu laden' using errcode = '22023';
    end if;
    insert into public.tagesbericht_draht_entscheidungen (draht_id, entscheidung, stufe, geaendert_von)
    values (p_draht_id, p_entscheidung, p_stufe, auth.uid())
    on conflict (draht_id) do nothing;
    if not found then
      raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = 'PT409';
    end if;
    return public.tagesbericht_draht_json(p_draht_id);
  end if;
  -- un rejeu identique (réseau coupé après l'écriture) rend la ligne telle quelle
  if v_alt.entscheidung = p_entscheidung and v_alt.stufe = p_stufe then
    return public.tagesbericht_draht_json(p_draht_id);
  end if;
  if p_version is distinct from v_alt.version then
    raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = 'PT409';
  end if;
  update public.tagesbericht_draht_entscheidungen d
     set entscheidung = p_entscheidung, stufe = p_stufe, version = d.version + 1,
         geaendert_am = now(), geaendert_von = auth.uid()
   where d.draht_id = p_draht_id;
  return public.tagesbericht_draht_json(p_draht_id);
end;
$$;
comment on function public.tagesbericht_draht_entscheiden(text, text, int, int) is
  'Netz 1b : die Geschäftsführung entscheidet über eine vorgeschlagene Verbindung (ja/nein/offen, Stufe 0–1).';
revoke all on function public.tagesbericht_draht_entscheiden(text, text, int, int) from public, anon;
grant execute on function public.tagesbericht_draht_entscheiden(text, text, int, int) to authenticated, service_role;
