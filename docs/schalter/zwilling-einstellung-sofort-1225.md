# `zwilling:einstellung_sofort_1225` : une valeur réglée agit tout de suite, sur tous les appareils

**Clé** : `read_from["zwilling:einstellung_sofort_1225"] = "an"`. Livrée AUS. Migration `20261224019100` avant la clé (sans elle, seul l'appareil qui change la valeur suit tout de suite).

**Avant** : chaque appareil gardait les Fristen dix minutes, même celui qui venait de les changer ; les tables des niveaux et des seuils ne prévenaient personne.

**AN** :
- au serveur, treize tables de réglages (délais, objectifs, seuils, niveaux, Netz) envoient un signal **vide** quand une valeur change vraiment, une fois par écriture ;
- chaque appareil ouvert relit alors les Fristen, puis la file du Zwilling (donc la Lage, « Mein Zwilling » et l'urgence des cas) et Smart ;
- les niveaux des Abläufe et les plafonds, gardés en mémoire depuis l'ouverture, sont relus aussi : un niveau baissé ailleurs vaut ici sans recharger ;
- les pages de réglage ouvertes (Fristen, Ziele, Selbstständigkeit, Schwellen, Ketten, Schutz, Steuerung) montrent la nouvelle valeur ; lecture tombée : ce qu'elles montrent reste ;
- réseau coupé : au retour, une relecture. Lecture tombée : l'ancienne valeur vaut, la suivante redemande tout de suite.

La nuit et l'Ersatz au serveur ne demandent jamais un délai réglé, toutes clés allumées : changer un délai ne rend pas leur résultat faux, rien à y refaire. Deux essais le gardent (`src/__tests__/zwilling-nacht-1224/`) ; le jour où un calcul du serveur lit un délai, ils tombent.
**Aucune valeur, aucun niveau, aucun droit n'est changé ici.**
**AUS** : comme hier. **Rückweg** : clé sur « aus », puis l'inverse de `20261224019100`.
**Bancs** : `src/modules/zwillingRegler/leitstand/__tests__/einstellung-sofort-1225.test.js`, `src/__tests__/smart-srv/einstellung-sofort-1225-pglite.test.js`.
