# REV-KOORDINATION 1111 — fautes HORS du périmètre `src/modules/koordination/` (décrites, non corrigées ici)

## X1 — `src/legacy/App.jsx:6078` (hôte de TeamleiterBereich) — MOYEN
- Obtenu : `<TeamleiterBereich … einstellungen={data.stammdaten}` ne passe ni `weeks` ni `qualis`. La correction
  P016-F2 de l'audit (mod-koordination 16) reste donc INERTE en production : dans la Koordination du Teamleiter,
  « Nachweis läuft vor einer geplanten Schicht ab » et « Pflicht vor Einsatz » restent sous « Nicht gemessen ».
- Attendu : les mêmes deux sources que le Cockpit GF (qui les reçoit, App.jsx l.6071).
- Correction (l.6078, une pour une) :
  `            einstellungen={data.stammdaten} weeks={data.weeks} qualis={props.qualis}`

## X2 — `src/modules/todo/teamAufgabe.js:80` — BAS (rendu inoffensif côté koordination par rev-koordination 4)
- Obtenu : `gesetztVon: clean(vonName) || null` écrit un NOM de personne dans un champ que toute la koordination lit
  comme un PROFIL (`aufgabePoseur`, repository.js l.332 « porte déjà un rôle »).
- Attendu : le profil dans `gesetztVon` (ou rien : `zugewiesenVon` le porte déjà), le nom dans un champ de personne.
- Correction proposée : `gesetztVon: clean(vonDrole) || null,` (le nom reste lisible par le Verlauf, qui nomme l'acteur).

## X3 — `src/styles.js:12270` (`.aufg-d-befehle`, téléphone) — CONFORT (H4 de l'audit todo, confirmé non corrigeable ici)
- Correction proposée par l'audit todo, reprise telle quelle : `  position:static;background:var(--grund);`
