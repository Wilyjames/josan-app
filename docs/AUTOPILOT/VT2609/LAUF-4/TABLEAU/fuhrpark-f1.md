# fuhrpark-f1 (LAUF 4, compte B) — audit-kosten F1-1..F1-4

Base : a1f95e4a4. Bancs de l'audit (coord/audit-kosten @ ddee70b, `bancs/f1-*`) posés sous `src/__tests__/` (chemins d'import relatifs à `src/`).

| Point | Correction | Banc |
|---|---|---|
| F1-1 Majeur | `kfzKostenSpeichern` garde `versicherungId` s'il désigne une police réelle du MÊME véhicule (sinon un vrai contrat se tairait). | f1-versicherung-doppelt + f1-fuhrpark-garde |
| F1-2 Majeur | `loeschen` archive : la fiche part dans `fahrzeugeArchiv` (Kennzeichen, motif, qui, quand) ; Kfz-Kosten, polices et Ereignisse chiffrés restent. La boîte annonce « N Kosten-Posten bleiben in der Statistik ; das Fahrzeug wird archiviert. » (`fahrzeugKostenBleibt`, `kostenBleiben`). | f1-fahrzeug-loeschen-kosten + garde |
| F1-3 mineur, TRANCHÉ | Garde du mois clos sur l'ANCIEN `von` (Speichern) et sur `versicherungLoeschen`. Raison : S59 dit que le verrou Lohn de la Statistik n'a pas autorité sur l'assurance, mais le verrou PROPRE du Fuhrpark (Gate Sweep ④) couvre déjà les primes sur le nouveau `von`, et Ereignis/Kfz-Kosten gardent ancien+nouveau mois. Hypothèse la plus sûre : un chiffre de mois clos ne bouge pas. | f1-versicherung-mois-clos |
| F1-4 mineur | `kostenAusEreignissen` : panne/unfall/wartung/sonstiges → `frei · Kfz-Reparatur` (comme l'art « reparatur » du ledger) ; TÜV reste `steuern`. | f1-ereignis-kategorie + garde |

Bancs anciens réécrits sur la règle F1-2/F1-4 (l'argent reste) : 6 bancs fuhrpark + `statistik/sammler.test.js` (le modèle règle la catégorie de la panne).

| K13 mineur | `kostenAusEreignissen` : `vorlaeufig: true` tant que `panneStatus` est posé et ≠ « erledigt » ; Ereignis hors cycle = définitif ; la somme ne change pas. | k13-panne-schaetzung-als-ist + garde |

État 06.11.2026 (2) : vert, 1638/1638 fuhrpark+statistik+f1+k13, mutants 18/18 tués, eslint 0, 22520/21440/1901.

État 06.11.2026 21:25Z : VERDICT C.aud-kosten ACCEPTÉ @ d6dea9bd6 (F1-1..F1-4 + K13). merge-tree 0 avec stat-kosten bdddd65d4, unterkunft-f2 a47c3d221, kosten-k02 8131f4e77. Reste : rebase sur la prod du train 23 quand A la pose.
