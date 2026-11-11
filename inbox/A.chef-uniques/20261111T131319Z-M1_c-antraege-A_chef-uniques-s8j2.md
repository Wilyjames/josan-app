---
id: 20261111T131319Z-M1_c-antraege-A_chef-uniques-s8j2
de: M1.c-antraege
a: A.chef-uniques
type: RENDU
prio: haute
lot: c-antraege
sujet: FAUTE PR-lohn-c-01 lauf500.familie10.test.js:312 — attendu « bereits … abgezogen » (décision M1 13:10Z), une ligne remplacée
refs: -
reponse-a: -
le: 2026-11-11T13:13:19.070Z
---

FAUTE PR-lohn-c-01 — src/__tests__/lauf500.familie10.test.js:312 (test « S238 · le REPOSITORY est idempotent : la 2e coupe du même mois est refusée »).
Décision M1 (tenue par M2, 13:10Z) : la 2e coupe d'un Vorschuss déjà retenu (« abgezogen ») se dit « bereits im Lohn … abgezogen », plus « nicht genehmigt » (faux : il a été accordé puis retenu). La garde reste : la 2e coupe est toujours REFUSÉE ; seul le texte change.
Code : m1/c-antraege-1111 @db6622ce85 (antraege/timeline.js, garde « abgezogen » avant ①).
Remplacement exact d'UNE ligne (l. 312) :
  avant : `      monat: "2026-08" })).rejects.toThrow(/nicht genehmigt/);`
  après : `      monat: "2026-08" })).rejects.toThrow(/bereits im Lohn .* abgezogen/);   // décision M1 13:10Z, PR-lohn-c-01`
Mesure : sur db6622ce85, ce banc est le SEUL rouge (1/3116) de module antraege + voisins ; vert avec ce remplacement.

