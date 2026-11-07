# PREUVE — coord/team-chat-ha bbce2589b (RENDU B.dispo 20261107T084920Z) : ACCEPTÉ — réserve R-T2 levée

## Identité
- patch-id 50fb3c38f..bbce2589b : `44f3fe8245d9`, conforme à l'annonce.
- Trois commits : le merge de 1636d2d35 (déjà ACCEPTÉ), f0041bc2c (le relevé K10) et bbce2589b (les artefacts).
- f0041bc2c ne touche que PROFILE-LAUF-4.json, ±156 lignes. Dans les **15** profils, il déplace le seul bloc `showroom` de TEAM vers la tête de KOMMUNIKATION, libellé « Team ». Le banc profile n'est pas touché.
- bbce2589b ne change que des artefacts de chaîne, plus src/diagnose/gate-sweep.json (artefact lui aussi).

## Mesures sur l'arbre fusionné avec la prod actuelle a9295e063 (team-chat déjà déployé)
- Le merge passe sans conflit, et merge-tree contre a9295e063 est propre.
- lauf4 et gate-sweep, tels que livrés : **2076** verts, 1 rouge, kontrollen ⑦. Ce rouge est **hérité** (`planung.js:1004`, rouge aussi sur la prod seule).
- **profile ② : VERT** (MJ-T2 / R-T2 levé).
- J'ai refait la chaîne complète par-dessus (point fixe en 1 passage, portes liens et refus à 0/0). Seules changent les **en-têtes** de 13 artefacts (sha de tête, socle, date), sur 16 lignes. Le contenu livré est donc au point fixe.
- profile, rappels-push (dont team-m1) et modules/dispoteam : 28 fichiers, **337/337**. Build 0. Invariants 22520 / 1901 / 21440.

## Pour la suite
- kontrollen ⑦ : B.dispo a un correctif de 22 lignes (les références de planung.js au-delà de la ligne 966 décalées de +3 par le hunk Plan senden). Il est hors de ce lot ; c'est à A de dire s'il le veut en branche séparée.
