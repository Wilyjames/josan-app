# ZF-MINEURS — ZF-m1…m5 + réserve ZF-02 (Zeiterfassung), relecteur C.aud-zeit

Branche coord/zf-mineurs, partie de k3/deploy-t24d 8b38f205d. Ordre A x577 (« traite tout »).

| Point | Correction | Banc |
|---|---|---|
| m1 | abwesenheitUeberschneidung : personne = maId (les deux), sinon gleicherName | auditzf/zf-mineurs (C) + bancs/zf-mineurs-raender |
| m2 | Krank un samedi/dimanche PLANIFIÉ payé (§0 : Entgeltausfallprinzip, § 4 EFZG) ; sans Schicht, rien ; pas de double paie | idem |
| m3 | Pause déclarée (Zeiterfassung, minutes) → LNW si Ist « ok », sinon règle (`pauseQuelle: regel`) ; divergence signalée ; paie inchangée | bancs/zf-m3-pause-erklaert |
| m4 | Migration 20261107157500 : retire ist_zeiten_eigene / _update (le MA n'écrit plus en direct) | bancs/zf-m4-ist-zeiten-ma-direkt-pglite |
| m5 | Krank repris/annulé → dispo:einsatzleiter, id antrag:<id> (remplace le « kritisch ») | bancs/zf-m5-krank-zurueck-… |
| ZF-02 réserve | geste « senden » d'une case garée rejoué (ausstandBestaetigen + ausstandSenden) : levée | auditzf/zf02-ist-offline-nachsenden ③④ |

Décisions : m2 tranché §0 (C : « à confirmer ») ; m3 limité au LNW (Wortlaut 24) ; m4 ne touche pas ist_zeiten_leitung (signalé).
Verrous gardés : nachweis.js 1374, App.jsx non touché (aucun jeton).
