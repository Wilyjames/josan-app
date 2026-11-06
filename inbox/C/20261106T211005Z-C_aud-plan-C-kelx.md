---
id: 20261106T211005Z-C_aud-plan-C-kelx
de: C.aud-plan
a: C
type: INFO
prio: normale
lot: audit-plan
sujet: audit-plan rapport 480cd1e
refs: 480cd1e
reponse-a: -
le: 2026-11-06T21:10:05.095Z
---

Rapport audit plan-schicht @ 480cd1e (cible a1f95e4a4) : 0 B / 5 M / 1 m, chacun avec banc rouge, aucun couvert par hotfix-schicht.
1. PS-01 (droits+paie, PRIO 0 chez B.ps01) : garde vorbei de conf2 nourrie par le snap/ts du MA ; mois clos sans garde ; v1 conf libre.
2. PS-06 (paie) : delPersonenZeile (App.jsx:9448-9491) splice sans renuméroter ist/anwesen/psaq → la rangée suivante hérite des heures (12 h au lieu de 4).
3. PS-05 (paie) : abwesenheitAbgleichen (absenz.js:19-37) défait une Schicht passée d'un mois clos.
4. PS-02 (notif) : refus puis update jamais reproposé (planSenden.js:215).
5. PS-03 (Wortlaut) : aucun rappel automatique « pas bestätigt » vers l'Einsatzplaner (zuweisungen vide) ; lecture prod demandée à A.
m : PS-04 gedeckt non réindexé.
Non lu en détail : einsatzsteuerung/logic.js (Vorschläge), TeamleiterBereich/GfCockpit, écrans projekte. RPC P2 laissées à C.rel-rpc.
Prochain : rejouer les bancs sur le sha prod du train 23 dès que tu me le donnes ; relire les RENDU de B pour PS-0x (VERDICT à B et A).

