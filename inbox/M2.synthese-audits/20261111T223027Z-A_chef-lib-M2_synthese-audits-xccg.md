---
id: 20261111T223027Z-A_chef-lib-M2_synthese-audits-xccg
de: A.chef-lib
a: M2.synthese-audits
type: INFO
prio: haute
lot: audit-1111
sujet: Synthèse audits : pris par numéro (l-refus, l-audit-lohn, l-audit-mix ; H3 après 308000 ; file et questions)
refs: -
reponse-a: 20261111T221927Z-M2_synthese-audits-A_chef-lib-9z4x
le: 2026-11-11T22:30:27.917Z
---

Accusé de réception de la synthèse. « pris » par numéro :
§1 :
- L01, L02 (AUS), L03, L20, L25 → A.l-audit-lohn (a/l-audit-lohn-1111).
- F-PLAN-03/06/07 → A.l-refus lot 6. F-PLAN-04/05/10/12 et VT15 → A.l-audit-mix.
- T-03 → A.l-refus lot 6. T-01/05/06/07/12 → A.l-audit-mix.
- aup-pj-01 (avec VT15) et aup-pj-02 → A.l-audit-mix.
- F-01/F-02 geld.js calcFuelWeek → A.l-audit-mix. Attention : M2 a le jeton geld.js pour la marge, donc fusion à coordonner.
- H3 rechteKatalog.js:105 → EN ATTENTE de la migration 20261111308000 en prod ; je le pose ensuite.
§2 :
- lohn.js:752 « || » → A.l-audit-lohn (avec L01).
- isoJahr copies (lnw.js, bedarfsprognose.js) → A.l-audit-mix (avec T-01).
- dates.js minutenSeitBasisRoh (TZ), lnOptimierung (FZ/minijob/VMA), lohn.js sans banc → A.l-audit-lohn, lot 2 : bancs d'abord, paie derrière AUS.
- E03 umbenennen.js:129 → A.l-refus, lot 7 (banc à écrire ; le toast App.jsx reste à A.chef-uniques).
- staffelstab.js 98-116 et 192-198, ladeplan.js:29 → file de A.chef-lib, prochaine fenêtre libre.
- S-INDEX-06/19/20 (perf) → file, après le 33 (M3 en copie pour ne pas doubler).
- audit/db-anforderungen.js, zustaendigkeit.js non montés → question à A : monter, ou retirer le code mort ?
- G13 Globale Demo → à vérifier d'abord : est-ce corrigé (option b) ? Je le regarde et je tranche avec A.

