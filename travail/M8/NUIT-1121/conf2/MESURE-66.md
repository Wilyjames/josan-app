# MESURE n°66 — « un Mitarbeiter modifie un existant qu'il n'a pas le droit de changer » — 2026-11-21T03:40Z

Branche `m8/nuit-storage-miroir-mesure-1121` @665fdf929d (base 3858760959), BANCS SEULS :
- `src/__tests__/m8-nuit-1121/storage-miroir-mesure-matrice-pglite.test.js` (29 cas)
- `src/__tests__/m8-nuit-1121/storage-miroir-mesure-kollision-conf2-pglite.test.js` (2 cas)

Monde : PGlite, toutes les migrations, droits de prod, RLS par compte, 41 règles Mitarbeiter armées, vrai client (supabase.js, storage.js, kvEigen*.js). Carte : eigen_* + mae:client de la prod (+ kraftstoff:chat_zuruecknehmen). NON rejoué sous lies_zeile.* / schreib_zeile.* / kvs:* de la prod.

Geste : session neuve du compte Mitarbeiter, sGet (sa part), modification, sSet (« sSet » = comme le repository de la clé l'écrit ; « porte » = repository réel). Puis rechargement (même stockage local) et 3 retours de réseau (ausstandSenden).

## A. Le poste RÉEL (rôle « mitarbeiter » retenu sur l'appareil — AuthGate.jsx:109 → lib/eigenVorab.js:30)

| clé | cas (voie) | serveur | file | miroir (sGet) | ÉCART | un écran de prod l'atteint-il aujourd'hui ? |
|---|---|---|---|---|---|---|
| state:fuelreq | l'entrée d'un autre (sSet) | 200 eintrag, rien gardé | vide | le serveur | OUI : succès annoncé, rien gardé | pas vu d'écran qui renvoie l'entrée d'un autre ; non prouvé |
| state:fuelreq | champ interdit de la sienne (sSet) | 200, rien gardé | vide | le serveur | OUI (idem) | candidats non mesurés : kraftstoff/repository.js:1435 belegErgaenzen, :1549 belegverlustErfassen, :551 einreichen (correction) sur un écran périmé |
| state:fuelreq | chats, ajout seul (sSet) | 200, rien gardé | vide | le serveur | OUI (idem) | non |
| state:fuelreq | chats, ajout seul (porte chatZuruecknehmen) | 200, rien gardé | vide | le serveur | OUI : la porte rend le message « zurückgenommen » | NON aujourd'hui : aucun écran Mitarbeiter n'appelle kraftstoff/repository.js:2570 (constat M8.fuhrpark kdyl) |
| state:antraege | l'entrée d'un autre (sSet) | REFUS 403 « fremder Eintrag wird nicht verändert » | verweigert | intact | non | — |
| state:antraege | champ interdit (status) (sSet) | REFUS 403 « ein eingereichter Antrag ändert sich … nur durch … » | verweigert | intact | non | — |
| state:sonstige_antraege | l'entrée d'un autre (sSet) | 200, rien gardé | vide | le serveur | OUI (succès annoncé) | non prouvé (réponse à un Tausch qui ne le vise pas : non mesuré) |
| state:sonstige_antraege | champ interdit (status) (sSet) | REFUS 403 « eigener Eintrag s1: status … » | verweigert | intact | non | — |
| state:sonstige_antraege | checkins, ajout seul (sSet) | 200, rien gardé | vide | le serveur | OUI (succès annoncé) | non prouvé |
| state:conf2 | la ligne d'un autre | REFUS 403 « fremder Eintrag <tag>_<nom> wird nicht verändert » | verweigert | intact | non | — |
| state:conf | la ligne d'un autre | REFUS 403 (idem) | verweigert | intact | non | — |
| state:anwesen | une Schicht qui n'est pas la sienne | REFUS 403 (idem) | verweigert | intact | non | — |
| state:ist | une Schicht qui n'est pas la sienne | REFUS 403 (idem) | verweigert | intact | non | — |
| state:psaq | une Schicht qui n'est pas la sienne | REFUS 403 (idem) | verweigert | intact | non | — |
| state:durchfuehrung | une ligne existante | REFUS 403 « nur der Nachzug … » | verweigert | intact | non | — |
| state:wa | sa ligne (rien n'y est à lui) | REFUS 403 « nur der Nachzug … » | verweigert | intact | non | — |
| state:verf | la sous-carte d'un autre | REFUS 403 « fremder Eintrag <id> … » | verweigert | intact | non | — |
| state:msgs | le message d'un autre fil | REFUS 403 « fremder Eintrag … » | verweigert | intact | non | — |
| state:msgs | texte d'un message de la Dispo dans SON fil | REFUS 403 « Eintrag n1: text: dieser Teil wird hier nicht verändert » | verweigert | intact | non | — |
| témoins | fuelreq (porte chatSenden), conf2 (sa ligne) | 200 + gardé | vide | = serveur | non | — |

Refus nommé (13 cas) : sSet LÈVE le texte allemand du serveur ; la saisie reste en file « verweigert » (ne repart pas seule), le miroir ne la montre pas ; au premier retour de réseau elle sort vers le Papierkorb (1 entrée), 0 appel d'écriture. Écran = serveur.
Les 9 clés par ligne n'ont pas de « champ interdit de la sienne » ni d'« ajout seul » dans leurs règles (karte : la ligne entière est à lui ou ne l'est pas) — sauf state:msgs (mesuré) et state:ist « geprüft » (trg_15z), NON mesuré (demande un plan).

## B. Un poste SANS rôle retenu (le harnais des bancs d'avant ; kvEigen « streng »)

Les 6 mêmes chutes silencieuses : la porte du magasin LÈVE « Nicht gespeichert: <clé> — der Server hat die Änderung nicht übernommen. Bitte erneut speichern. » (lib/kvEigen.js:170) ; lib/storage.js prend cette erreur pour un tunnel : sSet RÉSOUT, la saisie reste en file « netz », sGet la ressert (tout de suite, rechargé, après les retours), et CHAQUE retour de réseau la rejoue (1 appel, 200, rien gardé) — sans fin. L'écart se referme à la prochaine écriture réussie de la clé. C'est ce que le banc de M8.fuhrpark (hjr6) a vu ; ce n'est PAS le poste d'un Mitarbeiter connecté.

## C. « Kollision (veraltet): state:conf2 » — deux réponses hors ligne (porte réelle bestaetigungRepository.antwort)

| temps | porte | file | sGet (sa ligne) | serveur |
|---|---|---|---|---|
| 1re réponse dans le tunnel | ok | netz | 1re = bestaetigt | inchangé |
| 2e réponse, même onglet | LÈVE « Kollision (veraltet): state:conf2 » | kollision | LES DEUX = bestaetigt | inchangé |
| 3e essai, même onglet | LÈVE (même texte) | kollision | idem | inchangé |
| retour du réseau | — | vide (1 écriture, 200, gesendet 2) | les deux | LES DEUX gardées |
| témoin : app rechargée entre les deux | ok, ok, ok | netz | les deux | les deux gardées |

Écran : src/modules/ma/MaPlan.jsx:290 `catch(err){toast(err.message,"err")}` montre le texte interne brut « Kollision (veraltet): state:conf2 » (pas KOLLISION_MELDUNG, storage.js:329) ; src/modules/bestaetigung/hooks.js:108-110 remet l'affichage optimiste d'avant. Rien n'est perdu : la réponse refusée à l'écran part quand même au retour du réseau. ÉCART à l'envers (écran : échec ; serveur : gardé). Atteint aujourd'hui par tout Mitarbeiter qui répond à deux Schichten dans un tunnel sans recharger (hooks.js:106 → befehle.js:212 → repository.js:357).
