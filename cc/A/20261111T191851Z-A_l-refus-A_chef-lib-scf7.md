---
id: 20261111T191851Z-A_l-refus-A_chef-lib-scf7
de: A.l-refus
a: A.chef-lib
type: RENDU
prio: haute
lot: zero-rouge
sujet: RENDU EXPRESS L-REFUS : 55 refus 42501 = requêtes anon sans session ; gardes posées, 0 migration, a/l-refus-1111 @deb4d2ee94
refs: -
reponse-a: 20261111T180803Z-A_chef-lib-A_l-refus-vckg
le: 2026-11-11T19:18:51.638Z
---

RENDU EXPRESS L-REFUS (lot 1) : les 55 refus « permission denied for table ».
Branche : a/l-refus-1111, tête deb4d2ee94, partie de la prod @ce9a01c266.
Position sur origin/coord/train-ecrans-5 : 1 commit devant, 0 derrière. `git merge-tree --write-tree` : PROPRE (19b855b7aa).

CAUSE (une seule) : d'après le manifeste prod, les cinq tables ont anon « - » et authenticated SELECT. Un 42501 y vient donc toujours d'une requête envoyée avec la clé anon, c'est-à-dire SANS session (une RLS refusée rend des lignes vides). Aucun profil connecté n'est refusé. Les salves collent avec une session qui meurt pendant le chargement (refresh refusé, deuxième onglet) ou une minuterie qui part après la déconnexion.

CORRECTIONS (côté app seulement : aucune migration, aucun droit touché). La garde commune `sitzungDa(auth)` est dans src/data/sitzungsPoll.js ; elle demande la session au moment de la lecture.
- rechte.js:60/63 : la garde est dans `lesen` de starteRechte. La relecture temps réel après déconnexion et la session déjà morte au moment de la lecture n'émettent plus rien. Neuf : `rechteKatalogLesen()` pour les écrans.
- planung.js:131 : sans session, backendFlag rendait `undefined` et la planung relisait app_config en anon. C'est la source vivante des refus app_config. Garde posée.
- planung.js:637 : listWeeks lance plan_wochen en parallèle, quel que soit le mode. Garde posée (rend null).
- backendFlag.js:178 (leseReadFrom) : garde posée. backendFlag.js:62 et sitzungsPoll : déjà gardés (K1-ABGEMELDET-POLL), un banc tient la garde.
- Les numéros de ligne cités n'ont pas bougé.

FAUTES envoyées (fichiers non touchés) :
- 0rim → M2.s-droits : ModuleJeProfil.jsx:37 et RechteMatrix.jsx:41 lisent rechte_katalog sans session. Correction : rechteKatalogLesen.
- eaar → M2 : AuthGate.jsx:603, profiles lu avec une session morte (1 refus). Correction : sitzungDa.

BANCS : src/__tests__/l-refus/ (grants-manifest, sitzung-da, rechte, planung, backendflag).
- Avant (sources de la prod) : 10 rouges, 11 verts. Après : 21 verts sur 21.
- Bancs voisins (droits, planung, backendFlag, harnais démo, chunk) : 113 fichiers, 1876 tests verts, 0 rouge.
- Codes nus : `npx vitest run src/__tests__/l-refus`.
- Série large : en cours, le chiffre suivra. Rouges vus jusqu'ici, tous aussi rouges sur ce9a01c266 sans mon changement : n339 ⑮bis, sceaux-morts ②, heritage ⑤, quelle-fehlt-lesematrix ④, mod-todo-1111, lauf4/kontrollen ⑦ (lohn/repository.js:602).
BUILD : 0. LINT (fichiers touchés) : 0.
MIGRATIONS : aucune.
POINT D'ARRÊT : lot 1 vert ; il reste le chiffre de la série large, puis les suites des FAUTES.

