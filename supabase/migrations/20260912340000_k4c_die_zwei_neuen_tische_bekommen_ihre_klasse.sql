-- ============================================================
--  LES DEUX TABLES NÉES APRÈS LE CATALOGUE REÇOIVENT LEUR CLASSE.
--  12.09.2026.
--
--  COMMENT ON L'A SU, et c'est le meilleur de l'affaire : le garde a parlé le
--  premier. La sortie d'usine refuse de s'exécuter tant qu'une seule table du
--  schéma n'est pas classée, et son refus la nomme. À peine posée, elle a
--  refusé, en désignant « divergenz_marken » et « sicherung_tabellen ».
--  Ce sont les deux tables que j'ai créées moi-même une heure plus tôt, après
--  que le catalogue eut été dressé. Le trou que ce garde existe pour empêcher
--  s'est donc rouvert dans l'heure, par ma main, et le garde l'a attrapé avant
--  qu'un seul clic ne l'exploite. C'est la démonstration que le travail neuf
--  ne peut pas se passer de lui.
--
--  LEUR CLASSE EST « system », et ce n'est pas un rangement de commodité.
--   · « sicherung_tabellen » porte les photographies des tables. Une sortie
--     d'usine prend sa photo AVANT de détruire ; si elle détruisait ensuite la
--     photo qu'elle vient de prendre, elle deviendrait irréversible dans le
--     geste même qui promet de l'être. C'est le filet, il ne se coupe pas.
--   · « divergenz_marken » retient qu'un geste n'a pas atteint le second étage.
--     Une marque effacée par le geste qu'elle surveille ne surveille rien.
--
--  LA RÈGLE QUI EN SORT, et qui vaut pour toute migration à venir : une table
--  neuve dit sa classe DANS la migration qui la crée, jamais après. Un banc de
--  complétude l'exigera désormais, pour que le prochain oubli ne dépende plus
--  de la chance d'un refus bien lu.
-- ============================================================

insert into public.tabellen_klassen (tabelle, klasse, begruendung)
values
  ('sicherung_tabellen', 'system',
   'Les photographies des tables. Une sortie d usine photographie AVANT de detruire ; detruire ensuite la photo rendrait irreversible le geste meme qui promet de l etre. C est le filet, il ne se coupe pas.'),
  ('divergenz_marken', 'system',
   'La memoire des gestes qui n ont pas atteint le second etage. Une marque effacee par le geste qu elle surveille ne surveille rien.')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung, geaendert_am = now();

-- ---------------------------------------------------------------------------
--  LA VÉRIFICATION EST DANS LA MIGRATION : plus aucune table sans classe, sinon
--  la sortie d'usine refusera encore et on ne saurait pas pourquoi.
-- ---------------------------------------------------------------------------
do $$
declare fehlend text[];
begin
  select coalesce(array_agg(c.relname order by c.relname), '{}') into fehlend
    from pg_class c join pg_namespace ns on ns.oid = c.relnamespace
   where ns.nspname = 'public' and c.relkind in ('r', 'p') and not c.relispartition
     and not exists (select 1 from public.tabellen_klassen k where k.tabelle = c.relname);
  if array_length(fehlend, 1) > 0 then
    raise exception 'il reste des tables sans classe: %', array_to_string(fehlend, ', ');
  end if;
end $$;
