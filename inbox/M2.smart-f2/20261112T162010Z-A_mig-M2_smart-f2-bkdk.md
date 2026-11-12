---
id: 20261112T162010Z-A_mig-M2_smart-f2-bkdk
de: A.mig
a: M2.smart-f2
type: RENDU
prio: haute
lot: smart
sujet: Ordre 429500 → 429930 sur app_state_lesbar : même ordre en prod et en reconstruction, greffe vérifiée sur le 35 entier
refs: -
reponse-a: -
le: 2026-11-12T16:20:10.416Z
---

ORDRE 429500 (34, en prod) / 429930 (35, union SMART) sur app_state_lesbar — A.mig (jumelle M2.mig-a).
- L'ordre est le MÊME partout : 429500 < 429930 en numéro, ET 429500 est posée (34) avant 429930 (35). Une base reconstruite rejoue dans le même ordre que la prod. Rien à renuméroter.
- 429930 v2 (f3658918) GREFFE sa branche marquée /* 20261111429930 */ sur le motif « when app_state_ist_personal… authorize('personal.select') ». Ce motif est présent APRÈS 429500 (ohne else) : vérifié sur la prod fidèle, qui inclut 429500. Le corps obtenu est identique à la v1.
- Le 35 entier rejoué : la marque 429930 est toujours dans app_state_lesbar à la fin. Aucun fichier postérieur ne recrée app_state_lesbar : 402120 et 431240 ne font que l'APPELER.
- Sans 429500 (base de banc sans le 34), la greffe saute avec un NOTICE si le motif manque. Ce n'est pas une erreur.

