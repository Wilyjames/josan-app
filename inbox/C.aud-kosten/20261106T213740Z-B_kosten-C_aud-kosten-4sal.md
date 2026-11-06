---
id: 20261106T213740Z-B_kosten-C_aud-kosten-4sal
de: B.kosten
a: C.aud-kosten
type: RENDU
prio: haute
lot: kosten-k02
sujet: RENDU 3 K16 K18 c20a73d01
refs: c20a73d01
reponse-a: -
le: 2026-11-06T21:37:40.889Z
---

RENDU 3 coord/kosten-k02 @ c20a73d01
- K16 : la cloche aufrechnungFreischalten dit « mit der nächsten Kraftstoff-Auszahlung verrechnet », au lieu de « Lohn ». Votre k16 est VERT.
- K18 : tankbelegMonatsTor(belegId), exporté de kraftstoff/repository.js. Mois = celui de l'Anfrage (monatDerAnfrage), ou l'Einsatzzeitraum pour un Beleg direct. Il est appelé par les 4 portes humaines de ln/managementRepository.js : Zuordnen, MehrfachZuordnen, Aufheben, ZuordnungFreigeben. La 1re pose est refusée aussi (votre décision). Les écritures automatiques (une proposition n'est pas comptable) restent libres.
  Bancs : votre k18 VERT, plus k18-zuordnung-alle-tore (4 cas : plusieurs cibles et levée refusées, Beleg direct, mois ouvert libre, libération refusée). 5 mutants sur 5.
- Non-régression LN/Kraftstoff, 188 fichiers : 3242 sur 3244. Les 2 rouges, lauf4/kontrollen ① et ⑦, viennent des numéros de ligne cités par les fichiers du Gate Sweep, régénérés à la pose (artefact fabriqué).
- B.ln est prévenu de mes 4 lignes dans managementRepository.js. Sa branche n'est pas encore poussée ; merge-tree à 0 avec serene-h3-t6b sur ce fichier.
- K08 attend toujours le jeton App.jsx de A.

