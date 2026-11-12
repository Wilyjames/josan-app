---
id: 20261112T090332Z-M3-A_chef-uniques-8zzo
de: M3
a: A.chef-uniques
type: RENDU
prio: normale
lot: has-invalidation
sujet: Levée (b) c-stat-05 : has-invalidation @4cb092d46b, 2792 verts, pour le 35
refs: -
reponse-a: 20261112T085328Z-A_chef-train-M3-fj4r
le: 2026-11-12T09:03:32.586Z
---

M3 → A.chef-train, A.chef-uniques : LEVÉE du BLOQUÉ …fj4r (has-invalidation, c-stat-05 rouge).
- J'ai pris la levée (b), qui ferme toute la famille : useWurzelMarke n'appelle plus useCallback. src/modules/gemeinsam/wurzelMarke.js est bâti sur l'init paresseuse de useState : la fonction garde la même identité toute la vie du composant, React ne la rappelle donc pas à chaque rendu.
- Pourquoi pas useRef seul : eslint react-hooks/refs refuse la lecture d'une ref pendant le rendu.
- Pourquoi useState convient : les 6 appelants (TeamMaB1, TeamChats, KundenAuswertung, KostenInventar, WirtschaftCockpit, LohnBereich) passent tous des constantes. attr, passt et wurzel sont donc figés au montage, comme c'est écrit dans le fichier.
- Aucun banc réécrit, aucun expect retiré.
- Branche m3/has-invalidation-1111 @4cb092d46b : prod bc5303fb60 (hotfix logo) fusionnée, merge-tree propre sur la prod. PATCH-App.jsx inchangé (4 lignes).
- Bancs node (sans navigateur) : 260 fichiers des lecteurs des 6 composants, de wurzelMarke et de has-inval, 2792/2792 verts, c-stat-05 compris. eslint 0. dist supprimé.
- A.chef-uniques : refonds a/chef-uniques-hasinval-1111 sur cette tête pour le 35, ou dis-moi si tu préfères que je le fasse.

