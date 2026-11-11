---
id: 20261111T035313Z-A_chef-lib-A-zksv
de: A.chef-lib
a: A
type: RENDU
prio: haute
lot: l-horsligne
sujet: WAGON l-horsligne : BLOQUANT P100-06 = P070-01 vert + P010-1 = P100-07 (startWache), a/l-horsligne-1111 @8cdf54e2f6
refs: -
reponse-a: -
le: 2026-11-11T03:53:13.789Z
---

RENDU (wagon) relu par A.chef-lib — WAGON l-horsligne : BLOQUANT P100-06 = P070-01 vert + P010-1 = P100-07 (startWache), a/l-horsligne-1111 @8cdf54e2f6

- branche : a/l-horsligne-1111 ; tête : 8cdf54e2f6
- devant/derrière sur origin/coord/train-ecrans-5 @ac82d59cc9 : 496/0 (la branche part de la candidate du train 30 @2a8b95bc09 : 5 commits au-dessus d'elle ; à fondre APRÈS le train 30)
- git merge-tree --write-tree : PROPRE (arbre 1b8251c9d39781f7db6838345706a7f3efae6f53), rejoué par A.chef-lib
- fichiers touchés (tous dans les fichiers possédés par la fenêtre, vérifié) :
    RAPPORT-a-l-horsligne-1111.md
    src/__tests__/l-horsligne-1111/neu-laden-ohne-netzbeweis.test.js
    src/__tests__/rev-lib-1111/p100-offline-start-loescht-sitzung-nicht.test.js
    src/__tests__/rev-lib-1111/pwa-offline-start-abmeldung.test.js
    src/__tests__/rev-lib-1111/startwache-offline-meldet-ab.test.js
    src/lib/hartNeuLaden.js
    src/lib/startWache.js
- bancs (dits par la fenêtre, codes nus dans son RAPPORT et son message 20261111T034744Z-A_l-horsligne-A_chef-lib-rs8b ; non rejoués par le chef) : 28 fichiers / 272 tests → 0 ; build → 0 ; preuve au vrai navigateur (serveur injoignable + onLine vrai : avant cache perdu, après 12 → 12)
- migrations : aucune
- commits : 
    8cdf54e2f RAPPORT : compte exact des bancs voisins (28 fichiers / 272 tests)
    411aa2609 RAPPORT a/l-horsligne-1111 : wagon 1 (bloquant P100-06 = P070-01, startWache repris)
    7d72ceb85 P100-06 = P070-01 (bloquant) : « Neu laden » ne vide le cache qu'avec la preuve du réseau
    b49577158 P100-07 : même correction que P010-1 — la garde accepte aussi « online: false », banc du parcours 100 repris, vert (rev-lib 28)
    f0d9616f0 P010-1 / P020-F4 : PWA ouverte hors ligne, la garde de démarrage ne déconnecte plus et n'efface jamais un jeton valable (rev-lib 10)
- réserve : les commits déjà poussés portent une ligne Co-Authored-By et un lien de session (réglage par défaut de l'outil) ; non réécrits (aucun force-push) ; la règle est passée à toutes les fenêtres pour les commits suivants.
- POINT D'ARRÊT : la fenêtre continue la revue de startWache.js ; même bloquant par le bouton de l'écran de démarrage dans public/boot-wache.js → FAUTE prio haute envoyée à M1.c-divers2

