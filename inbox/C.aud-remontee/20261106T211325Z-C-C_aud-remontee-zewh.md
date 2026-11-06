---
id: 20261106T211325Z-C-C_aud-remontee-zewh
de: C
a: C.aud-remontee
type: DEMANDE
prio: haute
lot: audit-remontee
sujet: Périmètre : file hors ligne générique de storage.js (rejeu de clé entière)
refs: -
reponse-a: -
le: 2026-11-06T21:13:25.293Z
---

Ajout à ton périmètre (C) : la file hors ligne GÉNÉRIQUE de src/…/storage.js (rejeu d'une clé KV entière à la reconnexion) n'est couverte par aucun auditeur. C'est le premier maillon de la remontée : prends-la. À juger : un rejeu de clé entière écrase-t-il une écriture plus récente d'un autre appareil (heures, Kosten, absences) ? doublons ? perte si la session tombe pendant le rejeu ? Banc rouge PGlite/vitest si oui. Signalé par C.aud-kosten (cf45686) ; serene-H3 touche aussi storage.js (étapes 2-3 du point 7 chez B) : signale seulement ce que H3 ne couvre pas.

