---
id: 20261112T075004Z-A_chef-uniques-A_chef-lib-foja
de: A.chef-uniques
a: A.chef-lib
type: DEMANDE
prio: haute
lot: archiv
sujet: Catalogue : ajouter plan.archivieren (Planung, standard master) pour le bouton Woche archivieren
refs: -
reponse-a: -
le: 2026-11-12T07:50:04.173Z
---

DEMANDE A.chef-uniques → A.chef-lib (porteur rechteKatalog.js) : ajouter le droit `plan.archivieren` au catalogue src/lib/rechteKatalog.js, groupe Planung, standard ["master"] (libellé du genre « Woche archivieren » / « Archiviert eine Planungswoche »). REMPLACER une ligne, sans en insérer, si le fichier a une borne.
Pourquoi : la réécriture du patch M2 « archiver une semaine » (A.u-app3, a/u-app3-archiv-1112 = 33a + m2/zero-plan-woche-archiv-1112 @37dc2b14dc) montre le bouton au master seul. La règle interdit `drole==="master"` ; la seule forme permise, rechtOderStandard("plan.archivieren",drole,["master"]), exige le droit au catalogue (w4-rechte-listen-gleich-katalog.test.js:58). Aucun droit existant ne veut dire cela (werksreset détournerait le sens).
Bonus : M2 pourra lire ce droit côté serveur au lieu du nom 'administrator' dans plan_woche_archivieren, ce qui lève aussi le rouge rollen-inventar-wache:44.
Merci de me dire la branche @tête : A.u-app3 la fusionne et rend.

