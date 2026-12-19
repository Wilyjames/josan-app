# concept:v2_audit_18_20_1219 — V2 · corrections de l'audit du concept §18 (compte 2, fenêtre C2-AUDIT-18-20, lot F34)

**Clé** : `read_from["concept:v2_audit_18_20_1219"] = "an"` — AUS par défaut. Lue par `src/modules/v2/audit1820/schalter.js` (`v2Audit1820An`).
**Empfehlung: an** — rien n'est écrit, envoyé ni affecté : la clé n'ouvre que deux calculs en lecture.
Les calculs de `src/modules/v2/audit1820/` sont PURS et ne lisent aucune clé. Aucun fichier hors `audit1820/` ne les importe :
clé AUS → app identique à l'octet (banc `src/modules/v2/audit1820/__tests__/audit-18-20.test.js`).

**Rückweg** : clé absente ou ≠ "an" → personne n'appelle `audit1820/` ; `ressourcen/betten.js`, `gedaechtnis/nutzen.js` et `messen/` restent seuls, non modifiés. L'app est identique à l'octet (banc `src/modules/v2/audit1820/__tests__/audit-18-20.test.js`, « clé AUS → app identique à l'octet »).

**Profil** : Geschäftsführung (chefin), Administrator (master) und Disposition (einsatzleiter) lesen den simulierten Unterkunftspreis und den Kontext der Bilanz; kein Bildschirm in diesem Lot.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun montant de paie n'est lu ni calculé. Le périmètre des projets est seulement compté à partir d'un chiffre fourni ; aucun projet, Auftrag, Nachtrag ni Angebot n'est créé, modifié ni automatisé.

## Ce que la clé ouvre (écarts de l'audit `docs/plan-1217/audit/AUDIT-18-20.md`)
- `audit1820/naechtePreis.js` — **R07** (concept 18.1) : total simulé d'un séjour (nuits × personnes × prix par nuit). Toute la période calculée → total (90 × 50 € = 4 500 €). Période coupée → « 62 von 90 Nächten berechnet · Summe unvollständig, kein Gesamtpreis ». Sans prix → « nicht gemessen ».
- `audit1820/bilanzKontext.js` — **concept 18.6** : l'évolution du volume commercial (Std.), du périmètre des projets et de la qualité des données apparaît toujours dans le bilan, séparément, face à la période de référence.

## Valeurs par défaut posées (§2bis) et leur source
| Valeur | Défaut | Source |
|---|---|---|
| Nuits calculées | toutes les nuits de la demande | concept R07 « si toute la période est calculée » |
| Prix par nuit | aucun (entrée de simulation) ; absent → « nicht gemessen » | règle « Rien d'inventé » ; R07 « aucun prix présenté comme complet » |
| Période de référence du bilan | celle de `gedaechtnis/nutzen.js` (`referenz`) | concept 18.6 « choisir une période de référence » |
| Dimensions du contexte | Auftragsvolumen (Std.), Projektumfang (Anzahl), Datenqualität (Anteil vollständiger Stammdaten) | concept 18.6, 2e phrase |

## Signal
Aucun signal créé : ces calculs sont lus dans un bilan, ils ne déclenchent rien.

## Pas encore
Aucun lecteur réel ne fournit le prix par nuit ni les trois chiffres du contexte : chacun reste « nicht gemessen » jusqu'au branchement (BESOIN COMPTE 1 dans le rapport). Aucune migration.
