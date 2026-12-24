# MA-3 · Meine Sachen : reprise (24.12.2026)

**Mission.** App Mitarbeiter, mes écrans (Anträge, Tank, Material, Nachweise, Profil) : contrôlés dans l'app montée à 360 et 390, corrigés, mots simples. Suite demandée par COORD4 : 1. aucun Tankbeleg perdu quand tout le serveur est en panne ; 2. Vorschuss vu à l'écran ; 3. le même essai pour l'Unterschrift, le Tagesbericht et l'Unfall, avec MA-2. Un lot par point.

## Fini, inscrit dans FILE-LOTS-1224.md
- 6bbe5a175eb809a794b870482d002b133734f5bf, c4/ma3-beleg-ehrlich-1224 : « wartet auf Netz » dit vrai (J1, J8). Contient c246dc4469d (Tank, Material) et 8a9d5909807. MA-RECETTE doit le rejouer.
- 2b83f130c300a2f6490809ffb195f7910f2d59b6, c4/h98-tunnel-1224 : retour après une panne.

## À moitié fait : point 1
Branche **c4/ma3-beleg-sicher-1224** @ 92ea98bc85409c27184d8859e89f4cc634e43002 (WIP). Contient 6bbe5a175eb et a8a670e55b1 (MA-2). PAS dans FILE-LOTS, pas à poser.
- Trouvé : pendant la panne, le verrou du mois n'est pas lisible, donc la porte refuse le Beleg (`lohn:sperre_failclosed`, voulu). La photo et le montant revenaient déjà en rouvrant la feuille (`ma:entwurf_bleibt_1224`), mais rien ne partait seul.
- Fait : `src/modules/kraftstoff/belegAusgang.js`, clé `tank:beleg_ausgang_1224`, AUS, fiche écrite, aucune migration. Photo et saisie gardées avant le premier essai, puis renvoyées par la même porte. Le verrou ne change pas.
- Vu à 360, clé allumée : panne totale et app fermée (arrive seul, une fois, environ 30 s après le retour) ; app tuée pendant l'envoi ; pendant la photo (revient dans la feuille) ; deux Belege ; photo de 10,8 Mo ; plus de place (la feuille reste ouverte, un second appui l'envoie) ; mois clos entre-temps (refus dit, photo gardée) ; une autre personne sur le même téléphone ne voit rien et n'envoie pas le Beleg.
- Pas vu : le Beleg qui part quand la première personne se reconnecte. Prouvé par le test seulement ; l'essai s'est arrêté sur un clic « Abmelden » qui n'a pas abouti, cause pas cherchée.
- Test : `beleg-ausgang-1224.test.js`, 8 verts. Fichiers voisins PAS joués.

## Prochain pas exact
1. Rejouer « andere Person » : `scripts/ma-sachen-1223/offen.mjs` avec la clé allumée, puis envoyer `scripts/ma-sachen-1223/proben/beleg-ausgang.js` (mode d'emploi en première ligne).
2. Tests voisins : src/modules/kraftstoff, maB3, ma-design, maHeute, et src/lib. Attention aux tests qui lisent le texte de TankBlattBeleg.jsx et hooks.js.
3. Vérifier la clé éteinte : rien ne change.
4. Réunir la production du moment, pousser, une ligne dans FILE-LOTS avec la clé, prévenir COORD4 et MA-RECETTE.
5. Puis Vorschuss à l'écran (liste courte d'Anträge, sans réseau), puis Unterschrift, Tagesbericht, Unfall.

## Pièges
- La photo en attente dans `josan-dateien` (lib/files.js) n'a pas de compte. Dans l'essai, un fichier était en base pendant que l'autre personne était connectée : à vérifier, sans doute parti sous son compte. Le Beleg, lui, n'est pas parti.
- La même photo pour deux Belege est refusée comme doublon : juste. Prendre deux images dans l'essai.
- storage.js est à A5. titel-normal-ma-1222 (App.jsx) est déjà rouge sans ce lot.
- L'app rouverte en pleine panne montre « Keine Verbindung zum Server » : normal, elle revient seule.

## J'attends
- Rien de MA-2 : il a répondu, les trois cas (Unterschrift, Tagesbericht, Unfall) sont tous à MA-3, ni joués ni commencés. Son a8a670e55b1 garde le fichier en cas de panne, pas les données de la demande ; vu à l'écran pour le LN seulement, Tankbeleg et Krankmeldung par test.
- MA-RECETTE : verdict sur J1 et J8.
- « Die Gesamtschleife ist noch nicht gelesen », environ 2 min après une panne : donné à Z2.
