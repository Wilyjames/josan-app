# concept:v2_pilot_1218 — V2 · corrections simples de l'audit §17.3 + §17.4 (plan 1217, B, 18.12.2026)

**Clé** : `read_from["concept:v2_pilot_1218"] = "an"` — AUS par défaut. Lue par le client seulement (`src/modules/v2/pilot/pilot1218.js`).

**Profil** : Geschäftsführung und Administrator (Bildschirm „Pilot“ der Zwilling-Steuerung, nur lesen); alle anderen Profile sehen nichts davon. Keine Person wird genannt: Konten werden nur gezählt.

**Empfehlung: an** — mit der Phase „Pilot auf Lesen“ (concept 17.4), zusammen mit `concept:v2_pilot_1219`; für Daten aus der echten Woche zusätzlich `concept:v2_echte_daten_1217` und `concept:v2_vergleich_1219`. Lohn/Projekte: manuell, auf Wunsch des Chefs.

**Rückweg** : clé ≠ "an" → `pilotStand` rend `null` et `PilotBrancheTor` rend `null` : l'écran Pilot est identique (banc
`src/modules/v2/ansicht/pilotbranche/__tests__/pilot-branche-1219.test.jsx` ①, même balisage qu'avec la carte retirée).
Seuls importeurs : `src/modules/v2/ansicht/pilotbranche/PilotBranche.jsx` et son modèle pur `src/modules/v2/pilot/branche.js`
(banc pilot-1218). Aucun serveur, aucune écriture, aucune paie.

**Ce que fait la clé AN** (audit : `docs/plan-1217/audit/AUDIT-17.md`) :
- P1 (17.4, l. 1344) — la fiche d'une différence : proposition actuelle, variante V2, versions lues, décision motivée, motif classé parmi les six
  du concept ; une correction (données, règle, solution manquée, explication) doit être rejouée avec le cas qui l'a révélée.
- P2 (17.3, l. 1331) — les différences V1 (« Diese Woche prüfen ») / V2 Schicht par Schicht ; « nicht beurteilbar » compté à part.
- P3 (17.3, l. 1336) — les quatre motifs de suspension de l'extension ; une mesure absente = « nicht gemessen » → « unklar », jamais « weiter ».
- P4 (17.4, l. 1346) — la décision de passage pilote en lecture → préparation (cas critiques expliqués, recettes vertes, arrêt testé).

Bancs : `src/modules/v2/pilot/__tests__/pilot-1218.test.js`.

**Branchement (C2-PILOT-BRANCHE, lot F36 = audit K2, compte 2)** — carte « Pilot · Stand aus den Daten » dans l'écran Pilot
(`ansicht/pilot/V2Pilot.jsx`, 1 import + 1 ligne), EN LECTURE, aucun bouton qui écrit :
- **Population je Bildschirm** (17.3 « Erweiterung ») : chaque clé d'écran à "population" — profils, comptes (comptés), Baustellen,
  équipes, von/bis en TT.MM.JJJJ, état aktiv / noch nicht / abgelaufen / leer = niemand, et pour l'utilisateur
  « Sie sehen diesen Bildschirm » / « nicht in der Population » ; la proposition `populationVorschlag` avec sa source
  (concept 17.4) ; Baustellen « nicht gesetzt — Entscheidung des Chefs ».
- **P2 / P1** sur la comparaison V1/V2 réelle (`vergleich/echt.js`), seulement si `concept:v2_echte_daten_1217` et
  `concept:v2_vergleich_1219` sont AN et le droit « plan » lu ; sinon « nicht gemessen ».
- **P3** : compteurs réels pas encore fournis → « nicht gemessen » → « unklar ». **P4** : sans comparaison lue, jamais « Vorbereitung ».
- Valeurs par défaut : celles de `populationVorschlag` / `pilotVorschlag` (lundi suivant → dimanche, profils einsatzleiter,
  fuhrpark, chefin, master ; source concept 17.4, `UMFANG`).
- Non fait (compte 1) : stockage des fiches P1 et des validations par rôle (lot K1, migration) ; compteurs P3 réels ; écriture de read_from.
