# lesen:nur_neues_1225 — le contenu ne voyage que s'il a changé (Z1, 25.12.2026)

**Clé** : `read_from["lesen:nur_neues_1225"] = "an"` — **livrée AUS** (absente). Seul « an » exact allume. COORD l'allume, **après la migration 20261224017400**. Module : `src/lib/nurNeues1225.js`.

**Retour / Rückweg** : « aus » ou absente → la lecture d'origine repart. SQL : `update public.app_config set value = value - 'lesen:nur_neues_1225' where key = 'read_from';`

## Ce que la clé AN change

- Quatorze lectures répétées (faits, « Mein Zwilling », plan des semaines, listes de réglages) passent par la porte `nur_neues_lesen_1225` avec l'empreinte de la dernière réponse. Le serveur refait la même lecture, avec les droits de l'appelant ; si le contenu est le même, il répond seulement « pareil ».
- Pendant les 45 premières secondes, l'ouverture garde son chemin, sauf quatre lectures (25.12., lot « ouverture ») :
  - la file (`zwilling_fakten_lesen`) et « Mein Zwilling », relues plusieurs fois mot pour mot ;
  - la carte des clés (`app_config`) et la table des droits (`role_permissions`). Leur dernière réponse reste sur l'appareil (IndexedDB, par compte, effacée à la sortie). Elle ne sert que si le serveur vient de nommer la même empreinte : une clé ou un droit changé arrive donc aussi vite qu'avant. La valeur de cette clé-ci, lue la dernière fois, est retenue sur l'appareil (`GEMERKTE_SCHALTER`) : elle agit dès la deuxième ouverture.

## Ce que la clé ne change pas

Le rythme et la fraîcheur : chaque contrôle va toujours au serveur. Les droits : la porte ne donne rien que l'appelant ne lise déjà. Porte absente : la lecture d'origine, sans erreur.
Essais : `src/__tests__/serveur-1225/nur-neues.test.js`, `nur-neues-pglite.test.js`.
