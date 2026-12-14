# autopilot:plan_1214

> 14.12 (DOK) : la clé s'appelait `autopilot:planung_1214` ; elle prend le nom du lecteur unique d'AUTO (domaine `plan`).
> Branchement sur l'interface AUTO (`travail/AUTO/INTERFACE-1214.md`, migration 20261214120400) : chaque geste lit le
> niveau du réglage « Selbstständigkeit » (bereich `planung`) — **2 = proposer** (rappel du Planungsfall, Vorschau, carte),
> **4 = agir seul** (Tausch, de plus éteint par `TAUSCH_AUTO_FREIGEGEBEN = false`). Serveur : `autopilot_darf('plan', n)` ;
> client : `autopilotAn('plan')` / `autopilotDarf('plan', n)` (`src/modules/autopilotPlanung/schalter.js`).

**Clé** : `read_from["autopilot:plan_1214"] = "an"` (AUS par défaut). Z1, fenêtre AUTO-PLAN, 14.12.2026 :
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

**AN (lot 2, 20261214130100)** :
- **Tausch genehmigt → im Plan, sans second clic** : dès que la Disposition accorde un Schichttausch (sa décision reste
  humaine), l'échange s'inscrit seul au plan par le chemin du bouton « Tausch jetzt im Plan eintragen »
  (`sa.tauschUmsetzen` → `tauschAnwenden` de l'hôte), avec tous ses garde-fous (jour annulé, case qui ne porte plus le
  demandeur, Schicht abgerechnet, doublon). Seulement une Schicht datée et pas passée (jour de Berlin) ; sinon le bouton
  d'hier. Une tentative par Antrag ; un refus ne sonne rien. Trace : `autopilot_planung_melden('tausch_umgesetzt', id)`
  (Disposition active seulement, une ligne par Antrag). Module : `src/modules/autopilotPlanung/tauschAuto.js`.
  ÉTEINT : `TAUSCH_AUTO_FREIGEGEBEN = false` (décision DOK 14.12) — le choix « Vorschlag puis confirmation » (11.08) de la
  propriétaire tient ; seule elle peut le changer (une ligne à passer à true).

## Inventaire du domaine (14.12)

| Endroit | Ce qui attendait un humain | Sous l'autopilote |
|---|---|---|
| Planungsfall offen (cloche quotidienne) | clé `bestaetigung:planungsfall_erinnerung_1130` à allumer | automatique (lot 1), trace |
| Refus sans Ersatz (L1) : suivi + escalade J-1 | clé `bestaetigung:abgelehnt_ohne_ersatz_1130` | RESTE à sa clé propre (décision DOK 14.12 : passer par l'existant, Ablauf Netz `abwesenheit_ersatz` classé paie) — retiré de 130000 |
| Vorschau de la cellule du Wochenplan | clé `zwilling:raccord_7_1213` | automatique (lot 1) |
| Tausch genehmigt → « im Plan eintragen » | second clic de l'Einsatzleitung | codé (lot 2) mais ÉTEINT (`TAUSCH_AUTO_FREIGEGEBEN = false`, décision DOK 14.12 : choix de la propriétaire du 11.08 à reconfirmer) |
| Unbestätigt : « Alle erinnern » / MA erinnern | bouton | déjà serveur : `bestaetigung_erinnern` et `bestaetigung_einsatzplanung_erinnern` tournent par défaut (clés `…_server` absentes = an) |
| Plan senden (an alle, die ihn noch nicht haben) | bouton | RESTE HUMAIN pour l'instant : l'envoi part chez les MA (WhatsApp / In-App) depuis le navigateur ; un envoi serveur après Einspruch est une décision (voir rendu) |
| Ersatz bei Ausfall : choisir le remplaçant | choix parmi 3 options (Q6) | RESTE HUMAIN : le serveur n'écrit jamais le plan (règle 11.08) ; décision demandée |
| Planungsfall : qui va où | décision | RESTE HUMAIN (un profil : dispo:einsatzleiter) |
| Tausch / Antrag : genehmigen | décision | RESTE HUMAIN (sonder.antrag_tausch) ; rappels des Anträge = Netz (fenêtre AUTO) |
| Rückmeldung erfassen (Anruf / WhatsApp) | saisie | RESTE HUMAIN (une réponse orale ne se devine pas) |
| conf2 d'un mois clos, Istzeit, Abwesenheiten côté paie | — | PAIE : intouché |
