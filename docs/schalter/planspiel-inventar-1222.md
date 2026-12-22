# planspiel:inventar_1222

**Clé** : `read_from["planspiel:inventar_1222"]` = "an". Livrée AUS.
**Profil** : tout profil qui ouvre le Planspiel.
**Rückweg** : clé absente ou ≠ "an" → `PL.inv.an()` rend false : recherche, liens et « Was wäre, wenn? » d'hier. SQL : `update public.app_config set value = value - 'planspiel:inventar_1222' where key = 'read_from';`

**Pourquoi** : audit du Chef du 22.12, lignes AU-5.9, AU-5.10 et AU-5.11.

**Ce que la clé fait**
- « Alles finden » trouve aussi les modules, les règles de distribution, les anciens mécanismes et les bâtiments dessinés ; un bâtiment s'ouvre de l'intérieur ; « Alle zeigen » montre tous les résultats d'un groupe ;
- la fiche d'une chose montre aussi ce qui la nomme : un lien se suit dans les deux sens ;
- une chose qui ne se joue pas dit pourquoi, et propose d'ouvrir sa fenêtre (si le profil l'a dans son menu) ou de jouer un événement.

**L'inventaire** est généré du code du jour : `node scripts/planspiel-inventar-1222/inventar.mjs` (`--pruefen` : code 1 s'il n'est plus à jour). Table lisible : `docs/planspiel-1215/INVENTAR-1222.md`. Après l'ajout d'un module, d'un écran, d'un signal ou d'un Ablauf, il faut le relancer.

**Bancs** : `host/plan1222/inventar/__tests__/inventar.test.js`, et par de vrais clics `scripts/planspiel-inventar-1222/suche.mjs` (1440 et 390).

**Empfehlung: an**
