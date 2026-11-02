-- ============================================================
--  UN CHANTIER EST SON NOM, PAS SON ADRESSE.
--  Wortlaut n°211 (« il ne doit plus avoir de probleme de collision »).
--  Defaut trouve et corrige le 12.09.2026, quelques heures apres la migration
--  qui l'a introduit.
--
--  CE QUI A ETE MESURE. La table des chantiers porte cinq lignes pour QUATRE
--  chantiers : « VT2609-B05 Darmstadt » y figure deux fois.
--      bst:vt2609-b05-darmstadt            <- fabriquee depuis le NOM
--      bst:bahnhofstra-e-10-64293-darmstadt <- fabriquee depuis l'ADRESSE
--  Deux lignes, un seul chantier, et trente-trois tables qui pointent vers
--  celle-ci sans savoir laquelle des deux est la bonne.
--
--  D'OU CELA VIENT. La reprise du plan (migration 20260912140000) fabrique la
--  clef d'un chantier ainsi : l'adresse du Kasten si elle est remplie, le
--  titre sinon. Or dans le plan, l'adresse est un champ FACULTATIF qu'on
--  remplit quand on l'a. Le meme chantier planifie sur deux semaines, une fois
--  avec son adresse et une fois sans, produit donc deux identites.
--
--  POURQUOI C'EST LE NOM QUI DECIDE, ET PAS L'ADRESSE. Toute la maison
--  identifie un chantier par son nom, et depuis toujours : la cascade de
--  suppression purge par nom (`hatBaustellenFeld`, src/lib/baustelleCascade.js),
--  le Leistungsnachweis le porte par nom, la documentation le nomme. Une
--  adresse, elle, change : un chantier ferroviaire se deplace le long de la
--  voie, et deux chantiers differents partagent la meme gare. L'adresse
--  DECRIT le chantier, elle ne l'IDENTIFIE pas.
--
--  CE QUE CETTE MIGRATION FAIT, dans cet ordre, parce que l'ordre compte.
--   ① Elle REFAIT la fonction de reprise pour qu'elle prenne le NOM d'abord et
--     l'adresse seulement en dernier recours.
--   ② Elle FUSIONNE les doublons deja poses : pour chaque nom porte par
--     plusieurs lignes, la plus ancienne survit, toutes les references des
--     autres sont repointees vers elle, puis les autres sont supprimees. Le
--     repointage se fait par le catalogue des clefs etrangeres, pas par une
--     liste ecrite a la main : trente-trois references aujourd'hui, et la
--     prochaine migration en ajoutera sans prevenir.
--   ③ Elle pose enfin la contrainte qui EMPECHE le retour du defaut. Sans
--     elle, la fusion serait un nettoyage, pas une correction : le meme
--     chemin reproduirait les memes doublons au prochain deversement.
-- ============================================================

-- ---------------------------------------------------------------------------
--  ① La reprise prend le nom d'abord.
-- ---------------------------------------------------------------------------
create or replace function public.baustelle_schluessel(p_titel text, p_adresse text)
returns text
language sql
immutable
as $$
  select 'bst:' || coalesce(
    nullif(public.plan_slug(coalesce(nullif(btrim(coalesce(p_titel, '')), ''),
                                     nullif(btrim(coalesce(p_adresse, '')), ''))), ''),
    'ohne-namen');
$$;

comment on function public.baustelle_schluessel(text, text) is
  'La clef d''un chantier vient de son NOM ; l''adresse ne sert que si le nom manque. L''inverse (12.09.2026) fabriquait deux chantiers pour un seul des que l''adresse etait remplie une fois et vide une autre.';

-- ---------------------------------------------------------------------------
--  ② La fusion des doublons deja poses.
--     Le repointage passe par le catalogue des clefs etrangeres : ecrire la
--     liste a la main la rendrait fausse a la prochaine migration.
-- ---------------------------------------------------------------------------
do $$
declare
  d record; k record; n_repointe int := 0; n_fusionne int := 0; n int;
begin
  for d in
    select name, min(created_at) as erste
      from public.baustellen
     where nullif(btrim(coalesce(name, '')), '') is not null
     group by name having count(*) > 1
  loop
    declare v_bleibt uuid; v_weg uuid[];
    begin
      select id into v_bleibt from public.baustellen
       where name = d.name order by created_at, id limit 1;
      select array_agg(id) into v_weg from public.baustellen
       where name = d.name and id <> v_bleibt;
      if v_weg is null then continue; end if;

      for k in
        select r.relname as tabelle, a.attname as spalte
          from pg_constraint c
          join pg_class r on r.oid = c.conrelid
          join pg_class f on f.oid = c.confrelid
          join pg_namespace ns on ns.oid = r.relnamespace
          join unnest(c.conkey) as ck(num) on true
          join pg_attribute a on a.attrelid = c.conrelid and a.attnum = ck.num
         where c.contype = 'f' and f.relname = 'baustellen' and ns.nspname = 'public'
           and r.relname <> 'baustellen'
      loop
        execute format('update public.%I set %I = $1 where %I = any($2)', k.tabelle, k.spalte, k.spalte)
          using v_bleibt, v_weg;
        get diagnostics n = row_count;
        n_repointe := n_repointe + n;
      end loop;

      delete from public.baustellen where id = any(v_weg);
      n_fusionne := n_fusionne + array_length(v_weg, 1);
      raise notice 'chantier « % » : % ligne(s) fusionnee(s)', d.name, array_length(v_weg, 1);
    end;
  end loop;
  raise notice 'fusion des chantiers : % ligne(s) supprimee(s), % reference(s) repointee(s)', n_fusionne, n_repointe;
end $$;

-- ---------------------------------------------------------------------------
--  ③ La contrainte qui empeche le retour du defaut.
--     Sans elle, la fusion serait un nettoyage et non une correction.
--     Elle ne porte que sur les chantiers VIVANTS : un chantier supprime garde
--     son nom, et deux chantiers du meme nom peuvent avoir existe a deux
--     epoques sans que ce soit une faute.
-- ---------------------------------------------------------------------------
do $$
begin
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'baustellen'
               and column_name = 'deleted_at') then
    execute 'create unique index if not exists baustellen_name_lebend_unique
               on public.baustellen (name) where deleted_at is null';
  else
    execute 'create unique index if not exists baustellen_name_unique
               on public.baustellen (name)';
  end if;
end $$;

-- ---------------------------------------------------------------------------
--  ④ LES LIGNES QUI SURVIVENT PRENNENT LA NOUVELLE IDENTITE.
--
--  Sans cette etape, la correction se retourne contre elle-meme : les lignes
--  fusionnees gardent leur ancienne clef, batie sur l'adresse, tandis que la
--  reprise corrigee en calcule une nouvelle, batie sur le nom. Le
--  « on conflict (source_key) » ne reconnait plus la ligne, la reprise tente
--  d'en inserer une seconde, et la contrainte du ③ la refuse : le deversement
--  s'arrete. Mesure faite : c'est exactement ce qui est arrive au premier
--  rejeu, sur « VT2609-B06 Nurnberg ».
--
--  Changer la clef est sans danger : les trente-trois references pointent vers
--  l'identifiant de la ligne, jamais vers cette clef. Elle ne sert qu'au pont
--  avec le magasin, et c'est ce pont-la qu'on redresse.
-- ---------------------------------------------------------------------------
update public.baustellen b
   set source_key = public.baustelle_schluessel(b.name, b.adresse),
       updated_at = now()
 where nullif(btrim(coalesce(b.name, '')), '') is not null
   and b.source_key is distinct from public.baustelle_schluessel(b.name, b.adresse)
   and not exists (
     select 1 from public.baustellen x
      where x.id <> b.id
        and x.source_key = public.baustelle_schluessel(b.name, b.adresse));
