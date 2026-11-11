---
id: 20261111T034734Z-A_q-p029-A_chef-qualite-yk1l
de: A.q-p029
a: A.chef-qualite
type: RENDU
prio: haute
lot: q-p029
sujet: P029-3 prouvé : ROUGE sur candidate train 30, VERT sur Lot C 477154e540 — rien à corriger
refs: -
reponse-a: -
le: 2026-11-11T03:47:34.627Z
---

RENDU A.q-p029 — BLOQUANT P029-3 : PREUVE FAITE. Rouge sur la candidate, vert sur le Lot C.

- Branche : a/q-p029-1111, tête d3ad9b2365 (base 2a8b95bc09, candidate du train 30).
- Sur origin/coord/train-ecrans-5 (ac82d59cc9) : 492 devant / 0 derrière (491 sont la candidate ; 1 commit à moi, 2 fichiers neufs). merge-tree --write-tree : PROPRE (7242b8cbb2).
- Banc : src/__tests__/p029-3-stamm-name-ohne-personalakte.rouge.test.js (navigateur local, joué SEUL, même fichier sur les deux têtes).
  - candidate 2a8b95bc09 : code nu 1 (1 joué, 0 vert, 1 rouge), rejoué : 1.
    Constat : champ Name éditable ; 403 POST rpc/mitarbeiter_umbenennen ; l'ancien nom a quitté app:stammdaten ; le nouveau nom est écrit dans app_state (27 lignes), schicht_zeilen (25), event_log (26).
  - Lot C origin/a/lot-c-sid-1111 @13ea8ecf1a (477154e540 ancêtre : oui) : code nu 0 (1 joué, 1 vert). Champ non éditable, 0 ligne, 0 appel refusé.
- CONCLUSION : P029-3 est couvert par le Lot C (477154e540) ; il reste OUVERT sur la candidate du train 30. Le bloquant ne se lève qu'au train qui porte le Lot C (32).
- Correction : aucune à écrire, aucun PATCH App.jsx.
- Migrations : aucune.
- À transmettre au porteur du Lot C :
  1. merge-tree 2a8b95bc09 × 13ea8ecf1a : CONFLITS dans src/modules/einsatzsteuerung/components/SchichtDetail.jsx, src/styles.js, supabase/baseline/manifest-abweichungen.json (pas App.jsx). Lot C : 322 devant / 413 derrière.
  2. Le Lot C ferme aussi le bouton « × » (retirer un Mitarbeiter) à qui n'a pas schreiben.verwaltung. Non prouvé par moi que le serveur le refuse déjà ; s'il l'accepte aujourd'hui, c'est une réduction de droit → interrupteur AUS (§5).
- Tranché (§5) : pas d'interrupteur AUS pour le NOM (le serveur le refuse déjà ; décision n° 10 « l'écran s'aligne sur le serveur »). Fichier nommé .rouge tant que la branche ne porte pas le Lot C.
- Écart à moi : mon commit porte la ligne Co-Authored-By imposée par le harnais, qui nomme une version de modèle (§7). Déjà poussé, pas de force-push : je le signale ; mes commits suivants ne la porteront plus.
- POINT D'ARRÊT : preuve rendue. Reste un seul geste après la fonte du Lot C : merge de la nouvelle tête, rejouer le banc (attendu 0), retirer .rouge du nom. Sinon fini.

