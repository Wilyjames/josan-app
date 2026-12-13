# zwilling:q2_konzept_1213

**Clé** : `read_from["zwilling:q2_konzept_1213"] = "an"` (AUS par défaut). Z1, Q2 (13.12.2026) — contre-audit du concept
(ch. 5 et 6). Clé **client** seulement (aucune migration, aucune porte serveur) : fiche seule.

**Dépend de** : `zwilling:leitstand_voll_1213` et `zwilling:regler_premium_1213` (onglet « Vergleich » premium du Regler).

**AN** : concept ch. 5, capacité 7 « Simuler » — « Et si un cinquième chantier commence ? ». Dans « Vergleich », une
quatrième sorte de scénario, « Neue Baustelle » : nombre de personnes (pastilles 2 à 10), nombre de jours (1 à 5),
fonction facultative (pastilles du plan). Sur le plan de la semaine prochaine (copie, rien n'est écrit) : Beauftragt
monte du besoin (8 h par Schicht), Geplant et Bestätigt restent, « Schichten ohne Person » = le besoin, « Aus freien Tagen
deckbar » = les jours ouvrés libres des personnes déjà au plan (même fonction si choisie), plafonnés au besoin.
Comparable côte à côte à « Personal fällt aus » (« drei Sipo krank »). Aucun nom de personne, aucune paie.
Fichiers : `src/modules/zwillingRegler/q2/` (`schalter.js`, `neueBaustelle.js`) ; `reglerPremium/VergleichPremium.jsx`
(liste des sortes, champs, calcul).

**AUS** (absente, « aus », mal écrite) : les trois sortes d'hier, au caractère près.

**Hors clé (correction d'affichage)** : `reglerPremium/stil.js` — à 390 px, l'écart sous un chiffre (« −96 ») était coupé
quand la marque « besser » le précédait ; il passe à la ligne.

**Banc** : `src/modules/zwillingRegler/__tests__/q2-konzept-1213.test.jsx`. Scène : `hotfix-regler.html?tab=vergleich&premium=1&q2=1&nb=1`.
Captures : `docs/z1-rapports/captures-q2-1213/` (2560×1080, 1920×1080, 1440, 390 ; clair et sombre).

**Retour** : retirer la clé de `read_from`. Rien côté serveur.
