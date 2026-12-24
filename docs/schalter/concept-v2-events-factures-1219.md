# concept:v2_events_factures_1219 — V2 · lecture des événements « Rechnung » et « Auftrag geändert » (concept §12.1 ; compte 2, F8)

**Clé** : `read_from["concept:v2_events_factures_1219"] = "an"` — livrée **AUS**. Lue par le client seulement (`src/modules/v2/propagation/geldAuftrag.js`).

**Profil** : Rechnung — Chefin, Statistiker, Projektmanager (nur Geld-Profile) ; Auftrag geändert — Chefin, Einsatzleiter, Projektmanager, Fahrgemeinschaft, Unterkunft, LNB. Mitarbeiter und Lohn sehen nichts.

**Empfehlung: aus (Entscheidung Chef).** Clé OFF par décision du Chef (liste `GEWOLLT_AUS` de `scripts/c2-fichen/pruefen.mjs`). Lecture seule, aucun envoi : l'allumer ne fait que rendre lisibles deux lignes du catalogue §12.1 qui n'avaient aucun lecteur.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucune frist, aucune escalade, aucun rappel, aucune écriture : les événements portent `frist: null`
(propagation/voreinstellung.js, liste `MANUELL`, contient déjà `rechnung` et `auftrag_geaendert`). Projekte, Aufträge, Nachträge et Rechnungen
restent traités à la main ; la V2 ne fait que montrer.

## Ce qui est lu (SELECT seul, tables existantes, aucune migration)

| Ligne §12.1 | Tables | Événement | Valeurs par défaut (source) |
|---|---|---|---|
| Facture absente ou corrigée (`rechnung`) | `rechnungen` (id, status, storno, datum, updated_at, betrag), `rechnung_zuordnungen` (rechnung_id, baustelle_id, typ, bestaetigt_am) | storno → « Rechnung storniert » ; `offen` sans Zuordnung confirmée → « Rechnung offen » (Vorschlag non confirmé dit tel quel) ; chantier avec vacations (fourni par l'appelant) sans facture confirmée → « Baustelle ohne bestätigte Rechnung » | confirmé = `bestaetigt_am` posé (20260717300000:163, règle du LN-Manager) ; sans liste de chantiers : « nicht gelesen », rien n'est cherché |
| Changement de commande (`auftrag_geaendert`) | `state:nachtraege` (id, projektId, typ, status, verlauf) ; les tables `nachtraege` et `nachtrag_verlauf`, vides, ne sont plus lues (24.12.2026) | un Nachtrag passé à `genehmigt` = une nouvelle version ; un événement par projet, version = 1 + Nachträge genehmigt | ce qui change selon `nachtrag_typ` : zeitraum → datum (wichtig, 12.3) ; stunden/material/budget → mengen ; funktion_fremd/ausfall → posten ; frei → versionen |

- **Jamais de montant dans un événement**, ni client, ni nom, ni notiz. La somme des factures passe par `aggregat` (sichtbarkeit.js) : profils Geld
  seulement et au moins 3 factures, sinon « nicht freigegeben ».
- Une table illisible donne « <table>: nicht gelesen », jamais 0 ni événement inventé.
- L'id d'un événement « Auftrag geändert » est `ereignis:auftrag_geaendert:projekt:<id>` (et non `sperrpause`) : il ne se confond pas avec « Sperrpause entfällt ».

## AUS

Clé AUS, absente ou carte illisible : `geldAuftragLesen` rend `{ aus: true }` **sans toucher le client** (banc). Aucun fichier de l'app n'importe
`geldAuftrag.js` ; aucun fichier existant n'est modifié : le moteur propagation (aktiviert) donne la même sortie qu'avant.

## Rückweg

**Rückweg** : Remettre la clé à « aus » (`read_from["concept:v2_events_factures_1219"] = "aus"`) : rien n'a été écrit, rien n'est à défaire.
Retrait complet : supprimer `src/modules/v2/propagation/geldAuftrag.js` et son banc.
Clé AUS : `geldAuftragLesen` rend `{ aus: true }` sans toucher le client, app identique à l'octet (banc). En base : SELECT seul, aucune migration — rien ne reste.

Banc : `src/modules/v2/propagation/__tests__/events-factures-1219.test.js`. Complète R10 (COORDINATION 1, `reprise/v2-terrain-r10-1218`, sans doublon).
