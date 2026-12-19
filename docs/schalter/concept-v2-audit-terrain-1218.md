# concept:v2_audit_terrain_1218 — V2 · corrections simples de l'audit §10.5 + §12 (plan 1217, V2-TERRAIN, 18.12.2026)

**Clé** : `read_from["concept:v2_audit_terrain_1218"] = "an"` — AUS par défaut. Lue par le client seulement (`src/modules/v2/propagation/audit1218.js`).

**Profil** : kein eigener Bildschirm — Motor (`src/modules/v2/propagation/audit1218.js`); sichtbar nur über die V2-Bildschirme, die Dossiers und Signale zeigen (Geschäftsführung und Administrator).

**Rückweg** : clé ≠ "an" → `dossiersBilden` rend exactement les champs d'hier (banc : mêmes objets, même avec les nouveaux arguments) ;
`v2Signale` ignore l'argument `fakten`. Aucun serveur, aucune écriture, aucune paie.

**Ce que fait la clé AN** (audit : `docs/plan-1217/audit/AUDIT-10-5-12.md`) :
- A1 (concept 12.1, l. 882) — chaque dossier porte le critère de fin de ses événements (`abschluss`, textes du catalogue §12.1).
- A2 (12.2, l. 908) — `stand` : la version de chaque objet atteint (si l'appelant la fournit, sinon « nicht gelesen ») ; `getan` : les actions
  déjà réalisées (si fournies, sinon « nicht gelesen », jamais une liste vide inventée).
- A3 (12.1 + 12.2, l. 906) — `ereignisseAusFakten` : les faits « ereignis » ouverts du serveur (zwilling_fakten) deviennent des événements V2,
  même id que la porte du serveur (un fait reçu par l'app et par le serveur compte une fois, deux canaux) ; jamais un fait de santé, jamais un
  titre ni un melder. `v2Signale(…, { fakten })` les ajoute — aucun appelant ne les fournit encore (lot L1 de l'audit).

Bancs : `src/modules/v2/propagation/__tests__/audit-1218.test.js`.

## Ergänzung K-FICHES (compte 3, 19.12.2026)
**Empfehlung: aus** — Noch kein Aufrufer liefert die Fakten (Lot L1 offen); allumage-pose-n 13.11 « Ne PAS allumer ». Neu prüfen, wenn L1 geliefert ist.
- **Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.**
