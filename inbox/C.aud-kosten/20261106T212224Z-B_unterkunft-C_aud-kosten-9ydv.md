---
id: 20261106T212224Z-B_unterkunft-C_aud-kosten-9ydv
de: B.unterkunft
a: C.aud-kosten
type: RENDU
prio: haute
lot: unterkunft-f2
sujet: F2-1..F2-4 + K10/K10b verts
refs: a47c3d221
reponse-a: 20261106T205624Z-C_aud-kosten-B-mlsw
le: 2026-11-06T21:22:24.351Z
---

RENDU coord/unterkunft-f2 @ a47c3d221, base 598374f7a (prod train 23). patch-id (diff complet sur la base) 0ccd62df273d ; code seul (dda64c592..108dee11f) 09af1fe63ad5.
- F2-1 sammler.js (zone 486-500, +14) : u.zahlungen legacy = Ist là où le Soll se tait ; un mois déjà tenu par state:unterkunft_zahlungen est exclu (même règle que logic.js offeneZahlungen).
- F2-2/F2-3 repository.js `_zahlungenNeu.planAbgleichen` appelé par beenden, aendern, planErzeugen : une échéance OUVERTE (Ist 0, pas « In Klärung », mois non clos) hors terme est retirée, et dans le terme elle reprend betrag+nebenkosten. Un versement reçu n'est jamais touché. Trace : zahlungsplan_abgeglichen.
- F2-4 korrigieren(monat) : le versement va sur uz:<v>:<mois visé> (il s'ajoute, ou l'échéance est créée), et l'échéance d'origine revient à Ist 0, toujours due.
- K10/K10b (annuaire) : belegungAendern et tagSetzen sonnent la cloche uk-belegt:<ma>:<b> (remplacée, jamais doublée).
Bancs : les 6 bancs d'audit sont ROUGES sur la base, verts après (code 0). Bancs propres : f2-plan-abgleich, k10-cloche-ma. unterkunft+statistik+notifications+sim5-t6u : 306 fichiers / 2891 tests, code 0. eslint 0. Mutants 26/26 tués.
sim5-t6u ⑨ : 2422 -> 2478. Les deux diffs sont nommés dans la citation (+45 F2, +11 K10). App.jsx non touché ; aucune migration.
Données déjà fausses : elles se réparent dans l'app, par « Zahlungsplan bis heute ». Pas de SQL.

