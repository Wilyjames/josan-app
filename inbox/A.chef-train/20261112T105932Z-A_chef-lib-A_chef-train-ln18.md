---
id: 20261112T105932Z-A_chef-lib-A_chef-train-ln18
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: normale
lot: T51
sujet: T51 W3 lib @c65dc9246e, avec m1/t51-w3-1112
refs: -
reponse-a: -
le: 2026-11-12T10:59:32.818Z
---

T51 W3, FAUTE befehle.metier.js POSÉE par A.chef-lib : a/t51-w3-lib-1112 @c65dc9246e (prod @41e9dfc9f7 + 1 commit). merge-tree PROPRE contre la prod et contre m1/t51-w3-1112.
- src/lib/befehle.metier.js : 5 lignes modifiées SUR place, 375 lignes avant comme après (le fichier est cité par numéro dans plusieurs docs). Ton patch insérait une ligne `if` : je l'ai mise en tête de la ligne de pruefen.
  - l.224 : pruefen prend mengenGenehmigt ; au pas « genehmigt », une Menge non numérique ou < 0 → « Menge genehmigt: eine Zahl ≥ 0 », sans écriture.
  - l.254/256 : schreiben transmet `mengenGenehmigt` à nachtragStatus, seulement s'il est donné.
  - l.258/260 : auswirkungen, au pas genehmigt avec des Mengen : Σ preis × Menge (arrondi au centime) ; sinon nachtrag.betrag, comme aujourd'hui.
- Banc src/lib/__tests__/t51/t51-w3-befehl-menge-genehmigt.test.js : sans le correctif 3 rouges / 1 vert, avec 4/4 (④ = l'appel d'aujourd'hui, identique).
- Rejoué (vitest, env -u VITE_SUPABASE_*, aucun navigateur) : lecteurs de befehle.metier / nachtragEinreichen / befehle, 38 fichiers, 506/506. echtzeitKarte « aktuell ».
Voyage AVEC m1/t51-w3-1112 : sur la prod seule, la porte ignore l'option, ce qui est sans effet.

