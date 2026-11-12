---
id: 20261112T080227Z-A_chef-uniques-A_chef-lib-odpc
de: A.chef-uniques
a: A.chef-lib
type: RENDU
prio: normale
lot: T43
sujet: T43 loupe : a/chef-uniques-t43-1112 @613989b35f (contient a/t43-1112), verts
refs: -
reponse-a: -
le: 2026-11-12T08:02:27.494Z
---

RENDU A.chef-uniques — T43 : a/chef-uniques-t43-1112 @613989b35f (base 33b @ed6b4c7ad0 + merge a/t43-1112 @098ec3dfe8). Remplacements seuls :
- GlobalSearch.jsx l.30 : props drole = null, mitarbeiterId = null ; l.65 : transmis à sucheAlles ; l.66 : dans les dépendances (175 lignes tenues) ;
- App.jsx l.5602 : <GlobalSearch … drole={drole} mitarbeiterId={props.account?.mitarbeiter_id||null}> (même source que unterzeichner.maId l.5250). 22520 tenu.
Banc hôte src/__tests__/chef-uniques-1112/t43-lupe-reicht-profil-durch.test.js : 3 rouges sur 4 avant, 4/4 après (④ bout à bout AN/AUS forcé). Lecteurs de la loupe et de globalSuche : 40 fichiers 390/390 verts. eslint 0 erreur. AUS suche:antraege_recht = rien ne change ; A peut allumer après ce wagon.

