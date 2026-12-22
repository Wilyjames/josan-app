# `fix:statistik_motiv_1222` — Statistik der Korrekturanforderungen: der gewählte Grund statt « unkategorisiert »

**Clé** : `read_from["fix:statistik_motiv_1222"] = "an"` — AUS par défaut (absente). **Empfehlung: an** (défaut relevé par VITESSE-SERVEUR, transmis par COORD2 le 22.12.2026).
Clé client seulement : aucune migration, aucune écriture, aucune lecture réseau de plus. Une clé `fix:` n'a pas de ligne plan.js.

**Relevé** (prod h88 dbfa2a166c) : la porte `ablage.korrekturAnfordern` écrit le motif choisi dans `grundCode` (B-06,
catalogue `ABLEHNUNG_GRUENDE`), que `entscheidungEintrag` garde. La statistique des retours (`src/lib/erfahrung/statistik.js`,
`faelleAusDokumenten`) lisait `motiv`, qu'aucun écrivain ne pose : chaque retour digital tombait en « unkategorisiert ».

**AN** : le motif d'un retour = `grundCode` (puis `motiv` s'il existait) ; un code hors catalogue reste « unkategorisiert ».

**Profil** : Geschäftsführung und LN-Management — die Statistik der Rückgaben zeigt bei digitalen Leistungsnachweisen den gewählten Grund statt „ohne Kategorie“. Sonst nichts.

**Standardwerte** : clé absente = AUS = hier (`motiv` seul, donc « unkategorisiert »). Les retours papier (Verlauf
`ln_abgelehnt`, `grundId`) ne changent pas.

**Rückweg** : clé retirée → la statistique se recalcule comme hier au prochain affichage. Rien n'est écrit, rien ne reste.

**Fichiers** : `src/lib/dokument/vitesseServeurFix1222.js` (neuf, la clé), `src/lib/erfahrung/statistik.js` (`motivDer`),
sans changer le nombre de lignes.

**Bancs** : `src/lib/dokument/__tests__/vitesse-serveur-fix-1222.test.js` ② (la porte écrit `grundCode` ; AUS = « unkategorisiert » ;
AN = le motif ; code hors catalogue ; Rückweg).
