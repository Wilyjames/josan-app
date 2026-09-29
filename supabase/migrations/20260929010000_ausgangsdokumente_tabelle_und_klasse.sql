-- ============================================================
--  LES DOCUMENTS QUI SORTENT DE LA MAISON REÇOIVENT LEUR TABLE ET LEUR CLASSE.
--  29.09.2026, fondation F4 du concept de professionnalisation (Wortlaut 219),
--  et clause 211 : chaque processus a sa table.
--
--  LE FAIT. Phrase cinq du diagnostic du 28.09 : « Les documents qui sortent de
--  la maison n'ont pas d'objet dans l'application. La Baustellen-Checkliste
--  porte 98 champs dont 67 sans source ; sur 38 fiches réelles, 0 case OK
--  cochée sur 1 102, 0 signature, 0 valeur IST, section B jamais remplie. Les
--  LNW n'ont ni objet, ni numéro, ni version, ni retour signé. »
--  `src/lib/dokument/objekt.js` donne cet objet : sept états, transitions
--  nommées, versions chaînées, couches de vérité F2 et liste « zu ergänzen ».
--  Son magasin KV est `state:dokumente`.
--
--  POURQUOI UNE CLÉ NEUVE, ET PAS UNE CLÉ EXISTANTE. Les deux magasins où le
--  document DOIT vivre ont été lus avant d'en ouvrir un troisième.
--  `state:baustellenfotos` porte des PHOTOS indexées par Kasten, sans version,
--  sans état, sans prédécesseur — et le Datencenter les rend sous la catégorie
--  « foto ». `state:datencenter` ne porte que des réglages : le centre est une
--  PROJECTION qui relit les sidecars des autres modules. `state:dokumentationen`
--  est le carnet de la chronique, qui ne part chez personne et ne revient pas
--  signé. Aucun des trois ne pouvait accueillir l'objet sans mentir sur ce
--  qu'il est. Les OCTETS, eux, n'ouvrent aucune clé neuve : le PDF tiré et la
--  pièce de retour déposée vont dans le magasin d'octets existant, `file:<id>`.
--
--  LA CLASSE EST « betrieb », ET LE BANC wache2 LE VÉRIFIE DES DEUX CÔTÉS.
--  `state:dokumente` entre dans `KOMPLETT_LEEREN` (modules/demo/global.js) :
--  une maison neuve ne doit citer aucune Checkliste ni aucun LNW d'avant
--  (clause 209). La garde ②① du banc refuse alors toute classe « referenz » ou
--  « system » pour la table née de cette clé, et la garde ②④ exige qu'une
--  migration NOMME la clé — c'est celle-ci. Le NUMÉRO du document ne vient pas
--  d'ici : c'est celui de l'AKTE, dont le compteur survit dans
--  `dokumentation_nummernkreise` (service « akte »).
--
--  LE NOM EST `ausgangsdokumente`, PAS `dokumente`. Les droits
--  `dokumente.select` / `dokumente.write` désignent déjà les pièces du dossier
--  d'un salarié (Verwaltung) : deux sens sous un mot, c'est le défaut qu'on
--  vient de corriger ailleurs. Un document SORTANT porte donc son propre nom,
--  celui-là même que les codes d'action du Verlauf emploient
--  (« ausgangsdokument_… »).
--
--  ADDITIVE : rien n'est déversé ici, `app_config.read_from` n'est pas touché,
--  l'application continue de lire le magasin KV.
-- ============================================================

create table if not exists public.ausgangsdokumente (
  id              text primary key,                        -- dok-<uid>
  wurzel          text not null,                           -- la racine de la chaîne de versions
  vorgaenger      text,                                    -- la version précédente, ou NULL pour la première
  version         integer not null default 1,
  modell_version  integer not null default 1,              -- la version du MODÈLE, pas du gabarit
  vorlage         text not null,                           -- JOS-QM-CL-BAU-001, LNW-FWD, …
  vorlage_version text,                                    -- la version du gabarit suivi, telle qu'imprimée
  akte            text,                                    -- le dossier de chantier (table akten)
  baustelle       text,                                    -- la clé du Kasten, « <wtag>|<bi> »
  sids            text[],                                  -- les Schichten couvertes (lib/schichtId.js)
  zeitraum        jsonb,                                   -- { von, bis, woche } ; jamais {} par défaut
  felder          jsonb,                                   -- { <nom>: { wert, schicht, herkunft } } ; NULL = jamais alimenté
  tabellen        jsonb,                                   -- les annexes par lignes ; NULL n'est pas []
  zu_ergaenzen    jsonb,                                   -- ce que la maison NE SAIT PAS, avec son motif
  zustand         text not null default 'Entwurf',
  erstellt_am     timestamptz,
  erstellt_von    text,
  geaendert_am    timestamptz,
  ausgabe         jsonb,                                   -- le dernier tirage : { dateiId, name, am, von, seiten, ueberlaeufe }
  rueckgabe       jsonb,                                   -- la pièce signée déposée : { dateiId, name, woche, version, am, von }
  verlauf         jsonb not null default '[]'::jsonb,      -- les transitions, avec leur motif
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  -- LES SEPT ÉTATS, ET EUX SEULS. La même liste que DOKUMENT_ZUSTAENDE
  -- (src/lib/dokument/objekt.js) : un état inventé côté base serait un état
  -- que l'application ne sait pas lire.
  constraint ausgangsdokumente_zustand check (zustand in
    ('Entwurf', 'zu ergänzen', 'gesendet', 'zurück erhalten',
     'unterschrieben', 'abgelehnt', 'archiviert')),
  constraint ausgangsdokumente_version_positiv check (version >= 1)
);
create index if not exists ausgangsdokumente_wurzel_idx on public.ausgangsdokumente (wurzel, version);
create index if not exists ausgangsdokumente_akte_idx on public.ausgangsdokumente (akte);
create index if not exists ausgangsdokumente_baustelle_idx on public.ausgangsdokumente (baustelle);
comment on table public.ausgangsdokumente is
  'Un document sortant par ligne (F4, Wortlaut 219) : Checkliste, Baustellenkontrolle, LNW. Copie par ligne du magasin state:dokumente. Les octets du PDF et de la piece de retour restent dans le magasin file:<id>.';

alter table public.ausgangsdokumente enable row level security;

-- Les droits sont ceux du Postfach, où le document vit : `dateien.select` pour
-- lire, `dateien.write` pour écrire — exactement la matrice que
-- `lib/dokument/ablage.js` consulte par `torWache("dateien")`. Aucune seconde
-- matrice n'est ouverte pour ce magasin.
drop policy if exists ausgangsdokumente_select on public.ausgangsdokumente;
create policy ausgangsdokumente_select on public.ausgangsdokumente for select to authenticated
  using ((select public.authorize('dateien.select')));
drop policy if exists ausgangsdokumente_schreiben on public.ausgangsdokumente;
create policy ausgangsdokumente_schreiben on public.ausgangsdokumente for all to authenticated
  using ((select public.authorize('dateien.write')))
  with check ((select public.authorize('dateien.write')));

-- La classe, et la clé KV dont la table est la copie.
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('ausgangsdokumente', 'betrieb',
  'F4 du concept du 28.09.2026 (Wortlaut 219). Un document qui sort de la maison est de la SAISIE : il part a la '
  'sortie d usine et entre dans la sauvegarde. Son NUMERO, lui, est celui de l AKTE, dont le compteur survit dans '
  'dokumentation_nummernkreise (service akte) : un numero deja parti sur une Checkliste ou un LNW ne doit jamais '
  'etre reemis. Les octets du PDF et de la piece de retour restent dans le magasin file:<id>, deja indexe.',
  'state:dokumente')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

-- ---------------------------------------------------------------------------
--  LA VÉRIFICATION EST DANS LA MIGRATION : la table existe, sa classe est posée,
--  la contrainte d'état refuse un état hors des sept, et aucune table du schéma
--  public ne reste sans classe.
-- ---------------------------------------------------------------------------
do $$
declare n int; fehlend text[];
begin
  select count(*) into n from public.tabellen_klassen
   where tabelle = 'ausgangsdokumente' and klasse = 'betrieb' and quelle_key = 'state:dokumente';
  if n <> 1 then
    raise exception 'ausgangsdokumente devait recevoir la classe betrieb avec la source state:dokumente, % ligne(s)', n;
  end if;

  -- Un état inventé doit être REFUSÉ, et on le prouve en essayant.
  begin
    insert into public.ausgangsdokumente (id, wurzel, vorlage, zustand)
    values ('probe-zustand', 'probe-zustand', 'probe', 'erledigt');
    raise exception 'la contrainte d etat a laisse passer un etat hors des sept';
  exception when check_violation then
    null;  -- attendu
  end;

  select coalesce(array_agg(c.relname order by c.relname), '{}') into fehlend
    from pg_class c join pg_namespace ns on ns.oid = c.relnamespace
   where ns.nspname = 'public' and c.relkind in ('r', 'p') and not c.relispartition
     and not exists (select 1 from public.tabellen_klassen k where k.tabelle = c.relname);
  if array_length(fehlend, 1) > 0 then
    raise exception 'il reste des tables sans classe: %', array_to_string(fehlend, ', ');
  end if;
end $$;
