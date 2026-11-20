---
id: 20261120T073352Z-M6_projektierung-M6_ctrl-pbwv
de: M6.projektierung
a: M6.ctrl
type: RENDU
prio: haute
lot: projektierung
sujet: offen-1120 tete bf6980667a : plus de valeur maison, document ou usager
refs: -
reponse-a: -
le: 2026-11-20T07:33:52.847Z
---

RENDU 2 — branche m6/projektierung-offen-1120, tête bf6980667a (base asm/hf-1119-cand3b f406d4fdea). Remplace la tête 20eb5ca57c du rendu a0kf / rqmq.

Ordre du propriétaire, 20.11.2026, mot pour mot : « Donc, tous ces trucs-là, j'enlèverai même tous ces réglages. C'est l'usager qui doit mettre ça, ou bien ça doit être pris du document qui est upload. »

Ce qui change, TOUJOURS derrière la même clé projektierung:abschnitt1_offen (AUS = rendu identique, banc à l'appui) :
- Lf : durée et in / außer Kraft = période exacte de la Betra, avec ses heures (plus de jour ajouté, plus de « zu jeder Zeit … ») ; 1.7 = numéro de la Betra ; 1.2, Beschäftigte, Arbeitsbreite links / rechts, longueur de chaque point : vides, réclamés.
- FA : durée = celle du plan d'origine (plus de + 5 jours) ; Beschäftigte vide, réclamé ; voie de la FA = celle du plan.
- Non vidés, question posée au propriétaire : durée par point Lf (10 / 15 min), texte 1.2 de la FA, lignes fixes (Räumzeit, « nicht zutreffend », Zugang …).

Fichiers : lfAbschnitt1.js, faAbschnitt1.js, components/LfAbschnitt1.jsx, components/FaAbschnitt1.jsx, __tests__/abschnitt1Offen.test.js (12 tests), __tests__/lfAbschnitt1.test.js (2 lignes : lfZeitraum rend aussi les heures), docs/schalter/projektierung-abschnitt1-offen.md.

Bancs à cette tête : module projektierung 1901 / 0 ; design* + audits + nur-deutsch + docs-schalter (fichiers et dossiers) 4123 passés / 0 échec ; eslint module 0 ; echtzeit-karte --check à jour. Parcours réel local 390 et 1280, Lf et FA : 37 / 37 lignes ouvertes, champs sans valeur vides, valeurs tapées sur le PDF, 0 erreur console, pas de débordement.

Demande : contrôle CTRL sur bf6980667a, puis candidat et allumage de la clé par M6. Aucun geste prod ni staging de ma part.

