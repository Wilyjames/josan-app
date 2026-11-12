-- ============================================================================
--  LOT G 3 (11.11.2026) — LE NUMÉRO EST DONNÉ PAR LE SERVEUR.
--
--  LE FAIT (inventaire du 10.11, B6). Les numéros de dossier (Lohn-Klärung
--  « K-2026-09-014 », Nachtrag « N-003 », Audit-Mappe « AM-…-0007 ») sont
--  calculés par le navigateur : « le plus haut que je vois + 1 ». Deux
--  appareils qui voient la même liste tirent le MÊME numéro ; l'un des deux est
--  refusé par le CAS de la clé (ou par la ligne-gardienne), et une saisie hors
--  ligne rejouée par la file peut poser deux fois le même.
--
--  CE QUE POSE CETTE MIGRATION (fonction NEUVE, rien de redéfini) :
--   · public.nummern_domaenen : les domaines connus et la clé app_state dont le
--     droit d'ÉCRITURE est exigé pour tirer (aucun droit neuf : qui ne peut pas
--     écrire la clé ne peut pas consommer un numéro) ;
--   · public.nummern_zaehler  : un compteur par (domaine, zone) — le mois d'une
--     Klärung, le projet d'un Nachtrag, une seule zone pour les Mappen ;
--   · public.nummern_vergaben : le journal des numéros donnés (qui, quand, pour
--     quelle demande) — insert seul, jamais vidé ;
--   · public.nummer_ziehen(domaine, zone, plancher, demande) : verrouille la
--     ligne du compteur (FOR UPDATE), rend max(compteur, plancher) + 1.
--
--  SANS TROU RÉTROACTIF, SANS RENUMÉROTER. Le client envoie comme PLANCHER le
--  plus haut numéro qu'il voit dans les données existantes : le premier tirage
--  part donc APRÈS tout ce qui existe ; aucun numéro déjà posé n'est relu,
--  modifié ni réattribué. Un client ancien (max+1 local) qui passe entre deux
--  tirages est rattrapé de la même façon au tirage suivant.
--
--  IDEMPOTENT PAR DEMANDE. Le même geste rejoué (collision, réponse perdue)
--  porte la même clé de demande et reçoit le MÊME numéro — tant que ce numéro
--  n'est pas déjà dans les données (plancher < numéro). S'il y est, le geste
--  précédent a abouti : c'est un geste neuf, il reçoit le suivant.
--
--  INTERRUPTEUR, AUS PAR DÉFAUT : app_config.read_from["nummern_server"] =
--  "ein". AUS → la fonction rend {ok:false, grund:"aus"} et n'écrit RIEN ; le
--  client garde son calcul d'aujourd'hui. Runbook : docs/schalter/nummern-server.md
--
--  Idempotente (if not exists / or replace / on conflict). Aucune donnée
--  supprimée ni modifiée. Aucune policy, aucun droit existant touché.
--  Banc : src/__tests__/lot-g-1111/nummer-ziehen-pglite.test.js
-- ============================================================================

create table if not exists public.nummern_domaenen (
  domaene      text primary key check (domaene ~ '^[a-z0-9_]{2,40}$'),
  schluessel   text not null,              -- la clé app_state dont le droit d'écriture est exigé
  bereich_form text not null,              -- regex de la zone admise
  angemeldet_am timestamptz not null default now()
);
comment on table public.nummern_domaenen is
  'LOT G 3 (11.11.2026) : domaines de numéros donnés par le serveur (nummer_ziehen) et clé app_state dont le droit d''écriture est exigé.';

create table if not exists public.nummern_zaehler (
  domaene      text not null references public.nummern_domaenen (domaene),
  bereich      text not null default '',
  stand        bigint not null default 0 check (stand >= 0),
  geaendert_am timestamptz not null default now(),
  primary key (domaene, bereich)
);
comment on table public.nummern_zaehler is
  'LOT G 3 : le dernier numéro donné par (domaine, zone). Verrouillé ligne par ligne par nummer_ziehen.';

create table if not exists public.nummern_vergaben (
  domaene      text not null,
  bereich      text not null,
  nummer       bigint not null check (nummer > 0),
  anfrage      text not null,
  boden        bigint not null default 0,
  vergeben_von uuid,
  vergeben_am  timestamptz not null default now(),
  primary key (domaene, bereich, nummer)
);
create index if not exists nummern_vergaben_anfrage_idx on public.nummern_vergaben (domaene, anfrage);
comment on table public.nummern_vergaben is
  'LOT G 3 : journal des numéros donnés (insert seul). La clé primaire interdit de donner deux fois le même numéro dans une zone.';

alter table public.nummern_domaenen enable row level security;
alter table public.nummern_zaehler  enable row level security;
alter table public.nummern_vergaben enable row level security;
revoke all on table public.nummern_domaenen, public.nummern_zaehler, public.nummern_vergaben from public, anon, authenticated;
grant select on table public.nummern_domaenen, public.nummern_zaehler, public.nummern_vergaben to service_role;

insert into public.nummern_domaenen (domaene, schluessel, bereich_form) values
  ('lohnklaerung', 'state:lohnklaerung', '^[0-9]{4}-[0-9]{2}$'),          -- zone = mois de paie (0000-00 : sans mois)
  ('nachtrag',     'state:nachtraege',   '^[A-Za-z0-9_.:-]{1,80}$'),      -- zone = identifiant du projet
  ('auditmappe',   'state:auditmappen',  '^$')                            -- une seule suite pour toutes les Mappen (zone vide)
on conflict (domaene) do nothing;

create or replace function public.nummern_server_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'nummern_server' = 'ein'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
comment on function public.nummern_server_an() is
  'LOT G 3 (11.11.2026) : interrupteur app_config.read_from["nummern_server"] = "ein". Absent = AUS.';
revoke all on function public.nummern_server_an() from public, anon;
grant execute on function public.nummern_server_an() to authenticated, service_role;

create or replace function public.nummer_ziehen(p_domaene text, p_bereich text, p_boden bigint, p_anfrage text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_dom   public.nummern_domaenen%rowtype;
  v_ber   text := coalesce(p_bereich, '');
  v_boden bigint := greatest(coalesce(p_boden, 0), 0);
  v_stand bigint;
  v_alt   bigint;
  v_neu   bigint;
begin
  if auth.uid() is null then
    raise exception 'nummer_ziehen: nicht angemeldet' using errcode = '42501';
  end if;
  -- AUS : rien n'est lu ni écrit, le client garde son calcul d'aujourd'hui.
  if not public.nummern_server_an() then
    return jsonb_build_object('ok', false, 'grund', 'aus');
  end if;
  select * into v_dom from public.nummern_domaenen d where d.domaene = p_domaene;
  if not found then
    return jsonb_build_object('ok', false, 'grund', 'unbekannt');
  end if;
  -- Aucun droit neuf : le droit d'écrire la clé du domaine, tel qu'il est jugé partout.
  if not public.app_state_schreibbar(v_dom.schluessel) then
    raise exception 'nummer_ziehen: kein Schreibrecht auf %', v_dom.schluessel using errcode = '42501';
  end if;
  if v_ber !~ v_dom.bereich_form then
    return jsonb_build_object('ok', false, 'grund', 'bereich');
  end if;
  if p_anfrage is null or length(p_anfrage) < 8 or length(p_anfrage) > 80 then
    return jsonb_build_object('ok', false, 'grund', 'anfrage');
  end if;
  -- Un plancher absurde ferait sauter la suite pour toujours : refusé, rien n'est écrit.
  if v_boden > 9999999 then
    return jsonb_build_object('ok', false, 'grund', 'boden');
  end if;

  insert into public.nummern_zaehler (domaene, bereich, stand)
  values (p_domaene, v_ber, 0)
  on conflict (domaene, bereich) do nothing;

  -- LE VERROU : un seul tirage à la fois par (domaine, zone).
  select z.stand into v_stand
    from public.nummern_zaehler z
   where z.domaene = p_domaene and z.bereich = v_ber
     for update;

  -- Le même geste rejoué : le même numéro, tant qu'il n'est pas déjà dans les données.
  select max(v.nummer) into v_alt
    from public.nummern_vergaben v
   where v.domaene = p_domaene and v.bereich = v_ber and v.anfrage = p_anfrage;
  if v_alt is not null and v_alt > v_boden then
    return jsonb_build_object('ok', true, 'nummer', v_alt, 'wiederholt', true);
  end if;

  v_neu := greatest(v_stand, v_boden) + 1;
  update public.nummern_zaehler z
     set stand = v_neu, geaendert_am = now()
   where z.domaene = p_domaene and z.bereich = v_ber;
  insert into public.nummern_vergaben (domaene, bereich, nummer, anfrage, boden, vergeben_von)
  values (p_domaene, v_ber, v_neu, p_anfrage, v_boden, auth.uid());
  return jsonb_build_object('ok', true, 'nummer', v_neu, 'wiederholt', false);
end;
$$;
comment on function public.nummer_ziehen(text, text, bigint, text) is
  'LOT G 3 (11.11.2026) : rend le numéro suivant d''un domaine/zone (compteur verrouillé, plancher = plus haut numéro existant vu par le client, idempotent par demande). Interrupteur read_from["nummern_server"], AUS par défaut.';
revoke all on function public.nummer_ziehen(text, text, bigint, text) from public, anon;
grant execute on function public.nummer_ziehen(text, text, bigint, text) to authenticated, service_role;

-- Classe de sortie d'usine (garde ① wache1, ajoutée avant la pose, décision M2 11.11.2026 11:34Z).
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('nummern_domaenen', 'referenz',
   'LOT G 3 (11.11.2026) : les domaines de numéros donnés par le serveur, posés par migration. Paramétrage, reste à la sortie d usine.',
   null, 0),
  ('nummern_zaehler', 'betrieb',
   'LOT G 3 (11.11.2026) : le dernier numéro donné par domaine et zone. Suit la saisie, part avec la sortie d usine (le plancher du client reprend la suite).',
   null, 1),
  ('nummern_vergaben', 'betrieb',
   'LOT G 3 (11.11.2026) : le journal des numéros donnés. Saisie du quotidien, part avec la sortie d usine.',
   null, 1)
on conflict (tabelle) do nothing;
