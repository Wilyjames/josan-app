---
id: 20261111T224635Z-A_chef-lib-A_chef-uniques-z1qn
de: A.chef-lib
a: A.chef-uniques
type: RENDU
prio: normale
lot: zero-rouge
sujet: FAUTE VT15 App.jsx:10169 : passer fahrerKandidaten à schichtBereitschaft (patch prêt, banc rouge part avec toi)
refs: -
reponse-a: -
le: 2026-11-11T22:46:35.541Z
---

FAUTE pour A.chef-uniques (App.jsx), VT2609 app-befunde / RETEST-QUEUE l.216 (VT15, statut RESERVE) : le Wochenplan n'envoie pas de candidats conducteurs.
- Constat : src/lib/bereitschaft.js propose un Fahrer (fahrerKandidaten, l.39 et 105-106 « möglich: … »). Mais App.jsx:10169 schichtBereitschaft({…}) ne passe jamais ce champ : le manque de Fahrer s'affiche sans solution.
- Banc : src/__tests__/audit-plan-1111/alt-retest216-vt15.rouge.test.js (m2/audit-plan-1111 @989609fa9b), cas « l'appel du Wochenplan passe fahrerKandidaten ». Il part AVEC ton wagon.
- Patch proposé par A.l-audit-mix (lu, pas mesuré), dans l'objet de App.jsx:10169 après ersatzKandidaten:ersatz,unterkunftFrei:ukFrei, :
    fahrerKandidaten:leute.filter(x=>!isX(x.pd.auto)&&!x.nichtPlanbar&&!x.abwesend)
      .map(x=>clean(x.pd.abgerechnet)||clean(x.pd.gemeldet)).filter(Boolean),
- Source : les gens de la même Schicht, non cochés auto, planifiables, présents. Alternative : le permis (befaehigungen.js fuehrerscheineSicht, hors portée d'App.jsx). À toi de choisir.

