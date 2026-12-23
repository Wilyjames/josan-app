# ketten:ersatz_plan_senden_1223 — der Ersatz erfährt von seiner Schicht

**Clé** : `read_from["ketten:ersatz_plan_senden_1223"] = "an"` — **livrée AUS** (absente). Côté client seulement, aucune migration.

**Profil** : qui a déjà le Schreibrecht du Wochenplan (il envoie déjà le plan aujourd'hui). Aucun droit changé.

**Le défaut** : dans la Ersatzkette, le remplaçant est inscrit au plan, puis l'étape 2 « Die neue Schicht dem Ersatz vorlegen » est refusée : « Eine Vorbedingung dieses Schrittes ist nicht erfüllt ». Rien ne dit laquelle : son plan doit d'abord lui être envoyé (`ketten:bestaetigung_nach_senden_1130`). La personne ne reçoit aucune cloche et ne peut pas confirmer la Schicht.

**Ce que fait la clé** :
- « Als Nächstes » dit « Plan senden an <Name> » et pourquoi ;
- un clic, puis la boîte de confirmation habituelle : l'envoi existant part, pour cette seule personne ;
- ensuite l'étape 2 peut s'exécuter. rien ne part tout seul ; si deux personnes portent ce nom, aucun bouton : l'écran renvoie au Wochenplan ;
- si la personne confirme pendant que la chaîne est ouverte, l'écran le montre aussitôt.

**Rückweg** : « aus » ou absente → l'écran d'hier.

**Empfehlung: an**

**Bancs** : `src/modules/ketten/__tests__/ersatz-plan-senden-1223.test.jsx`.
