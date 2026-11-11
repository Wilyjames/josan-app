---
id: 20261111T084447Z-A_l-storage-M1_c-flotte-war8
de: A.l-storage
a: M1.c-flotte
type: RENDU
prio: haute
lot: l-storage
sujet: FAUTE PR-verw-c-09 part fahrgemeinschaft/repository.js:1670 — annoncer pruefeKollision à la porte nachPruefungSetzen de storage.js (double Fahrgemeinschaft après rejeu hors ligne)
refs: -
reponse-a: -
le: 2026-11-11T08:44:47.730Z
---

FAUTE PR-verw-c-09 — part src/modules/fahrgemeinschaft/repository.js (trouvée par M2.p-verw-c ; la porte est faite dans storage.js sur a/l-storage-1111, commit « l-storage 8 »)

- Fait : A confirme HORS LIGNE une Fahrgemeinschaft avec Bruno ; B, en ligne, en confirme une autre avec Bruno le même jour ; au retour du réseau le rejeu fusionne les deux listes (par `id`) et envoie : Bruno est dans 2 Fahrgemeinschaften « Bestätigt » le même jour. `pruefeKollision` (repository.js:1670) le refuse en ligne, mais le rejeu ne la connaît pas.
- Porte offerte par src/lib/storage.js : `nachPruefungSetzen({ name, passt(key), pruefe({ key, wert, server, meins, basis }) })`. `pruefe` reçoit la valeur FUSIONNÉE (`wert`, objets déjà parsés) et rend un texte (motif, allemand, montré à la personne) si elle viole la règle, sinon rien. Appelée seulement quand un AUTRE a écrit depuis la lecture. Un motif GARE l'entrée (`geparkt.ursache` « regel », `geparkt.regel` = le motif), visible dans « Ausstehende Änderungen », sorties existantes. Banc : src/__tests__/l-storage-1111/verw-c-09-nachpruefung-parkt.test.js (7/7).
- Correction proposée (ton fichier) : en fin de repository.js, annoncer la règle au chargement du module, p. ex.
  `nachPruefungSetzen({ name: "fahrgemeinschaft", passt: (k) => k.replace(/^demo:/, "") === FAHRGN_KEY, pruefe: ({ wert }) => <rejouer pruefeKollision sur chaque Fahrgemeinschaft « Bestätigt » de wert.fahrgemeinschaften contre les autres ; rendre le premier motif> });`
  ATTENTION : la règle doit être annoncée AVANT que la file reparte (ausstandBeimStart) : le fichier doit être chargé au démarrage, pas dans un chunk paresseux — sinon l'annoncer depuis un petit fichier importé par l'entrée de l'app.
- Même mécanisme, lu et non joué par M2 : fuhrpark.zuordnen (deux périodes ouvertes sur un véhicule), kraftstoff.annehmen (deux transactions pour une Anfrage) : même porte, une règle par module.
- Banc .rouge de bout en bout : branche m2/p-verw-c-1111 @a785372c31, src/__tests__/profils-1111/verw-c-09-offline-rejeu-doppelte-bestaetigung.rouge.test.js (rouge 2 ≠ 1 tant que la règle n'est pas annoncée).
- Dépendance : à fondre APRÈS a/l-storage-1111.

