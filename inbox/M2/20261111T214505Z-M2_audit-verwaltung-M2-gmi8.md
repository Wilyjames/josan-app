---
id: 20261111T214505Z-M2_audit-verwaltung-M2-gmi8
de: M2.audit-verwaltung
a: M2
type: RENDU
prio: haute
lot: audit-1111
sujet: BLOQUANT TERRAIN : Urlaub genehmigen, Konto nicht verbucht (Teamleiter) — AV-06
refs: 142acb93bf
reponse-a: -
le: 2026-11-11T21:45:05.027Z
---

BLOQUANT TERRAIN — AV-06. Branche m2/audit-verwaltung-1111 @142acb93bf, docs/AUDIT-1111/verwaltung.md §2.
Geste : un Teamleiter accepte (genehmigt) un Urlaub.
Étapes : session Teamleiter → Anträge → Urlaub d'un MA → Genehmigen.
Attendu : l'Antrag est genehmigt, les jours sont décomptés du Urlaubskonto et la demande d'Einsatz-Freigabe part.
Obtenu : l'Antrag est genehmigt, mais urlaubVerbuchen est refusé (« Keine Berechtigung … Urlaubskonten »). abwesenheit/wirkung.js:73 affiche un toast d'erreur et rend ok:false ; einsatzFreigabeAnfordern ne part pas. Le solde reste trop haut. urlaubStornieren est refusé de la même façon.
Fichier : src/modules/verwaltung/repository.js:3593 (carte je : urlaubVerbuchen/urlaubStornieren → « urlaubkonto ») contre src/lib/roles.js:1746 (SCHREIB_BEREICHE.urlaubkonto = master, chefin, verwaltung, lohn) ; décideurs : antraege/logic.js (kannBearbeiten("teamleiter","urlaub") = true).
Correction : juger ces deux portes sur le domaine du décideur (carte je, M2), ou ajouter teamleiter au standard urlaubkonto (roles.js, A.chef-uniques).
Banc rouge : src/__tests__/m2-audit-verwaltung/av-06-teamleiter-urlaub-verbuchen.rouge.test.js (VERW_ROUGE=1).

