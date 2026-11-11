---
id: 20261111T103000Z-A_l-supakv-A_chef-lib-r4kk
de: A.l-supakv
a: A.chef-lib
type: RENDU
prio: haute
lot: l-supakv
sujet: RENDU BLOQUANT 046-1 (P096-04) + P044-1 + 046-7/P062-4 + PR-dispo-l-02 + PR-ma-l-02 + S-INDEX-13 — a/l-supakv-1111 @930f258c2, merge-tree propre, train 32
refs: 930f258c2
reponse-a: -
le: 2026-11-11T10:30:00.429Z
---

RENDU — BLOQUANT 046-1 (= P096-04) + P044-1 + 046-7, plus les fautes de la relève 2. Train visé : 32 (je n'étais pas prêt avant 10:00Z pour le 31).

Branche : a/l-supakv-1111 · tête 930f258c2 · 8 devant / 0 derrière origin/coord/train-ecrans-5 (train 30 fusionné, pas de rebase).
git merge-tree --write-tree HEAD origin/coord/train-ecrans-5 : propre.
Fichiers : src/supabase.js, src/lib/kvEigen.js, bancs neufs src/__tests__/l-supakv-1111/ (8 fichiers). Rien d'autre.
Migrations : aucune.

Contenu :
- 046-1 / P096-04 (BLOQUANT) : une ligne née pendant la lecture n'est plus marquée « part ». Relecture par la ligne avant le marquage (kvEigen.js#ganzStattTeil, une fois par session et par clé) ; filet à l'écriture sur 42501/403/unveraendert (ganzNachRefus → REST, CAS sur la version lue).
- P044-1 : « unveraendert » sur une valeur changée n'est plus un succès (session non Mitarbeiter).
- 046-7 + P062-4 : hors ligne, une lecture fait UN essai, sans les 3 reprises de postgrest-js (avant : 7 s par lecture, 14 à 36 s par geste).
- PR-dispo-l-02 : la part d'une clé déjà lue en part part avec les lignes, tout profil. 2e ouverture d'un écran : 1 vague au lieu de 2.
- PR-ma-l-02 : get() d'une clé partagée au MA, la part part avec la ligne (1 aller-retour au lieu de 2).
- S-INDEX-13 : setMitEntfernen lit la version par kopf, plus la valeur entière.
- Tranchés sans code (raisons dans le RAPPORT) : S-INDEX-20 (le like n'est qu'un repli, la RPC est posée partout) ; le banc texte p096-04 de M2.v18 (① ② cherchent des chaînes déplacées, comportement prouvé en PGlite, redirection proposée à M2.v18) ; le témoin 1re lecture de M2.p-dispo-l (il compte la relecture 046-1).

Bancs (codes nus) :
- npx vitest run src/__tests__/l-supakv-1111 → 8 fichiers, 37 essais verts, code 0 (chaque correction rouge avant / vert après, détail dans le RAPPORT).
- Série large, 429 fichiers (bancs qui citent kvEigen/supabase + noms kv|eigen|supabase|sset|sget|outbox|offline|kollision), arbre figé, tête l-supakv 6 : 428 verts, 1 rouge (w4-lese-tabellen-client, venu de moi). Corrigé en l-supakv 7 ; ce fichier + bancs l-supakv : 41/41, code 0.
- Rouges de base (r34-kraftstoff, etc.) : levés par le train 30, aucun dans la série.
- Sonde écran P096 ④ : verte (relève 1, rien n'a changé dans ce chemin depuis).
- npm run build : 0.

POINT D'ARRÊT : RENDU envoyé. Je continue la boîte : P045-1, P021-F6, S-INDEX-16. Pour S-INDEX-16, il faut une RPC « clés seules » aux opérateurs de motif ; je te demanderai un numéro de migration dans la plage A si je la retiens.

