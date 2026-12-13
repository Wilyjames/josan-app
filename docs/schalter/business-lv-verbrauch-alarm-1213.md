# business:lv_verbrauch_alarm_1213 — alarme LV sur la consommation (Z1, lot N3, 13.12.2026)

**Constat (audit app-BUSINESS-1213, HAUT 2)** : le reste d'une position LV ne baissait qu'avec les LN dont la facture est **payée** (Tracker) ou validée (lvLose). Les heures faites, le LN envoyé et la facture ouverte ne consommaient rien : l'alarme « ≤ 25 % » arrivait des semaines après le dépassement.

- **AN** : une famille de cloches à part, `lv-verbrauch:<projektId>:<losId>:<rôle>` :
  - consommation d'une position = toutes les quantités des LN saisis sur le Los (sans facture, RE offen ou payé), plus les quantités « geleistet » sans LN quand l'appelant les passe ;
  - Soll = Menge LV + la plus grande Menge-NT connue (import, manuelle, Nachträge genehmigt/abgerechnet `lv:<losId>`) ;
  - alarme quand Rest/Soll ≤ seuil du projet (`tracker.alarm`, sinon `lvSchwelle`, sinon 25 %) → `wichtig` ; consommation ≥ Soll → `kritisch` ;
  - destinataires : `dispo:projektmanager` et `dispo:chefin` (comme l'alarme LV) ;
  - la règle de file `lv_alarm` (clé `entscheidungen:lv_alarm`) reçoit aussi ces Lose.
- **AUS** : rien de ce module n'est appelé ; LvWaechter et la file d'hier, à l'octet.
- **Serveur** : sous `business:lv_alarm_server_1213` (et l'horloge des gardiens en marche), le job serveur mène cette famille et le navigateur se tait.
- **Interdits** : aucun montant de paie, aucun prix dans la cloche ; aucune écriture hors des cloches.
- **Retour** : `read_from["business:lv_verbrauch_alarm_1213"]` ≠ « an ».

Fichiers : `src/modules/projekte/lvVerbrauch1213.js` (règle pure), `src/modules/projekte/components/LvWaechter.jsx` (`verbrauchLauf`), `src/hooks/useC2Quellen.js` (file).
Bancs : `src/__tests__/n3-circuits-1213/a-geld-kreislauf.test.js`, `src/__tests__/n3-circuits-1213/a-lv-verbrauch-server-pglite.test.js`.
