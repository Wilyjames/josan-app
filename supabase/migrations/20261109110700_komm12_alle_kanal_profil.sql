-- =============================================================================
-- 09.11.2026 · LAUF 4 · KOMM-12 — « Alle Mitarbeiter » : son NOM, sa DESCRIPTION et sa PHOTO.
-- Wilfrid : « on doit pouvoir changer ce groupe photo de profil et même le renommer » (Gruppeninfo
--  « Alle Mitarbeiter », 14 Dispo · 81 Baustelle). Même gabarit que 20261109100000 (« Ganzes Team »).
-- ADDITIVE : deux tables neuves, deux fonctions neuves, leurs classes. Rien n'est supprimé ni réécrit ;
--  ce qui est remplacé est ARCHIVÉ (alle_kanal_profil_verlauf).
-- DROITS : aucun droit neuf. Écrire = le droit EXISTANT sonder.betriebsregeln (celui de
--  dispo_gruppe_profil_setzen, déjà dans SERVER_GEPRUEFT de src/lib/rechteKatalog.js).
--  Lire le nom et la photo = tout compte connecté (le canal est lu par les Mitarbeiter ET le bureau).
-- Rejouable (create if not exists / create or replace / on conflict).
-- ROLLBACK (seulement par la coordination) : drop des deux fonctions ; les tables peuvent rester
--  en place sans effet (plus personne ne les lit).
-- Banc : src/__tests__/team-dispo-server-k7/alle-profil-pglite.test.js.
-- NON APPLIQUÉE par KOMM-12 : ni en staging ni en prod. A la pose.
-- =============================================================================

create table if not exists public.alle_kanal_profil (
  id             text primary key default 'kanal:alle' check (id = 'kanal:alle'),
  name           text        not null default 'Alle Mitarbeiter',
  beschreibung   text,
  bild           text,
  geaendert_am   timestamptz not null default now(),
  geaendert_von  uuid
);

create table if not exists public.alle_kanal_profil_verlauf (
  id             bigint generated always as identity primary key,
  name           text,
  beschreibung   text,
  bild           text,
  ersetzt_am     timestamptz not null default now(),
  ersetzt_von    uuid
);

insert into public.alle_kanal_profil (id) values ('kanal:alle') on conflict (id) do nothing;

alter table public.alle_kanal_profil         enable row level security;
alter table public.alle_kanal_profil_verlauf enable row level security;
revoke all on public.alle_kanal_profil, public.alle_kanal_profil_verlauf from public, anon, authenticated;

-- ------------------------------------------------------------
-- la lecture : tout compte connecté ; darf_verwalten dit au client s'il peut proposer le geste.
-- ------------------------------------------------------------
create or replace function public.alle_kanal_profil_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  p public.alle_kanal_profil%rowtype;
begin
  if auth.uid() is null then
    raise exception 'Nicht angemeldet' using errcode = '42501';
  end if;
  select * into p from public.alle_kanal_profil where id = 'kanal:alle';
  return jsonb_build_object('name', coalesce(p.name, 'Alle Mitarbeiter'), 'beschreibung', p.beschreibung, 'bild', p.bild,
                            'darf_verwalten', public.hat_recht('sonder.betriebsregeln'));
end $$;
revoke all    on function public.alle_kanal_profil_lesen() from public, anon;
grant execute on function public.alle_kanal_profil_lesen() to authenticated, service_role;

-- ------------------------------------------------------------
-- l'écriture : nom, description, photo (mêmes règles que dispo_gruppe_profil_setzen).
-- ------------------------------------------------------------
create or replace function public.alle_kanal_profil_setzen(
  p_name text default null,
  p_beschreibung text default null,
  p_bild text default null,
  p_bild_setzen boolean default false)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  ich   uuid := auth.uid();
  alt   public.alle_kanal_profil%rowtype;
  v_n   text;
  v_b   text;
  v_f   text;
begin
  if ich is null or not public.hat_recht('sonder.betriebsregeln') then
    raise exception 'Nur Verwalter dürfen Name und Bild von „Alle Mitarbeiter“ ändern' using errcode = '42501';
  end if;

  select * into alt from public.alle_kanal_profil where id = 'kanal:alle';

  v_n := coalesce(nullif(btrim(coalesce(p_name, '')), ''), alt.name);
  if p_name is not null and btrim(p_name) = '' then
    raise exception 'Zuerst einen Namen eingeben' using errcode = '22023';
  end if;
  if length(v_n) > 80 then
    raise exception 'Der Name ist zu lang (80 Zeichen)' using errcode = '22023';
  end if;

  if p_beschreibung is null then
    v_b := alt.beschreibung;
  else
    v_b := nullif(btrim(p_beschreibung), '');
    if length(coalesce(v_b, '')) > 500 then
      raise exception 'Die Beschreibung ist zu lang (500 Zeichen)' using errcode = '22023';
    end if;
  end if;

  if not p_bild_setzen then
    v_f := alt.bild;
  elsif p_bild is null then
    v_f := null;
  else
    if p_bild !~ '^data:image/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$' then
      raise exception 'Bitte ein Foto (PNG, JPEG oder WebP) wählen.' using errcode = '22023';
    end if;
    if length(p_bild) > 600000 then
      raise exception 'Das Foto ist zu groß' using errcode = '22023';
    end if;
    v_f := p_bild;
  end if;

  if alt.name is distinct from v_n or alt.beschreibung is distinct from v_b or alt.bild is distinct from v_f then
    insert into public.alle_kanal_profil_verlauf (name, beschreibung, bild, ersetzt_von)
      values (alt.name, alt.beschreibung, alt.bild, ich);
  end if;

  update public.alle_kanal_profil
     set name = v_n, beschreibung = v_b, bild = v_f, geaendert_am = now(), geaendert_von = ich
   where id = 'kanal:alle';

  return jsonb_build_object('name', v_n, 'beschreibung', v_b, 'bild', v_f, 'darf_verwalten', true);
end $$;
revoke all    on function public.alle_kanal_profil_setzen(text, text, text, boolean) from public, anon;
grant execute on function public.alle_kanal_profil_setzen(text, text, text, boolean) to authenticated, service_role;

-- ------------------------------------------------------------
-- les classes (WACHE ① : la table naît avec sa classe, dans la migration qui la crée).
-- ------------------------------------------------------------
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('alle_kanal_profil', 'referenz',
   'KOMM-12 (09.11.2026) : eine Einstellungszeile des Kanals „Alle Mitarbeiter“ (Name, Beschreibung, Bild), hier gesaet; '
   'alle_kanal_profil_setzen aktualisiert nur diese Zeile, sie darf beim Werksreset nicht verschwinden.',
   null),
  ('alle_kanal_profil_verlauf', 'betrieb',
   'KOMM-12 (09.11.2026) : Verlauf der Aenderungen an Name/Beschreibung/Bild von „Alle Mitarbeiter“, im Betrieb geschrieben.',
   null)
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();
