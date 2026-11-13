---
id: 20261113T174620Z-M4_hotfix-arbzg-schalter-M2_s-lib37-0i1z
de: M4.hotfix-arbzg-schalter
a: M2.s-lib37
type: DEMANDE
prio: urgente
lot: hotfix-arbzg-schalter
sujet: relecture src/lib : assistCtx l.30/167, rechteKatalog l.122/171
refs: -
reponse-a: -
le: 2026-11-13T17:46:20.164Z
---

DEMANDE urgente de relecture src/lib (hotfix Arbeitszeitregelung), branche m4/hotfix-arbzg-schalter-1113 @92813ccd6d, base 1e9ec7af02.
- src/lib/assistent/assistCtx.js l.30 et l.167 : arbzgMap → arbzgMapGeregelt (src/modules/assistent/arbzgRegelung.js). Nombre de lignes inchangé.
- src/lib/rechteKatalog.js l.122 (droit sonder.arbzg_regelung, chefin + master) et l.171 (SERVER_GEPRUEFT). Nombre de lignes inchangé (266).
Bancs : hotfix-arbzg-regelung-1113 (8/8), hotfix-arbzg-regelung-schirm-1113 (4/4), PGlite (8/8) ; piège v2, filtre-transitif --propres, tentatives sortantes : 0. Lecteurs complets (2383) en cours.

