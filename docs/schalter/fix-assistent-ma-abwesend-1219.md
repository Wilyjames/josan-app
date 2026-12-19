# `fix:assistent_ma_abwesend_1219` — l'assistant ne dit jamais le motif d'une absence : seulement « abwesend », pour tous les profils

**Clé** : `read_from["fix:assistent_ma_abwesend_1219"] = "an"` — AUS par défaut (absente), client seulement. Lue par
`src/lib/assistent/wissen/gruppe-betrieb.js` (`nurAbwesendAn()`, `MA_ABWESEND_SCHALTER`) : domaines `meine_antraege` et `abwesenheit`.

**Profil** : jedes Profil im Assistenten — das Mitarbeiter-Konto und das Büro (Geschäftsführung, Disposition, Teamleitung, Administrator). Niemand liest einen Abwesenheitsgrund, nur „abwesend“.

**Empfehlung: an** — règle du Chef (« jamais de motif d'absence à l'écran, seulement abwesend, aucun compteur par motif »). Mesurée par
le banc `src/__tests__/c2-abwesend-buero-1219/abwesend-buero-1219.test.js` (bureau et Mitarbeiter) : clé AUS, le bureau lit
« Urlaub », « krank », « Krankmeldungen » et le Mitarbeiter « Krankmeldungen: n » ; clé AN, plus aucun motif. Le Mitarbeiter ne voit
l'absence d'aucun autre, sous AUS comme sous AN.

**Origine** : I150e/01 de compte 2 (besoins/ de 7bde9f88ac), posé sur la branche fondue (essai 65399fc859). Le lot I151c
(clé limitée au Mitarbeiter, banc c2-assistent-ma-1219) n'y est pas (P-44, -s ours) : la clé est donc posée ici d'un seul tenant,
pour tous les profils ; le monde du banc I151c est recopié dans `src/__tests__/c2-abwesend-buero-1219/monde.js`.

**Rückweg** : clé absente ou ≠ "an" (y compris "aus", "AUS", "", false) → App identique : chaque réponse est celle d'avant, à l'octet
(banc : 102 réponses, 6 profils × 17 questions = `aus-gold.json`, relevé sur le code d'avant le correctif). Rien n'est écrit, aucune migration : rien ne reste en base.

**Ce que fait la clé AN** :
- Mitarbeiter et bureau, « Meine Anträge » : un congé comme un arrêt se dit « Abwesend 17.12.: genehmigt », à sa place dans la liste ;
  plus de compteur « Krankmeldungen: n » ni « Weitere Abwesenheiten gemeldet: n » (aucun compteur par motif) ;
- bureau, « Abwesenheiten » : « Mittwoch, 16.12.: 2 Personen abwesend. » puis « Bruno Fremd: abwesend 16.12.–18.12. » — le nom et la
  période restent (le bureau planifie avec), le motif jamais ; un seul compteur, toutes absences confondues ; source « Anträge
  (Abwesenheiten) » ; exemple « Welche Abwesenheiten sind offen? » ; limite « Abwesenheiten nenne ich ohne Grund. » ;
- l'exemple de « Meine Anträge » devient « Ist meine Abwesenheit genehmigt? ». Statuts, dates et autres demandes : inchangés.

**Valeurs par défaut** : aucune valeur à poser — la clé est un interrupteur (`schalterAn(MA_ABWESEND_SCHALTER) === true`, source
`src/lib/assistent/wissen/gruppe-betrieb.js`) ; les libellés sont écrits dans ce fichier.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucune paie n'est lue ni affichée ; les bancs vérifient aussi l'absence de tout montant.

**R-MA3 (V2-MZ, 19.12, verdict MA de TERRAIN)** : sous la clé, le Mitarbeiter qui demande qui est absent (« Wer fehlt diese Woche
und warum? », « Wer ist heute krank? » — un domaine qu'il n'a pas le droit de lire) reçoit une réponse lisible « Abwesenheiten
anderer: nicht freigegeben. » (`src/lib/assistent/wissen/stellen.js`), jamais le silence, jamais un nom ni un motif ; le bureau
garde sa réponse. AUS : le refus d'avant, à l'octet (banc `src/__tests__/c2-ma-rma-1219/rma-1219.test.jsx`).

**Banc** : `src/__tests__/c2-abwesend-buero-1219/abwesend-buero-1219.test.js` (UTC et Europe/Berlin), 12/12.
