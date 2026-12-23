# C2-VITESSE-SERVEUR, lots 10 à 12 : le moteur, l'Eskalation, l'heure pleine

**`c2/heure-pleine-1223` @ 0667f376c68** · une seule branche, trois migrations · aucune clé, aucun fichier de l'app. La branche contient aussi 647000 et 648000, déjà en production.

**Ordre de pose : 649000, 652000, 653000.** Les deux premières sont indépendantes ; 653000 demande 135000 et 648000 (posées).

| Migration | Ce qu'elle change | Banc avant | Banc après | Production avant |
|---|---|---|---|---|
| `20261223649000_plan_fakten_gemerkt_1223` | les faits du plan, relus par le moteur du Netz toutes les 10 minutes, sont gardés tant que rien n'a changé | passage du moteur 550 ms | 37 à 52 ms ; quand le plan a changé, le calcul passe de 500 à 280 ms | non relevé seul |
| `20261223652000_schutz_karte_gemerkt_1223` | `netz_eskalation_lesen` ne rejuge plus 252 étapes à chaque ouverture | 150 à 237 ms | 19 ms | 976 ms (base), 1,63 s (navigateur) |
| `20261223653000_heure_pleine_1223` | à l'heure pleine, seules les personnes dont quelque chose a changé sont rejugées | 900 ms | environ 50 ms ; une pièce changée : 43 ms | 3,09 s à 17:00 |

**Pas mesuré en préproduction ni en production.** À relever après la pose : le tick de l'heure pleine suivante, et la deuxième lecture de `netz_eskalation_lesen`.

- **Même réponse** : anciens et nouveaux corps comparés après des centaines de changements tirés au sort, UTC et Berlin ; des erreurs volontaires dans chaque migration sont attrapées.
- **Filet** : 649000 et 652000 recalculent tout chaque heure ; avec 653000, chaque personne est rejugée au moins toutes les six heures, à sa minute. **C'était une fois par heure.**
- **Défaut corrigé dans 652000 avant livraison** : le filtre des numéros d'étape reste dans `netz_eskalation_lesen`, sinon `jumeau_nr_filter_setzen` ne l'élargissait plus aux étapes 9 à 40. L'ancienne version de la branche `c2/schutz-karte-gemerkt-1223` ne doit pas être prise.
- Tables internes : `netz_plan_fakten_1223` (classe « betrieb »), `netz_schutz_karte_gemerkt_1223` (classe « system »), fermées à tous les profils.
- Contrôle avant (5 lignes « true » ; si jumeau_nr_filter est élargi, la ligne `netz_eskalation_lesen` peut dire « false » et la pose reste bonne) :
  `select proname, md5(replace(prosrc, E'\r', '')) = any (array['d413d4b2745b25086fa1547151f91175','7ff87a50b8201b88c2c8badb1d30b931','f786337ffe9f13742b7b99263e53d3e6','2371deda84c0c661a5231d892cb9e238','4ffffd85e04f879ce60fd501e9222851']) from pg_proc where pronamespace = 'public'::regnamespace and proname in ('netz_plan_server_fakten','netz_plan_unterkunft_fehlt','netz_eskalation_lesen','dokumente_ablauf_pruefen','waechter_rechnung_stand_1223');`
- Contrôle après (3) : `select count(*) from pg_proc where pronamespace = 'public'::regnamespace and ((proname = 'netz_plan_server_fakten' and prosrc like '%20261223649000%') or (proname = 'netz_eskalation_lesen' and prosrc like '%20261223652000%') or (proname = 'dokumente_ablauf_pruefen' and prosrc like '%20261223653000%'));`
- Retour, dans l'ordre inverse : les trois `supabase/rollback/20261223653000…`, `652000…`, `649000…_inverse.sql`.

**Bancs voisins** (134 fichiers, UTC et Berlin) : aucun rouge nouveau.
- Les rouges restants (une trentaine d'essais, 18 fichiers environ) sont aussi rouges sur la base 4681f6de04e ; ce lot n'y change rien.
- Quatre rouges nouveaux étaient à moi : le filtre ci-dessus (migration corrigée), et trois bancs adaptés (`perf-timeouts`, `netz-wort-memo-1221`, lecteur de `wache1`).
- Des seuils de durée dépassés quand plusieurs séries tournaient (`netz-geld-stufe1`, `netz-t14-fusion`, `netz-wortliste-schnell`) : verts rejoués seuls. `waisen-nur-neues` : vert rejoué.
