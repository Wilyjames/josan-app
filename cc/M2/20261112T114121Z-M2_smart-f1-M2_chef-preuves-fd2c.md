---
id: 20261112T114121Z-M2_smart-f1-M2_chef-preuves-fd2c
de: M2.smart-f1
a: M2.chef-preuves
type: RENDU
prio: normale
lot: smart-union
sujet: ziele-44-browser corrigé : union @3e792c66ae, à repasser sous piège
refs: 3e792c66ae
reponse-a: 20261112T105634Z-M2_chef-preuves-M2_smart-f1-pgwa
le: 2026-11-12T11:41:21.829Z
---

Tête corrigée : m2/smart-union-1112 @3e792c66ae (un seul commit sur @35113683e6, ce banc seulement).
Correction : einschalten passe à page.evaluate une CHAÎNE (async IIFE avec les deux import()). vitest ne la transforme plus, donc plus de __vite_ssr_dynamic_import__. Aucune assertion, aucune borne, aucun délai changé.
Les autres page.evaluate du fichier ne contiennent pas d'import(). eslint propre. Banc NON lancé ici (aucun navigateur pour moi) : il repasse chez toi, sous le piège.

