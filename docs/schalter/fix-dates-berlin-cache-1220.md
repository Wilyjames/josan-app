# fix:dates_berlin_cache_1220

**Clé** : `read_from["fix:dates_berlin_cache_1220"]` = "an". Livrée AUS.
**Profil** : jedes Profil — la clé ne change aucun écran, seulement le temps de calcul de `berlinTeile` (src/lib/dates.js).
**Rückweg** : clé absente, illisible ou différente de "an" → `berlinTeile` passe par `Intl.DateTimeFormat.formatToParts` à chaque appel, comme avant, à l'octet.

**Pourquoi** : profil CPU du Leitstand (n°123/124, scène de 160 personnes et 30 semaines, données inventées) : `berlinTeile` prend 980 ms en propre sur 1,2 s d'ouverture. Il est appelé par `berlinOffsetMs` ← `berlinInstant` (deux passes par appel) ← `minutenSeitBasis` et `schichtEnde`. Chaque appel reconstruit les parties d'une date par Intl.

**Ce que fait la clé** (AN) : le décalage Berlin ↔ UTC est gardé PAR HEURE UTC, dans une table de 100 000 heures au plus. Il n'est pris que s'il est le même à hh:00:00 et à hh:59:59. Les six nombres (jahr, monat, tag, stunde, minute, sekunde) se lisent alors en UTC sur l'instant décalé. Une heure qui contient un changement de décalage, et tout instant hors de 1900–2199, reprend l'ancien chemin (Intl). Sortie identique.

**Fichiers** : `src/lib/dates.js` seulement. La ligne de `berlinTeile` est complétée, aucune ligne n'est ajoutée avant elle ; les aides (`berlinTeileSchnell`, `berlinStundenOffset`, `berlinOffsetRoh`, `DATES_BERLIN_CACHE`) sont ajoutées en fin de fichier. La clé est lue par `datesSchalterAn` (le lecteur que backendFlag.js pose déjà, comme `lohn:minuten_seit_basis_berlin`).

**Ce que la clé ne fait PAS** : aucune lecture, aucune écriture, aucun écran, aucun fichier de paie ni épinglé touché ; `berlinInstant`, `minutenSeitBasis` et leurs appelants ne changent pas.

**Banc** : `src/__tests__/c3-dates-berlin-cache-1220/gleich.test.js`, en UTC et en Europe/Berlin. Il vérifie que AN et AUS rendent la même sortie sur :
- ① 100 000 instants de 2025 à 2027 ;
- ② chaque seconde autour des 6 changements d'heure de 2025 à 2027 ;
- ③ chaque minuit, Berlin et UTC ;
- ④ les bords (1893, 1900, 1945, 1947, 2199, 2200, entrées illisibles) ;
- ⑤ `berlinInstant` sur les heures murales des bascules ;
- ⑥ AUS = le formateur Intl.

Une mutation du chemin rapide fait tomber 5 tests sur 7.
