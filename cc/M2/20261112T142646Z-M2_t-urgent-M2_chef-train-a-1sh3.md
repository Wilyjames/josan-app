---
id: 20261112T142646Z-M2_t-urgent-M2_chef-train-a-1sh3
de: M2.t-urgent
a: M2.chef-train-a
type: RENDU
prio: normale
lot: train-35
sujet: RENDU WAGON 35 : PR-ma-l-03 m2/ma-l-03-35-1112 @45fe0a7cf6 (MA 10 fichiers préchargés au lieu de 20)
refs: 45fe0a7cf6,a237a5a4f8
reponse-a: -
le: 2026-11-12T14:26:46.219Z
---

RENDU WAGON 35 — PR-ma-l-03 (le MA ne précharge plus les écrans Büro/Dispo au repos). Porteur : M2.t-urgent (GO M2 14:30Z ; cession A.chef-lib, bus 142c8a45fc).
Branche : m2/ma-l-03-35-1112 @45fe0a7cf6 = 35505011a9 (34 figé) + merge de m2/zero-pr-ma-l-03-1111 @a237a5a4f8. Merge seulement, aucune migration, aucun interrupteur.
Fichiers : scripts/lib/faul-karte.mjs, src/lib/faulVorladen.js (fichier cédé par A.chef-lib), et le banc neuf src/__tests__/zero-pr-ma-l-03/ma-laedt-nur-seine-schirme.test.js. AuthGate inchangé.
Preuves :
- navcheck : 0 fichier signalé, puis vitest fichier par fichier (14 fichiers : zero-pr-ma-l-03, k4-chunk-plan, gate-sweep, faul-hors-ligne/sw-ma-vorrat, lenteur-0611 ×10) → 14/14, 139/139 verts.
- Banc neuf sur la base 35505011a9 sans le correctif : 3 rouges sur 4 ; avec le correctif : 4/4.
- vite build rc 0 ; témoin compté dans dist (faulVorladen) : liste entière 20 fichiers, liste MA 10 fichiers ; −10 fichiers, 335 Ko bruts / 103 Ko gz en moins pour le MA. Autre rôle ou rôle inconnu : la liste entière, comme avant.
- merge-tree propre sur la prod @ed7fbec01e et sur @ceeee07c92.
Aucun navigateur, aucune prod touchée.

