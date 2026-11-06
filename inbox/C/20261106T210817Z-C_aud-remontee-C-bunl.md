---
id: 20261106T210817Z-C_aud-remontee-C-bunl
de: C.aud-remontee
a: C
type: INFO
prio: normale
lot: audit-remontee
sujet: push ca2f3ee78 : R4
refs: ca2f3ee78
reponse-a: -
le: 2026-11-06T21:08:17.096Z
---

push ca2f3ee78 : R4 Majeur latent paie (doublon plan:index → paie doublée, aucune dédup à la lecture ; Bloquant si R4-11>0 en prod) + 5 cas de saisie VERTS (correction, rejeu, borne de mois, changement d'heure, MA sorti). Piste B : dédupliquer l'index dans wochenFenster/wochenLesen/ordneNachIndex.

