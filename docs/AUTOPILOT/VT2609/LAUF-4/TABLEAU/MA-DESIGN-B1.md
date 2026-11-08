# MA-DESIGN-B1 — écran Team MA (team.html#ma : Chats, Für dich, Gesendet)

Branche `claude/ma-design-b1`, partie de `d74040e7a0` (prod coord/hotfix-accueil). Aucune claude/ma-design-3 trouvée : départ à neuf.
Méthode imposée : conversion automatique (`scripts/maquette/team-ma-umwandeln.mjs`), CSS copié à l'octet et préfixé `.mtb1`, pas de JS de démo, puis branchements seulement.

## État
- 08.11 · conversion brute : 3 vues (chats, fuerDich, gesendet) depuis coord/uebergabe:maquettes/team.html @ 78c2eecb84. CSS contre-vérifié à l'octet près (sélecteurs d'origine remis = source). Deux exécutions identiques. Rendu statique ROH vs maquette 390×844 : 0 px d'écart sur les 3 vues. ESLint 0. Aucun branchement : on attend INTERACTIONS.md.
- 08.11 · script PARTAGÉ (B1/B2/B3) : scripts/maquette/maquette-umwandeln.mjs --konfig <json> (team : team-ma.konfig.json), sortie ROH identique hors en-tête ; contrôle maquette-vergleich.mjs : 0 px sur 3 vues, mutant (une couleur du CSS) ROUGE EXIT=1.
- 08.11 · option `warte` (attente distincte de `wurzel`, demande B2) ; maquette-vergleich capture l'élément `wurzel` seul des deux côtés. Team : 0 px inchangé, ROH identique à l'octet.
- 08.11 · carte reçue (coord/uebergabe bd0a44f7cc). Outil commun de A1 repris par checkout (087db679ae), mes scripts retirés (b32751ff02). BLOQUÉ : l'outil commun ne lit pas l'iframe team.html#ma (11 lignes, slot vide), n'a pas de clics de vue, css-praefix échoue sur team.html, et le masque d'écran complet cache le chrome MA. Socle du seed (horloge 09.11, MA-13, point d'appel App.jsx) demandé à A. AN-08 = manque serveur (typ erinnerung absent).
- 08.11 · src/lib/demo/maquetteB1.demodata.js : les données de team.html#ma relevées par outil (chats, Für dich, Gesendet, en-tête), figées, non appelées (en attente du socle). Banc b1-maquette-demo-nie-in-prod : vert (4) ; mutant (import statique dans src/lib) ROUGE EXIT=1.
- 08.11 · outil commun étendu (274bbc21cd, additif, A1 identique à l'octet) ; ma-shell.css repris (be0cbf3b63) ; conversion brute Team par l'outil commun : 0,00 % sur les 3 vues (aufnahme | vorschau --app-schrift | ecart).
- 08.11 · EI-12 Gesendet BRANCHÉ (TeamGesendet.jsx ← brut, diff = branchements ; gesendetGruppen = gesendetAnsicht + antragZiel ; useTeamMaGesendet = même source que MaGesendet). Banc ei12-gesendet-aller-retour vert (3) ; contre-preuve sur la conversion brute ROUGE (2/3). Porte : 0,12 % (seul écart : « Eingereicht » de l'app contre « Gesendet » de la maquette ; diff dans RAPPORTS/MA-DESIGN-B1/ei12-gesendet-diff.png).
