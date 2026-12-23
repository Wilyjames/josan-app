# fahrgemeinschaft:fahrer_abwesend_1223 — le conducteur est absent, ses passagers l'apprennent

**Clé** : `read_from["fahrgemeinschaft:fahrer_abwesend_1223"] = "an"` — **livrée AUS** (absente). Côté client seulement, aucune migration.

**Profil** : qui confirme déjà une Krankmeldung ou un Urlaub (Einsatzleitung, Verwaltung, …) ; la cloche va à la Dispo Fahrgemeinschaft et aux passagers. Aucun droit changé, aucun calcul de paie touché.

**Le défaut** : le conducteur se dit malade à 05:15, l'Einsatzleitung confirme. Sa Fahrgemeinschaft reste « Bestätigt », Fahrer à son nom. Ni les passagers ni la Dispo Fahrgemeinschaft n'apprennent rien, même en ouvrant l'écran : le contrôle du jour lisait les noms du plan, jamais les absences.

**Ce que fait la clé** :
- quand une Krankmeldung ou un Urlaub est confirmé : une cloche à la Dispo Fahrgemeinschaft (« Fahrer fällt aus: heute, 07:00 », la Baustelle, qui reste sans Fahrt), une à chaque passager ; « kritisch » le jour même ;
- les Fahrten saisies au bureau (« Neue Fahrt ») comptent comme les Fahrgemeinschaften confirmées ;
- quand la confirmation est retirée : les cloches se retirent, et chaque passager lit où cela en est, car il a pu lire la première : « Fahrer noch offen » après « → offen », « Der Fahrer fährt doch » si l'absence est refusée ou annulée ; confirmée de nouveau, elles sonnent de nouveau ;
- le Plan du passager dit « Fahrer fällt aus, neuer Fahrer folgt » au lieu du nom du conducteur, tant que sa cloche est là ;
- le contrôle du jour (écran Vorschläge) ne compte plus un absent comme « eingeplant » : la Fahrt passe en « Problem », comme quand il n'est plus au plan.

**Jamais** : le motif. Les passagers lisent « fährt nicht », pas « krank » ni « Urlaub ». Personne n'est remplacé tout seul.

**Rückweg** : « aus » ou absente → l'app d'hier ; une Fahrt déjà en « Problem » se remet avec « wieder aktivieren ».

**Empfehlung: an**

**Bancs** : `src/modules/fahrgemeinschaft/__tests__/fahrer-abwesend-1223.test.js`.
