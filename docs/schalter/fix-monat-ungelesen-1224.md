# fix:monat_ungelesen_1224 — un Monatsabschluss pas lu n'est plus dit « abgeschlossen »

**Clé** : `read_from["fix:monat_ungelesen_1224"] = "an"` — **livrée AUS** (absente).

**Profil** : toutes les personnes qui changent quelque chose dans un mois (Planung, Durchführung, Zeiterfassung, Lohn, Material, Fuhrpark, Mitarbeiter). Aucun droit changé, aucun calcul de paie touché.

**Le défaut** (RECETTE, R30) : quand le serveur ne répond pas, l'app bloque le geste. C'est juste. Mais elle disait « Monat abgeschlossen » et demandait même un motif, « Korrektur mit Grund ». Le mois était peut-être ouvert.

**Ce que fait la clé** :
- la phrase devient « Monatsabschluss nicht gelesen. Die Änderung ist gesperrt, bis er gelesen ist. », avec « Erneut laden » ;
- la boîte qui demande un motif devient « Monatsabschluss nicht gelesen · Erneut laden ». Relu et ouvert : il faut refaire le geste. Relu et clos : la question du motif revient ;
- quand le serveur répond de nouveau, les écrans restés bloqués se débloquent sans changer de semaine.

**Ce qui ne change pas** : le geste reste bloqué tant que le stand n'est pas lu. Un mois que l'appareil sait clos reste dit « abgeschlossen ».

**Condition** : `lohn:sperre_failclosed` allumée (elle l'est en production). Éteinte, un mois pas lu ne bloque pas et cette clé ne dit rien.

**Rückweg** : « aus » ou absente → les phrases d'hier.

**Empfehlung: an**

**Banc** : `src/lib/__tests__/monat-ungelesen-1224.test.jsx`.
