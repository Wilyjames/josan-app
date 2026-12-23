# concept:signale_v2_1216

**Clé** : `read_from["concept:signale_v2_1216"]` = "an". Livrée **AUS**. Seul « an » allume.
**Retour (Rückweg)** : clé absente ou différente de "an" → l'app est identique à l'octet (banc ⑥ et ⑧ de
`src/modules/signale1216/__tests__/signalPlan-1216.test.js`, qui compare la sortie complète de `quellenFuer` avec et sans la clé).
Côté serveur, les migrations SIGNALE sont inertes tant que la clé n'est pas « an », et chacune a son inverse dans `supabase/rollback/`.

**Pourquoi** : ordre de la Chefin (16.12.2026) : tout le jumeau numérique prend en compte les nouveaux Abläufe ET les
nouveaux signaux, sans perte de fonction. Audit : `docs/ablaeufe-1216/AUDIT.md` §4 et §7, inventaire :
`docs/ablaeufe-1216/ANNEXE-B-SIGNAUX.md`. Rapport : `docs/signale-1216/RAPPORT.md`.

**La source unique** : `src/modules/signale1216/signalPlan.js` (données, aucun import). Pour chaque type de signal :
le pas du catalogue tiré du code (`Ablauf#Schritt`), le PROFIL destinataire (le porteur du pas, jamais une personne ;
GF/Admin seulement pour leur décision ou au 3e palier ; Lohn jamais hors paie), le canal (`sofort`, `digest`, `still`),
le moment, la Frist et les paliers (Std. pour une Frist en Std., +0/+1/+3 Werktage sinon), et la famille de doublons.
Chaque source d'avant (54 règles, émetteurs serveur, gardiens du navigateur, types de Glocken mesurés en prod) est
reprise ou fondue avec sa raison ; les signaux de paie restent tels quels, non lus.

**Ce que fait la clé (client)** :
- Planspiel : le lecteur des signaux reçoit la source (`signalPlan`) au lieu des 46 ancres d'aujourd'hui.
  À combiner avec `concept:ablaeufe_v2_1216` = « an » pour que les noms des Abläufe s'affichent (sinon « Gehört zu keinem Ablauf »).
- Lots suivants (voir le rapport) : Mein Zwilling par profil et la Glocke (canal par type) lisent la même source.

**Ce que la clé ne fait PAS** : aucune lecture de plus (module statique), aucune écriture au serveur depuis le client,
aucun type de notification inconnu de la source n'est touché, aucune donnée de paie n'est lue.

**Bancs** : `src/modules/signale1216/__tests__/signalPlan-1216.test.js`, en `TZ=UTC` et en `TZ=Europe/Berlin`.

**23.12.2026 (A4), défaut corrigé, sans clé neuve** : la Glocke ne retire plus rien de la liste. Les cloches « einmal am Tag
gesammelt » non lues du même signal et du même jour font une ligne qui s'ouvre (« und N weitere », la plus urgente en tête).
Une alerte kritisch garde toujours sa ligne. Lire une cloche ne marque qu'elle. Banc :
`src/modules/notifications/__tests__/a4-glocke-kritisch-sichtbar-1223.test.jsx`.
