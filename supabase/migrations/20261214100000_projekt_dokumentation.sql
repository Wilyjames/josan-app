-- =============================================================================
-- 20261214100000 · PROJEKT-DOKUMENTATION — LE DOCUMENT HEBDOMADAIRE D'UNE BAUSTELLE (DOK, 14.12.2026 ;
-- clé projekte:dokumentation_1214). Fiche : docs/schalter/projekte-dokumentation-1214.md.
--
-- Un document = un projet × une Baustelle (un Los, ou une Baustelle du plan) × une KW (lundi → dimanche, Berlin).
-- Le CONTENU est calculé par l'appareil sur l'état ACTUEL du plan (src/modules/projekte/projektDoku1214.js) ; le
-- serveur garde ce qui a été ENREGISTRÉ et décide de ce qui ne bouge plus :
--   · une seule version VIVANTE par (projekt, baustelle, kw) — index unique partiel (zustand <> 'ersetzt') ;
--   · tant qu'aucune signature n'est posée, « Speichern » réécrit la MÊME ligne (aucune version double) ;
--   · dès la première signature, le contenu est FIGÉ (trigger) ; la dernière zone signée → « unterschrieben » ;
--   · une correction après signature = « Neu erstellen » : l'ancienne ligne passe « ersetzt » (gardée, horodatée) et
--     la nouvelle naît dans la MÊME transaction (fassung + 1, vorgaenger).
--   · l'app ne fabrique jamais une signature (Wortlaut 218) : la zone porte le trait dessiné, le nom en clair, la
--     fonction ; l'heure est celle du SERVEUR.
-- Droits (role_permissions existants, aucun droit neuf, aucun rôle nommé — doctrine W4) :
--   lire                : projekte.select (Administrator, GF, Teamleiter, Projektmanager, Statistiker, LN-Management,
--                         Lohn, Einsatzleitung) ;
--   erzeugen, speichern,
--   unterschreiben      : projekte.select ET un droit d'écriture du chantier — schreiben.projekte, schreiben.nachtrag,
--                         schreiben.plan OU baustellen.write (la direction, le Projektmanager, le Statistiker, et les
--                         coordinateurs de Baustelle : Teamleiter et Einsatzleitung par baustellen.write / schreiben.plan).
--                         Lohn, LN-Management : lecture seule.
-- AUS (clé absente ou ≠ « an ») : toutes les RPC répondent 55000, rien n'est lu ni écrit.
-- Aucune table de paie n'est lue. Aucun DELETE n'est possible (ni grant, ni policy, et le trigger le refuse).
-- =============================================================================

create table if not exists public.projekt_dokumentation (
  id                     uuid primary key default gen_random_uuid(),
  projekt_id             text not null check (length(btrim(projekt_id)) between 1 and 120),
  baustelle              text not null check (length(btrim(baustelle)) between 1 and 160),
  kw                     text not null check (kw ~ '^[0-9]{4}-W(0[1-9]|[1-4][0-9]|5[0-3])$'),
  zustand                text not null default 'gespeichert' check (zustand in ('gespeichert', 'unterschrieben', 'ersetzt')),
  fassung                int  not null default 1 check (fassung between 1 and 999),
  vorgaenger             uuid references public.projekt_dokumentation (id),
  inhalt                 jsonb not null check (jsonb_typeof(inhalt) = 'object' and octet_length(inhalt::text) <= 600000),
  zonen                  jsonb not null check (jsonb_typeof(zonen) = 'array' and jsonb_array_length(zonen) between 1 and 6),
  unterschriften         jsonb not null default '[]'::jsonb check (jsonb_typeof(unterschriften) = 'array'),
  erstellt_von           uuid not null,
  erstellt_am            timestamptz not null default now(),
  geaendert_von          uuid not null,
  geaendert_am           timestamptz not null default now(),
  erste_unterschrift_am  timestamptz,
  unterschrieben_am      timestamptz,
  ersetzt_am             timestamptz,
  ersetzt_von            uuid,
  ersetzt_grund          text check (ersetzt_grund is null or length(ersetzt_grund) <= 500)
);
comment on table public.projekt_dokumentation is
  'DOK (14.12.2026) : Projekt-Dokumentation je Baustelle und KW. Eine lebende Fassung; nach der ersten Unterschrift eingefroren; Korrektur = neue Fassung, die alte bleibt als « ersetzt ». Nur über RPC. Nie löschen.';
create unique index if not exists projekt_dokumentation_eine_lebende
  on public.projekt_dokumentation (projekt_id, baustelle, kw) where zustand <> 'ersetzt';
create index if not exists projekt_dokumentation_projekt on public.projekt_dokumentation (projekt_id, kw);
alter table public.projekt_dokumentation enable row level security;
revoke all on table public.projekt_dokumentation from public, anon, authenticated;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('projekt_dokumentation', 'betrieb', 'DOK (14.12) : Projekt-Dokumentation je Baustelle und KW, mit Unterschriften der Baustellenkoordination, aus dem Betrieb.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;

-- LA GARDE DE LA TABLE : ce qui est signé ne se réécrit plus, rien ne s'efface. Même une fonction SECURITY DEFINER
-- passe par elle.
create or replace function public.projekt_doku_waechter()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'DELETE' then
    raise exception 'Projekt-Dokumentation wird nie gelöscht' using errcode = '42501';
  end if;
  if old.zustand = 'ersetzt' then
    raise exception 'Ersetzte Fassung ist unveränderlich' using errcode = '55006';
  end if;
  if new.id <> old.id or new.projekt_id <> old.projekt_id or new.baustelle <> old.baustelle or new.kw <> old.kw
     or new.fassung <> old.fassung or new.vorgaenger is distinct from old.vorgaenger
     or new.erstellt_von <> old.erstellt_von or new.erstellt_am <> old.erstellt_am then
    raise exception 'Kennung der Fassung ist unveränderlich' using errcode = '55006';
  end if;
  if jsonb_array_length(old.unterschriften) > 0 then
    if new.inhalt is distinct from old.inhalt or new.zonen is distinct from old.zonen then
      raise exception 'Bereits unterschrieben — Inhalt eingefroren' using errcode = '55006';
    end if;
    -- une signature posée ne se retire ni ne se réécrit : la liste ne fait que s'allonger
    if jsonb_array_length(new.unterschriften) < jsonb_array_length(old.unterschriften)
       or exists (select 1 from generate_series(0, jsonb_array_length(old.unterschriften) - 1) i
                   where new.unterschriften -> i is distinct from old.unterschriften -> i) then
      raise exception 'Unterschrift ist unveränderlich' using errcode = '55006';
    end if;
  end if;
  if old.zustand = 'unterschrieben' and new.zustand <> 'ersetzt' then
    raise exception 'Unterschriebene Fassung ist eingefroren' using errcode = '55006';
  end if;
  return new;
end;
$$;
drop trigger if exists projekt_doku_waechter on public.projekt_dokumentation;
create trigger projekt_doku_waechter before update or delete on public.projekt_dokumentation
  for each row execute function public.projekt_doku_waechter();

-- TRUNCATE contourne les triggers de ligne : une garde d'instruction le refuse (même pour le propriétaire de la table).
create or replace function public.projekt_doku_kein_truncate()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  raise exception 'Projekt-Dokumentation wird nie gelöscht (TRUNCATE verboten)' using errcode = '42501';
end;
$$;
drop trigger if exists projekt_doku_kein_truncate on public.projekt_dokumentation;
create trigger projekt_doku_kein_truncate before truncate on public.projekt_dokumentation
  for each statement execute function public.projekt_doku_kein_truncate();

create or replace function public.projekt_doku_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'projekte:dokumentation_1214' from public.app_config where key = 'read_from'), '') = 'an';
$$;

-- la vue d'une ligne (ce que l'appareil reçoit)
create or replace function public.projekt_doku_json(r public.projekt_dokumentation)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', r.id, 'projektId', r.projekt_id, 'baustelle', r.baustelle, 'kw', r.kw,
    'zustand', r.zustand, 'fassung', r.fassung, 'vorgaenger', r.vorgaenger, 'inhalt', r.inhalt, 'zonen', r.zonen,
    'unterschriften', r.unterschriften, 'erstelltAm', r.erstellt_am, 'geaendertAm', r.geaendert_am,
    'ersteUnterschriftAm', r.erste_unterschrift_am, 'unterschriebenAm', r.unterschrieben_am,
    'ersetztAm', r.ersetzt_am, 'ersetztGrund', r.ersetzt_grund);
$$;

create or replace function public.projekt_doku_pruefen(p_schreiben text)
returns void language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Nicht angemeldet' using errcode = '42501'; end if;
  if not public.projekt_doku_an() then raise exception 'Ausgeschaltet' using errcode = '55000'; end if;
  if not public.hat_recht('projekte.select') then raise exception 'Kein Recht' using errcode = '42501'; end if;
  if p_schreiben in ('speichern', 'unterschreiben')
     and not (public.hat_recht('schreiben.projekte') or public.hat_recht('schreiben.nachtrag')
              or public.hat_recht('schreiben.plan') or public.hat_recht('baustellen.write')) then
    raise exception 'Kein Recht' using errcode = '42501';
  end if;
end;
$$;

-- ① LIRE : toutes les fassungen d'un projet (vivantes et ersetzt), la plus récente d'abord.
create or replace function public.projekt_doku_lesen(p_projekt text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.projekt_doku_pruefen('lesen');
  if p_projekt is null or length(btrim(p_projekt)) not between 1 and 120 then
    raise exception 'Ungültiges Projekt' using errcode = '22023';
  end if;
  return coalesce((select jsonb_agg(public.projekt_doku_json(d) order by d.kw desc, d.baustelle, d.fassung desc)
                     from public.projekt_dokumentation d where d.projekt_id = btrim(p_projekt)), '[]'::jsonb);
end;
$$;

-- ② ENREGISTRER (« Speichern »). p_id : la ligne vivante que l'écran a sous les yeux (null = aucune encore) ;
--   p_ersetzt : « Neu erstellen » — la ligne SIGNÉE que celle-ci remplace (passe « ersetzt » dans la même transaction).
--   Sans signature, la ligne vivante est réécrite en place ; avec, elle est refusée (55006).
create or replace function public.projekt_doku_speichern(p_projekt text, p_baustelle text, p_kw text, p_inhalt jsonb,
  p_zonen jsonb, p_id uuid default null, p_ersetzt uuid default null, p_grund text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid := auth.uid();
  v_leb public.projekt_dokumentation%rowtype;
  v_alt public.projekt_dokumentation%rowtype;
  v_neu public.projekt_dokumentation%rowtype;
begin
  perform public.projekt_doku_pruefen('speichern');
  if p_projekt is null or length(btrim(p_projekt)) not between 1 and 120
     or p_baustelle is null or length(btrim(p_baustelle)) not between 1 and 160
     or coalesce(p_kw, '') !~ '^[0-9]{4}-W(0[1-9]|[1-4][0-9]|5[0-3])$'
     or jsonb_typeof(p_inhalt) is distinct from 'object' or octet_length(p_inhalt::text) > 600000
     or jsonb_typeof(p_zonen) is distinct from 'array' or jsonb_array_length(p_zonen) not between 1 and 6
     or exists (select 1 from jsonb_array_elements(p_zonen) z
                 where jsonb_typeof(z) <> 'object' or coalesce(z ->> 'zone', '') !~ '^[a-z0-9_-]{1,24}$'
                    or length(btrim(coalesce(z ->> 'funktion', ''))) not between 1 and 120)
     or (select count(distinct z ->> 'zone') from jsonb_array_elements(p_zonen) z) <> jsonb_array_length(p_zonen)
     or (p_grund is not null and length(p_grund) > 500) then
    raise exception 'Ungültige Dokumentation' using errcode = '22023';
  end if;
  -- la file : un seul enregistrement à la fois pour cette Baustelle et cette KW
  perform pg_advisory_xact_lock(hashtext('projekt_doku|' || btrim(p_projekt) || '|' || btrim(p_baustelle) || '|' || p_kw));
  select * into v_leb from public.projekt_dokumentation d
   where d.projekt_id = btrim(p_projekt) and d.baustelle = btrim(p_baustelle) and d.kw = p_kw and d.zustand <> 'ersetzt'
   for update;

  if p_ersetzt is not null then
    -- « Neu erstellen » : la ligne remplacée doit être LA vivante, et signée
    if not found or v_leb.id <> p_ersetzt then
      raise exception 'Die Fassung hat sich geändert — bitte neu laden' using errcode = 'PT409';
    end if;
    if jsonb_array_length(v_leb.unterschriften) = 0 then
      raise exception 'Noch nicht unterschrieben — einfach speichern' using errcode = '22023';
    end if;
    update public.projekt_dokumentation set zustand = 'ersetzt', ersetzt_am = now(), ersetzt_von = ich,
           ersetzt_grund = nullif(btrim(coalesce(p_grund, '')), '')
     where id = v_leb.id returning * into v_alt;
    insert into public.projekt_dokumentation (projekt_id, baustelle, kw, fassung, vorgaenger, inhalt, zonen, erstellt_von, geaendert_von)
    values (btrim(p_projekt), btrim(p_baustelle), p_kw, v_alt.fassung + 1, v_alt.id, p_inhalt, p_zonen, ich, ich)
    returning * into v_neu;
    return public.projekt_doku_json(v_neu);
  end if;

  if found then
    if p_id is null or v_leb.id <> p_id then
      raise exception 'Die Fassung hat sich geändert — bitte neu laden' using errcode = 'PT409';
    end if;
    if jsonb_array_length(v_leb.unterschriften) > 0 then
      raise exception 'Bereits unterschrieben — Inhalt eingefroren' using errcode = '55006';
    end if;
    update public.projekt_dokumentation set inhalt = p_inhalt, zonen = p_zonen, geaendert_von = ich, geaendert_am = now()
     where id = v_leb.id returning * into v_neu;
    return public.projekt_doku_json(v_neu);
  end if;

  if p_id is not null then
    raise exception 'Die Fassung hat sich geändert — bitte neu laden' using errcode = 'PT409';
  end if;
  insert into public.projekt_dokumentation (projekt_id, baustelle, kw, inhalt, zonen, erstellt_von, geaendert_von)
  values (btrim(p_projekt), btrim(p_baustelle), p_kw, p_inhalt, p_zonen, ich, ich)
  returning * into v_neu;
  return public.projekt_doku_json(v_neu);
end;
$$;

-- ③ SIGNER une zone. Le trait vient de la personne (PNG dessiné) ; le nom en clair et la fonction sont tapés par elle ;
--   l'heure est celle du serveur. Une zone ne se signe qu'une fois ; la dernière fige le document (« unterschrieben »).
create or replace function public.projekt_doku_unterschreiben(p_id uuid, p_zone text, p_name text, p_funktion text, p_bild text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid := auth.uid();
  v public.projekt_dokumentation%rowtype;
  v_neu public.projekt_dokumentation%rowtype;
  v_liste jsonb;
begin
  perform public.projekt_doku_pruefen('unterschreiben');
  if p_id is null or coalesce(p_zone, '') !~ '^[a-z0-9_-]{1,24}$'
     or length(btrim(coalesce(p_name, ''))) not between 2 and 120
     or length(btrim(coalesce(p_funktion, ''))) not between 2 and 120
     or coalesce(p_bild, '') !~ '^data:image/png;base64,[A-Za-z0-9+/=]+$' or length(p_bild) not between 200 and 400000 then
    raise exception 'Ungültige Unterschrift' using errcode = '22023';
  end if;
  select * into v from public.projekt_dokumentation d where d.id = p_id for update;
  if not found then raise exception 'Dokumentation nicht gefunden' using errcode = '22023'; end if;
  if v.zustand <> 'gespeichert' then
    raise exception 'Diese Fassung ist abgeschlossen' using errcode = '55006';
  end if;
  if not exists (select 1 from jsonb_array_elements(v.zonen) z where z ->> 'zone' = p_zone) then
    raise exception 'Unbekannte Unterschriftszone' using errcode = '22023';
  end if;
  if exists (select 1 from jsonb_array_elements(v.unterschriften) s where s ->> 'zone' = p_zone) then
    raise exception 'Diese Zone ist bereits unterschrieben' using errcode = 'PT409';
  end if;
  v_liste := v.unterschriften || jsonb_build_array(jsonb_build_object('zone', p_zone, 'name', btrim(p_name),
    'funktion', btrim(p_funktion), 'zeit', to_jsonb(now()), 'bild', p_bild, 'von', ich));
  update public.projekt_dokumentation set unterschriften = v_liste,
         erste_unterschrift_am = coalesce(erste_unterschrift_am, now()),
         zustand = case when (select count(*) from jsonb_array_elements(zonen) z
                               where not exists (select 1 from jsonb_array_elements(v_liste) s where s ->> 'zone' = z ->> 'zone')) = 0
                        then 'unterschrieben' else 'gespeichert' end,
         unterschrieben_am = case when (select count(*) from jsonb_array_elements(zonen) z
                               where not exists (select 1 from jsonb_array_elements(v_liste) s where s ->> 'zone' = z ->> 'zone')) = 0
                        then now() else null end,
         geaendert_von = ich, geaendert_am = now()
   where id = v.id returning * into v_neu;
  return public.projekt_doku_json(v_neu);
end;
$$;

do $dok$
begin
  revoke all on function public.projekt_doku_waechter() from public, anon, authenticated;
  revoke all on function public.projekt_doku_kein_truncate() from public, anon, authenticated;
  revoke all on function public.projekt_doku_an() from public, anon, authenticated;
  revoke all on function public.projekt_doku_json(public.projekt_dokumentation) from public, anon, authenticated;
  revoke all on function public.projekt_doku_pruefen(text) from public, anon, authenticated;
  revoke all on function public.projekt_doku_lesen(text) from public, anon;
  revoke all on function public.projekt_doku_speichern(text, text, text, jsonb, jsonb, uuid, uuid, text) from public, anon;
  revoke all on function public.projekt_doku_unterschreiben(uuid, text, text, text, text) from public, anon;
  grant execute on function public.projekt_doku_lesen(text) to authenticated, service_role;
  grant execute on function public.projekt_doku_speichern(text, text, text, jsonb, jsonb, uuid, uuid, text) to authenticated, service_role;
  grant execute on function public.projekt_doku_unterschreiben(uuid, text, text, text, text) to authenticated, service_role;
end;
$dok$;
