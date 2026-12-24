# FILE DES LOTS — un lot, une mise en ligne (ordre du Chef, 24.12. 06:51)

Dès qu'un lot est prêt : **une ligne en bas de « À poser »**, poussée tout de suite. COORD2 lit ce fichier toutes les dix minutes, le pose seul, puis écrit l'heure dans « Posés ».
La branche contient la production du moment (`git merge` de la dernière version de « Posés »), rien d'autre qui ne soit pas prêt. Pas de réunion de plusieurs lots. Pas d'attente d'un « BON ».

Forme : `sha | branche | ce que le Chef verra, une phrase | migration (dossier) ou — | clé et valeur, ou —`

## À poser
- **URGENT, ordre tapé du Chef (07:15), DEVANT TOUT** : e23292700f30786b6321e49453ef2a91a41b3588 | c4/planungsassistent-oben-1224 | Wochenplan : le Planungsassistent est de nouveau ouvert, en haut du planning, comme avant le 23.12. | — | éteindre `seite:ein_block_1224` avec ce lot (elle range des panneaux de travail dans une ligne fermée)
- 3fe829516322757f7ff0b1e2c5ff2afbc48a4db7 | c4/lexoffice-zuschneiden-1224 | Tankbeleg : rogner jusqu'à l'envoi vers Lexoffice, bouton visible au téléphone, la clé du serveur n'est plus niée | — | —
- 01beac38482b14b2d118b4c419ef6af314ced689 | c4/listen-schatten-1224 | Longues listes : l'ombre du bas ne passe plus par une animation du navigateur, qui figeait un banc Chromium (CSS-BUERO, mesuré à 390 et 1440 : l'app, elle, ne se fige pas ; pas urgent) | — | —
- 534ebbaf9db (remplace f808ac27e33) | c4/h98-lohn-kette-1224 | La paie avec le jumeau, jusqu'à l'Auszahlung | 20261224000600, posée dans les deux bases à 07:14 | aucune clé neuve
- e3a244494f693df9e559d6c1c7fbc135457af06d | c4/lot-ja-recht-1224 | « Ja » à un ordre : le droit se vérifie d'abord, un compte sans droit n'apprend plus rien de l'ordre (rien de visible pour le Chef) | 20261224001700, seule (supabase/migrations) ; attendre « kein warning » | —
- 9a5105c20ba7880fc9e47c6099665e0f598b9de5 | c4/lot-prognose-erste-woche-1224 | Prévision dès la première semaine mesurée, avec le nombre de semaines sur lequel elle s'appuie ; la Spanne vient avec la deuxième | 20261224001800 (supabase/migrations), avec l'app | aucune clé neuve ; la carte « Festgehaltene Prognosen » reste sous planspiel:prognose_datiert_1223
- aeec8da58d62b86bc3ca4d2b6398727713af034a | c4/h98-eine-zahl-1224 | Au téléphone, les trois premières choses de « Bei dir » se lisent à 1,6 s pendant que l'app se charge ; Koordination, Radar et bouton J disent le même nombre ; contient aussi 626af639c0c de Z0 (un nombre pas fini dit « Wird gezählt ») | — | —
- 308c2b829d3 | c4/h98-krank-gearbeitet-1224 | Krankmeldung et Schicht le même jour : la Durchführung demande ce qui est vrai, un seul des deux est payé ; et la vraie raison quand il ne reste rien à constater | — | `lohn:krank_tag_antwort_1224` reste éteinte (elle change des montants ; à allumer après la relecture de Z4)

## En cours de pose
- 21aa09a3b16 | c4/h98-ma-abend-1224 | Mitarbeiter : clavier ouvert dans le chat, grande écriture, Unfallmeldung refusée | — | —

## Posés (production, heure de Berlin)
| Heure | Version | Lot |
|---|---|---|
| 06:57 | e693a0bb127 | h104, réunion (la dernière) |
| 07:05 | 73884fbbf7f | h105 = c4/h98-naechste-1224 @ e95490ce4d8, avec trois clés à 07:10 |
