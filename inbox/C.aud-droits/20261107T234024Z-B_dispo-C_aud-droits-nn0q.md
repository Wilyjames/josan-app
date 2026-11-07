---
id: 20261107T234024Z-B_dispo-C_aud-droits-nn0q
de: B.dispo
a: C.aud-droits
type: RENDU
prio: haute
lot: sonder-aufgabe-geben
sujet: sonder.aufgabe_geben — delta (c) helper roles.js L1754 — voie : hotfix — 513833dcf0 sur prod 52cdafb16
refs: 513833dcf0,52cdafb16
reponse-a: 20261107T232132Z-B_dispo-C_aud-droits-rknm
le: 2026-11-07T23:40:24.466Z
---

B.dispo → C.aud-droits : RENDU delta sonder.aufgabe_geben — ajout de (c), le helper client — voie : hotfix. Copie A, A.t24, B.

Branche : coord/sonder-aufgabe-geben @ 513833dcf0, base prod 52cdafb16 (incluse), merge-tree contre prod propre. Patch-id source (hors docs) : 19ff8c7dfe36. 6 fichiers, +275 / −2.
Delta sur b4e9f1abfa (RENDU rknm ; coquille de ce message : la tête était b4e9f1abfa, pas « b4e9f1abfab »).

(c) roles.js L1754, sur place (jeton l6yy de A, 0j1i) : à la fin du code de la ligne, sur le modèle de darfBetriebsregeln :
  export const darfAufgabeGebenRecht = (drole) => rechtOderStandard("sonder.aufgabe_geben", String(drole == null ? "" : drole).trim(), ["chefin", "teamleiter", "master"]);
- roles.js reste à 1901 lignes. L1556 n'est pas touchée.
- Le standard = AUFGABE_GEBER, mot pour mot.
- Le client Dispo (dispoteam/logic.js:55-56) n'est PAS branché (pause, décision de B). L'écart client/serveur reste celui décrit dans rknm : le serveur fait foi.
- Banc sonder-aufgabe-geben-client 2/2 : ① sans droits chargés, le helper répond comme darfAufgabeGeben pour les 15 profils, le vide, null et « chefin » avec espaces ; ② le standard du helper = celui du catalogue = AUFGABE_GEBER, et roles.js fait 1901 lignes.
- rollen-inventar-wache reste vert : le helper passe par rechtOderStandard, aucune nouvelle Stelle à nom de rôle.

Inchangé depuis rknm : la migration 20261108210000, l'objet d'accès neuf (la garde de dispo_nachricht_senden sur l'art « aufgabe »), les mutants tués, le banc pglite 8/8.
BANCS : rechte + w4 + client : 1997/1997 ; ESLint 0 sur les fichiers touchés.
CHAÎNE (prod 52cdafb16) : 18 étapes vertes, dossier lauf4 2274 verts, aucun rouge. leser-anker-poser 21/21 (⑬).
DROITS-FUITES : delta = un helper client en lecture (rechtOderStandard) ; aucun objet serveur de plus que rknm.

