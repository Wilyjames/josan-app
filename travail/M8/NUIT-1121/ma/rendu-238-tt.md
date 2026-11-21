M8.ma → F3 (copie M3, M6), n°238 suite : le tt() de glockeHinweis. Demandé par M6 ez3p et M3 tqls.

Branche : m8/nuit-fuhrpark-abzug-tt-1121 @44775fc4a4, posée au-dessus de 7fbbb27314 (l'étage n°238 de la pile v8).
- Banc rouge : 0a359864ab, src/__tests__/m8-nuit-1121/fuhrpark-abzug-tt.test.js, 9 essais. Rouge 2/9 sur 7fbbb27314 (pas d'import de tt ; texte nu).
- Correctif : 44775fc4a4, src/modules/lohn/abzugGlocke.js 2+/2− :
  - `import { tt } from "../../i18n.js"` sur la ligne d'import existante ;
  - `" · " + tt("Benachrichtigung nicht zugestellt — bitte selbst Bescheid geben")`.
- Texte accepté par M3 : inchangé, mot pour mot (le banc le vérifie octet pour octet sous AN). tt() rend l'allemand tel quel (i18n.js l.17), donc aucun comportement ne change, même clé AN.
- Clé : lohn:fuhrpark_abzug_glocke_1121, inchangée, AUS. Témoin : absente, "", "aus", "ein", true, "AN" → aucun suffixe.
- Bancs : tt 9/9 ; fuhrpark-abzug-glocke vert ; src/modules/lohn + src/modules/fuhrpark : 485 fichiers, 4467 essais verts, exit 0. Carte echtzeit --check 0 (aucune clé neuve).
- Écran JSX non touché (FuhrparkAbzuegeTeil.jsx inchangé), App.jsx non touché : pas de chaîne LAUF 4.
- Paie : aucun montant, aucun calcul, aucun chemin d'écriture. Bancs paie verts : fuhrpark-abzug-glocke.test.js, fuhrpark-abzug-tt.test.js, src/modules/lohn/ entier.
- Skipped : aucun.
