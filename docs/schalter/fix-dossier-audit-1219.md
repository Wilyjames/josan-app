# fix:dossier_audit_1219 — Neu in Team, Fahrzeugakte-Journal, Plan-Wirkung LV : eine nicht gelesene Quelle ist kein « leer »

**Clé** : `read_from["fix:dossier_audit_1219"] = "an"` — AUS par défaut (absente). Client seulement, aucune migration,
aucune écriture, aucun réseau en plus. Lecteur pur : `src/lib/dossierAudit1219.js`.
**Empfehlung: an** — même règle que `fix:kein_falsches_gruen_1219` (« rien d'inventé ») ; trouvé à l'audit §5 de la reprise
(DOSSIER, 19.12.2026, prod e975655dc8) : les trois correctifs du lot B de `fix:kein_falsches_gruen_1219` ne se déclenchaient
jamais, la lecture tombée n'arrivant pas comme une erreur.

**Profil** : Mitarbeiter (Heute · Neu in Team), Disposition / Geschäftsführung (Fuhrpark · Fahrzeugakte · Journal ;
Wochenplan · Wirkung dieser Änderung · LV). Rechte unverändert, kein Lohn, aucun montant.

**Ce que fait la clé AN** (lignes complétées, aucune ligne ajoutée) :

| Écran | Avant (lecture tombée) | Après (AN) |
|---|---|---|
| Heute · Neu in Team (`ma-design/neuInTeamDaten.js` → `NeuInTeamKarte` de `ma-design/MaHeute.jsx`, la vue que l'app monte) | un fil de Schicht non lu → « alles gelesen » + « Noch keine Nachrichten. » (le correctif du lot B était dans l'ancienne vue `maHeute/NeuInTeamQuellen.jsx`) | « nicht gelesen » + « Nachrichten nicht gelesen. » (`heute.neu-in-team.nicht-gelesen`) quand aucun message n'est montré ; les messages lus restent affichés |
| Fuhrpark · Fahrzeugakte · Journal (`fuhrpark/components/FahrzeugAkte.jsx`) | Verlauf lu en partie (`unvollstaendig`, jamais `isError`) → « Journal (0) » + « Keine Einträge » à côté de « Journal unvollständig » | « Journal (—) » (ou « Journal (mind. n) ») ; « Keine Einträge » n'est plus dit ; l'avertissement reste |
| Wochenplan · Wirkung dieser Änderung · LV (`einsatzsteuerung/planWirkung/PlanWirkungBand.jsx`) | `projekteRepository.liste()` rend le repli `[]` quand la lecture tombe (sGet, jamais `isError`) → « LV: nicht berührt » + « Keine LV-Position eines Projekts ist betroffen. » | la lecture passe par `sGetStand` : tombée → « nicht gelesen » + « Projekte nicht gelesen — LV-Wirkung nicht geprüft. » (même texte que le lot B) |

**Rückweg** : clé absente ou ≠ « an » (« aus », « AN », « true », vide) → l'app d'hier à l'octet (banc : HTML identique à
e975655dc8 sur les mêmes entrées ; chaque ligne changée porte la clé). Rien n'est écrit : après l'arrêt de la clé, rien ne reste.

**Banc** : `src/modules/ma-design/__tests__/dossier-audit-1219.test.jsx` (UTC + Europe/Berlin, sous le surveillant de paie).
