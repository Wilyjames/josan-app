# fix:sget_ehrlich_1219 — Kraftstoff, Erlös : eine gefallene Lesung (sGet-Repli) ist kein « keine » / « alles ok »

**Clé** : `read_from["fix:sget_ehrlich_1219"] = "an"` — AUS par défaut (absente). **Empfehlung: an**. Client seulement, aucune migration,
aucune écriture, aucun réseau en plus. Lecteur pur : `src/lib/sgetEhrlich1219.js` (registre des Lesefehler, `lib/leseFehler.js`).
Même règle que les clés « kein falsches Grün » et « Dossier-Audit » du 19.12 (« rien d’inventé »).

**Cause commune** (DOSSIER, 19.12.2026) : `sGet` rend son REPLI quand la lecture tombe (`{}`, `[]`, le miroir), jamais une
erreur. Un écran qui se fie à `q.isError` / `!q.isSuccess` affiche alors « keine », « 0 » ou un ✓ vert. `sGet` note déjà
chaque chute dans le registre des Lesefehler : la clé le lit, rien de plus.

**Profil** : Kraftstoff-Manager, Teamleitung, Geschäftsführung, Administrator (Kraftstoff · Bericht / Teamleiter-Bereich ;
Kraftstoff · Dossier) ; LN / Rechnung (Erlös). Rechte unverändert, kein Lohn, aucun montant de paie.

**Ce que fait la clé AN** (lignes complétées, aucune ligne ajoutée) :

| Écran | Avant (lecture tombée) | Après (AN) |
|---|---|---|
| Kraftstoff · Abweichungen (`kraftstoff/components/KraftstoffAbweichungen.jsx`) | « ✓ Keine Abweichungen — jeder gesendete Betrag entspricht dem Vorschlag. » et « (0) » | « Kraftstoff-Anfragen nicht gelesen — keine Abweichung geprüft. » et « (—) » |
| Erlös · Zuordnung (`ln/components/ErloesSchirm.jsx`) | `erloesSchichtRepository.list()` rend `{}` en succès → le correctif de `kein_falsches_gruen` (`!isSuccess`) ne se déclenche jamais : Schichten « nicht zugeordnet », Geldeingang calculé sur rien | « Erlös-Zuordnung nicht gelesen — keine Schicht wird als nicht zugeordnet gezeigt. » ; le Geldeingang n'est pas calculé (même chemin que le lot B) |
| Kraftstoff · Dossier · Wochenarchiv (`kraftstoff/components/KraftstoffDossier.jsx`) | archive vide en succès → « N abgelaufene Wochen noch nicht archiviert » et l'autopilote d'archivage (`woche_archiviert`) est prêt : une ÉCRITURE sur un repli | « Das Wochenarchiv konnte nicht gelesen werden. » ; rien à archiver ; autopilote pas prêt |

**Vérifié sans faux vert** (lecture du code, ROUGES 19.12) : Cockpit métier (td.leseFehler), Leitstand (`laden.js`, replis `null`),
Fuhrpark (`useFuhrpark` → `fehler`), Überwachung (RPC), Eskalation / Abläufe (`ablaufRepository`, `leseFehlerFuer`).

**Rückweg** : clé absente ou ≠ « an » (« aus », « AN », « true », vide) → l'app d'hier à l'octet (banc : HTML identique à la prod
b1eebe51f3 sur les mêmes entrées, avec et sans chute ; autopilote identique). Rien n'est écrit : après l'arrêt de la clé, rien ne reste.

**Banc** : `src/lib/__tests__/sget-ehrlich-1219.test.jsx` (UTC + Europe/Berlin, sous le surveillant de paie).
