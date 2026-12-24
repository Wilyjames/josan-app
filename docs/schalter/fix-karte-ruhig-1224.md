# fix:karte_ruhig_1224 — un service de cartes qui refuse n'est pas redemandé à chaque ouverture

**Clé** : `read_from["fix:karte_ruhig_1224"] = "an"` — **livrée AUS** (absente).

**Profil** : toutes les personnes ; surtout Fahrgemeinschaften. Aucun droit changé, aucun calcul de paie touché.

**Le défaut** : Fahrgemeinschaften cherche le point des adresses. nominatim ne connaît pas une adresse vague (« Bahnhof X ») ; l'app demande alors à photon, qui refuse.
- chaque refus est une ligne rouge en console, écrite par le navigateur (« CORS ») ; l'app ne peut pas l'effacer ;
- c'était redemandé à chaque ouverture ;
- après trois refus de suite, l'app arrêtait de chercher : une bonne adresse placée après trois adresses vagues n'était jamais cherchée, et sa distance ne venait jamais.

**Ce que fait la clé** :
- après un refus, cet appareil laisse ce service tranquille 10 minutes, puis 1 h, 6 h et 24 h s'il refuse encore ; une réponse remet à zéro ;
- quand l'autre service a répondu, l'app continue avec les adresses suivantes ;
- l'écran le dit une fois : « Die Karte antwortet gerade nicht: Entfernungen fehlen. » L'adresse n'est jamais dite fausse.

**Limites** : la première demande après chaque pause peut encore laisser une ligne rouge, au plus une par jour et par service. Une route qui manque reste une estimation à vol d'oiseau, comme hier. Hors ligne, aucun service n'est accusé.

**Avec `fix:adressen_server_1224`** : notre base est lue d'abord, même pendant la pause.

**Rückweg** : « aus » ou absente → le chemin d'hier.

**Empfehlung: an**

**Banc** : `src/lib/__tests__/karten-ruhe-1224.test.js`.
