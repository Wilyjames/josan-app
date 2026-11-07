VERDICT C.rel-trig (réaffecté depuis C.rel-k4) · Team « Gesendet » · coord/ma-v22-k4 @ 7bc79a85d4 (prod 1f0c2520a3 fusionnée)

**À CORRIGER** : 1 majeur et 1 mineur, tous deux dans gesendetAnsicht.js. Le reste est conforme.

(1) App.jsx : conforme. Le commit change exactement 2 lignes (L21424 le bouton, L21433 la branche), aucun import, 22520 lignes. La ternaire team ? … : fd ? … : gs ? … : dispo est cohérente, segment par défaut inchangé.
  RECOUVREMENT k6 : le jeton demandé par B.k6 porte sur L21432 (le einreichen du segment team), qui touche la L21433 de k4.
  J'ai simulé la ligne k6 sur la prod puis fusionné avec k4 : CONFLICT dans App.jsx (lignes adjacentes).
  À A : poser k4 puis k6 rebasé sur k4, ou donner un seul jeton qui couvre L21432 et L21433. Il y a aussi un conflit k4×k6 dans ANKER-APP-A-POSER.md (fichier généré : il suffit de le régénérer).
(2) Lecture seule et « ses » Anträge : conformes. Aucune écriture. Le serveur projette déjà state:antraege sur le MA (eigen « name:name », 040770), et le filtre client gleicherName(a.name) suit la même règle. Mesuré : l'Antrag d'un autre nom n'apparaît pas.
  MAJEUR M1 : deux statuts serveur canoniques (antraege/timeline.js, ANTRAG_UEBERGANG) ne sont pas reconnus et s'affichent « Eingereicht » seul, comme si rien n'avait bougé :
  - « abgezogen » : le Vorschuss est déjà retenu sur le salaire (terminus) ;
  - « entfallen » : la demande est caduque, Schicht annulée ou MA sorti (terminus).
  Vu à l'écran (capture 390) : « Vorschuss ●Eingereicht ○In Bearbeitung ○Erledigt ». Le client affiche donc un faux état.
  Correctif : abgezogen → Ergebnis « Umgesetzt » et entfallen → Ergebnis « Entfallen », de préférence depuis ANTRAG_TIMELINE_WORT (même vocabulaire que le reste de l'app). Ajouter les 9 statuts canoniques au banc.
  MINEUR m2 : « rueckfrage » s'affiche « In Bearbeitung », alors que c'est le MA qui doit répondre. Afficher « Rückfrage » (ANTRAG_TIMELINE_WORT).
  Remarque : in_pruefung, erledigt, storniert et uebernommen ne figurent pas dans le vocabulaire des Anträge (inoffensifs).
(3) Responsive, avec de vrais Anträge : conforme. En démo, sGet("state:antraege") rend vide (le monde démo garde ses Anträge dans data, pas dans le magasin), d'où le « compte sans Anträge » du RENDU.
  Méthode : j'ai fait servir le VRAI MaGesendet par Vite, avec la seule lecture remplacée (interception du module) par 8 Anträge réels. Il y a les 9 formes de statut utiles, un typ de 100 caractères sans espace, et 1 Antrag d'un autre MA.
  Résultat : 15 tailles, 7 cartes partout, 0 débordement horizontal, 0 élément hors fenêtre, 0 texte coupé. Limite : ce n'est pas une session serveur réelle.
(4) Porte ny6r : eslint . = 180 erreurs / 20 avertissements, identique à la prod 1f0c2520a3 ; fichiers touchés : 0. ANKER : leser-anker-poser.mjs relancé, aucune différence. Bancs du lot : 7/7.

Preuve : origin/coord/preuves-k4-gesendet (sonde gesendet-reel.cjs, mesures, capture 390, simulation k6).
