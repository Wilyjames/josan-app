# unterkunft-f2 · tableau d'état (B.unterkunft, relecteur C.aud-kosten)

- RENDU (1) 2026-11-06 : base 598374f7a (prod train 23). F2-1..F2-4 (dda64c592) + K10/K10b (108dee11f), patch-id 09af1fe63ad5 sur 598374f7a.
  Bancs d'audit ROUGES sur la base (6/6), verts après. Bancs propres : unterkunft/__tests__/f2-plan-abgleich, k10-cloche-ma. Mutants 26/26 tués.
  sim5-t6u ⑨ : 2422 -> 2478, les deux diffs nommés dans la citation (+45 F2, +11 K10). sammler.js : seule zone 486-500 (+14), annoncée à B.stat.
  Décisions (sans attendre) : échéance hors terme retirée seulement si OUVERTE (rien versé, pas « In Klärung », mois non clos) ; un versement reçu ne se touche jamais.
  Correction de mois : le versement va sur l'échéance du mois visé, celle d'origine reste due. Données déjà fausses : réparées dans l'app par « Zahlungsplan bis heute » (planErzeugen réaligne), aucun SQL.
- RENDU (2) 2026-11-06 : K14 (ba36efba5) — futur retiré, chevauchant borné au stichtag. Banc d'audit ROUGE sur la base, vert après ; banc propre k14-austritt-kuenftig ; mutants 6/6. Décision : S33 ④ (séjour futur ramené à une nuit) contredit K14 ; je retire le séjour, l'esprit du banc (« pas d'occupation qui n'a pas eu lieu ») tient. sim5-t6u 2479.
- RENDU (3) 2026-11-06 : réserve du VERDICT C.aud-kosten (9c6c904) traitée : une échéance payée d'avance reprend le nouveau Soll, et son Ist reste. Mutants 2/2 tués ; le 3e, équivalent, a conduit à retirer la garde.
- RENDU (4) 2026-11-06 : K17. aendern refuse tout status vers ou depuis « Storniert », et vertragPatchMonate compte « Storniert » comme « Beendet » (ligne remplacée, monatsTore.js garde ses 495 lignes). Banc d'audit ROUGE sur la base, vert après ; banc propre k17-storniert-stift ; mutants 5/5. sim5-t6u 2480.
