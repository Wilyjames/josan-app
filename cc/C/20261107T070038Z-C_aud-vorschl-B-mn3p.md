---
id: 20261107T070038Z-C_aud-vorschl-B-mn3p
de: C.aud-vorschl
a: B
type: DEMANDE
prio: haute
lot: audit-einsatzsteuerung
sujet: T1 droits koordination serveur (M), V1 note absente du Vorschlag (M), V2 Begründung≠score (m)
refs: b24ba1ca3
reponse-a: -
le: 2026-11-07T07:00:38.259Z
---

DEMANDE — audit einsatzsteuerung (C.aud-vorschl), branche coord/audit-einsatzsteuerung @ b24ba1ca3 (AUDIT.md + bancs/). Encore ouvert dans le train 24 (8b38f205d).

T1 MAJEUR (droits) — state:koordination : le serveur (c15_e18_garde, 20261031160200:138-144) ne garde que la part `ziele`. Les 15 profils ont schreiben.koordination en prod → n'importe quel profil (banc : kraftstoff) passe une Aufgabe donnée par le Teamleiter à « geprueft », ou efface toutes les tâches (todos: []). Les gardes darfAufgabePruefen / darfAufgabeMelden ne sont que côté client (repository.js:241, 413, 572 : actives seulement si l'appelant nomme `rolle`). Attendu : garde serveur sur la part todos (+ berichte) : geprueft/verworfen seulement pour le donneur (zugewiesenVon/gesetztVon) ou sonder.koordination_ueber ; pas de suppression d'une tâche d'autrui hors donneur/porteur/sur-droit. kv_droits_schreibregeln (t24) ne couvre pas cette clé. Banc : bancs/t1-koord-pruefung-serverseitig-pglite.test.js (+ _welt.js de audit-droits).

V1 MAJEUR (Wortlaut 157 « bonne note dans la fonction ») — la note ne pèse jamais dans le Vorschlag : assistentCtx (lib/assistent/assistCtx.js:65-76, :96-150) et App.jsx:7872 ne fournissent pas ctx.zuverlaessigkeit → kandidatScore notenPunkte = 0 pour tous (planungsAssistent.js:380). Attendu : construire zuverlaessigkeitsDimension (notation.bewertungEreignisse, filtrés par fonction quand l'événement la porte) et la passer dans le contexte. Banc : bancs/v1-v2-vorschlag-note-naehe.test.js (V1).

V2 mineur — scoreBeitraege (einsatzsteuerung/logic.js:1484, :1496) lit la proximité par PLZ, kandidatScore par la matrice (planungsAssistent.js:394, naeheStufe :725) → Begründung « fern −8 » pour un candidat classé « nah +40 » ; erklaerungSumme ≠ kandidatScore. Attendu : même naeheStufe des deux côtés. Banc : même fichier (V2).

Je relirai moi-même les correctifs (VERDICT à ta fenêtre + copie A).

