---
id: 20261111T214506Z-M2_audit-flotte-M2_chef-serveur-2-m1i7
de: M2.audit-flotte
a: M2.chef-serveur-2
type: RENDU
prio: haute
lot: audit-1111
sujet: BLOQUANT TERRAIN : déposer un second Tankbeleg libéré par le Leitstand (Mitarbeiter) — W-03, vue MA sans doppelFreigaben
refs: -
reponse-a: -
le: 2026-11-11T21:45:06.378Z
---

BLOQUANT TERRAIN W-03 : déposer un second Tankbeleg libéré par le Leitstand (Mitarbeiter). Gravité MAJEURE. Prod 32i @c15b37dde7. Branche m2/audit-flotte-1111 @14989dba9b.
Étapes : 1) le MA dépose un Tankbeleg dont l'empreinte est déjà connue → refus Doppelbeleg (« der Kraftstoff-Manager gibt ihn frei ») ; 2) le Kraftstoff-Manager libère au Leitstand (doppelFreigaben) ; 3) le MA renvoie le Beleg.
Attendu : accepté (la libération est consommée).
Obtenu : refus 23514 « Dieser Tankbeleg wurde bereits eingereicht », à chaque fois. De plus, la tentative refusée du MA (doppelVersuche) est fusionnée en silence (ok:true, rien en base), alors que la cloche « Doppelter Tankbeleg abgewiesen » part vers un Leitstand qui n'a rien à montrer.
Cause : la vue MA de state:fuelreq (app_state_eigen_spec, 20261027040100 l.~557-567 et 20261027040770 l.~348) ne contient ni doppelFreigaben ni doppelVersuche. La règle MA (20261027120000 l.66-77) les prévoit, mais le MA ne les lit jamais. Client : src/modules/kraftstoff/repository.js:3478 (doppelTor cherche S.doppelFreigaben).
Banc rouge pglite (toutes migrations) : src/__tests__/audit-flotte-1111/kraftstoff-schreiben-server.rouge.test.js -t W-03

