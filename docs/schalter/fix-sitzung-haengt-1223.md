# fix:sitzung_haengt_1223 — le renouvellement de session suspendu a une échéance

**Clé** : `read_from["fix:sitzung_haengt_1223"] = "an"` — **livrée AUS** (absente). Aucune migration, rien d'écrit au serveur par l'app elle-même.

**Pourquoi** : la bibliothèque de session (auth-js) partage un seul renouvellement entre tous ses appelants, sans échéance. Si le réseau ne tranche jamais la
requête, l'écran « Die Sitzung ließ sich noch nicht laden » reste, même serveur revenu ; « Erneut versuchen » n'aide pas, seul un rechargement en sort.

**Ce que fait la clé** (`src/lib/sitzungErneuern.js`, posé sur le `fetch` de la partie session du client, dans `src/supabase.js`) : la requête suspendue est coupée au bout de 20 s, puis
30, 45 et 60 s, et renvoyée 2 à 5 s après. auth-js ne voit qu'une seule demande, plus longue : rien n'est effacé, personne n'est déconnecté.
- **Un seul renouvellement à la fois, tous onglets compris** : verrou du navigateur, tenu jusqu'à ce que le nouveau jeton soit enregistré. Un onglet qui attend
  relit la session enregistrée et la prend : il n'envoie rien.
- **Réponse perdue** : le même jeton est renvoyé. Le serveur Supabase le prévoit (lu dans son code public, `internal/tokens/service.go` : le parent du jeton actif
  rend le jeton actif). Pas essayé sur le vrai serveur.
- **Onglet gelé avec le verrou** : repris au bout de 75 s, sa requête est coupée.
- Un refus du serveur et une connexion qui casse passent comme aujourd'hui. Page cachée ou hors ligne : pas de nouvel envoi. Navigateur sans verrou
  (`navigator.locks`) : le chemin d'aujourd'hui.

**Essayé à l'écran** (23.12, banc à base inventée, clés de la prod, serveur qui fait tourner les jetons et refuse un jeton usé pour les essais à deux onglets) :

| Essai | Clé absente | Clé « an » |
|---|---|---|
| Suspendu, serveur revenu après 22 s (1440 et 390) | bloqué, 80 s attendues | l'app s'ouvre seule, 1,2 à 4,5 s ; une fois 36,5 s, quand le 2e envoi était parti juste avant le retour |
| Lent, réponse en 15 s (1440 et 390) | un envoi, ouverte | pareil |
| Deux onglets, réponse en 2 s (1440) | deux envois en même temps | un seul envoi, les deux ouverts |
| Deux onglets, suspendu 25 s (1440) | les deux bloqués, 100 s attendues | ouverts en 19 et 20 s, jamais deux envois ensemble |
| Deux onglets, réponse perdue (1440) | les deux bloqués | ouverts en 18 et 19 s, un seul renouvellement, aucun refus |

Aucune déconnexion dans aucun essai. Rejoué sur h96e ; à deux onglets, cinq passages de plus avec l'origine de chaque envoi notée : jamais plus d'une demande ouverte. Attente la plus longue après le retour : une échéance entière, donc jusqu'à environ une minute après une longue panne.

**Ajouté le 23.12., même clé — le jeton expire pendant la coupure.** Réseau coupé 75 s, jeton expiré : au retour, l'app fermait la session et repartait sur
l'écran de connexion puis la page d'accueil (vu à 1440, sur h96g : 7 à 9 s après le retour, 2 passages sur 2 ; pas à 390, 1 passage). Cause : un renouvellement
tombé faute de réseau comptait comme « renouvelé sans effet », et le 401 suivant déconnectait (`src/lib/sitzung-tot.js`). Sous « an », il ne compte plus ; le 401 suivant redemande un
renouvellement, un seul par 5 s. Un refus du serveur, ou un renouvellement réussi suivi d'un 401, ferme toujours la session. Essayé sur h96k : 1440 et 390, un passage
chacun, l'écran ouvert reste et relit 6 s après le retour. Conséquence voulue : tant que le serveur de connexion lui-même est en panne, personne n'est déconnecté.

**Pas essayé** : vrai serveur Supabase, vrai téléphone, Safari, onglet réellement gelé par le navigateur (tests seulement), deux onglets à 390.

**Gardée sur l'appareil** comme `start_wache_netz_tot` (`v2:schalter_gemerkt`) : la session se renouvelle avant toute carte. Un appareil ne connaît la clé qu'après une
ouverture réussie depuis qu'elle est allumée.

**Rückweg** : « aus » ou absente → le chemin d'hier, dès la prochaine carte lue.

**Empfehlung: an** — d'abord en staging, avec deux onglets et un jeton expiré : c'est le seul endroit où la vraie rotation des jetons se vérifie.

**Banc** : `src/lib/__tests__/sitzung-haengt-1223.test.js` (vrai client auth-js).
