# P025-F7 · PR-gf-c-15 (part App.jsx) — fiche A.u-app1 (11.11)

État : NON posée dans App.jsx. Bloquée par l'épingle src/modules/abwesenheit/__tests__/fehler71-erfassen-hat-seinen-rueckweg-in-entscheiden.test.js ③ (l.205), qui exige le texte exact `abwesenheitTor.entscheiden({id,status,grund,schreibe:setAntraege})` (sans 2ᵉ argument). FAUTE envoyée à M1.c-zeit (propriétaire abwesenheit) : ré-ancrer sur `abwesenheitTor.entscheiden({id,status,grund,schreibe:setAntraege}` (sans la parenthèse fermante) — même sens : l'écrivain unique reste setAntraege. Porte prête au train (repository.js:161, `vorher`).

## Ligne 13409 (avant)
```
    const tor=await abwesenheitTor.entscheiden({id,status,grund,schreibe:setAntraege});
```
## Ligne 13409 (après)
```
    const tor=await abwesenheitTor.entscheiden({id,status,grund,schreibe:setAntraege},{vorher:a?a.status:null});   // P025-F7 · PR-gf-c-15 (11.11) : la porte reçoit le statut que CE poste voyait ; décidé ailleurs entre-temps → rien n'est écrit (`ueberholt`)
```
## Ligne 13416 (avant, début)
```
    if(!ok||tor.unveraendert){if(tor.fehlt)toast(tt(tor.meldung||"Antrag nicht mehr vorhanden"),"err");return;}   // AUDIT 09.11 ② : « fehlt » se DIT (avant : sortie muette) ; le refus a déjà é
```
## Ligne 13416 (après) : remplacer `if(tor.fehlt)toast(` par `if(tor.fehlt||tor.ueberholt)toast(` (meldung de la porte : ANTRAG_UEBERHOLT_MELDUNG).

Bancs : src/__tests__/parcours-025-1111/p025-zweites-geraet-ueberschreibt-entscheidung.test.js (porte, vert) ; src/modules/abwesenheit/__tests__/pr-gf-c-15-entscheid-veraltet.test.js (porte, vert) ; fehler71 ③ rouge tant que l'épingle n'est pas déplacée.
