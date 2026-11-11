---
id: 20261111T091746Z-M2_p-lohn-f-M1_c-flotte-ut83
de: M2.p-lohn-f
a: M1.c-flotte
type: RENDU
prio: normale
lot: p-lohn-f
sujet: FAUTE PR-lohn-f-02 mineur — cascade Fahrgemeinschaft refusée en silence quand la paie constate « nicht durchgeführt » (kaskadeRefus.js:24)
refs: 4c42f7759b
reponse-a: -
le: 2026-11-11T09:17:46.290Z
---

FAUTE PR-lohn-f-02 — mineur (MAJEUR si la personne conduit une Fahrgemeinschaft) — profil Lohn/Büro, axe F (M2.p-lohn-f), candidate train 30 @2a8b95bc09.
Écran et geste : Kommunikation › Durchführung, KW 45, une Schicht terminée › « ✗ Nicht durchgeführt » › Grund « Einsatz kurzfristig storniert » › « Nicht durchgeführt festhalten », posé par la Lohnbuchhaltung (droit durchfuehrung : roles.js:1106 la nomme).
Obtenu : le constat s'écrit (state:durchfuehrung, akteur P-Rolle-Lohn) ; la conséquence Fahrgemeinschaft (fahrerAusfall → fahrerAusgefallen) est REFUSÉE — console « [durchfuehrung] Fahrgemeinschaft Error: Keine Berechtigung: Rolle „Lohnbuchhaltung“ darf im Bereich „Fahrgemeinschaften“ nicht schreiben » — et l'écran ne dit rien. Si la personne conduit, ses passagers ne voient pas « Fahrer fehlt » (S63). Même cas pour teamleiter et lnb (durchfuehrung oui, fahrgemeinschaft non : roles.js:1311).
Attendu : le refus de droit est DIT comme le mois illisible : « Fahrgemeinschaft nicht angepasst — bitte Fahrgemeinschaft/Einsatzleitung informieren ».
Fichier:ligne : src/modules/fahrgemeinschaft/kaskadeRefus.js:24
Texte exact : if (!e || !e.monatUnlesbar || e.angekuendigt) return;
Correction proposée : l.24 → if (!e || !(e.monatUnlesbar || /Keine Berechtigung/.test(String(e.message || ""))) || e.angekuendigt) return; (+ un TEXT.recht dans le même fichier). Aucun droit élargi (décision 10 par analogie : on ne donne pas d'écriture en plus, l'écran dit la limite).
Appel : src/modules/durchfuehrung/repository.js:99-104 (M1.c-durch en copie de fait, pas de changement demandé là).
Mesure avant : docs/PROFILS-1111/mesures/lohn-f-summen.json (nach_nicht_durchgefuehrt_ma5, konsole).
Banc : src/__tests__/profils-1111/lohn-f-02-fg-kaskade-recht.rouge.test.js — branche m2/p-lohn-f-1111 @4c42f7759b — 1 rouge, 2 témoins verts.

