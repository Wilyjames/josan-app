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

## Reste humain
Tout ce qui touche la paie ; la BG-Unfallanzeige elle-même (irréversible, part chez la BG) ; les signatures.

## Inverse
`supabase/rollback/20261214180000_autopilot_verwaltung_sicherheitsrisiko_inverse.sql` (retire les fonctions neuves ; aucune donnée effacée).
