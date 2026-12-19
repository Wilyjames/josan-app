# `fix:assistent_ma_abwesend_1219` — l'assistant ne dit jamais au Mitarbeiter le motif d'une absence, même la sienne

**Clé** : `read_from["fix:assistent_ma_abwesend_1219"] = "an"` — AUS par défaut (absente), client seulement. Lue par
`src/lib/assistent/wissen/gruppe-betrieb.js` (domaine `meine_antraege`, `MA_ABWESEND_SCHALTER`).

**Profil** : nur das Mitarbeiter-Konto (kein Büro-Profil, drole leer) im Assistenten; jedes Büro-Profil sieht die Antwort wie bisher.

**Empfehlung: an** — règle du Chef pour le compte Mitarbeiter (« seulement abwesend »), mesurée par le banc
`src/__tests__/c2-assistent-ma-1219/assistent-ma-1219.test.js` : clé AUS, « Meine Anträge » est la seule réponse du Mitarbeiter qui
nomme un motif (« Urlaub 17.12.: genehmigt », « Krankmeldungen: 1 »), sous les réglages PROD et C2.

**Rückweg** : clé absente ou ≠ "an" → App identique : la réponse de « Meine Anträge » est celle d'hier, à l'octet (banc, clé AUS).
Rien n'est écrit, aucune migration : rien ne reste en base.

**Ce que fait la clé AN** (Mitarbeiter seulement, `!p.drole`) :
- la ligne d'un congé : « Abwesend 17.12.: genehmigt » au lieu de « Urlaub 17.12.: genehmigt » ;
- le compte des arrêts : « Weitere Abwesenheiten gemeldet: 1 » au lieu de « Krankmeldungen: 1 » ;
- statut, dates et autres demandes : inchangés. Un compte du bureau (chefin, Einsatzleitung…) : inchangé (contre-épreuve du banc).

**Valeurs par défaut** : aucune valeur à poser — la clé est un interrupteur (`schalterAn(MA_ABWESEND_SCHALTER) === true`, source
`src/lib/assistent/wissen/gruppe-betrieb.js`) ; les deux libellés sont écrits dans ce fichier.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucune paie n'est lue ni affichée ; le banc vérifie aussi l'absence de tout montant.

**Banc** : `src/__tests__/c2-assistent-ma-1219/assistent-ma-1219.test.js` (UTC et Europe/Berlin).
