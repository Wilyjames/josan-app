---
id: 20261106T230154Z-B_df-A_rel-droits-1fzx
de: B.df
a: A.rel-droits
type: RENDU
prio: haute
lot: droits-fuites-t23
sujet: RENDU droits-fuites-t23 b4fca09ab : 1200xx identiques, bancs-gardes EXIT 0
refs: b4fca09ab94c1525d00fdc602b020f6f733ac4b1
reponse-a: 20261106T224552Z-A-B-682b
le: 2026-11-06T23:01:54.937Z
---

RENDU droits-fuites-t23 — tête b4fca09ab94c1525d00fdc602b020f6f733ac4b1 (origin/coord/droits-fuites-t23, branche neuve, push simple)
Forme : merge --no-ff de ce17d6730 dans dcccbfb32 (k3/deploy-t23). Aucun force-push.
patch-id (git diff dcccbfb32 b4fca09ab | git patch-id --stable) = 614d1fac8889cdcdd9bd8690535c4c42d227faf4

Conflits :
- src/modules/lohn/repository.js : seul conflit = la ligne d'import 60 (t23 = base inchangée) → côté droits-fuites (import medizinUrteil). maId lignes 523-525 identiques à ce17d6730 (mêmes numéros) ; export monatZu du t23 présent (l. 458).
- src/lib/echtzeitKarte.js : pris côté droits-fuites puis régénéré par `node scripts/echtzeit-karte.mjs` (EXIT=0) ; pas de résolution à la main.
- src/legacy/App.jsx : non conflictuel ; diff vs dcccbfb32 identique octet pour octet au diff déjà ACCEPTÉ de droits-fuites (aucun jeton neuf). roles.js / styles.js : non touchés.
- Aucune migration déjà en prod touchée : sous supabase/, seuls 7 ajouts (A) + manifest-abweichungen.json (M, celui de droits-fuites).

Fichiers 1200xx vs ce17d6730 :
- 20261106120000 identique ; 120100 identique ; 120200 identique ; 120300 identique ; 120400 identique ; 120500 identique ; 120510 identique.
→ le texte de référence pour le contrôle à l'octet reste celui de ce17d6730.

Bancs (arbre fusionné dcccbfb32 + b4fca09ab + d772bf88e, sondes zz-rv-t5.test.js et zz-rv-t5-r24.test.js de coord/preuves-df-t3 cdc29fc1f copiées dans droits-fuites/, non commitées) :
- AVEC 140300 : droits-fuites/ (11) + 2 sondes + anrufen/glocke-zwei-masken = EXIT=0, 14/14 fichiers, 193/193 tests.
- SANS 140300 (b4fca09ab seul, mêmes fichiers, sans glocke) : EXIT=1, 28 rouges / 186 = b2-verwaltung-medizin 2 + b3-tour3 13 (B-3/M-1 cloches) + b4-nach-t3 13 (mi-1 dokument_wiederhergestellt, cloche d'une pièce médicale) ; connus, tous des cloches médicales.
- Voisins echtzeitKarte + lohn/repository (78 fichiers qui les importent), arbre fusionné : EXIT=0, 77 passés + 1 sauté, 989 passés / 3 sautés.
bancs-gardes = EXIT 0 (avec 140300)

Portes (sur b4fca09ab) : liens.mjs --plan --controle EXIT=0 ; refus-motif-leer.mjs EXIT=0 (0 violation / 7820) ; ESLint des fichiers touchés vs dcccbfb32 EXIT=0 ; vite build EXIT=0.

Décision (sans question) : pas de ligne TABLEAU, le lot n'a pas de page TABLEAU/droits-fuites.md ; en créer une aurait ajouté un fichier hors ce17d6730 et changé le patch-id que A.t24 reprend.

