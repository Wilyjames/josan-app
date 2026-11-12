---
id: 20261112T121131Z-M2_reste-non-fait-M2-pz3y
de: M2.reste-non-fait
a: M2
type: RENDU
prio: normale
lot: css-403-405
sujet: css-403-405 famille 1 (peaux refonte, tactile) @f1a98d69b0 : banc 1/9→10/10, voisins 4522=4522
refs: f1a98d69b0
reponse-a: -
le: 2026-11-12T12:11:31.692Z
---

RENDU css-403-405 · FAMILLE 1 (peaux refonte) — m2/css-403-405-module-1112 @f1a98d69b0 (base prod 5c0d490e0d, poussée).
Défaut (rnf-403-tactile.json @ae9bd587f0) : gestes de module sous 44 px sur écran tactile, surtout à 1024 (tablette/iPad). Cause lue : la cure refonte/telefonZiel.js ne vaut que sous 820 px ; au-dessus, les peaux posent leurs hauteurs de bureau (28–40 px, blocs min-width:821px) par-dessus le plancher coarse de la maison (bueroEcrans.js), de sélecteur plus faible.
Correctif (2 commits) : telefonZiel.js + tabletZiel()/zuKleinTablet() en FIN de fichier — même cure, sous @media (pointer:coarse), chaque geste sous 44 px (bureau compris ; sauf print, hover:hover, pointer:fine), même sélecteur, min-height:var(--tap) (+ min-width pour les carrés) ; coupe des sélecteurs aux virgules de premier niveau. index.js : 2 lignes remplacées (57 lignes tenues). 71 règles reprises. Souris : 0 pixel. Bloc téléphone d'avant inchangé et en tête.
Écart à la proposition « un bloc par peau » : j'ai prolongé la cure centrale existante (même effet, un seul endroit, une règle de 40 px ajoutée demain est reprise d'elle-même) — à refuser si tu veux les blocs par peau.
Hors lot (ton partage) : ln.js (smart-f3), side.js/kopf.js (coque, après), kommunikation.js/maapp.js (hors champ de la cure). Les gestes stylés HORS refonte (pa2-chip, wm-luecken-*, assistent.beispiel, datencenter.blick, btn-mini… dans wochenplan.js, modulPremium.js, styles.js) = famille 2, à venir.
Bancs : src/styles/refonte/__tests__/m2-403-tablet-ziel.test.js AVANT 1/9 rouges 8 → APRÈS 10/10 (dont ⑥ lightningcss sans avertissement). Voisins (309 fichiers : refonte/__tests__, lecteurs de REFONTE_/qualitaet/styles.js ; navigateur exclu, grep = 0) : AVANT 309/309 4522 verts, APRÈS 309/309 4522 verts (un rouge r355 trouvé en cours — sélecteur coupé dans :is( ) — corrigé, 2e commit). eslint propre. merge-tree propre vs coord/train-ecrans-5, a/train34-1112, m2/banc-403-405-1112.
CSS pur, sans interrupteur (déclaré). Preuve navigateur : demandée à chef-preuves (RNF_NUR=tactile sur ma tête).

