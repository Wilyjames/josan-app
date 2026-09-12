-- =============================================================================
-- 20260913080000_k1_tabellenklassen_und_bestand.sql : LE CATALOGUE DES CLASSES
-- =============================================================================
-- POURQUOI. La sortie d'usine, la sauvegarde, la demonstration et la cascade
-- ont toutes ete ecrites quand « la donnee » et « les clefs du magasin »
-- etaient la meme chose. Depuis le 12.09 ce n'est plus vrai : 226 tables
-- portent la copie. Aucun de ces quatre gestes ne sait dire ce qu'une table
-- contient. On l'ecrit ici, une fois, et tout le reste s'y adosse.
--
-- LA REGLE, INCHANGEE (Wortlaut 41 et 41bis) : ce qui se parametre reste, ce
-- qui se saisit part. Elle n'est pas reinventee, elle est RECOPIEE depuis
-- KOMPLETT_LEEREN et depuis les sept magasins MIXTES de global.js.
--
-- PAS DE DEFAUT. Une table sans classe fait REFUSER la sortie d'usine, qui la
-- nomme. C'est la loi de la maison : jamais « {} » par defaut.

create table if not exists public.tabellen_klassen (
  tabelle      text primary key,
  klasse       text not null check (klasse in ('referenz','betrieb','gemischt','system')),
  begruendung  text not null,
  quelle_key   text,                        -- la clef KV dont la table est la copie
  ordnung      int  not null default 0,     -- profondeur des clefs etrangeres : 0 = parent
  geaendert_am timestamptz not null default now()
);
comment on table public.tabellen_klassen is
  'Ce qui se parametre reste, ce qui se saisit part, dit table par table. Sans classe, la sortie d''usine refuse.';

alter table public.tabellen_klassen enable row level security;

create policy tabellen_klassen_select on public.tabellen_klassen
  for select to authenticated using (true);
-- Aucune policy d'ecriture, aucun grant d'ecriture : ce catalogue s'ecrit par
-- migration, jamais depuis un client. Un catalogue qu'un client reecrit ne
-- protege plus rien.
revoke all on public.tabellen_klassen from anon;
grant select on public.tabellen_klassen to authenticated;

-- ---------------------------------------------------------------------------
-- 1) LA REFERENCE : ce qui se parametre, ce qui est une base, ce qui survit.
--    Chaque ligne dit la clef KV qui survit au geste et qui le prouve.
-- ---------------------------------------------------------------------------
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('mitarbeiter','referenz','Wortlaut 41 : « sans toucher les bases de donnees de chaque Abteilung ; Mitarbeiter, fonctions etc. ».','app:stammdaten'),
  ('ma_funktionen','referenz','Les fonctions sont nommees par le Wortlaut 41.','app:stammdaten'),
  ('ma_dokumente','referenz','Personalakte : la fiche suit la personne.','state:personalakte'),
  ('personalakte_dokumente','referenz','Personalakte : la fiche suit la personne.','state:personalakte'),
  ('fuehrerscheine','referenz','Permis et Zuordnung : reference du personnel.','app:stammdaten'),
  ('profiles','referenz','Wortlaut 41 : « tu ne supprimeras pas les invitations et les personnes connectees ».',null),
  ('role_permissions','referenz','Matrice des droits : parametrage.',null),
  ('app_config','referenz','Configuration d''equipe, drapeaux de lecture compris.',null),
  ('ansprechpartner','referenz','Carnet client : reference.','app:stammdaten'),
  ('dokument_typen','referenz','Catalogue des types de documents.','state:dokumenttypen'),
  ('material_katalog','referenz','Catalogue Materiel : global.js:499 garde l''inventaire du Lager.','state:material'),
  ('material_bestand','referenz','« l''inventaire du Lager RESTE » (global.js:500).','state:material'),
  ('material_qr_kategorien','referenz','Parametrage des categories QR.','state:material'),
  ('material_stammdaten_tombstones','referenz','Pierres tombales du catalogue : sans elles un article efface revient.','state:material'),
  ('psa_artikel','referenz','« le CATALOGUE psaArtikel RESTE » (global.js:522).','state:verwaltung'),
  ('lohn_konfig','referenz','lohnkonfig se parametre (41bis).','state:lohnkonfig'),
  ('lohn_stundensaetze','referenz','Les taux se parametrent.','state:lohnsaetze'),
  ('lohn_zuschlagsregeln','referenz','Regles de majoration : parametrage.','state:lohnkonfig'),
  ('lohn_vma_regeln','referenz','Regles VMA : parametrage.','state:lohnkonfig'),
  ('lohn_funktionszusaetze','referenz','Supplements de fonction : parametrage.','state:lohnkonfig'),
  ('lohn_feiertage','referenz','Calendrier des jours feries : reference.','state:feiertage'),
  ('bareme','referenz','Bareme de notation : « barem qui ne reecrit pas le passe ».','state:bareme'),
  ('barem_gewichte','referenz','Poids du bareme : parametrage.','state:bareme'),
  ('notation_regeln','referenz','Regles de notation : parametrage.','state:notationregeln'),
  ('kunden_katalog_preise','referenz','« les catalogues clients RESTENT » (global.js:299).','state:kundenkataloge'),
  ('statistik_kostenmodell','referenz','« le Kostenmodell RESTE » (global.js:525).','state:statistik'),
  ('statistik_wirtschaftsregeln','referenz','« statistik_wirtschaftregeln RESTE » (global.js:320).','state:statistik_wirtschaftregeln'),
  ('unterkuenfte','referenz','« les logements RESTENT » (global.js:527).','state:unterkunft'),
  ('unterkunft_betten','referenz','Le lit appartient au logement.','state:unterkunft'),
  ('unterkunft_regeln','referenz','« unterkunft_regeln RESTE » (global.js:315).','state:unterkunft_regeln'),
  ('fahrgemeinschaft_regeln','referenz','« fahrgemeinschaft_regeln RESTE » (global.js:318).','state:fahrgemeinschaft_regeln'),
  ('fahrzeuge','referenz','« les vehicules RESTENT » (global.js:504).','state:fuhrpark'),
  ('fahrzeug_dokumente','referenz','Papiers du vehicule : ils suivent le vehicule.','state:fuhrpark'),
  ('fahrzeug_versicherungen','referenz','Contrat d''assurance : parametrage du parc.','state:fuhrpark'),
  ('plan_spalten_rechte','referenz','Droits de colonne du plan : parametrage.','state:planrechte'),
  ('anzeige_standard','referenz','Le standard d''affichage pose par le master (trois etages).','app:ui'),
  ('ln_ablehnungsgruende','referenz','Catalogue des motifs : un refus exige son motif.','state:lnablehnungsgruende'),
  ('dokumentation_schwellen','referenz','Seuils regles par la GF (decision du 12.09).','state:dokumentation_regeln')
on conflict (tabelle) do nothing;

-- ---------------------------------------------------------------------------
-- 2) LE SYSTEME : le magasin lui-meme, les caches, et les TRACES DES ACTES.
--    Une sortie d'usine qui efface la trace de la sortie d'usine n'est plus
--    un acte, c'est une disparition.
-- ---------------------------------------------------------------------------
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('app_state','system','Le magasin de clefs : c''est lui que le geste vide deja.',null),
  ('reset_protokolle','system','La trace de l''acte survit a l''acte.',null),
  ('sicherungen','system','Les photos : sans elles le geste n''est plus reversible.',null),
  ('wiederherstellung_abbrueche','system','Bandeau de coupure d''une restauration.',null),
  ('geo_cache','system','Cache technique, reconstruit tout seul.',null),
  ('distanz_matrix','system','Cache technique, reconstruit tout seul.',null),
  ('presence','system','Presence volatile des sessions.',null),
  ('push_subscriptions','system','Abonnement d''un APPAREIL, pas une donnee d''entreprise.',null),
  ('event_idempotenz','system','Garde anti-doublon technique.',null),
  ('tabellen_klassen','system','Le catalogue lui-meme.',null)
on conflict (tabelle) do nothing;

-- ---------------------------------------------------------------------------
-- 3) LE MIXTE : une seule table porte le parametre ET la saisie. Chacune de
--    ces lignes doit etre NOMMEE dans le corps de werksreset_gemischt()
--    (migration K3), sinon le banc de completude passe au rouge.
-- ---------------------------------------------------------------------------
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('urlaub_konto','gemischt','Le DROIT a conge reste (anspruch, uebertrag), le CONSOMME part (genommen, gebuchteAntraege) : global.js:513 a 520.','state:verwaltung')
on conflict (tabelle) do nothing;

-- ---------------------------------------------------------------------------
-- 4) TOUT LE RESTE EST DE LA SAISIE. Ce n'est pas un defaut de runtime : c'est
--    une photo prise a l'instant de cette migration, ligne par ligne, pour ne
--    pas retaper cent soixante noms. Apres elle, une table non classee fait
--    refuser le geste (section 5).
-- ---------------------------------------------------------------------------
insert into public.tabellen_klassen (tabelle, klasse, begruendung)
select c.relname, 'betrieb',
       'Saisie d''exploitation : sa clef source est videe par KOMPLETT_LEEREN ou par un champ des magasins MIXTES (src/modules/demo/global.js:233 a 530).'
  from pg_class c
  join pg_namespace ns on ns.oid = c.relnamespace
 where ns.nspname = 'public' and c.relkind in ('r','p') and not c.relispartition
   and not exists (select 1 from public.tabellen_klassen k where k.tabelle = c.relname)
on conflict (tabelle) do nothing;

-- L'ordre des clefs etrangeres, calcule une fois : les parents avant les
-- enfants pour reinserer, les enfants avant les parents pour supprimer.
with recursive kante as (
  -- 12.09.2026 : `relname` est un `name`, dont la collation est « C » ; la
  --  colonne `tabelle` du catalogue est un `text` en collation par defaut.
  --  Une requete RECURSIVE exige la MEME collation dans les deux termes, et
  --  refuse net sinon. On force la collation par defaut des deux cotes.
  select r.relname::text collate "default" as kind,
         f.relname::text collate "default" as eltern
    from pg_constraint c
    join pg_class r on r.oid = c.conrelid
    join pg_class f on f.oid = c.confrelid
    join pg_namespace n on n.oid = r.relnamespace
   where c.contype = 'f' and n.nspname = 'public' and c.conrelid <> c.confrelid
), tiefe(tabelle, d) as (
  select k.tabelle, 0 from public.tabellen_klassen k
   where not exists (select 1 from kante e where e.kind = k.tabelle)
  union all
  select e.kind, t.d + 1 from tiefe t join kante e on e.eltern = t.tabelle where t.d < 20
)
update public.tabellen_klassen k
   set ordnung = coalesce((select max(d) from tiefe t where t.tabelle = k.tabelle), 0);

-- ---------------------------------------------------------------------------
-- 5) CE QUE LES TABLES PORTENT ENCORE, MESURE, PAS DEVINE. Lecture seule.
--    'ohne_klasse' non vide veut dire : la maison ne sait pas, donc elle
--    refuse (voir la migration K3).
-- ---------------------------------------------------------------------------
create or replace function public.betriebsdaten_zaehlen()
returns jsonb
language plpgsql
stable
security definer set search_path = public, pg_temp
as $$
declare
  r record; n bigint; res jsonb := '{}'::jsonb; summe bigint := 0; fehlend text[];
begin
  select coalesce(array_agg(c.relname order by c.relname), '{}')
    into fehlend
    from pg_class c join pg_namespace ns on ns.oid = c.relnamespace
   where ns.nspname = 'public' and c.relkind in ('r','p') and not c.relispartition
     and not exists (select 1 from public.tabellen_klassen k where k.tabelle = c.relname);

  for r in select tabelle from public.tabellen_klassen
            where klasse in ('betrieb','gemischt') order by tabelle loop
    execute format('select count(*) from public.%I', r.tabelle) into n;
    if n > 0 then
      res := res || jsonb_build_object(r.tabelle, n);
      summe := summe + n;
    end if;
  end loop;

  return jsonb_build_object(
    'zeilen', summe,
    'tabellen', res,
    'ohne_klasse', to_jsonb(fehlend),
    'am', now());
end $$;

revoke all on function public.betriebsdaten_zaehlen() from public, anon;
grant execute on function public.betriebsdaten_zaehlen() to authenticated;
comment on function public.betriebsdaten_zaehlen() is
  'Ce que les tables de saisie portent encore, table par table. Lecture seule : elle ne prouve rien, elle mesure.';