# MA-3 · Meine Sachen : reprise (24.12.2026)

**Mission.** App Mitarbeiter, mes écrans (Anträge, Tank, Material, Nachweise, Profil) : contrôlés dans l'app montée à 360 et 390, corrigés, mots simples. Suite demandée par COORD4 : 1. aucun Tankbeleg perdu quand tout le serveur est en panne ; 2. Vorschuss vu à l'écran ; 3. le même essai pour l'Unterschrift, le Tagesbericht et l'Unfall, avec MA-2. Un lot par point.

## Fini, inscrit dans FILE-LOTS-1224.md
- 6bbe5a175eb809a794b870482d002b133734f5bf, c4/ma3-beleg-ehrlich-1224 : « wartet auf Netz » dit vrai (J1, J8). Contient c246dc4469d (Tank, Material) et 8a9d5909807. MA-RECETTE doit le rejouer.
- 2b83f130c300a2f6490809ffb195f7910f2d59b6, c4/h98-tunnel-1224 : retour après une panne.
- 5a88c66025bb2095b6e6c2f6a9bd99b5f91d9303, c4/ma3-beleg-sicher-1224 : le Tankbeleg n'est plus perdu en panne. En production (zug5). Clé `tank:beleg_ausgang_1224` à allumer avec.
- fcbf5f41a998b088b18fbfe69a6de6852aad962e, c4/ma3-meldungen-panne-1224 : Unfall, Schaden, PSA, Bautagebuch, Tagesbericht en panne. Sans clé.
- 4f735eae4d308f6ca286d2066a7642a7ed9368c5, c4/ma3-rueckfrage-1224 : répondre à une Rückfrage (Vorschuss, Tausch). Sans clé.
- 811be327bb294b9c053ae072d5c02d4a32b657c2, c4/ma3-beleg-satz-1224 : le bandeau sans réseau (J1). Sans clé.
- 23a5e8f2fd3f65b1e208415b5dcdb3952308947b, c4/ma3-josan-telefon-1224 : Josan au téléphone, le bon jour dans le formulaire. Sans clé.
- 355ec52ffa6df42fa15480c6b30628893cc5cb80, c4/ma3-netz-mitte-1224 : réseau lent, coupure, deux appareils (F2). Clé `ma:zwei_geraete_1224` à allumer.
- a5e2dcb8d58ae624bd81fcf42ffca58a8a95711d, c4/ma3-bautagebuch-zwei-1224 : Bautagebuch sur deux téléphones. Même clé.

## Prochain pas exact
En cours (24.12, 21:30) : essais des lots 21 (c4/ma3-uebergabe-sagt-1224) et 22 (c4/ma3-sieben-reste-1224), puis les inscrire dans « À poser ». Tout le reste est dit à la fin de MA-3-SACHEN.md. Base : c4/zug34-stand-2055. Ne plus écrire de « Lookbehind » dans src (iPhones anciens).

## Pièges
- La photo en attente dans `josan-dateien` (lib/files.js) porte maintenant son compte (5a88c66025b).
- Clone partiel : `git blame` et `git grep` sur une vieille version téléchargent fichier par fichier ; l'essai regles-ecran-app-1219 semble alors bloqué.
- La même photo pour deux Belege est refusée comme doublon : juste. Prendre deux images dans l'essai.
- storage.js est à A5. titel-normal-ma-1222 (App.jsx) est déjà rouge sans ce lot.
- L'app rouverte en pleine panne montre « Keine Verbindung zum Server » : normal, elle revient seule.

## J'attends
- MA-RECETTE : verdict sur J1 et J8.
- « Die Gesamtschleife ist noch nicht gelesen », environ 2 min après une panne : donné à Z2.
