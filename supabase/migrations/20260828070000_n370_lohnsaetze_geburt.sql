-- =============================================================================
-- 20260828070000_n370_lohnsaetze_geburt.sql
-- DÉFAUT n°370 (28.08.2026) — GESTE 1 SUR 2 : LA CLÉ DE PAIE NAÎT, ET RIEN
-- N'EST ENCORE RETIRÉ. Cette migration ne peut rien casser : elle COPIE.
-- =============================================================================
--
--  L'ÉTAT AVANT, MESURÉ AU NAVIGATEUR EN PRODUCTION LE 28.08 (Wortlaut 177),
--  bundle servi `index-BY3LVR9k.js`, trois comptes de rôle connectés pour de
--  vrai — docs/AUTOPILOT/V10/N370-AVANT.json :
--
--    rôle          GET /rest/v1/app_state?key=eq.app:stammdaten
--    master        1 ligne · 13 921 signes · loehne 12 · zuschlaege 2
--    lohn          1 ligne · 13 921 signes · loehne 12 · zuschlaege 2
--    verwaltung    1 ligne · 13 921 signes · loehne 12 · zuschlaege 2   ← LA FAILLE
--
--    GET …key=eq.state:lohnsaetze  →  0 ligne pour les trois (la clé n'existe pas)
--    console du navigateur         →  0 erreur pour les trois
--    écran Stundenlöhne            →  12 champs remplis, empreinte 59c79a0c4e44
--                                     (identique pour master et pour lohn)
--
--  `verwaltung` n'a PAS `lohn.select`. Il repartait pourtant avec les douze
--  taux horaires de l'entreprise, en une requête, sans ouvrir un seul écran.
--
-- =============================================================================
--  CE QUE CETTE MIGRATION FAIT, ET CE QU'ELLE NE FAIT PAS
-- =============================================================================
--
--  ELLE FAIT : créer `state:lohnsaetze` avec les trois champs de paie
--  (`loehne`, `zuschlaege`, `funktionsZusaetze`) recopiés depuis
--  `app:stammdaten`.
--
--  ELLE NE FAIT PAS : retirer quoi que ce soit du blob. C'est le geste 2
--  (migration 20260828080000), qui ne part qu'APRÈS le déploiement du code
--  qui sait lire la clé neuve. Ainsi aucun ordre — migration d'abord ou code
--  d'abord — ne fait perdre un taux à qui que ce soit : le code neuf lit la
--  clé quand elle existe et retombe sur le blob sinon.
--
--  ELLE NE TOUCHE NI LA SERRURE NI LA POLICY, et c'est le cœur de la voie :
--  `app_state_ist_lohn` couvre déjà `state:lohn%` par un LIKE (migration du
--  13.08). La clé `state:lohnsaetze` est donc protégée L'INSTANT OÙ ELLE
--  NAÎT — même liste de rôles (`lohn`, `geschaeftsfuehrung`,
--  `administrator`), même policy en lecture ET en écriture. On ne rouvre pas
--  une serrure qui tient : on range la donnée du bon côté de celle-ci.
--
--  `dispoPin` et `chefTel` vivent dans le même blob et posent une question
--  VOISINE mais distincte — ce ne sont pas des salaires. Ils restent où ils
--  sont ; les nommer ici pour qu'ils ne soient pas oubliés.
--
-- =============================================================================

-- Rien à copier s'il n'y a pas de Stammdaten (base neuve, banc à blanc) :
-- le select ne rend alors aucune ligne et l'insert ne fait rien.
insert into public.app_state (key, value)
select 'state:lohnsaetze',
       (
         (case when s.j ? 'loehne'            then jsonb_build_object('loehne', s.j -> 'loehne')                       else '{}'::jsonb end) ||
         (case when s.j ? 'zuschlaege'        then jsonb_build_object('zuschlaege', s.j -> 'zuschlaege')               else '{}'::jsonb end) ||
         (case when s.j ? 'funktionsZusaetze' then jsonb_build_object('funktionsZusaetze', s.j -> 'funktionsZusaetze') else '{}'::jsonb end)
       )::text
from (select value::jsonb as j from public.app_state where key = 'app:stammdaten') s
where s.j ? 'loehne' or s.j ? 'zuschlaege' or s.j ? 'funktionsZusaetze'
on conflict (key) do nothing;   -- une clé déjà née n'est jamais réécrite

comment on function public.app_state_ist_lohn(text) is
  'Quelles clés de app_state sont de la paie. Le LIKE state:lohn% couvre state:lohn, state:lohnabschluss, state:lohnkonfig, state:lohnklaerung — et depuis le 28.08 (défaut n°370) state:lohnsaetze, où vivent désormais les taux horaires, les majorations et les suppléments de fonction, sortis de app:stammdaten que cette serrure ne couvrait pas.';
