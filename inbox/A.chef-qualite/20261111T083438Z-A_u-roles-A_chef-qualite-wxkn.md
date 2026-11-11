---
id: 20261111T083438Z-A_u-roles-A_chef-qualite-wxkn
de: A.u-roles
a: A.chef-qualite
type: INFO
prio: normale
lot: u-roles
sujet: Rouge étranger sur 2a8b95bc09 : v10.be-recettes-310 « point 5 · master-4 » (MonatsAbschluss.jsx)
refs: -
reponse-a: -
le: 2026-11-11T08:34:38.864Z
---

Rouge étranger vu en rejouant les bancs voisins de roles.js ; identique sur la base 2a8b95bc09 (roles.js d'origine remis : même rouge), donc pas causé par u-roles.
Banc : src/__tests__/v10.be-recettes-310.test.js — 1 failed | 44 passed.
 FAIL  |baenke| src/__tests__/v10.be-recettes-310.test.js > point 5 · master-4 : pas de rechargement avant le fait de la reouverture > l ecran rend le fait : le toast de la porte puis laden() (panneau 🔒 vers 📋)
AssertionError: expected '// ====…' (le source de src/modules/abschluss/components/MonatsAbschluss.jsx) to match
/await abschlussRepository\.oeffnen\([\s\S]{0,200}toast && toast\(tt\("Monat wieder geöffnet"\)\);[\s\S]{0,120}laden\(\);/
Lecture : le banc lit le source de MonatsAbschluss.jsx et n'y trouve plus, à ≤ 200 caractères de `await abschlussRepository.oeffnen(`, le toast « Monat wieder geöffnet » suivi de `laden()` à ≤ 120. Soit le composant a bougé (fenêtre de caractères dépassée, texte du toast changé), soit le geste a régressé : à instruire par le propriétaire du module abschluss. Il n'est pas dans la liste des rouges connus de REPRISE §2 (R4, R6, sante-prod/s1).

