# TEST-ULTIME — PHASE 3 — AXES A1..A15

Le worker initialise les axes au HANDOFF-2. Un axe n'est SEC qu'après deux sweeps consécutifs sans nouveau défaut.

- **22.08 · worker 47** — `RETEST P1 l.195` point ⓒ `fahrgemeinschaft` : **CLOS,
  PASS-JOUÉ**. 4 gestes métier joués en production (`Einsteigen`, `Einsteigen`
  répété → refus, `Aussteigen`, `Einsteigen` sous nom divergent), 5 onglets
  mesurés à 5 états sur un **seul build** (`index-D86QtGqF.js`). `IDENTITY` et
  `STATUS` levés à l'écran. NO-REENTRY prouvé (`v29` immobile sur commande
  répétée). Un faux positif écarté par contrôle (l'écart de l'onglet
  `Vorschläge` venait du **jour**, pas du nom). Production rendue à l'identique :
  `app:stammdaten` **v298** / 8 car., `state:fahrgemeinschaft` **v32** / siège
  vide. Console 0/0, réseau **407/407 en [200]**. Aucun code touché, aucun
  défaut neuf. La ligne `l.195` reste **OPEN** pour son seul point restant :
  ⓓ la condition de sortie de la réserve `woche#weekAuslastung`.

---

## l.202 · 22.08.2026 · TEST 70 — FLOTTE, TÜV UND WARTUNG · **CLOS**

Profil `🚐 Fuhrpark`. Mesure sur `index-CyWAOw5y.js`, verdict sur
`index-Q3qZkP4m.js`. Corrélation `P-K70-20260822-001`.

**Trois clauses, trois défauts, tous rejoués à l'écran.**

- `n°329` — la boîte `LETZTE WARTUNGEN & TÜV-EREIGNISSE` mettait **en tête**
  un entretien daté du 15.10.26, indiscernable de celui du 10.08.26 déjà fait.
  Corrigé : titre rendu vrai, chip `⏳ GEPLANT · IN 54 TAGEN`, balayage sur la
  liste `EREIGNISSE`.
- `n°330` — la Fahrzeugliste écrivait `👤 niemand zugeordnet · seit 22.08.26`.
  Nom et date venaient de **deux autorités**. Corrigé, **et la contre-épreuve
  tient** : `DA-AB 1100` garde `👤 T4-MA-STORNO · seit 16.08.26`.
- `n°331` — sur `ÜBERGABE / RÜCKGABE JE FAHRZEUG`, un TÜV expiré depuis 21
  jours s'affichait **caractère pour caractère** comme un TÜV valable. Corrigé,
  et le correctif a allumé les **quatre véhicules réels** du parc dont le TÜV
  est dépassé.

**La cascade de suppression, vérifiée collection par collection** : 45→44
véhicules, 45→44 Zuordnungen, 2→0 Ereignisse (120,00 € → 0,00 €), 1→0
Kfz-Kosten (347,50 € → 0,00 €), 33→32 Versicherungen
(**14 579,54 € → 14 491,14 €**, −88,40 € au centime). **Zéro `DELETE`**,
**une seule** écriture `state:fuhrpark`. Sol rendu **identique** au relevé
d'ouverture. Console 0/0.

**Quatre réserves neuves**, dont une qui vise le prochain arrêt :
`FÜHRERSCHEIN-DATENBANK (5/69)` promet cinq permis et le tableau des 69
salariés n'en montre **qu'un** — quatre permis attachés à des ids que la liste
des Mitarbeiter ne porte plus. C'est le terrain du **TEST 71**.
