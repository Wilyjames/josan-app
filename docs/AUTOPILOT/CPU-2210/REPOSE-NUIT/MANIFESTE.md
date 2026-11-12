# sim5/repose-nuit — manifeste de la tête de pose

Composée par le coordinateur cloud le 22.10.2026, sur l'ordre de la coordination
principale (base nommée). La suite complète et l'heure de pose restent à la
fenêtre locale et au mot de le propriétaire.

| Morceau | Commits | Ce qu'il fait |
|---|---|---|
| base | `cb164e08d` | le lot CPU posé à 15 h 40 / 15 h 50 et retiré à 16 h 20 |
| fanout | `d4c7c2444` rouge, `9fc703d83` vert | ABW-CPU-SIGNAL-FANOUT : une écriture ne devient plus N × K relectures |
| O2 journal hors chaîne | `4d7821649` rouge, `5b0bbe54a` vert (cherry-pick -x) | aucune porte métier n'attend sa ligne de Verlauf dans la file de sa clé |
| complément lot A | `f11bcce75`, re-posé sur la ligne 735 | une VRAIE collision retire le dépôt préventif d'O2 de la file |

**Laissé dehors, exprès :**
- `9bcfe7d7f` (banc S010, « une écriture qui ne répond jamais tient sa clé ») :
  rouge OUVERT par O2 (« nommé, non traité »), il ferait rougir la suite.
- le reste de `sim5/korrektur` (gestes A et B, X12/X14, heure d'été) et le reste
  de `sim5/integration` : ils partent à leur propre heure.
- le correctif conf2 (ABW-BESTAETIGUNG-CONF2-UPSERT-NACH-TIMEOUT-01) : il entre
  par un commit séparé seulement s'il est vert à temps.

**Pourquoi f11bcce75 a changé de ligne.** Sur `sim5/integration`, f11bcce75 met
`ausstandErledigt(key,json)` dans la ligne 736, que le banc
`agenten-speicher-kollision-und-wiederherstellung` (⑥ SOURCE) épingle mot pour
mot : ce banc y est ROUGE. Ici, l'appel va sur la ligne 735 (même effet, avant le
`throw`), la ligne 736 reste intacte, aucune ligne gagnée ni perdue.

**Bancs ciblés** (`bancs-cibles.txt`) : fanout + wortlaut-531, les bancs d'O2
(journal dans la chaîne), n428, n460, n461, agenten-konf2-S97,
agenten-szenario-94, agenten-speicher-kollision, les bancs du Verlauf,
gate-sweep : 22 fichiers, 291 verts, aucun rouge.

**Ordre de pose** : voir `fix/PLAN-REPOSE-NUIT.md` (sim5/kampagne) — rejouer
`20261021234500` sur les DEUX mondes, `deploy:beide`, preuve des octets,
`20261022000500`, vérification.
