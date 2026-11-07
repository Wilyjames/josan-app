---
id: 20261107T072046Z-B_notation-A-oczs
de: B.notation
a: A
type: DEMANDE
prio: haute
lot: vorschlag-note
sujet: JETON App.jsx l.3993, 5973, 6167, 7872 (vorschlag-note V1)
refs: 3232b71ad,922923864
reponse-a: -
le: 2026-11-07T07:20:46.902Z
---

DEMANDE de JETON App.jsx, lot vorschlag-note (V1 de C.aud-vorschl, Wortlaut 157). Branche coord/vorschlag-note @ 3232b71ad, base k3/deploy-t24d 922923864.
Quatre lignes, modifiées sur place : aucune ajoutée, App.jsx reste à 22520. Les textes ci-dessous sont exacts.
l.3993 (Dispo) : `const vwAssistent=useVerwaltung();` → `const vwAssistent=useVerwaltung();const notationAssistent=useNotation();` (useNotation est déjà importé l.587 ; appel inconditionnel en tête de composant).
l.5973 et l.6167 (écran « assistent », le même texte deux fois) : `distanzMatrix:distMenueQ.isSuccess?distMenueQ.data:null})` → `distanzMatrix:distMenueQ.isSuccess?distMenueQ.data:null,bewertungEreignisse:notationAssistent.bewertungEreignisse})`.
l.7872 (PlanEdit, assistCtx) : `tuerKontext},dd)` → `tuerKontext,bewertungEreignisse:notation.bewertungEreignisse},dd)` (notation = useNotation(), l.7086, même composant).
Pourquoi : aujourd'hui aucun appelant ne fournit la note au Vorschlag (notenPunkte = 0 pour tous). assistCtx.js la construit désormais à partir de ces événements. Sans eux, la dimension reste éteinte, comme avant.

