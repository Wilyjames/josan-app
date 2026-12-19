# concept:v2_audit_14_15_1219

**Profil** : kein eigener Bildschirm — reiner Motor. Einsatzleitung, Disposition und Geschäftsführung sehen die Korrekturen über das Entscheidungsdossier (Varianten, Konflikte) und über die Antworten des Josan-Assistenten (Stand, Umfang, Quelle, Rechnung, fehlende Daten, vorgeschlagene Aktion), sobald das Raccord gesetzt ist.

**Clé** : `read_from["concept:v2_audit_14_15_1219"]` = "an" (AUS par défaut), client seulement.

**Empfehlung: an** (ordre du Chef du 18.12 « tout eingestellt ») — aucune donnée, aucun stockage, aucune migration, aucun geste.

**Rückweg** : clé absente, illisible ou ≠ "an" → `varianteNeuRechnen` rend `{ ok: false }` avec le dossier intact, `konfliktMitAlternative`
rend `{ aktiv: false }`, `mitRahmen` rend la même réponse (même objet). Aucun `index.js` ne ré-exporte les ajouts ; aucun
moteur aktiviert (dossier, ausfuehrung) n'est modifié. App identique à l'octet. Banc :
`src/modules/v2/dossier/__tests__/audit-14-15-1219.test.js`.
En base : rien n'est écrit, aucune migration ni table — après l'arrêt de la clé, rien ne reste et rien n'est à défaire.

**Ce que fait la clé** (audit profond §14/§15, lot F26 du compte 2 ; rapport `docs/plan-1217/audit/AUDIT-14-15.md`) :
- 14.2 — une variante recalculée devient une nouvelle version chaînée à la dernière ; le résultat historique n'est jamais réécrit
  (`src/modules/v2/dossier/variantenVerlauf.js`).
- 14.3 point 4 — un conflit de réservation reçoit une alternative concrète (même table que la reprise 14.4 : tâche humaine,
  Josan ne réserve jamais) et l'opération préparatoire est planifiée ; rien n'est envoyé (`src/modules/v2/ausfuehrung/konfliktAlternative.js`).
- 15.3 — le cadre de chaque réponse (date Europe/Berlin, périmètre, source, calcul, données manquantes, action) en six lignes
  allemandes ; absent = « nicht gelesen » (`src/modules/v2/gedaechtnis/rahmenZeilen.js`).
  Appelant (A5, C2-APPELANTS-A) : `src/modules/v2/gedaechtnis/rahmenLeser.js` `mitRahmenLeser(leser)` enveloppe le
  lecteur du domaine V2 de Josan ; la ligne `leser: mitRahmenLeser(v2Antworten)` dans `anschluss/assistent.js` (zone
  V2-RACCORD) est le patch `docs/plan-1217/compte2/besoins/appelants-a/01-assistent-rahmen.patch`. Clé AUS → même
  réponse, même objet (banc `src/modules/v2/dossier/__tests__/rahmen-leser-a5-1219.test.js`).

**Valeurs par défaut posées (sources)** :
- alternatives par module : table `ALTERNATIVE` de `ausfuehrung/wiederaufnahme.js` (unterkunft, fuhrpark, fahrgemeinschaft,
  material), sinon « Andere Lösung suchen, dann neu berechnen. » ;
- fuseau des dates : Europe/Berlin (concept 13, règle du dépôt) ; ordre des six lignes : concept 15.3.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucune opération de paie (refusée par `operationPlanen`), aucun geste Projekte.

**Signaux** : aucun signal nouveau ; aucune entrée `signalPlan.js` demandée.
