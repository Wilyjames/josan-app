-- =============================================================================
-- 20260828120000_n370_lohnsaetze_geste4_blob_raeumen.sql
-- DÉFAUT n°370 (28.08.2026) — GESTE 4 SUR 4 : LE BLOB REND LES TAUX.
-- =============================================================================
--
--  LA SUITE DU GESTE 1 (20260828070000), ET RIEN D'AUTRE. Celui-là a COPIÉ les
--  trois champs de paie dans `state:lohnsaetze`, du bon côté de la serrure du
--  13.08 ; celui-ci les RETIRE de `app:stammdaten`, qu'aucune serrure ne
--  couvre. Entre les deux, le code qui sait lire la clé neuve est parti en
--  production (commit 8e6cb25a, gestes 2 et 3) : personne ne lit plus les taux
--  dans le blob.
--
--  L'ÉTAT AVANT, MESURÉ AU NAVIGATEUR EN PRODUCTION LE 28.08 (Wortlaut 177),
--  quatre comptes de rôle réellement connectés, par les DEUX portes (celle de
--  l'app, `window.storage.get`, et la REST brute que la RLS arbitre) —
--  docs/AUTOPILOT/V10/N370-VOR-GESTE23.json et N370-VOR-GESTE23-MASTER-EL.json :
--
--    rôle            app:stammdaten            state:lohnsaetze
--    master          13 921 signes · loehne 12   3 clés · loehne 12
--    lohn            13 921 signes · loehne 12   1 ligne · loehne 12
--    einsatzleiter   13 921 signes · loehne 12   0 ligne
--    verwaltung      13 921 signes · loehne 12   0 ligne     ← LA FAILLE
--
--  La serrure tient désormais pour de bon (défauts n°388 et n°389, clos le
--  28.08 : la policy fantôme `authenticated_all` retirée, le rôle serveur
--  reposé à chaque jeton). `state:lohnsaetze` est donc déjà refusé à qui n'a
--  pas `lohn.select` — c'est mesuré ci-dessus, zéro ligne pour deux rôles sur
--  quatre. Il ne reste qu'une porte ouverte, et c'est le blob.
--
-- =============================================================================
--  ELLE REFUSE PLUTÔT QUE DE PERDRE UN TAUX
-- =============================================================================
--
--  Un champ n'est retiré du blob que s'il est DÉJÀ POSÉ, à l'identique, dans
--  `state:lohnsaetze`. Sinon la migration LÈVE et ne touche à rien : mieux
--  vaut une faille qui dure un jour de plus qu'une entreprise sans un seul
--  taux horaire le jour du virement. C'est la règle du 13.08, mot pour mot :
--  « on ne troque pas une faille contre une panne ».
--
--  Elle est REJOUABLE : si le blob ne porte plus aucun des trois champs (par
--  exemple parce qu'un enregistrement des Stammdaten est passé par le code
--  neuf entre-temps), elle le dit et ne fait rien.
--
--  Elle ne DROP rien, ne TRUNCATE rien, n'efface aucune ligne : elle réécrit
--  UNE valeur, dont chaque champ retiré existe ailleurs et vérifié. Le
--  marqueur destructif n'a pas lieu d'être, et il ne serait pas à moi de le
--  poser.
--
--  CE QU'ELLE NE TOUCHE PAS : `dispoPin` et `chefTel` vivent dans le même blob
--  et posent une question voisine mais distincte — ce ne sont pas des
--  salaires. Ils restent où ils sont, nommés ici pour ne pas être oubliés.
--
-- =============================================================================

do $$
declare
  sd jsonb;
  ls jsonb;
  neu jsonb;
  entfernt text[] := '{}';
  f text;
begin
  select value::jsonb into sd from public.app_state where key = 'app:stammdaten';
  if sd is null then
    raise notice 'n370 geste 4 : aucune cle app:stammdaten (base neuve) — rien a faire.';
    return;
  end if;
  select value::jsonb into ls from public.app_state where key = 'state:lohnsaetze';

  neu := sd;
  foreach f in array array['loehne', 'zuschlaege', 'funktionsZusaetze'] loop
    if sd ? f then
      if ls is null or not (ls ? f) then
        raise exception
          'n370 geste 4 REFUSE : app:stammdaten porte "%", state:lohnsaetze ne le porte pas. On ne retire jamais un taux qui n''a pas ete pose ailleurs.', f;
      end if;
      if (ls -> f) is distinct from (sd -> f) then
        raise exception
          'n370 geste 4 REFUSE : "%" differe entre app:stammdaten et state:lohnsaetze. Le retirer ferait perdre la version du blob.', f;
      end if;
      neu := neu - f;
      entfernt := entfernt || f;
    end if;
  end loop;

  if array_length(entfernt, 1) is null then
    raise notice 'n370 geste 4 : app:stammdaten ne porte plus aucun champ de paie — deja fait.';
    return;
  end if;

  update public.app_state set value = neu::text where key = 'app:stammdaten';
  raise notice 'n370 geste 4 : % retire(s) de app:stammdaten, chacun verifie identique dans state:lohnsaetze.',
    array_to_string(entfernt, ', ');
end $$;
