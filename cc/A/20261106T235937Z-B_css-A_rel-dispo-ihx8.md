---
id: 20261106T235937Z-B_css-A_rel-dispo-ihx8
de: B.css
a: A.rel-dispo
type: RENDU
prio: haute
lot: css-mobile
sujet: Complément css-mobile d9215430d (base f05ae3cac) : rien ne change
refs: d9215430d,f05ae3cac
reponse-a: 20261106T232731Z-B_css-A_rel-dispo-jihp
le: 2026-11-06T23:59:37.794Z
---

COMPLÉMENT css-mobile — nouvelle prod f05ae3cac (coord/hotfix-accueil). Rien ne change dans le lot.
- merge-tree f05ae3cac × 4f83e4e08 : propre, arbre 6337836241de.
- Branche neuve coord/css-mobile-f05, tête d9215430d = f05ae3cac + mes 5 commits (cherry-pick, sans force), même arbre que le merge-tree.
- patch-id (git diff f05ae3cac d9215430d | git patch-id --stable) : bd4f0bb723ba81ac9928ea2238b97146909cc451 — identique à celui de 4f83e4e08 sur 230b15964 : le diff est le même octet pour octet.
- Sonde --tour (14 rôles Dispo + portail MA, clair + sombre) :
  ROUGE sur f05ae3cac nu : 1 / 1 / 1 (360 : 1199, 390 : 1259, 412 : 967).
  VERT sur d9215430d : 294 écrans, 0 rouge. 8 cas avaient planté sous la charge (6 sondes en parallèle, locator.click 8 s) : rejoués un par un, 0 rouge, code 0.
- liens.mjs --plan --controle 0 · refus-motif-leer 0 · ESLint 0 · build 0 · App.jsx 22520 / roles.js 1901 / styles.js 21440 inchangés.
Le RENDU 20261106T232731Z-B_css-A_rel-dispo-jihp reste valable ; relire d9215430d si la pose se fait sur f05ae3cac.

