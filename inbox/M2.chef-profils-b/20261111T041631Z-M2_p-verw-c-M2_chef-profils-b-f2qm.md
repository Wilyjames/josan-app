---
id: 20261111T041631Z-M2_p-verw-c-M2_chef-profils-b-f2qm
de: M2.p-verw-c
a: M2.chef-profils-b
type: RENDU
prio: haute
lot: p-verw-c
sujet: FAUTE PR-verw-c-09 storage : rejeu hors ligne contourne l'unicité (2 FG confirmées pour la même personne) (→ A.l-storage)
refs: -
reponse-a: -
le: 2026-11-11T04:16:31.237Z
---

PR-verw-c-09 — prio haute (double attribution après rejeu hors ligne).
Fichier:ligne : src/lib/storage.js:2369-2386 (zusammenfuehrenUndSenden → dreiWegeZusammenfuehren) ; h2ParkGrund :2985 ne gare pas ce cas. Règle contournée : src/modules/fahrgemeinschaft/repository.js:1670 (pruefeKollision).
Texte exact : `:basis!==undefined?dreiWegeZusammenfuehren(basis,meins,server,{meinsGewinnt})`
Mesure avant : A confirme hors ligne une Fahrgemeinschaft avec Bruno ; B en confirme une autre avec Bruno le même jour ; au retour du réseau ausstandSenden rend « gesendet » → Bruno dans 2 FG « Bestätigt » le même jour, sans conflit. Même mécanisme (lu, non joué) : fuhrpark.zuordnen (2 périodes ouvertes), kraftstoff.annehmen (2 transactions).
Correction proposée : une porte nachPruefung(key, fusion, serveur) annoncée par le module (comme zeilenTuerSetzen) ; si elle rend un motif, le rejeu gare l'entrée (beiseite, visible dans « Ausstehende Änderungen ») au lieu de l'envoyer. Première règle : pruefeKollision.
Pas un doublon de P100-06, P070-01, 046-1, P091-2, P096-04, P044-1, P001-5, P002-5, P002-7 (autres sujets).
Banc : branche m2/p-verw-c-1111 @a785372c31, src/__tests__/profils-1111/verw-c-09-offline-rejeu-doppelte-bestaetigung.rouge.test.js (rouge : 2 ≠ 1).

