# `koordination:wiederkehr_melden_1223` : un problème qui revient est enfin noté

**Clé** : `read_from["koordination:wiederkehr_melden_1223"] = "an"`, AUS par défaut (absente). Client seulement, aucune migration.
Agit seulement avec `koordination:befund_wiederkehr` (déjà allumée en production).

**Pourquoi** : la règle GF-21 (K23.7) existe et sa clé est allumée, mais aucun écran n'appelait sa porte `faktenGesehen` : rien n'était noté,
aucune Aufgabe ne naissait. Son déclencheur était resté sur l'ancienne branche `feat/qcm-g1` @48a53638f61.

**AN** : quand la Geschäftsführung ouvre son cockpit et fait un geste, l'app note les SORTES de problèmes du Morgen-Digest (« LN fehlt »,
« Tankbeleg fehlt »), une fois par jour. Au troisième jour distinct en quatre semaines, une Aufgabe naît pour le Teamleiter :
« Organisatorisches Problem klären: LN fehlt », avec sa cloche. Une seule reste ouverte par sorte de problème.
Le titre ne porte jamais un projet, un nom ou un fait médical : le nom de la règle seulement.

**Différence avec l'ancienne branche** : elle comptait chaque chantier et chaque personne à part ; dix LN manquants auraient posé dix tâches au même titre.

**À savoir avant d'allumer** : un problème présent tous les jours pose sa tâche au troisième jour. Close, elle revient si le problème reste
trois jours de plus.

**AUS / Rückweg** : plus aucun appel. Les Aufgaben déjà nées restent et se ferment à la main ; le journal déjà écrit n'est plus lu.

**Banc** : `src/modules/koordination/__tests__/anciens-1223-wiederkehr-melden.test.js`.
