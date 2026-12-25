# netz:letzter_stand_1225 — réseau faible ou coupé : l'app s'ouvre et garde le dernier état lu

**Clé** : `read_from["netz:letzter_stand_1225"] = "an"` — **livrée AUS** (absente). Aucune migration. Rien d'autre à allumer.

**Pourquoi** (Chef, 25.12, téléphone Android, WLAN faible) : « Ganzes Team » vide avec un cadenas, la carte des semaines non lues posée au-dessus du
chat, l'app inutilisable. Le serveur répondait bien ; c'est la liaison du téléphone.

**Ce que fait la clé**
- **L'ouverture** (`lib/startFrist1225.js`) : après 6 s d'écran de départ, l'app s'ouvre avec les copies de l'appareil, puis tout se relit seul. Sans copie du plan (premier jour), elle attend comme avant.
- **La connexion** (`lib/sitzungGeraet1225.js`) : une session enregistrée que le réseau n'a pas pu renouveler reste valable à l'écran ; plus de page « Anmelden » pour une panne. Un refus du serveur et les 25 minutes sans geste ferment comme avant. Le renouvellement est redemandé à 5, 10, 20, 30 s.
- **Les Schalter** (`data/backendFlag.js`, fin du fichier) : la dernière carte lue sert si le serveur se tait. Avant, l'app rouverte sans réseau montrait ses anciens écrans. Les clés `autopilot:` n'en font pas partie.
- **Le chat** (`lib/letzterStand1225.js`) : « Ganzes Team », « Alle Mitarbeiter » et les groupes montrent les derniers messages lus (« Stand 17:43 · kein Netz »). On peut écrire ; le message porte « wartet auf Netz » et part au retour, une seule fois. Un vrai refus de droit reste un refus et efface la copie.
- **Le plan** : une semaine déjà lue se montre depuis la copie, avec sa date. La carte des semaines n'apparaît que sur les écrans qui se servent du plan.
- **Le réessai** : 5, 10, 20, 40, puis 60 s, et tout de suite au retour du réseau.

Les copies sont dans IndexedDB, par compte, effacées à la déconnexion, 30 jours au plus. Elles ne servent jamais de base à un enregistrement du plan.

**Mesuré** (Chromium, 412 px, base inventée, rôle bureau ; 9 à 34 s par demande, deux sur trois sans réponse) :

| | avant | après |
|---|---|---|
| réseau très lent, l'app s'ouvre | pas en 75 s | 10 s |
| réseau très lent, session à renouveler | 63 s | 14 s |
| réseau coupé, session à renouveler | page de connexion | 14 s, avec le dernier état |
| « Ganzes Team » sans réseau | cadenas, écrire impossible | derniers messages, le nouveau part au retour (2 à 12 s) |

**Gardée sur l'appareil** : un téléphone connaît la clé après une ouverture réussie depuis qu'elle est allumée.

**Pas essayé** : vrai téléphone, vraie base.

**Rückweg** : `update app_config set value = value - 'netz:letzter_stand_1225' where key = 'read_from';` → le comportement d'avant à la prochaine lecture de la carte (5 min au plus).

**Empfehlung: an**

**Banc** : `src/lib/__tests__/letzter-stand-1225.test.js`
