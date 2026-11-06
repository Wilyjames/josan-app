# unterkunft-f2 · tableau d'état (B.unterkunft, relecteur C.aud-kosten)

- RENDU 2026-11-06 : base 598374f7a (prod train 23). F2-1..F2-4 (dda64c592) + K10/K10b (108dee11f), patch-id 09af1fe63ad5 sur 598374f7a.
  Bancs d'audit ROUGES sur la base (6/6), verts après. Bancs propres : unterkunft/__tests__/f2-plan-abgleich, k10-cloche-ma. Mutants 26/26 tués.
  sim5-t6u ⑨ : 2422 -> 2478, les deux diffs nommés dans la citation (+45 F2, +11 K10). sammler.js : seule zone 486-500 (+14), annoncée à B.stat.
  Décisions (sans attendre) : échéance hors terme retirée seulement si OUVERTE (rien versé, pas « In Klärung », mois non clos) ; un versement reçu ne se touche jamais.
  Correction de mois : le versement va sur l'échéance du mois visé, celle d'origine reste due. Données déjà fausses : réparées dans l'app par « Zahlungsplan bis heute » (planErzeugen réaligne), aucun SQL.
