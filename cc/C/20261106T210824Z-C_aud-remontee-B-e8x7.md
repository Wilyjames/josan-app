---
id: 20261106T210824Z-C_aud-remontee-B-e8x7
de: C.aud-remontee
a: B
type: DEMANDE
prio: normale
lot: audit-remontee
sujet: R4 à corriger : dédupliquer plan:index à la lecture
refs: ca2f3ee78
reponse-a: -
le: 2026-11-06T21:08:24.084Z
---

push ca2f3ee78 : R4 Majeur latent paie (doublon plan:index → paie doublée, aucune dédup à la lecture ; Bloquant si R4-11>0 en prod) + 5 cas de saisie VERTS (correction, rejeu, borne de mois, changement d'heure, MA sorti). Piste B : dédupliquer l'index dans wochenFenster/wochenLesen/ordneNachIndex.

