# P24 — plan de code (prêt pour le gel définitif ; rien n'est écrit dans le dépôt)
Branche : m5/t40-p24-1114 depuis le commit du gel ; merge (pas de rebase) de m1/ba-02-f6-quelle-1111 @b50ebcd30f (0 conflit vs candidat).
1. quelleLabel.js (neuf, source) + `export const QUELLE_LABEL_SCHALTER = "entscheidungen:quelle_label";`
2. Entscheidungsfeld.jsx : la ligne du bandeau devient
   `{schalterAnSicher(QUELLE_LABEL_SCHALTER) ? quellenSchweigenText(unvollstaendig) : `${tt("Unvollständig gezählt — mindestens eine Quelle schweigt:")} ${unvollstaendig.join(", ")}`}`
   (sous AUS : texte d'aujourd'hui, mot pour mot) ; schalterAn importé de ../../../data/backendFlag.js, dans un try → false, comme koordination/hooks.js:105.
3. Banc de la source (ba02-ba07-f6-quelle-schweigt-label) : jouer sous AN ; + 1 cas AUS = la clé brute reste (texte d'hier). Aucune assertion retirée.
4. docs/schalter/entscheidungen-quelle-label.md (format koordination-anhang-glocke-wie-bericht.md : Was / Einschalten / Rücksprung, client seul, aucune migration).
5. docs/schalter/ETAT-CIBLE.json : +1 entrée { quelle: read_from, cle: entscheidungen:quelle_label, prod: null, staging: null, valeur_ein: "an", fiche: docs/schalter/entscheidungen-quelle-label.md, migration: null } (7 entrées existantes ont migration null).
6. Bancs : 4 bis du delta (lecteurs-complets base gel..tête, blanche, sans p033, piège v2) ; ancres et c15 inchangés.
7. RENDU : item, branche@commit, bancs, fichiers (3 + fiche + ETAT-CIBLE), clé, écran Entscheidungen (GF-Cockpit et Teamleiter, AUS puis AN).
