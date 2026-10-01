-- ============================================================
--  LE REGISTRE DES DOCUMENTS REÇOIT SES DEUX TABLES ET LEUR CLASSE.
--  01.10.2026, phase K1 du concept Datencenter (clause 267, version 3, §12 et
--  §13), et clause 211 : chaque processus a sa table.
--
--  CETTE MIGRATION N'A ÉTÉ APPLIQUÉE SUR AUCUN MONDE. Elle est livrée comme
--  FICHIER : le staging d'abord, puis la production par Wilfrid, lui seul
--  (règle de la maison ; la mission K1 l'écrit mot pour mot). Elle est
--  ADDITIVE : rien n'est déversé ici, `app_config.read_from` n'est pas touché,
--  l'application continue de lire les magasins KV.
--
--  ============================================================
--  LE FAIT QUE K1 CORRIGE (concept §3). Aujourd'hui le Datencenter ne possède
--  aucun document : il relit quinze magasins et en tire une liste. Trois
--  défauts mesurés en découlent. C1 : rattacher un LN à quatre Kästen écrit
--  QUATRE fiches LN avec le même fichier, et la Prüfung annonce ensuite
--  « identisch » un doublon que la maison a fabriqué. C5 : l'identité suit la
--  POSITION (`<wtag>|<bi>`), de sorte qu'une duplication de Kasten fait glisser
--  les LN, les photos et les factures d'un cran. C7 : personne ne peut dire qui
--  se sert d'une pièce ni ce qu'elle prouve.
--
--  Le registre inverse la propriété : UN document, N Zeiger. Le document porte
--  son identité, ses versions, ses fichiers et leur empreinte ; le Zeiger dit
--  qu'un document concerne un objet, ET DANS QUEL SENS (`rolle`) — « un lien
--  générique ne suffit pas à établir une preuve ».
--
--  ============================================================
--  POURQUOI DEUX TABLES, ET POURQUOI CES NOMS.
--  Deux tables parce que les Zeiger changent bien plus souvent que les fiches :
--  en KV, une valeur unique est réécrite ENTIÈRE à chaque écriture et passe par
--  une seule file, « de sorte qu'un dépôt de photo attendrait derrière une
--  signature de LN » (§13). Deux magasins, deux files, une autorité par clé.
--
--  Le nom n'est PAS `dokumente` : les droits `dokumente.select` et
--  `dokumente.write` désignent déjà les pièces du dossier d'un salarié
--  (Verwaltung), et `ausgangsdokumente` porte les documents qui sortent de la
--  maison. Deux sens sous un mot est le défaut qu'on a corrigé le 29.09 : le
--  registre porte donc son propre nom, celui que le concept §12 recommande.
--
--  ============================================================
--  LES IDENTITÉS SE CALCULENT, ELLES NE SE TIRENT PAS AU SORT
--  (`src/lib/dokument/register.js`, `registerWurzel`). Une pièce déjà nommée
--  garde sa racine (un Ausgangsdokument entre au registre PAR SA `wurzel`,
--  « sans réémission ») ; un papier porté par plusieurs Kästen prend l'identité
--  de son FICHIER (`dr:datei:<dateiId>`, le remède de C1) ; toute autre pièce
--  prend celle de son identifiant historique (`dr:q:<quelleId>`). C'est ce qui
--  rend le semis rejouable : le même centre rend deux fois la même racine, et
--  un semis interrompu ne produit pas de doublon au deuxième passage (leçon de
--  l'import Excel du 16.09 : un échec partiel ne s'annonce pas comme une
--  production intacte).
--
--  LA CLASSE EST « betrieb » pour les deux : le registre est de la SAISIE. Il
--  part à la sortie d'usine (`KOMPLETT_LEEREN`, modules/demo/global.js) et
--  entre dans la sauvegarde (`STATE_KEYS`, lib/backup.js) — une maison neuve
--  ne doit citer aucune pièce d'avant ni aucun Zeiger d'avant (clause 209).
--  Aucun compteur ne vit dans ces clés, puisque les identités se calculent.
--
--  LES OCTETS N'OUVRENT AUCUNE CLÉ NEUVE : ils restent dans le magasin
--  existant `file:<id>`, déjà indexé pour la sauvegarde. Le registre ne porte
--  que des FICHES, jamais un data-URL ; il en porte en revanche l'EMPREINTE
--  (SHA-256 des octets, `lib/dokument/empreinte.js`, défaut C6), celle qui
--  permet au Nachweis-Paket de dire « cette pièce est inchangée depuis son
--  dépôt » au lieu de « c'est le même identifiant ».
-- ============================================================

-- ------------------------------------------------------------
--  ① LES FICHES
-- ------------------------------------------------------------
create table if not exists public.dokumentregister (
  wurzel               text primary key,                   -- dr:datei:<id>, dr:q:<quelleId>, ou la wurzel d'un Ausgangsdokument
  modell_version       integer not null default 1,         -- la version du MODÈLE du registre
  kategorie            text,                               -- la catégorie d'ORIGINE (une des quinze) ; NULL = inconnue
  typ                  text,                               -- le type du registre de la Verwaltung, quand il est connu
  richtung             text not null default 'eingang',    -- pièce entrante ou document sortant
  name                 text,                               -- le nom de la pièce ; la couche d'AFFICHAGE reste dans state:datencenter
  verantwortlich       text,                               -- l'autorité métier, quand le métier l'a nommée ; NULL reste NULL
  versionen            jsonb not null default '[]'::jsonb, -- [{ versionId, version, vorgaenger, dateien[], leistung, eingangAm, gueltig, zustand }]
  aktuelle_version_id  text,                               -- la version qui fait foi aujourd'hui
  herkunft             jsonb not null default '{}'::jsonb, -- { modul, quelleIds[], view, quelleVerloren } : les anciens liens restent résolus
  zustand              jsonb not null default '{}'::jsonb, -- { bearbeitung, notiz, objekt, jeQuelle }
  erstellt_am          timestamptz,
  erstellt_von         text,
  geaendert_am         timestamptz,
  skelett              boolean not null default false,     -- effacement Art. 17 : la fiche reste, son contenu part
  geloescht            boolean not null default false,     -- la corbeille de l'affichage, qui ne touche pas au métier
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),
  -- DEUX SENS, ET EUX SEULS : la même liste que le modèle (register.js).
  constraint dokumentregister_richtung check (richtung in ('eingang', 'ausgang')),
  -- LE TRAITEMENT D'UNE PIÈCE, repris tel quel de state:dateien_status.
  -- `uneinheitlich` n'est pas un état saisi : c'est ce que dit une réunion de
  -- fiches qui ne s'accordent pas (défaut C1), et il doit pouvoir s'écrire.
  constraint dokumentregister_bearbeitung check (
    zustand->>'bearbeitung' is null
    or zustand->>'bearbeitung' in ('neu', 'in_bearbeitung', 'bearbeitet', 'archiviert', 'uneinheitlich')),
  -- `versionen` est une LISTE, `herkunft` et `zustand` des OBJETS : une forme
  -- inattendue côté base serait une forme que l'application ne sait pas lire.
  constraint dokumentregister_versionen_liste check (jsonb_typeof(versionen) = 'array'),
  constraint dokumentregister_herkunft_objekt check (jsonb_typeof(herkunft) = 'object'),
  constraint dokumentregister_zustand_objekt check (jsonb_typeof(zustand) = 'object')
);
create index if not exists dokumentregister_kategorie_idx on public.dokumentregister (kategorie);
create index if not exists dokumentregister_modul_idx on public.dokumentregister ((herkunft->>'modul'));
-- Les anciens liens se résolvent par l'identifiant historique : l'index le dit
-- (GIN sur la liste des quelleIds), sans quoi le semis relirait toute la table
-- à chaque pièce.
create index if not exists dokumentregister_quellen_idx on public.dokumentregister using gin ((herkunft->'quelleIds'));
comment on table public.dokumentregister is
  'K1 (clause 267) : une FICHE par document, son identite, ses versions et ses fichiers avec leur empreinte. Copie par ligne du magasin state:dokumentregister. Les octets restent dans le magasin file:<id>. La couche d affichage (nom choisi, categorie choisie, corbeille) reste dans state:datencenter.';

-- ------------------------------------------------------------
--  ② LES ZEIGER
-- ------------------------------------------------------------
create table if not exists public.dokumentregister_zeiger (
  id              text primary key,                        -- <wurzel>><art>:<id>><rolle> : calculé, donc rejouable
  wurzel          text not null,                           -- le document visé (table dokumentregister)
  ziel_art        text not null,                           -- person, fahrzeug, unterkunft, akte, schicht, kasten, rechnung, beleg, antrag, dokument
  ziel_id         text not null,                           -- l'identifiant PERSISTANT de l'objet (un sid, une A-Nummer, un id de Stammdaten)
  rolle           text not null,                           -- ce que le lien AFFIRME
  version         text not null default 'aktuell',         -- 'aktuell', ou l'identifiant exact d'une version pour une signature ou un audit
  zeitraum        jsonb,                                   -- { von, bis } ; jamais déduit du jour de dépôt
  sids            text[],                                  -- les Schichten couvertes (lib/schichtId.js)
  gesetzt_von     text,
  gesetzt_am      timestamptz,
  bestaetigt      boolean not null default false,          -- une PROPOSITION non confirmée ne compte jamais dans une couverture
  herkunft        text,                                    -- quelle (fait déjà saisi), hand (posé par un humain), vorschlag (proposé par l'app)
  stand           text,                                    -- l'état de la fiche d'origine pour CET usage
  geschlossen_am  timestamptz,                             -- un retrait CLÔT le lien, il ne l'efface pas
  geschlossen_von text,
  grund           text,                                    -- et il exige son motif
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  -- LES SIX SENS, ET EUX SEULS (concept §5.1, et la liste du modèle).
  constraint dokumentregister_zeiger_rolle check (rolle in
    ('betrifft', 'weistNach', 'decktSchichten', 'rueckgabeVon', 'anlageZu', 'ersetzt')),
  -- LES DIX NATURES D'OBJET, ET ELLES SEULES. `kasten` n'est qu'un repère de
  -- compatibilité (défaut C5) : il se résout vers ses sids quand la semaine est
  -- connue, et il n'identifie rien à lui seul.
  constraint dokumentregister_zeiger_ziel_art check (ziel_art in
    ('person', 'fahrzeug', 'unterkunft', 'akte', 'schicht', 'kasten', 'rechnung', 'beleg', 'antrag', 'dokument')),
  constraint dokumentregister_zeiger_herkunft check (herkunft is null or herkunft in ('quelle', 'hand', 'vorschlag')),
  -- UN LIEN CLOS DIT POURQUOI. La porte le refuse déjà sans motif ; la base le
  -- refuse aussi, pour qu'aucun autre écrivain ne puisse clore en silence.
  constraint dokumentregister_zeiger_grund_wenn_geschlossen check (geschlossen_am is null or grund is not null),
  constraint dokumentregister_zeiger_wurzel_fk foreign key (wurzel)
    references public.dokumentregister (wurzel) on delete cascade
);
create index if not exists dokumentregister_zeiger_wurzel_idx on public.dokumentregister_zeiger (wurzel);
-- « Quels documents pour cette personne, ce Kasten, cette semaine ? » est LA
-- question du registre (concept §5.1) : elle a son index.
create index if not exists dokumentregister_zeiger_ziel_idx on public.dokumentregister_zeiger (ziel_art, ziel_id);
create index if not exists dokumentregister_zeiger_offen_idx on public.dokumentregister_zeiger (ziel_art, ziel_id) where geschlossen_am is null;
comment on table public.dokumentregister_zeiger is
  'K1 (clause 267) : un ZEIGER par ligne. Il dit qu un document concerne un objet et DANS QUEL SENS (rolle). Copie par ligne du magasin state:dokumentregister_zeiger. Une proposition non confirmee (bestaetigt = false) ne compte jamais dans une couverture ; un retrait clot le lien avec son motif, il ne l efface pas.';

-- ------------------------------------------------------------
--  ③ LES DROITS : CEUX DE LA MATRICE EXISTANTE, sans en inventer une seconde.
--  Le domaine est `dateien` (« Dateien & Postfach »), celui du Postfach et du
--  Datencenter où les pièces vivent déjà, et celui que
--  `datencenter/registerRepository.js` consulte par `torWache("dateien")`.
--  Un Zeiger n'élargit aucun droit : voir un Kasten ne donne pas accès à
--  l'arrêt maladie qui y serait lié (concept §7).
-- ------------------------------------------------------------
alter table public.dokumentregister enable row level security;
alter table public.dokumentregister_zeiger enable row level security;

drop policy if exists dokumentregister_select on public.dokumentregister;
create policy dokumentregister_select on public.dokumentregister for select to authenticated
  using ((select public.authorize('dateien.select')));
drop policy if exists dokumentregister_schreiben on public.dokumentregister;
create policy dokumentregister_schreiben on public.dokumentregister for all to authenticated
  using ((select public.authorize('dateien.write')))
  with check ((select public.authorize('dateien.write')));

drop policy if exists dokumentregister_zeiger_select on public.dokumentregister_zeiger;
create policy dokumentregister_zeiger_select on public.dokumentregister_zeiger for select to authenticated
  using ((select public.authorize('dateien.select')));
drop policy if exists dokumentregister_zeiger_schreiben on public.dokumentregister_zeiger;
create policy dokumentregister_zeiger_schreiben on public.dokumentregister_zeiger for all to authenticated
  using ((select public.authorize('dateien.write')))
  with check ((select public.authorize('dateien.write')));

-- ------------------------------------------------------------
--  ④ LA CLASSE, ET LA CLÉ KV DONT CHAQUE TABLE EST LA COPIE.
-- ------------------------------------------------------------
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values
  ('dokumentregister', 'betrieb',
   'K1 du concept Datencenter (clause 267). Une fiche du registre est l identite d une piece DEPOSEE : c est de la '
   'saisie. Elle part a la sortie d usine (clause 209 : une maison neuve ne cite aucune piece d avant) et entre dans '
   'la sauvegarde. Les octets restent dans le magasin file:<id>, deja indexe ; la couche d affichage reste dans '
   'state:datencenter. Aucun compteur ne vit ici : les identites se CALCULENT (registerWurzel), donc le semis est '
   'rejouable sans doublon.',
   'state:dokumentregister'),
  ('dokumentregister_zeiger', 'betrieb',
   'K1 du concept Datencenter (clause 267). Un Zeiger est un rattachement SAISI (ou propose puis confirme) : meme '
   'classe que la fiche qu il vise. Il part a la sortie d usine avec elle, et il entre dans la sauvegarde parce qu un '
   'lien clos porte son motif et son auteur : perdre les Zeiger, ce serait garder les pieces et perdre ce qu elles '
   'prouvent et pour qui.',
   'state:dokumentregister_zeiger')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

-- ---------------------------------------------------------------------------
--  LA VÉRIFICATION EST DANS LA MIGRATION : les deux tables existent, leurs
--  classes sont posées, les contraintes refusent ce que le modèle refuse, et
--  aucune table du schéma public ne reste sans classe.
-- ---------------------------------------------------------------------------
do $$
declare n int; fehlend text[];
begin
  select count(*) into n from public.tabellen_klassen
   where tabelle in ('dokumentregister', 'dokumentregister_zeiger')
     and klasse = 'betrieb'
     and quelle_key in ('state:dokumentregister', 'state:dokumentregister_zeiger');
  if n <> 2 then
    raise exception 'les deux tables du registre devaient recevoir la classe betrieb avec leur source KV, % ligne(s)', n;
  end if;

  -- La fiche d'épreuve, pour mesurer les refus. Elle est retirée à la fin.
  insert into public.dokumentregister (wurzel, kategorie, richtung)
  values ('dr:probe:k1', 'ln', 'eingang');

  -- UN SENS INVENTÉ DOIT ÊTRE REFUSÉ, et on le prouve en essayant.
  begin
    insert into public.dokumentregister_zeiger (id, wurzel, ziel_art, ziel_id, rolle)
    values ('probe-rolle', 'dr:probe:k1', 'kasten', 'MUSTER|0', 'gehoert_zu');
    raise exception 'la contrainte de sens a laisse passer une rolle hors des six';
  exception when check_violation then
    null;  -- attendu
  end;

  -- UNE NATURE D'OBJET INVENTÉE AUSSI.
  begin
    insert into public.dokumentregister_zeiger (id, wurzel, ziel_art, ziel_id, rolle)
    values ('probe-art', 'dr:probe:k1', 'baustelle', 'MUSTER|0', 'betrifft');
    raise exception 'la contrainte de nature d objet a laisse passer une ziel_art hors des dix';
  exception when check_violation then
    null;  -- attendu
  end;

  -- UN LIEN CLOS SANS MOTIF EST REFUSÉ : un refus exige son motif, à l'écran
  -- comme en base.
  begin
    insert into public.dokumentregister_zeiger (id, wurzel, ziel_art, ziel_id, rolle, geschlossen_am)
    values ('probe-grund', 'dr:probe:k1', 'kasten', 'MUSTER|0', 'betrifft', now());
    raise exception 'un Zeiger a pu etre clos sans motif';
  exception when check_violation then
    null;  -- attendu
  end;

  -- UN ZEIGER VERS UNE FICHE ABSENTE EST REFUSÉ : un lien vers rien n'est pas
  -- un lien.
  begin
    insert into public.dokumentregister_zeiger (id, wurzel, ziel_art, ziel_id, rolle)
    values ('probe-fk', 'dr:probe:nirgends', 'kasten', 'MUSTER|0', 'betrifft');
    raise exception 'un Zeiger a pu viser une fiche absente';
  exception when foreign_key_violation then
    null;  -- attendu
  end;

  -- UN TRAITEMENT INVENTÉ EST REFUSÉ, et « uneinheitlich » PASSE.
  begin
    update public.dokumentregister set zustand = '{"bearbeitung":"erledigt"}'::jsonb where wurzel = 'dr:probe:k1';
    raise exception 'la contrainte de traitement a laisse passer un etat hors des cinq';
  exception when check_violation then
    null;  -- attendu
  end;
  update public.dokumentregister set zustand = '{"bearbeitung":"uneinheitlich"}'::jsonb where wurzel = 'dr:probe:k1';

  -- Un Zeiger juste, lui, ENTRE — sans quoi la table ne servirait à rien.
  insert into public.dokumentregister_zeiger (id, wurzel, ziel_art, ziel_id, rolle, bestaetigt, herkunft)
  values ('dr:probe:k1>kasten:MUSTER|0>decktSchichten', 'dr:probe:k1', 'kasten', 'MUSTER|0', 'decktSchichten', true, 'quelle');
  select count(*) into n from public.dokumentregister_zeiger where wurzel = 'dr:probe:k1';
  if n <> 1 then raise exception 'le Zeiger juste n a pas pu entrer (% ligne(s))', n; end if;

  -- La fiche d'épreuve part, et son Zeiger avec elle (on le vérifie).
  delete from public.dokumentregister where wurzel = 'dr:probe:k1';
  select count(*) into n from public.dokumentregister_zeiger where wurzel = 'dr:probe:k1';
  if n <> 0 then raise exception 'le Zeiger de la fiche retiree est reste (% ligne(s))', n; end if;

  select coalesce(array_agg(c.relname order by c.relname), '{}') into fehlend
    from pg_class c join pg_namespace ns on ns.oid = c.relnamespace
   where ns.nspname = 'public' and c.relkind in ('r', 'p') and not c.relispartition
     and not exists (select 1 from public.tabellen_klassen k where k.tabelle = c.relname);
  if array_length(fehlend, 1) > 0 then
    raise exception 'il reste des tables sans classe: %', array_to_string(fehlend, ', ');
  end if;
end $$;
