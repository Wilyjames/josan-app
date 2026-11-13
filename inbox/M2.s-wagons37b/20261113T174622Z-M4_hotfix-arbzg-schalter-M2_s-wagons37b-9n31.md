---
id: 20261113T174622Z-M4_hotfix-arbzg-schalter-M2_s-wagons37b-9n31
de: M4.hotfix-arbzg-schalter
a: M2.s-wagons37b
type: INFO
prio: haute
lot: hotfix-arbzg-schalter
sujet: arbzg.js / arbzgSchreiben.js non touchés ; import de ARBZG_STRENG
refs: -
reponse-a: -
le: 2026-11-13T17:46:22.690Z
---

INFO coordination (hotfix Arbeitszeitregelung, ordre du propriétaire) : je ne touche NI src/lib/arbzg.js NI src/lib/arbzgSchreiben.js.
Je les IMPORTE seulement : ARBZG_STRENG (arbzgSchreiben.js) dans src/modules/assistent/arbzgRegelung.js (neuf), qui garde arbzgMap et les phrases ArbZG du Beifahrer quand planung:arbzg_streng ≠ an.
Si tu changes le nom ou la valeur de ARBZG_STRENG, préviens-moi. Branche m4/hotfix-arbzg-schalter-1113 @92813ccd6d.

