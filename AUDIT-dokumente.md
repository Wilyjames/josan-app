# AUDIT — Dokumente / LN / Postfach / QM (LAUF 4, prod a1f95e4a4)

Auditeur adverse, sous C. Rien corrigé. Bancs : `bancs/` (à copier sous `src/__tests__/audit-dokumente/` pour les jouer).

## Constats

| # | Gravité | Fichier:ligne | Constat | Banc |
|---|---|---|---|---|
| — | — | — | (en cours) | — |

## Vérifié conforme (pas de constat)

- **Bucket `kv-dateien` (storage.objects) + ligne KV `file:*`** — banc `a1-bucket-fremde-dateien-pglite.test.js`, 26/26 VERT sur a1f95e4a4 :
  MA-1 ne lit ni n'écrase la fiche de paie, l'AU ni la pièce déposée par MA-2 (objet et KV) ; 8 rôles bureau sans paie/santé
  (fuhrpark, kraftstoff, unterkunft, fahrgemeinschaft, material, statistiker, lnb, projektmanager) ni lisent ni écrasent ;
  pièce effacée (Art. 17, value null) non réécrite par un autre MA. Témoins positifs (lohn et MA-2 lisent) verts.
  Le lot droits-fuites ne touche pas `file:*` : rien à déduire.

## Reste à lire
papierkorb, Nachweise/échéances, Postfach (LN + Baustelle), DokumentAnsicht (liens signés), upload hors ligne, anschlaege, notation, erfahrung, dokumentation, QM.
