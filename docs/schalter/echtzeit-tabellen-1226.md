# `echtzeit:tabellen_1226` : le temps réel pour tous les profils

**Clé** : `read_from["echtzeit:tabellen_1226"] = "an"`. Livrée AUS (ordre du Chef, 25.12.2026 : « le temps réel pour tous les profils »). Lue par le client et par la migration 20261224024000 (à poser avant d'allumer). Aucun droit sur les données ne change.

- **Avant** : depuis le 05.11.2026, seul `app_state` sonne. Ce qu'une porte du serveur écrit droit dans une table (cloches, groupes, sondages, échanges, demandes, statuts, Tagesbericht, ordres du Zwilling, versements, Papierkorb…) n'arrivait sur l'autre appareil qu'au tour suivant : 30 secondes à 5 minutes, ou après un rechargement. La cloche était relue toutes les 60 secondes.
- **AN** : le serveur dit « telle table a changé », et l'écran ouvert se relit seul, en général en moins d'une seconde. La cloche a son propre signal, envoyé seulement à la personne concernée.
- **Ce que le signal porte** : le nom de la table, rien d'autre. Ni numéro, ni personne, ni valeur. La relecture passe ensuite par les mêmes portes, avec les droits de la personne. Un rendez-vous d'entretien s'annonce comme une demande ordinaire : personne ne peut deviner qu'il s'agit d'un entretien.
- **Trois thèmes privés** : `tabellen` (les profils de bureau), `tabellen_alle` (tout compte connecté ; seulement les tables que l'app de l'équipe montre aussi), `user:<compte>` (mes cloches).
- **Charge** : un signal par table et par transaction ; une écriture qui ne change rien, ou seulement une heure, ne sonne pas. Sur l'appareil : une rafale fait une seule relecture, après 0,15 s de calme et au plus tard après 0,9 s, avec jusqu'à 0,5 s d'écart entre les appareils. Onglet caché : on note, on relit au retour. Coupure du canal : tout est relu une fois.
- **Ne sonnent pas, exprès** : les compteurs, les protocoles, et les tables qu'une simple lecture écrit elle-même (`zwilling_fakten` a déjà son signal).
- **En plus** : l'équipe voit maintenant dans un groupe les sondages que le bureau y pose, et peut voter. Le serveur le permettait déjà ; l'écran au téléphone ne les montrait pas.
- **Un envoi qui échoue n'arrête jamais une écriture.** Les relectures à intervalle fixe restent comme filet.
- **AUS** : aucun canal, aucun signal, aucune relecture en plus ; tout est comme avant.

**Retour** : clé sur « aus » ; `supabase/rollback/20261224024000_tabellen_klingel_1226_inverse.sql`.

**Essais** : `src/data/__tests__/tabellen-klingel-1226.test.js`, `src/data/__tests__/tabellen-klingel-1226-pglite.test.js` ; à deux appareils : `scripts/echtzeit-1226/` (`live.mjs` : bande Live et cloche pour chaque profil ; `zwei.mjs` : les écrans ; `recht.mjs` : qui peut écouter quoi).
