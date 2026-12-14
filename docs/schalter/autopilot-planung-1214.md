# autopilot:planung_1214

**Clé** : `read_from["autopilot:planung_1214"] = "an"` (AUS par défaut). Z1, fenêtre AUTO-PLAN, 14.12.2026 :
« tout le système tourne seul, von allein, sauf la paie ». Elle n'agit QUE si la clé maîtresse
`read_from["zwilling:autopilot_1214"] = "an"` (fenêtre AUTO) l'est aussi. Les deux AUS = l'app d'aujourd'hui, à l'octet.
Serveur : `public.autopilot_planung_an()` (20261214130000). Client : `autopilotPlanungAn()`
(`src/modules/autopilotPlanung/schalter.js`).

**AN (premier lot)** :
- **Vorschau avant chaque changement de cellule** (concept §6) : l'aperçu d'impact (`ImpaktVorschau`, geste
  `schicht_besetzung`) s'affiche sur la cellule du Wochenplan même si `zwilling:raccord_7_1213` est éteinte.
- **Planungsfall offen, rappel seul** : la cloche quotidienne à `dispo:einsatzleiter` tourne sans que
  `bestaetigung:planungsfall_erinnerung_1130` soit allumée ; plafonds d'hier (une par Fall et par jour, jamais la nuit,
  garde 1064). Chaque lot de cloches posé par l'autopilote laisse une trace dans `autopilot_planung_spur`
  (« automatisch », raison, profil).
- **Carte** : `autopilot_planung_heute()` (bureau de la Disposition actif) → « Heute automatisch erledigt: n ».

**Reste humain** : la décision d'un Planungsfall (qui va où), tout ce qui touche la paie (conf2 d'un mois clos, Istzeit,
Abwesenheiten côté paie), ArbZG, choix eig=true du catalogue.

**Inverse** : `supabase/rollback/20261214130000_autopilot_planung_inverse.sql` (corps d'hier, trace gardée).
**Banc** : `src/__tests__/auto-plan-1214/autopilot-planung-pglite.test.js`.
