# planung:absage_im_plan_1223 — le Wochenplan lit « Kann nicht »

**Clé** : `read_from["planung:absage_im_plan_1223"] = "an"` — **livrée AUS** (absente). Côté client seulement, aucune migration.

**Profil** : qui écrit le Wochenplan et lit déjà les messages des Mitarbeiter. Aucun droit changé : sans les messages, l'écran d'hier.

**Le défaut** (C2-UEBUNG, O2) : une personne a confirmé, puis touche « Kann nicht ». L'Einsatzleitung la remplace et lit « … hat diese Schicht bestätigt. Trotzdem ändern? ». La case du plan ne montre pas l'Absage.

**Ce que fait la clé** :
- la carte de la semaine : nom en rouge, ✋ (les mots au survol), « 2/3 » au lieu de « ✓ 3/3 · Alle haben bestätigt » ;
- « 12/15 Leute bestätigt » et ses heures, en haut du Wochenplan et au Cockpit, comptent comme la case ;
- la case ouverte montre « kann nicht 06:24 » ;
- une confirmation dépassée par une Absage ne retient plus le remplacement ; les autres confirmations demandent toujours ;
- « Ich kann doch kommen », ou une confirmation plus récente, retire la marque.

**Jamais** : le motif n'est pas affiché dans le plan. Personne n'est retiré ni remplacé tout seul.

**Rückweg** : « aus » ou absente → l'écran d'hier.

**Empfehlung: an**

**Bancs** : `src/lib/planung/__tests__/absage-im-plan-1223.test.jsx`.
