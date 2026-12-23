# start_wiederholt_1223 — « Keine Verbindung zum Server » à l'ouverture : l'app redemande seule

**Clé** : `read_from["start_wiederholt_1223"] = "an"` — **livrée AUS** (absente). Aucune migration, rien d'écrit, aucune déconnexion.

**Pourquoi** : vu par C4-ABNAHME-3 (h96c) : serveur muet 20 s à l'ouverture, l'écran de panne reste même quand le serveur est revenu (3 min attendues) ;
un clic sur « Erneut versuchen » suffit. Aucune clé d'aujourd'hui ne redemande depuis cet écran : `start_wache_netz_tot` garde la session,
`netz:app_config_wache` évite une lecture sans session.

**Ce que fait la clé** (`src/lib/startWiederholt.js`) : la même demande que « Erneut versuchen », toute seule. Toutes les 15 s la première minute, puis 30 s
pendant deux minutes, puis chaque minute ; dans les 5 s au retour du réseau ou de la page, jamais deux demandes en moins de 10 s. Chaque demande est décalée au hasard de 0 à 5 s :
cent appareils simulés, tombés ou revenus ensemble, font 25 demandes par seconde au plus (100 dans la première version, 602808c75f8). Page cachée ou navigateur
hors ligne : rien. L'écran, « Erneut versuchen » et « Abmelden » ne bougent pas pendant la demande. Vaut pour les deux écrans de panne : profil non lu, session
non lue. Une réponse du serveur (droit, session morte, trop de demandes) n'est jamais redemandée.

**Les clés aussi** (`backendFlag.js`, fin du fichier) : quand la première lecture d'`app_config` tombait, la suivante ne partait que 5 minutes plus tard ;
serveur revenu, toute l'app tournait jusque-là clés éteintes. Sous la clé, tant qu'aucune carte n'est lue, elle est redemandée au même rythme, et avec chaque
demande de l'écran de panne. Sans session ou après un 401 : rien ne part, comme aujourd'hui.

**Gardée sur l'appareil** : comme `start_wache_netz_tot`, la dernière valeur lue reste dans `v2:schalter_gemerkt` (la carte n'est pas lisible à ce moment). Un
appareil ne connaît donc la clé qu'après une ouverture réussie depuis qu'elle est allumée. Rien à constater côté serveur.

**Essayé à l'écran** (23.12, banc à base inventée, clés de la prod, 1440 et 390 ; serveur muet à l'ouverture, appareil sans profil retenu) :
- profil non lu, serveur muet encore 20 s puis de retour : clé « an », l'app s'ouvre seule 14,3 s après le retour (11,2 à 14,8 s avec l'étalement) ; clé absente, l'écran reste (70 s attendues) ;
- page cachée 50 s, ou navigateur hors ligne 40 s, serveur revenu : aucune demande ; dès la page visible ou « online », l'app s'ouvre en 5,8 à 8,5 s (3,9 à 5,3 s avant l'étalement) ;
- saisie du Wochenplan faite pendant la coupure, page rechargée, écran de panne, retour (avec `fix:plan_funkloch_1223`) : au serveur moins de 0,5 s après
  l'ouverture, une seule écriture, copie effacée de l'appareil ; connexion cassée et requêtes suspendues, 1440 et 390. Avant ce lot, elle pouvait attendre le
  chargement suivant ;
- les boutons restent, l'écran ne clignote pas, aucune déconnexion.

**Ce que la clé ne règle pas** : l'écran « Die Sitzung ließ sich noch nicht laden » (jeton expiré, renouvellement sans réponse). Si la connexion casse ou si la
réponse arrive tard, l'app s'ouvre seule en moins de 1,5 s, avec ou SANS la clé. Si la requête reste suspendue sans fin, ni la clé ni « Erneut versuchen » n'aident :
la bibliothèque de session partage la même demande en cours ; seul un rechargement de la page ouvre l'app. C'est déjà le cas aujourd'hui, à traiter à part.

**Pas essayé** : vrai téléphone, vraie base, deux onglets, cadence de 30 s et 60 s à l'écran (tests seulement).

**Rückweg** : « aus » ou absente → l'écran d'hier. Un appareil resté sans serveur garde « an » jusqu'à sa prochaine lecture réussie de la carte.

**Empfehlung: an**

**Banc** : `src/lib/__tests__/start-wiederholt-1223.test.js` ; essai à deux tailles : `scripts/planspiel-direkt-1223/` (branche c4/direkt-k11-1223).
