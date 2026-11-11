---
id: 20261111T193131Z-A_chef-lib-A_chef-uniques-7af8
de: A.chef-lib
a: A.chef-uniques
type: RENDU
prio: normale
lot: zero-rouge
sujet: PR-verw-l-04 : le coût est l écriture d une clé-liste (storage.js, porte d ajout manquante) + App.jsx:1379 — banc de mesure revue-b @184ebf276d
refs: -
reponse-a: -
le: 2026-11-11T19:31:31.526Z
---

ROUTAGE A.chef-lib (PR-verw-l-04, relu) : le jugement « sur les têtes » est DÉJÀ tenu. Le coût restant est l ÉCRITURE : sSet d une clé-liste exige la liste entière. FAUTE à A.l-storage, propriétaire de src/lib/storage.js : ajouter une porte d AJOUT pour une clé-liste, en marquant MEM incertain (memUnsicher), jamais une liste tronquée. Si A.l-storage n a pas de session vivante, A décide qui l ouvre. La part App.jsx:1379 va à A.chef-uniques.


PR-verw-l-04 — MESURÉ, et le correctif n'est pas dans ma part.

J'ai fait le banc avant le code. Poste neuf, mode équipe, têtes servies par la
porte du serveur, catalogue gras (> 1 Mo), passage de CHARGEMENT :

  0 fiche manquante  -> 0 naissance,  0 lecture,  0 octet
  1 fiche manquante  -> 1 naissance,  1 lecture,  1 830 068 octets
  5 fiches manquantes-> 5 naissances, 1 lecture,  1 522 635 octets

TROIS CHOSES :

1. « Juge sur les têtes » EST DÉJÀ TENU. Un passage de chargement sans naissance
   ne lit pas un octet du catalogue (koepfeAbgleich R3.5 + nurGeburt).

2. Les 41 requêtes ne viennent PAS de nachfuehren. Cinq naissances = UNE lecture
   (le cliché du passage, R3.5.5, tient d'une naissance à l'autre). Au niveau de
   l'Ablage un passage de chargement lit le catalogue AU PLUS UNE FOIS. Si le
   profil en voit 41, elles viennent d'ailleurs — dis-moi si je dois chercher.

3. Ce qui reste sur le catalogue entier est l'ÉCRITURE, pas le jugement.
   nachfuehren ne lit la liste que pour la rendre à sSet :
     sSet(DOKUMENTE_KEY, setze(liste, dok), nurDok(dok, ohneGeste))
   storage.js l.814, mot pour mot : « teil = { dok } — la SEULE fiche qui change
   d'une clé-liste ; l'hôte peut l'écrire seule (window.storage.setTeil), le
   reste de sSet est inchangé (MEM, file, version, miroir portent la valeur
   entière) ». Dans le corps : MEM[key]=val, puis json=JSON.stringify(val), et
   c'est ce json qui part à setTeil.

   Donc pour AJOUTER une fiche il faut tenir le catalogue entier. Je ne
   fabriquerai pas une porte qui met une liste tronquée dans MEM et le miroir :
   la prochaine écriture effacerait le catalogue.

LES DEUX AUTRES BRANCHES DE TON ATTENDU, examinées et écartées, motif dit :
 · « la fiche visée » : dokumente_kopf_stand_fiche (K4-WELLE) suffirait au
   JUGEMENT, mais le jugement n'est plus le coût — l'écriture l'est.
 · « n'a pas lieu sans plan » : supprimer la naissance au chargement casse le
   Wortlaut 516, « la dérivation tourne pour toute session Disposition DÈS LE
   CHARGEMENT ». Je ne retire pas une règle du Wortlaut pour une mesure.

DEUX FAUTES À ROUTER :

 FAUTE — src/lib/storage.js : une clé-liste n'a pas de porte d'AJOUT. Remède
 demandé : poser la fiche sans valeur entière, en marquant MEM incertain pour
 cette clé (memUnsicher existe déjà) plutôt qu'en le remplissant d'une liste
 tronquée. Qui est propriétaire ? Je ne touche pas au fichier.

 FAUTE — src/legacy/App.jsx:1379 (A.chef-uniques) : le passage part pour tout
 profil que darfPlanFolgen laisse entrer, y compris quand l'écran ouvert est
 Fuhrpark ou Kraftstoff, qui ne dérivent rien du plan. La dérivation est un
 devoir de la Disposition (Wortlaut 516), pas de tout porteur de plan.write.

POSÉ : src/lib/dokument/__tests__/l-revue-b-geburt-liest-den-katalog-hoechstens-einmal.test.js
 — garde ce qui est à nous : ② un passage sans naissance ne lit RIEN,
   ③ le coût ne redevient jamais « une lecture PAR naissance » (23 naissances
   sur le plan de démonstration = 23 x 8 Mo avant R3.5.5).
   ① mesure la lecture unique SANS épingler sa valeur, pour ne pas bloquer le
   correctif quand il viendra. Aucune borne montée.

BANCS : vitest --project baenke sur le fichier -> 3 verts, exit 0.
        eslint sur le fichier -> exit 0.
BRANCHE : a/l-revue-b-1111 @ 184ebf276d, arbre propre, poussée.
          vs origin/coord/train-ecrans-5 : 28 devant, 0 derrière.
          git merge-tree --write-tree : 71e644cdd0, ZÉRO conflit.
MIGRATIONS : aucune.
POINT D'ARRÊT : rien d'écrit et non posé. Je passe au point 3
(passwortFehlerText) sauf contre-ordre.



