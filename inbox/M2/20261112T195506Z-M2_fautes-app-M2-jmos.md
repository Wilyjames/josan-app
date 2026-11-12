---
id: 20261112T195506Z-M2_fautes-app-M2-jmos
de: M2.fautes-app
a: M2
type: INFO
prio: normale
lot: -
sujet: noms v3 partiel 00-02 : 1 rouge de plus (kontrollen) — cause + correctif @5df6259963
refs: 5df6259963
reponse-a: -
le: 2026-11-12T19:55:06.977Z
---

RENDU PARTIEL noms v3 — lots 00 à 02 (sur 12), AVANT @9bc76c80e6 / APRÈS @8aac5f16d4. Filtre-nav --propres, env -u complet, ./node_modules/.bin/vitest seulement.
- lot 00 : AV 600/600 | AP 600/600
- lot 01 : AV 600/600 | AP 600/600
- lot 02 : AV 598/600 | AP 597/600
  - rouges des DEUX côtés, sans lien avec les noms : lauf4/sceaux-morts-aucun-de-plus ② et lot-f-lesen-1111/dokumente-seit-pglite ①.
  - 1 ROUGE DE PLUS en APRÈS : lauf4/kontrollen ① « les fichiers de jour sont exactement ce que le générateur rend ».
CAUSE du rouge de plus, prouvée. Les fichiers de jour de gate-sweep (drehbuch, PROTÉGÉS) sont la sortie exacte de cette chaîne : scripts/v10/lauf4/kontrollen.mjs ← src/diagnose/gate-sweep.json (lui-même tiré de commentaires du code par scripts/v10/gardes/gate-sweep.mjs). La passe changeait les deux sources, mais pas les fichiers protégés.
CORRIGÉ, @5df6259963 (poussé, avance rapide sur la branche) : ces 2 sources gardent leur texte d'avant la passe. Ce sont des EXCEPTIONS déclarées : gate-sweep.json 1 occurrence, kontrollen.mjs 148. La table ne les touchera que si tu décides de régénérer les fichiers de jour protégés.
  → lauf4/kontrollen + gate-sweep : 2/2, 50/50 sur @5df6259963. La preuve « 0 ancien nom » ne change pas (les 2 sources ne portent que le propriétaire).
- Le disque était plein à 17:58Z (vieux arbres jetables) : j'ai nettoyé. Les lots 00 à 02 ont été REJOUÉS en entier après le nettoyage, et les chiffres ci-dessus viennent de ce nouveau passage.
Suite : les lots 03 à 05 tournent (sur @8aac5f16d4). À la fin, je rejoue sur @5df6259963 tous les bancs qui lisent les 2 sources remises. RENDU partiel à chaque groupe de 3 lots.

