-- ============================================================
--  LA SUPPRESSION D'UN CHANTIER ATTEINT LE SECOND ÉTAGE.
--  Wortlaut 40 : « suppression manuelle = TOUT est exclu ».
--  12.09.2026.
--
--  CE QUE LA CASCADE PROMET, dans la boîte de dialogue que l'homme lit avant de
--  cliquer : « Material/QR, Rückgaben, LN, Dateien, Zuordnungen,
--  Benachrichtigungen ». Elle tient cette promesse DANS LE MAGASIN, et nulle
--  part ailleurs : tout son travail passe par une seule porte d'écriture, qui
--  n'atteint qu'une table, celle du magasin.
--
--  CE QUI RESTAIT DEBOUT, mesuré sur la base de test : trente-trois colonnes
--  pointent vers un chantier par son identifiant, et vingt-six autres le
--  portent par son NOM en texte libre. Un patron supprimait un chantier, lisait
--  le message de réussite, voyait l'écran se vider parce que l'app lit le
--  magasin, et le chantier survivait nominativement dans les tables. Le jour de
--  la bascule, le statisticien aurait rouvert la répartition des coûts et
--  retrouvé des lignes imputées à un chantier supprimé six mois plus tôt.
--
--  POURQUOI IL N'EXISTE AUCUN CHEMIN SERVEUR AUJOURD'HUI. Sur les trente-trois
--  clefs étrangères, vingt et une mettent le lien à nul, cinq cascadent, et
--  SEPT REFUSENT la suppression tant qu'un enfant existe. Un simple
--  « delete from baustellen » est donc refusé par PostgreSQL lui-même dès que
--  le chantier a servi. Il faut vider les enfants d'abord, et dans le bon ordre.
--
--  CE QUE CETTE FONCTION FAIT, et ce qu'elle refuse de faire.
--   · Elle travaille par CLEF, jamais par libellé, partout où une clef existe.
--     C'est le point le plus facile à rendre trop large : une suppression par
--     nom attrape les homonymes, et un chantier supprimé par erreur ne revient
--     que par une photographie. La règle du nom unique posée le même jour
--     (migration 20260912300000) rend le nom sûr pour les chantiers VIVANTS ;
--     la fonction s'en sert pour RÉSOUDRE le nom en identifiant, une fois, au
--     début, et refuse si le nom en désigne zéro ou plusieurs.
--   · Elle ne touche QUE les tables de saisie. Une table de référence qui
--     pointe vers le chantier voit son lien mis à nul par PostgreSQL, ce qui
--     est le comportement voulu : le paramétrage survit au chantier.
--   · Elle descend des enfants vers le parent, en suivant la profondeur que le
--     catalogue des classes a calculée. Écrire cet ordre à la main le rendrait
--     faux à la prochaine migration.
--   · MODE À BLANC PAR DÉFAUT. Elle compte sans rien détruire tant qu'on ne lui
--     demande pas explicitement le contraire. Un geste destructeur dont le mode
--     par défaut détruit est un accident qui attend son heure.
-- ============================================================

create or replace function public.baustelle_tabellen_loeschen(
  p_baustelle text, p_lauf_id uuid default null, p_trocken boolean default true)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_id uuid; v_n int; k record; n_tot bigint := 0; details jsonb := '{}'::jsonb; n int;
begin
  if not (select public.authorize('config.write')) then
    raise exception 'Diese Rolle darf keine Baustelle loeschen' using errcode = '42501';
  end if;
  if nullif(btrim(coalesce(p_baustelle, '')), '') is null then
    raise exception 'Baustellenname ist Pflicht' using errcode = '23514';
  end if;

  -- ① LE NOM SE RÉSOUT EN IDENTIFIANT, UNE FOIS, ET LE REFUS EST NOMMÉ.
  --    Zéro chantier de ce nom : il n'y a rien à faire, et le dire vaut mieux
  --    que de laisser croire qu'on a agi. Plusieurs : on ne devine pas lequel.
  select count(*) into v_n from public.baustellen
   where name = btrim(p_baustelle)
     and (not exists (select 1 from information_schema.columns
                       where table_schema = 'public' and table_name = 'baustellen'
                         and column_name = 'deleted_at') or deleted_at is null);
  if v_n = 0 then
    return jsonb_build_object('gefunden', 0, 'baustelle', btrim(p_baustelle),
                              'hinweis', 'keine lebende Baustelle dieses Namens');
  end if;
  if v_n > 1 then
    raise exception 'Mehrere lebende Baustellen heissen «%», keine Loeschung ohne Eindeutigkeit',
      btrim(p_baustelle) using errcode = '23514';
  end if;
  select id into v_id from public.baustellen where name = btrim(p_baustelle) limit 1;

  -- ② LES ENFANTS, DES PLUS PROFONDS VERS LES PLUS PROCHES. La profondeur vient
  --    du catalogue, pas d'une liste écrite à la main.
  for k in
    select r.relname as tabelle, a.attname as spalte,
           coalesce((select kl.ordnung from public.tabellen_klassen kl where kl.tabelle = r.relname), 0) as tiefe
      from pg_constraint c
      join pg_class r on r.oid = c.conrelid
      join pg_class f on f.oid = c.confrelid
      join pg_namespace ns on ns.oid = r.relnamespace
      join unnest(c.conkey) as ck(num) on true
      join pg_attribute a on a.attrelid = c.conrelid and a.attnum = ck.num
     where c.contype = 'f' and f.relname = 'baustellen' and ns.nspname = 'public'
       and r.relname <> 'baustellen'
       and exists (select 1 from public.tabellen_klassen kl
                    where kl.tabelle = r.relname and kl.klasse in ('betrieb', 'gemischt'))
     order by 3 desc, 1
  loop
    if p_trocken then
      execute format('select count(*)::int from public.%I where %I = $1', k.tabelle, k.spalte)
        into n using v_id;
    else
      execute format('delete from public.%I where %I = $1', k.tabelle, k.spalte) using v_id;
      get diagnostics n = row_count;
    end if;
    if n > 0 then
      details := details || jsonb_build_object(k.tabelle || '.' || k.spalte, n);
      n_tot := n_tot + n;
    end if;
  end loop;

  -- ③ LÀ OÙ LA MAISON N'A QUE LE NOM. Ces colonnes ne portent aucun lien :
  --    personne ne les nettoiera à notre place, et c'est là que le chantier
  --    survivait nominativement.
  for k in
    select c.table_name as tabelle, c.column_name as spalte
      from information_schema.columns c
     where c.table_schema = 'public' and c.data_type = 'text'
       and (c.column_name in ('baustelle', 'baustelle_name', 'baustelle_text', 'bauvorhaben')
            or c.column_name = 'nach_baustelle' or c.column_name = 'von_baustelle')
       and exists (select 1 from public.tabellen_klassen kl
                    where kl.tabelle = c.table_name and kl.klasse in ('betrieb', 'gemischt'))
       and c.table_name <> 'baustellen_loeschungen'
     order by 1, 2
  loop
    if p_trocken then
      execute format('select count(*)::int from public.%I where %I = $1', k.tabelle, k.spalte)
        into n using btrim(p_baustelle);
    else
      execute format('delete from public.%I where %I = $1', k.tabelle, k.spalte) using btrim(p_baustelle);
      get diagnostics n = row_count;
    end if;
    if n > 0 then
      details := details || jsonb_build_object(k.tabelle || '.' || k.spalte, n);
      n_tot := n_tot + n;
    end if;
  end loop;

  if p_trocken then
    return jsonb_build_object('simulation', true, 'baustelle', btrim(p_baustelle),
                              'baustelle_id', v_id, 'zeilen', n_tot, 'details', details);
  end if;

  -- ④ LE CHANTIER LUI-MÊME, en dernier. Les sept clefs qui refusaient la
  --    suppression n'ont plus d'enfant à protéger.
  delete from public.baustellen where id = v_id;

  -- ⑤ LA TRACE. Une suppression sans trace est indiscernable d'une donnée qui
  --    n'a jamais existé.
  if p_lauf_id is not null then
    insert into public.baustellen_loeschungen (lauf_id, baustelle_name, baustelle_id, am)
    values (p_lauf_id, btrim(p_baustelle), v_id, now());
  end if;

  return jsonb_build_object('simulation', false, 'baustelle', btrim(p_baustelle),
                            'baustelle_id', v_id, 'zeilen', n_tot, 'details', details);
end $$;

revoke all on function public.baustelle_tabellen_loeschen(text, uuid, boolean) from public, anon;
grant execute on function public.baustelle_tabellen_loeschen(text, uuid, boolean) to authenticated, service_role;

comment on function public.baustelle_tabellen_loeschen(text, uuid, boolean) is
  'La cascade d une Baustelle, appliquee aux tables. Travaille par clef partout ou une clef existe, par nom seulement la ou la maison n a que le nom. Mode a blanc par defaut. Refuse si le nom designe zero ou plusieurs chantiers vivants.';
