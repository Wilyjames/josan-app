# MA-3 · Meine Sachen : reprise (24.12.2026)

**Mission.** App Mitarbeiter, mes écrans (Anträge, Tank, Material, Nachweise, Profil) : contrôlés dans l'app montée à 360 et 390, corrigés, mots simples. Suite demandée par COORD4 : 1. aucun Tankbeleg perdu quand tout le serveur est en panne ; 2. Vorschuss vu à l'écran ; 3. le même essai pour l'Unterschrift, le Tagesbericht et l'Unfall, avec MA-2. Un lot par point.

## Fini, inscrit dans FILE-LOTS-1224.md
- 6bbe5a175eb809a794b870482d002b133734f5bf, c4/ma3-beleg-ehrlich-1224 : « wartet auf Netz » dit vrai (J1, J8). Contient c246dc4469d (Tank, Material) et 8a9d5909807. MA-RECETTE doit le rejouer.
- 2b83f130c300a2f6490809ffb195f7910f2d59b6, c4/h98-tunnel-1224 : retour après une panne.
- 5a88c66025bb2095b6e6c2f6a9bd99b5f91d9303, c4/ma3-beleg-sicher-1224 : le Tankbeleg n'est plus perdu en panne. Clé `tank:beleg_ausgang_1224` à allumer avec.
- fcbf5f41a998b088b18fbfe69a6de6852aad962e, c4/ma3-meldungen-panne-1224 : Unfall, Schaden, PSA, Bautagebuch, Tagesbericht en panne. Sans clé.
- 9c6fc1f3faedf06c127acc851991eeaed7dbe321, c4/ma3-rueckfrage-1224 : répondre à une Rückfrage (Vorschuss, Tausch). Sans clé. Contient 5a88c66025b : à poser après lui, ou à sa place avec sa clé.
- 811be327bb294b9c053ae072d5c02d4a32b657c2, c4/ma3-beleg-satz-1224 : le bandeau sans réseau (J1). Sans clé.

## Prochain pas exact
Plus rien à coder. Ce qui a été vu et ce qui ne l'a pas été : prets/MA-3-SACHEN.md, lot 14.

## Pièges
- La photo en attente dans `josan-dateien` (lib/files.js) porte maintenant son compte (5a88c66025b).
- Clone partiel : `git blame` et `git grep` sur une vieille version téléchargent fichier par fichier ; l'essai regles-ecran-app-1219 semble alors bloqué.
- La même photo pour deux Belege est refusée comme doublon : juste. Prendre deux images dans l'essai.
- storage.js est à A5. titel-normal-ma-1222 (App.jsx) est déjà rouge sans ce lot.
- L'app rouverte en pleine panne montre « Keine Verbindung zum Server » : normal, elle revient seule.

## J'attends
- Rien de MA-2 : il a répondu, les trois cas (Unterschrift, Tagesbericht, Unfall) sont tous à MA-3, ni joués ni commencés. Son a8a670e55b1 garde le fichier en cas de panne, pas les données de la demande ; vu à l'écran pour le LN seulement, Tankbeleg et Krankmeldung par test.
- MA-RECETTE : verdict sur J1 et J8.
- « Die Gesamtschleife ist noch nicht gelesen », environ 2 min après une panne : donné à Z2.
