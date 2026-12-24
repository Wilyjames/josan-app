# fix:adressen_server_1224 — les adresses passent par notre serveur

**Clé** : `read_from["fix:adressen_server_1224"] = "an"` — **livrée AUS** (absente).

**Profil** : toutes les personnes. Aucun droit changé, aucun calcul de paie touché.

**Le défaut** : pour trouver le point d'une adresse ou la longueur d'une route, le navigateur envoie l'adresse (domicile compris) à trois services étrangers (nominatim, photon, OSRM). Une adresse trouvée n'est gardée qu'après un clic dans la page ; une adresse introuvable est redemandée à chaque ouverture.

**Ce que fait la clé** :
- l'appareil ne parle plus qu'à notre serveur (fonction Edge `adressen`) ;
- le serveur demande chaque question une fois, puis garde la réponse : un lieu trouvé reste, « introuvable » est redemandé après 30 jours ; un refus n'est jamais gardé ;
- le service étranger voit notre serveur, plus l'appareil de la personne. Il reçoit encore l'adresse, la première fois, sans nom ;
- une demande par seconde et par service pour toute l'entreprise, 300 neuves par compte et par heure ;
- la fonction ne répond pas : « Die Karte antwortet gerade nicht », jamais le chemin direct.

**Ordre de pose** : 1. migration `20261224000100` ; 2. fonction Edge `adressen` (index.ts et regeln.js) ; 3. la clé. La clé sans la fonction : plus aucune distance neuve.

**Rückweg** : « aus » ou absente → le chemin d'hier. Inverse : `supabase/rollback/20261224000100_adressen_server_1224_inverse.sql`.

**Empfehlung: an** — après la pose des deux premiers.

**Bancs** : `src/lib/__tests__/adressen-server-1224.test.js`, `src/lib/__tests__/adressen-server-1224-pglite.test.js`.
