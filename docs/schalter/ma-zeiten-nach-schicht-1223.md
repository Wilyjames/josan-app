# ma:zeiten_nach_schicht_1223 — après la Schicht, « Heute » mène à « Zeiten erfassen »

**Clé** : `read_from["ma:zeiten_nach_schicht_1223"] = "an"` — **livrée AUS** (absente). Côté client seulement, aucune migration.

**Profil** : Mitarbeiter, app du téléphone. Aucun droit changé, aucun calcul de paie touché.

**Le défaut** : la Schicht finie, « Heute » proposait l'Unterweisung et la Verfügbarkeit, jamais les heures. La personne devait trouver seule Plan › sa Schicht › « Nach der Schicht », ou la tuile « Ist-Zeit fehlt » de Stunden.

**Ce que fait la clé** : pour chaque Schicht du jour déjà finie et sans heure saisie, une ligne « Zeiten erfassen » (07:00 – 15:00 · Baustelle · nach der Schicht) dans « Noch offen », en tête. Elle ouvre la saisie qui existe. Heure saisie : la ligne part et compte comme faite. Heure refusée : « Zeiten neu erfassen ».

**Rückweg** : « aus » ou absente → la liste d'hier au chargement suivant.

**Empfehlung: an**

**Bancs** : `src/modules/maHeute/__tests__/zeiten-nach-schicht-1223.test.js`, parcours monté `scripts/neuer-ma-1223.mjs`.
