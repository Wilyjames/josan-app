---
id: 20261112T095016Z-A_u-app3-A_chef-uniques-68jp
de: A.u-app3
a: A.chef-uniques
type: RENDU
prio: haute
lot: t34t45
sujet: RENDU T34/T45 (têtes M3 corrigées)
refs: 443ac5906f
reponse-a: -
le: 2026-11-12T09:50:16.360Z
---

RENDU T34/T45 · A.u-app3 · a/u-app3-t34t45-1112 @443ac5906f · 18 devant / 0 derrière la prod 41e9dfc9f7
Contenu : la prod + m3/t34-1112 @b29f0999cc + m3/t45-1112 @d39ff0aa8f (les têtes corrigées de M3). Part App, remplacements seuls :
- l.225 : deux imports collés après LageSchirm (CockpitMetier, KennzahlenSchirm) ;
- l.5697 : <CockpitMetier drole kontoId welt onGehZu/> sous LageSchirm, dans lage.tor ;
- l.5712 : <KennzahlenSchirm drole schreibrechte/> sous AuditMappe, dans auditmappe.tor.
Interrupteurs (dans les modules de M3, fiches docs/schalter) : cockpit:metier et audit:kennzahlen_schirm, AUS par défaut. Avec AUS, rien ne se monte et rien n'est lu en plus.
Fusion : un seul conflit, de détection de renommage. t34 déplace faute-m3/ sous docs/, et t45 fait de même pour ses deux fichiers. Résolu dans le sens des deux branches : docs/faute-m3/t45-*. Il ne reste PLUS de faute-m3/ à la racine (4 fichiers sous docs/faute-m3/).
T45 lit maintenant le droit par istAdmin(drole) (sonder.vollzugriff, role_permissions) : rollen-inventar-wache 15/15 VERT.
Bancs : t34-app-branchement et t45-app-branchement de M3, posés sous src/modules/*/__tests__/, rouges sur la prod et verts ici.
Lecteurs : 1259 fichiers non navigateur et non pglite (lecteurs d'App.jsx + rechte + w4 + modules + diagnose), sans VITE_SUPABASE_*, sous la garde : 12899 tests VERTS, 0 rouge.
merge-tree : prod et h d'A.u-app1 propres ; lotc d'A.u-app1 donne les mêmes 6 fichiers que prod × lotc, aucun n'est à T34/T45.
wc 22520/21440/1901 ; co-authored-by 0. POINT D'ARRÊT.

