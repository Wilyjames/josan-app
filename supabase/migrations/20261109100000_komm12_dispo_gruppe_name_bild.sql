-- =============================================================================
-- LAUF 4 · KOMM-12 — « Ganzes Team » (le groupe Dispo) : SON NOM, SA DESCRIPTION
-- et SA PHOTO DE PROFIL, côté serveur (09.11.2026).
-- =============================================================================
-- POURQUOI : ordre de Wilfrid, relayé par A — « on doit pouvoir mettre les photos
--  de profil de groupe … changer le nom des groupes ». Les groupes de Team l'ont
--  déjà (team_gruppe_umbenennen / team_gruppe_bild_setzen, src/modules/chat/gruppen.js).
--  Le groupe DISPO, lui, n'avait RIEN : dispo_gruppe_* ne porte que lesen / senden /
--  vermerken / reagieren / stumm_setzen, et son nom est écrit en dur dans le client
--  (GRUPPE_NAME = "Dispo", src/modules/dispoteam/gruppe.js). Il lui faut donc une
--  table : c'est l'objet de cette migration.
--
-- CE QUE ÇA POSE :
--  · public.dispo_gruppe_profil — UNE seule ligne (id = 'gruppe:dispo', contrainte),
--    name / beschreibung / bild, et qui l'a changée quand ;
--  · public.dispo_gruppe_profil_verlauf — l'ARCHIVE : chaque valeur remplacée y
--    tombe avant d'être écrasée. Rien n'est jamais perdu, aucun DELETE nulle part ;
--  · public.dispo_gruppe_profil_setzen(...) — l'écriture, vérifiée et normalisée ;
--  · public.dispo_gruppe_lesen rend en plus 'gruppe' : { name, beschreibung, bild,
--    darf_verwalten } — le client n'a pas à deviner s'il peut proposer le geste.
--
-- DROITS : lire = membre du groupe (public.dispo_gruppe_mitglied, inchangé).
--  ÉCRIRE = membre ET public.hat_recht('sonder.betriebsregeln') — les mêmes profils
--  que les règles d'exploitation (master, chefin, teamleiter par défaut, et la matrice
--  des droits peut en décider autrement). C'est le « Verwalter » du groupe Dispo, qui
--  n'a pas de liste de membres administrable : sa composition est le rôle disposition.
--  Aucun droit existant n'est retiré, aucun droit neuf n'est inventé (src/lib/roles.js
--  n'est pas touché : son nombre de lignes est un invariant du LAUF).
--
-- VÉRIFICATIONS (sinon 22023, comme gruppenName côté client) :
--  · name : non vide une fois rogné, 80 caractères au plus ;
--  · beschreibung : facultative, 500 caractères au plus, vide = null ;
--  · bild : une data-URL image/png, image/jpeg ou image/webp en base64, 600 000
--    caractères au plus (le client compresse déjà à 256 px, compressImage) ;
--    p_bild_setzen = false laisse la photo telle quelle, true avec p_bild null la
--    retire (la précédente reste dans l'archive).
--
-- CE QUE ÇA NE FAIT PAS : aucune liste de membres pour le groupe Dispo (sa composition
--  reste le rôle), aucun DELETE, aucun trigger, aucune RLS ouverte (tout passe par les
--  fonctions security definer, comme le reste de dispo_gruppe_*).
-- Rejouable (create if not exists / create or replace).
-- ROLLBACK : rejouer la définition de dispo_gruppe_lesen de 20261108260970 ; les deux
--  tables peuvent rester en place sans effet (plus personne ne les lit).
-- Banc : src/__tests__/team-dispo-server-k7/gruppe-profil-pglite.test.js.
-- NON APPLIQUÉE par KOMM-12 : ni en staging ni en prod. A la pose.
-- =============================================================================

-- ------------------------------------------------------------
-- 1 · la ligne du profil, et son archive.
-- ------------------------------------------------------------
create table if not exists public.dispo_gruppe_profil (
  id             text primary key default 'gruppe:dispo' check (id = 'gruppe:dispo'),
  name           text        not null default 'Ganzes Team',   -- le nom AFFICHÉ du groupe ; 'Dispo' est son nom interne (GRUPPE_ID / GRUPPE_NAME)
  beschreibung   text,
  bild           text,
  geaendert_am   timestamptz not null default now(),
  geaendert_von  uuid
);

create table if not exists public.dispo_gruppe_profil_verlauf (
  id             bigint generated always as identity primary key,
  name           text,
  beschreibung   text,
  bild           text,
  ersetzt_am     timestamptz not null default now(),
  ersetzt_von    uuid
);

insert into public.dispo_gruppe_profil (id) values ('gruppe:dispo') on conflict (id) do nothing;

alter table public.dispo_gruppe_profil         enable row level security;
alter table public.dispo_gruppe_profil_verlauf enable row level security;
revoke all on public.dispo_gruppe_profil, public.dispo_gruppe_profil_verlauf
  from public, anon, authenticated;

-- leur classe (garde ① wache1 : toute table neuve la porte, dans la migration qui la crée ; rejouable)
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('dispo_gruppe_profil', 'betrieb',
   'KOMM-12 (09.11.2026) : nom, description et photo du groupe « Ganzes Team » (une seule ligne). Donnée d''exploitation, se garde.',
   null, 2),
  ('dispo_gruppe_profil_verlauf', 'betrieb',
   'KOMM-12 (09.11.2026) : archive des versions remplacées du profil du groupe (jamais effacée, on archive).',
   null, 2)
on conflict (tabelle) do nothing;

-- ------------------------------------------------------------
-- 2 · l'écriture : nom, description, photo.
-- ------------------------------------------------------------
create or replace function public.dispo_gruppe_profil_setzen(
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
  alt   public.dispo_gruppe_profil%rowtype;
  v_n   text;
  v_b   text;
  v_f   text;
begin
  if ich is null or not public.dispo_gruppe_mitglied(ich) then
    raise exception 'Kein Mitglied der Dispo-Gruppe' using errcode = '42501';
  end if;
  if not public.hat_recht('sonder.betriebsregeln') then
    raise exception 'Nur Verwalter dürfen Name und Bild der Gruppe ändern' using errcode = '42501';
  end if;

  select * into alt from public.dispo_gruppe_profil where id = 'gruppe:dispo';

  -- NOM : null = on garde celui d'avant.
  v_n := coalesce(nullif(btrim(coalesce(p_name, '')), ''), alt.name);
  if length(v_n) > 80 then
    raise exception 'Der Gruppenname ist zu lang (80 Zeichen)' using errcode = '22023';
  end if;
  if p_name is not null and btrim(p_name) = '' then
    raise exception 'Zuerst einen Gruppennamen eingeben' using errcode = '22023';
  end if;

  -- DESCRIPTION : null = on garde ; chaîne vide = on efface (la précédente est archivée).
  if p_beschreibung is null then
    v_b := alt.beschreibung;
  else
    v_b := nullif(btrim(p_beschreibung), '');
    if length(coalesce(v_b, '')) > 500 then
      raise exception 'Die Beschreibung ist zu lang (500 Zeichen)' using errcode = '22023';
    end if;
  end if;

  -- PHOTO : seulement si p_bild_setzen ; null avec le drapeau = on la retire.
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

  -- ARCHIVE d'abord : ce qui est remplacé ne disparaît pas.
  if alt.name is distinct from v_n or alt.beschreibung is distinct from v_b or alt.bild is distinct from v_f then
    insert into public.dispo_gruppe_profil_verlauf (name, beschreibung, bild, ersetzt_von)
      values (alt.name, alt.beschreibung, alt.bild, ich);
  end if;

  update public.dispo_gruppe_profil
     set name = v_n, beschreibung = v_b, bild = v_f, geaendert_am = now(), geaendert_von = ich
   where id = 'gruppe:dispo';

  return jsonb_build_object('name', v_n, 'beschreibung', v_b, 'bild', v_f, 'darf_verwalten', true);
end $$;
revoke all    on function public.dispo_gruppe_profil_setzen(text, text, text, boolean) from public, anon;
grant execute on function public.dispo_gruppe_profil_setzen(text, text, text, boolean) to authenticated, service_role;

-- ------------------------------------------------------------
-- 3 · la lecture rend le profil du groupe — version 20261108260970 + 'gruppe'.
-- ------------------------------------------------------------
create or replace function public.dispo_gruppe_lesen(p_seit timestamptz default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare ich uuid := auth.uid();
begin
  if ich is null or not public.dispo_gruppe_mitglied(ich) then return null; end if;
  return jsonb_build_object(
    'nachrichten', coalesce((select jsonb_agg(jsonb_build_object('id', n.id, 'von', n.von, 'ts', n.ts,
        'inhalt', case when n.zurueckgezogen_am is null then n.inhalt end,   -- 260400 : rien d'un message retiré
        'zurueckgezogen_am', n.zurueckgezogen_am)
        -- 260970 (y6dp, A xq1a) : MA coche « erledigt » sur une Erinnerung vivante — jamais celle d'un autre.
        || case when n.zurueckgezogen_am is null and n.inhalt ->> 'art' = 'erinnerung'
                then jsonb_build_object('erledigt', exists (select 1 from public.dispo_gruppe_erledigt e
                                                             where e.nachricht_id = n.id and e.profil = ich))
                else '{}'::jsonb end
        order by n.ts)
      from public.dispo_gruppe_nachrichten n where p_seit is null or n.ts > p_seit), '[]'::jsonb),
    'vermerke', coalesce((select jsonb_agg(jsonb_build_object('n', v.nachricht_id, 'p', v.profil, 'z', v.zugestellt_am, 'g', v.gelesen_am))
      from public.dispo_gruppe_vermerke v join public.dispo_gruppe_nachrichten n on n.id = v.nachricht_id
      where p_seit is null or n.ts > p_seit or v.gelesen_am > p_seit or v.zugestellt_am > p_seit), '[]'::jsonb),
    'reaktionen', coalesce((select jsonb_agg(jsonb_build_object('n', r.nachricht_id, 'p', r.profil, 'e', r.emoji))
      from public.dispo_gruppe_reaktionen r), '[]'::jsonb),
    'mitglieder', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'email', lower(btrim(p.email)), 'name', p.name, 'drole', p.drole))
      from public.profiles p where public.dispo_gruppe_mitglied(p.id)), '[]'::jsonb),
    -- KOMM-12 : le nom, la description et la photo du groupe, et le droit de les changer.
    'gruppe', (select jsonb_build_object('name', g.name, 'beschreibung', g.beschreibung, 'bild', g.bild,
                                         'darf_verwalten', public.hat_recht('sonder.betriebsregeln'))
                 from public.dispo_gruppe_profil g where g.id = 'gruppe:dispo'),
    'stumm', coalesce((select s.stumm from public.dispo_gruppe_stumm s where s.profil = ich), false));
end $$;
revoke execute on function public.dispo_gruppe_lesen(timestamptz) from public, anon;
grant execute on function public.dispo_gruppe_lesen(timestamptz) to authenticated, service_role;
