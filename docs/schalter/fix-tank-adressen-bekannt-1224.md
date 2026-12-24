# fix:tank_adressen_bekannt_1224 — taper une adresse : d'abord celles que l'app connaît

**Clé** : `read_from["fix:tank_adressen_bekannt_1224"] = "an"` — **livrée AUS** (absente).

**Profil** : qui remplit une demande de Kraftstoff. Aucun droit changé, aucune lecture de plus, aucun calcul de paie touché.

**Le défaut** : dans la demande de Kraftstoff (départ, arrivée, Umwege), chaque pause de frappe d'une demi-seconde envoie le texte tapé à un service étranger (photon), même pour l'adresse de sa propre Baustelle.

**Ce que fait la clé** :
- l'app propose d'abord, tout de suite, les adresses déjà lues sur cet appareil : Schichten et Baustellen, logement d'aujourd'hui, demandes d'avant, adresse de départ, adresses trouvées depuis l'ouverture ;
- on peut aussi taper le nom de la Baustelle ;
- dès qu'une correspond, rien ne part au dehors. Sinon le service est demandé, après 0,9 seconde sans frappe ;
- seules les adresses que la fiche accepte (rue, numéro, ville) sont proposées.

**Limites** : le logement n'est proposé que si un autre écran l'a déjà lu. Les véhicules n'ont pas d'adresse dans l'app. La mémoire commune (`fix:adressen_server_1224`) ne peut pas proposer : elle garde l'empreinte de la question, pas son texte.

**Rückweg** : « aus » ou absente → le chemin d'hier.

**Empfehlung: an**

**Banc** : `src/modules/kraftstoff/__tests__/adress-vorschlaege-1224.test.js`.
