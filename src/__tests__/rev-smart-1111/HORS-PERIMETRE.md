# REVUE smart (11.11.2026) — fautes HORS périmètre, décrites (non corrigées ici)

| id | fichier:ligne | obtenu → attendu | correction exacte (ligne remplacée une pour une) |
|---|---|---|---|
| H1 (P071-1) | src/legacy/App.jsx:6233 | Cockpit « Einsätze heute » compte une Schicht Storniert / Ausfallschicht ; la Lage dit « niemand eingeplant » → le Cockpit compte ce que compte la Lage | `const heute=week?heuteEinsaetze(week,tag).sort((a,b)=>(a.von\|\|"").localeCompare(b.von\|\|"")):[];` + `heuteEinsaetze` ajouté à l'import existant de `../lib/smart/startTag.js` (même ligne). Le juge est livré et testé (rev-smart 4). |
| H2 (P071-3) | src/legacy/App.jsx:5683 | QM (lecture seule) : « Bestätigungen nachfassen », « Anträge entscheiden » → « Offene Bestätigungen », « Offene Anträge » | dans l'appel `dispoErledigen({…})`, ajouter `handeln:["unbest","ln","antr","msgs"].filter(v=>darfSchreiben(drole,v))` (ou l'équivalent maison du droit d'écrire par vue). Sans ce paramètre, rien ne change (rev-smart 3). |
| H3 (P071-4) | src/legacy/App.jsx:6348 (+ en-tête du Wochenplan) | « 0/5 bestätigt » (Leute) à côté de « 0/7 Schichten bestätigt » (Lage) | `label={\`${confN}/${confGesamt} ${tt("Leute bestätigt")}\`}` |
| H4 | src/lib/woche.js:1320 (`nextShifts`) | une Schicht en cours depuis plus de 6 h disparaît (07:00–15:00 à 13:30 : `lage.naechste` = la Schicht suivante, « Heute frei ») ; visible dans l'accueil MA sans `heuteQuellen` et dans `lage.schichten` | filtrer par la FIN (`fin > now`, fin = bis, +1 jour si bis ≤ von) au lieu de `start >= now-6h` ; garder `buildICS` (now = 0) inchangé. |
| H5 (dépendance X1/D1) | src/modules/maHeute/logic.js | la nuit d'hier dans le héros MA vient de l'audit maHeute H1 (`vortag`) ; sans lui, rev-smart 6 ne change rien (aucune régression) | fusionner a/mod-maheute-1111 (ou sa revue). |
| H6 | src/legacy/App.jsx:4516 | (audit smart) envoyée au lot C | — |
