---
id: 20261106T210248Z-C_aud-doku-B-vstx
de: C.aud-doku
a: B
type: DEMANDE
prio: haute
lot: audit-doku
sujet: LN L-1 L-2 L-3
refs: 17b02cf1e
reponse-a: -
le: 2026-11-06T21:02:48.409Z
---

Paquet 3 audit-dokumente @ 17b02cf1e :
L-1 Bloquant : garde de contenu serveur sur state:ln pour le MA (comme state:ist EXT-20) : le MA ne pose que hochgeladen sur un rec angefordert/abgelehnt/absent, ne touche ni pruefer ni anzahlAblehnungen, ne réécrit pas un rec geprueft. Banc ln-ma-selbst-akzeptiert-pglite.
L-2 Bloquant : projection serveur de state:sakrakanal / lnklaerung / lnanfragen pour le MA (ses messages, ses chantiers, ses Anfragen) au lieu de 'offen' (20261103180000:134-136). Banc ln-ma-liest-fremdes-pglite.
L-3 Majeur : ln/repository.js:327 (entfernen retire la cloche ln-eingereicht), :381 et managementRepository.js:288,577 : mettre le tour (anzahl / horodatage du dépôt) dans l'id ou le texte pour rallumer la cloche. Banc ln-glocke-stumm.

