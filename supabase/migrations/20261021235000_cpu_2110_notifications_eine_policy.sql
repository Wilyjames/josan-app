-- ============================================================
--  21.10.2026, 23:50 : LE CPU DE LA PRODUCTION, SUITE. LA LISTE DES CLOCHES
--  CESSE D'APPELER SA FONCTION DE DROITS UNE FOIS PAR LIGNE.
--
--  LA MESURE. En production, sur les 125 h relevées jusqu'au 21.10 au soir,
--  la liste des `notifications` tenait 7,6 % du temps compté : 168 035 appels
--  à 30,56 ms. Au staging, même forme : 39 907 appels à 114,01 ms, 20,3 % du
--  temps compté, troisième poste.
--
--  CE QU'ON CROYAIT, ET QUI EST FAUX. On a d'abord écrit que les deux policies
--  SELECT permissives, OU-ées, empêchaient l'index
--  `notifications_empfaenger_idx (empfaenger_id, created_at desc)` de servir
--  le `order by created_at desc limit`. L'EXPLAIN dit le contraire :
--  AVANT comme APRÈS, le plan est un `Index Scan using
--  notifications_empfaenger_idx` suivi d'un `Incremental Sort`. L'index sert.
--  Ce n'était pas lui.
--
--  LA CAUSE, LUE DANS LE PLAN. Le OU des deux policies devient un seul filtre,
--  et sa PREMIÈRE branche est
--      (an is not null) and (an = any (eigene_meldungs_kanaele()))
--  `eigene_meldungs_kanaele()` est STABLE SECURITY DEFINER, mais PostgreSQL
--  n'évalue une fonction STABLE une seule fois que lorsqu'elle est enveloppée
--  dans un sous-select (InitPlan) : nue dans un filtre, elle est appelée UNE
--  FOIS PAR LIGNE. Et comme elle est la première branche du OU, elle est
--  appelée même pour les lignes qui appartiennent déjà au lecteur. Deux cent
--  vingt-sept lignes lues = deux cent vingt-sept jointures profiles ⨝
--  mitarbeiter. Le voisin de la même policy, `empfaenger_id = (select
--  auth.uid())`, est enveloppé, lui, et ne coûte rien : il apparaît en
--  `InitPlan 1`.
--
--  LE REMÈDE. Une seule policy permissive, dans l'ordre qui fait du bien :
--  d'abord le cas ordinaire (« c'est à moi »), ensuite le cas du canal, et
--  celui-ci enveloppé dans un sous-select non corrélé, que le planificateur
--  transforme en `hashed SubPlan` évalué UNE fois. Le OU court-circuite : sur
--  la requête que l'app pose (`empfaenger_id = eq.<moi>`), la seconde branche
--  n'est même jamais exécutée.
--
--  CE QUE DIT LE BANC, au staging, même compte, même requête, plan chauffé
--  (200 lignes du compte qui en a 1 667) :
--      AVANT  : Execution Time 40,616 ms, Buffers shared hit=1385
--      APRÈS  : Execution Time  0,831 ms, Buffers shared hit= 177
--  soit 49 fois moins de temps et 8 fois moins de pages.
--
--  LA PORTE NE BOUGE PAS D'UN POUCE. Deux policies permissives OU-ées et une
--  policy unique portant le même OU disent exactement la même chose. Preuve
--  faite au staging sur les 51 comptes de `profiles`, chacun comptant ce
--  qu'il voit de `notifications` avant et après : 27 151 lignes visibles en
--  tout, aucun écart.
--
--  CE QUE CETTE MIGRATION NE FAIT PAS. `eigene_meldungs_kanaele()` est citée
--  nue par douze autres policies (migration 20261008110000 en nomme treize en
--  tout). Elles paient le même prix, chacune sur sa table. Elles ne sont pas
--  touchées ici : chacune demande sa mesure.
-- ============================================================

drop policy if exists notifications_select_an on public.notifications;
drop policy if exists notifications_select on public.notifications;

create policy notifications_select on public.notifications
  for select to authenticated
  using (
    -- Le cas ordinaire, d'abord : enveloppé, donc évalué une fois.
    empfaenger_id = (select auth.uid())
    -- Le cas du canal, ensuite : sous-select non corrélé, donc un seul
    -- `hashed SubPlan` pour toute la requête, et non un appel par ligne.
    or (an is not null and an in (select unnest(public.eigene_meldungs_kanaele())))
  );

comment on policy notifications_select on public.notifications is
  'Les deux policies SELECT du 17.07 et du 12.09 fondues en une seule (21.10.2026). Même portée, mais eigene_meldungs_kanaele() est enveloppée dans un sous-select : une évaluation par requête au lieu d''une par ligne. 40,6 ms -> 0,8 ms au staging.';

-- La garde : une seule policy SELECT sur la table, et elle ne cite plus la
-- fonction à nu.
do $$
declare n int; q text;
begin
  select count(*) into n from pg_policy
   where polrelid = 'public.notifications'::regclass and polcmd = 'r';
  if n <> 1 then
    raise exception 'notifications porte % policies SELECT, une seule est attendue', n;
  end if;
  select pg_get_expr(polqual, polrelid) into q from pg_policy
   where polrelid = 'public.notifications'::regclass and polcmd = 'r';
  if q !~ 'SubPlan|SELECT unnest' and q !~ 'unnest' then
    raise exception 'la policy SELECT de notifications n''enveloppe pas eigene_meldungs_kanaele() : %', q;
  end if;
end;
$$;
