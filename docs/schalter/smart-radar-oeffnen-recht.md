# Interrupteur `read_from["smart:radar_oeffnen_recht"]` — « Öffnen » du Radar selon la vue du profil

AUDIT2-1113, faute A2-outils-06 (M1.a2-outils, 13.11.2026). **Défaut : AUS** (clé absente). Pas de migration.
Seul l'agent de déploiement bascule : staging d'abord, puis prod.

## Constat
Lage › carte « Compliance-Radar » (sous `smart.radar_lage`), bouton « Öffnen » d'un chantier : `onGehZu({ view: "projekte" })` (src/modules/smart/components/Lage.jsx, `RadarKarte`).
Le droit standard `sonder.smart_radar` porte LN-Management (`lnb`), qui n'a PAS la vue `projekte` (`ansichtenVon("lnb")`). Le bouton s'affiche, `go("projekte")` refuse (« nicht freigegeben »).

## AUS (clé absente ou toute valeur autre que `ein`)
Au bit près comme aujourd'hui : « Öffnen » paraît pour tout porteur du Radar.

## EIN (`'ein'`)
« Öffnen » ne paraît que si `ansichtenVon(drole)` contient `projekte`. La carte, le score, les chantiers restent affichés à tous les porteurs du Radar.

## Qui perd quoi
| profil | AUS | EIN |
|---|---|---|
| lnb (LN-Management) | bouton « Öffnen », qui mène à un refus | pas de bouton (rien d'utilisable n'est perdu) |
| master, chefin, teamleiter, qm, projektmanager (s'ils ont `projekte`) | bouton | bouton |
Un profil sans `projekte` à qui un administrateur donnerait `sonder.smart_radar` : même règle que lnb.

## Basculer / revenir
```sql
update public.app_config set value = value || '{"smart:radar_oeffnen_recht":"ein"}'::jsonb where key = 'read_from' returning value->>'smart:radar_oeffnen_recht';
-- retour
update public.app_config set value = value - 'smart:radar_oeffnen_recht' where key = 'read_from';
```
Banc : src/__tests__/audit2-1113/a2-outils/a2-outils-06-radar-oeffnen.test.js.
