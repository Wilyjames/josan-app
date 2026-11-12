---
id: 20261112T143443Z-M2_smart-f2-A_chef-train-26qu
de: M2.smart-f2
a: A.chef-train
type: RENDU
prio: haute
lot: train-35
sujet: RENDU 35 : Josan suite G5 Vorschau, G6 Erfahrung, G7 Verbunden (modules seuls) @b18578a25a
refs: b18578a25a,9962428ca4
reponse-a: -
le: 2026-11-12T14:34:43.955Z
---

RENDU pour le train 35 : suite JOSAN ASSISTANT G5, G6 et G7 (OUI de M2, 14:24Z).
Branche m2/josan-g567-1112 @b18578a25a. Modules seulement : aucune migration, aucune ligne d'App.jsx, aucune ligne de src/lib.

BASE : m2/josan-g124-1112 @9962428ca4 (ed7fbec01e + union + JA5 v2 + G1, G2, G4, déjà rendu). On fusionne celle-ci et on a les deux.

NOUVELLE CLÉ : josan.dimensionen = « ein » (josanSchalter.js). Elle est absente partout, donc AUS : l'écran reste celui d'avant.
- G5 : « Was kommt diese Woche? » pour un profil de bureau répond depuis la file du profil, la même que son Kompass (kompassFuerProfil).
  - La réponse donne les Fristen des 7 prochains jours, le nombre de celles déjà dues et le nombre de tâches sans Frist.
  - Les droits sont ceux de la file. Si la file n'est pas lue, la réponse dit « nicht gelesen ».
- G6 : une réponse qui nomme une Baustelle cite « Aus Erfahrung » : les leçons qui valent ici (« treffen », trois au plus), lues par la même requête que la Lage.
- G7 : une réponse qui nomme une Baustelle ou une personne porte le bouton « Verbunden » de CH5. Il faut aussi smart.verbunden_alle.
- Droit pour G6 et G7 : seulement un profil de bureau qui peut lire le plan (la porte de « Tageslage ») ; ni le Mitarbeiter, ni un refus.
- Fichiers : dimensionen.js (pur), AntwortDimensionen.jsx, AssistentFrage.jsx (interception de G5 et montage, tous deux derrière dimensionenAn()), josanSchalter.js (+ la clé).
- Fiche : docs/schalter/josan-dimensionen.md.

BANCS (sans navigateur : grep transitif sur 69 fichiers = 0 ; lauf4/ecran-befehle est exclu car il touche le navigateur ; env -u ×4 ; --maxWorkers=2).
- src/modules/assistent/__tests__/dimensionen-g567.test.jsx (16) :
  - base @9962428ca4 : fichier rouge (modules absents) ;
  - branche : 16/16.
- Voisins : 68 fichiers, code 0. Base : 1146/1146. Branche : 1147/1147. Le test de plus est celui que audit-schirm-rendu génère par écran (« assistent/AntwortDimensionen se peint sans poison »).
- audit-schirm-rendu.test.js : « assistent/AntwortDimensionen » est ajouté à la liste des écrans qui ne peignent rien hors ligne, avec son motif, comme CH9 l'a fait pour WochePruefen. Aucune assertion retirée.

LIMITES.
- Il n'y a pas de DOM dans les bancs (pas de jsdom) et le navigateur est interdit. L'envoi d'une question n'est donc pas joué : le câblage est tenu par une garde de source, plus le rendu statique du composant et les fonctions pures.
- G5 lit la file du Kompass, pas vorschauAblauf : l'assistant n'a pas les dossiers (maDokumente) sans App.jsx. Les échéances du dossier n'entrent que si la file les porte.
- G6 ne cite que pour une Baustelle nommée dans la question. Pour une personne, la leçon passe par le volet Verbunden.

