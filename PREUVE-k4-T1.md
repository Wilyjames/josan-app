# VERDICT K4 · RENDU 1 · tête 129ffb4a9 : REJETÉ (2 Majeurs, petits à corriger)

Base 39f14f7cc (train 24). Patch-id --stable du diff = 99aedc5b1fb1…. Le RENDU n'en annonçait aucun : je l'ai calculé moi-même. Périmètre : 9 fichiers, tous à K4.

## Portes
- `kontrollen.mjs` : 3749 gestes, 0 faute, 0 fichier réécrit (la prod faisait 3745).
- Bancs `kontrollen` + `kontrollen-motif` : 14/14. `invariant-refus-motif-plein` : 3/3.
- `refus-motif-leer.mjs` : 0 violation sur 7873 gestes.
- ESLint 0. Build prod 0.
- Invariants : App.jsx 22520, roles.js 1901, styles.js 21440.
- `liens.mjs --plan --controle` = 1 (7869 → 7873, +4). Écart annoncé, à régénérer à la pose : ce n'est pas une faute.

## Majeurs
- **M-1** `kontrollen.mjs:1129-1131` : la nouvelle branche `if (!f.audit)` pousse dans `bericht.auditManquante`, qui n'est pas déclaré dans `bericht` (l.488). Dès qu'une fiche n'a pas d'`audit`, le générateur lève une TypeError.
  - Ce code émet aussi une `pruefung` AUDIT `ergebnis:"ok"` sans `aktion` ni lecture. L'instrument compterait donc un contrôle AUDIT « ok » qui ne vérifie rien : c'est du bruit d'instrument.
  - Remède : `bericht.kontrollFaktenFehlen.push(`${t.porte}#AUDIT (fiche sans audit)`)` et aucune `pruefung`, comme pour DOUBLE CLICK et IDEMPOTENCE (l.1096, l.1122).
  - Le mutant M5 survit.
- **M-2** `kontrollen.mjs:51` + `:1972-1979` : `TOUS_LES_MITARBEITER` n'est jamais utilisé, et le commentaire annonce un correctif qui n'est pas posé.
  - La fiche `verwaltungRepository.dokumentAblaufMelden` (l.2454) et 3 tables (`2026-11-26` ×3, `12-04`, `12-09`) portent encore la phrase `{les quinze Mitarbeiter des Stammdaten, m01 à m15}`.
  - L'import du monde de test (`src/__tests__/vt2609/welt/welt.js`) dans le générateur ne sert à rien.
  - Remède : poser le roster dans l'eingabe et régénérer les tables, ou retirer l'import et le commentaire.
  - Le mutant M6 survit.

## Mineurs (ne bloquent pas)
- `TABLEAU/K4.md:18` : l'entrée est insérée au milieu d'une phrase (« quoi qu'il … en soit »).
- M2 (le `nach` de PSA) et M3 (le `ref.maId` de la cloche) ne sont tenus par aucun banc. Seule la régénération des tables les attrape (1 et 6 fichiers réécrits). Un essai qui épingle chacun serait bienvenu.

## Mutants (6)
| Mutant | Résultat |
|---|---|
| M1 : retrait des 4 destructifs | banc 1 rouge (attrapé) |
| M4 : retrait de 2 destructifs | banc 1 rouge (attrapé) |
| M2 : `nach` de PSA coupé | seulement 1 table réécrite |
| M3 : `ref` de la cloche coupé | seulement 6 tables réécrites |
| M5 : branche audit | survit |
| M6 : roster vidé | survit (code mort) |

## merge-tree
- Contre la prod : propre.
- Contre `k3/deploy-t25` (`e6c1f9233`) : propre en texte. Dans la fusion, 7 tables sont à régénérer et le test ⑦ est rouge (`koordination/repository.js:1550`).
- Ce n'est pas imputable à K4 : t25 seul réécrit déjà ces 7 tables et rougit 2 tests. Constat pour le train 25.
- Aucune branche coord/l4-* ne touche les fichiers de K4.

Contre-relecture : 20 min, sur M-1 et M-2.
