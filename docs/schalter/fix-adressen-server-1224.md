# fix:adressen_server_1224 — une mémoire commune pour les adresses

**Clé** : `read_from["fix:adressen_server_1224"] = "an"` — **livrée AUS** (absente).

**Profil** : toutes les personnes. Aucun droit changé, aucun calcul de paie touché.

**Le défaut** : pour trouver le point d'une adresse ou la longueur d'une route, chaque appareil envoie l'adresse (domicile compris) à trois services étrangers (nominatim, photon, OSRM). Une adresse trouvée n'est gardée qu'après un clic dans la page ; une adresse introuvable est redemandée à chaque ouverture.

**Premier essai, abandonné** (24.12., staging) : passer par notre serveur. nominatim et photon lui répondent 403, avec ou sans nom. La fonction Edge `adressen` et la migration `20261224000100` sont retirées.

**Ce que fait la clé** :
1. l'app demande d'abord à notre base ;
2. rien là : l'appareil demande lui-même au service, comme hier ;
3. il rend la réponse à la base, qui la garde pour toute l'entreprise. Un lieu trouvé reste ; « introuvable » est redemandé après 30 jours ; un refus n'est jamais gardé.

**Ce qui entre dans la base** : la forme exacte des trois services, un point en Allemagne, rien d'autre. La question n'est pas gardée, seulement son empreinte. Une réponse gardée ne s'écrase pas.

**Qui rend** : les comptes du bureau qui écrivent déjà ce cache aujourd'hui. Un Mitarbeiter lit la mémoire mais n'y pose rien, comme hier : ces kilomètres entrent dans le Kraftstoff. Une adresse que seul un Mitarbeiter demande ressort donc à chaque ouverture, jusqu'à ce que le bureau la demande une fois.

**Pas couvert** : les propositions pendant la frappe dans la demande de Kraftstoff (photon, cinq lignes) ; deux appareils qui posent la même question neuve au même instant la posent tous les deux.

**Base muette** : le chemin d'hier, rien n'est rendu.

**Ordre de pose** : 1. migration `20261224000200` (elle enlève aussi ce que `20261224000100` a laissé sur le staging) ; 2. la clé. Retirer la fonction Edge `adressen` du staging.

**Rückweg** : « aus » ou absente → le chemin d'hier. Inverse : `supabase/rollback/20261224000200_adressen_gemeinsam_1224_inverse.sql`.

**Empfehlung: an** — après la pose de la migration.

**Bancs** : `src/lib/__tests__/adressen-server-1224.test.js`, `src/lib/__tests__/adressen-server-1224-pglite.test.js`.
