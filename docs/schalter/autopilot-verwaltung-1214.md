# autopilot:verwaltung_1214 — Autopilot « Verwaltung & Konformität » (Z1 AUTO-VERW, 14.12.2026)

Ordre de la propriétaire : tout le système tourne seul, von allein, sauf la paie.

- **Clé** : `read_from["autopilot:verwaltung_1214"] = "an"`, et seulement avec la clé maîtresse
  `read_from["zwilling:autopilot_1214"] = "an"` (posée par AUTO). Les deux AUS = l'app d'aujourd'hui, bit pour bit.
- **Lue côté serveur** par `public.autopilot_verwaltung_an()` (20261214180000) ; côté client par
  `src/modules/verwaltung/autopilot/schalter.js` (`autopilotVerwAn`).
- **Valeur de départ** : absente (= AUS). Non posée, non allumée : Z1 pose et allume, sous contrôle de paie.

## Ce que la clé allume
| lot | migration | automatisme |
|---|---|---|
| 1 | 20261214180000_autopilot_verwaltung_sicherheitsrisiko.sql | Alarme « Sicherheitsrisiko » directe à la GF (concept §12) : fait rouge dans la file unique, adressé à `chefin` seule ; cloche « kritisch » à `dispo:chefin`, une par fait, plafond 3/jour/destinataire ; trace « automatisch » au Verlauf. Geste : « Störung: Sicherheitsrisiko » (StoerungMelden) ; panneau : GF-Cockpit (SicherheitsAlarm). |
| 1 | 20261214180100_autopilot_verwaltung_nk_fristen.sql | **Calcul seul** (décision DOK 14.12, doublons) : `verw_nk_offene_schritte` — mesures NK en retard et efficacité à vérifier, jumeau serveur de `nkOffeneSchritte` (règles `nk_frist_ueberschritten` / `nk_wirksamkeit_offen`). Lecture seule, sans cron, sans cloche, appelé par personne ; le Netz relancera par l'interface d'AUTO. |
| 2 | 20261214180200_autopilot_verwaltung_dokument_anfordern.sql | **Calcul seul** (décision DOK 14.12, doublons) : `verw_dokument_anfordern_soll` — documents de MA à réclamer (règle `dok_ablauf_ma_soll`), une ligne par (document, échéance), Frist proposée (échéance 18:00 Berlin, bornée demain .. 14 jours). Lecture seule, sans cron, aucune demande écrite ; pour l'étape `nachweis_ablauf#1` exécutée par la main du Netz (interface d'AUTO). |

## Reste humain
Tout ce qui touche la paie ; la vérification (Prüfung) du document reçu ; la BG-Unfallanzeige elle-même (irréversible, part chez la BG) ; les signatures.

## Inverse
`supabase/rollback/20261214180000_…_inverse.sql`, `…180100_…_inverse.sql`, `…180200_…_inverse.sql` (retirent les fonctions neuves ; aucune donnée effacée).
