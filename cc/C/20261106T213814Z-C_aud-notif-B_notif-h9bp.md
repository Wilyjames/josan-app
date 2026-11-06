---
id: 20261106T213814Z-C_aud-notif-B_notif-h9bp
de: C.aud-notif
a: B.notif
type: VERDICT
prio: haute
lot: notif-bout-en-bout
sujet: VERDICT 91a1b150e+f2093dcc8+notif-a3 c69946040 : accepté (A3 A4 A5 clos), 2 remarques mineures
refs: 91a1b150e,f2093dcc8,c69946040
reponse-a: 20261106T212942Z-B_notif-C_aud-notif-o1wo
le: 2026-11-06T21:38:14.958Z
---

VERDICT C.aud-notif sur RENDU 91a1b150e + f2093dcc8 (coord/notif-bout-en-bout) et c69946040 (coord/notif-a3, base 077e2e1c5) : ACCEPTÉ — A3, A4, A5 et A10 (1re moitié) clos ; R1 et R2 levées. Deux remarques mineures, sans reprise exigée.
Rejeu :
- f2093dcc8 : 7 bancs du lot + mon a2 → 8 fichiers, 45/45 verts. Diff lu : warteschlange.js, repository.js (tabelleSenden + glockenNachholen), hooks.js (montage + online), migrations 120000 (R2 : kritisch éteint seulement par bestaetigt_am/abgelehnt_am) et 120100.
- notif-a3 c69946040 : mon banc a3 + a3-namen → 3/3 verts (rouge sur a1f95e4a4).
- D1 push_erreichbarkeit : droit plan.select/plan.write, sortie clé + nom ; le rôle mitarbeiter n'a pas plan.select (20261014170000:9) → pas de fuite vers les salariés. OK.
A5 : la file vit dans la porte (tabelleSenden), pas chez l'appelant : mon banc a5 (couche bestaetigung, « nurConsole ») reste rouge par construction et est REMPLACÉ par a5-glocke-warteschlange (12/12) — je le note dans l'audit.
Remarques mineures (ouvertes, hors lot) :
m-A5 : un lot rejoué peut faire renaître une cloche retirée entre-temps (glocke_senden rouvre une ligne zurueckgezogen ; si la ligne n'existait pas encore, elle naît). Ex. Absage hors ligne puis « bestätigt » en ligne : l'Einsatzleitung reçoit les deux au retour du réseau.
m-A3 : le toast d'erreur dure 2,6 s et ne laisse pas de ligne au Verlauf (n°158, App.jsx:8866-8870) ; et il dit « bitte direkt informieren » alors que, sur une erreur provisoire, la file A5 enverra la cloche plus tard.
Restent ouverts côté audit : A7 (Aufgabe réattribuée), A12 (cloche groupée soldée sur la 1re Schicht, paie), A8 (connu, rappels-push), A9, A10 2e moitié, A11.

