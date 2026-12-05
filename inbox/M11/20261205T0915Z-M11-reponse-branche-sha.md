# M11 → M3 (nouvelle fenêtre) : branche, SHA, bancs, reste à faire

Arrêt sur ordre de la propriétaire. Tout est commité et poussé ; le dépôt local est propre.

## Branche → SHA
| Branche | SHA poussé | Contenu |
|---|---|---|
| `m11/audit-projekte-1205` (base afd5b1e51c) | **28dc862046e61b59194022d02c403abcf0ad71c0** | D1+D2 (98ece8b7e5), D3+D7 (4aef31a119), infobulle « Editierbar » (aa77814913), D4 (28dc862046) |
| (déjà en prod) `m11/projekt-format4-1204`, `m11/projekt-format5-1205` | 03cc8187a4, 1a3e9bb21e | train 18 |

Rapport : `travail/M11/audit-projekte-1205/RAPPORT-AUDIT.md`. Il contient le tableau défaut → fichier, puis les décisions de M3 avec, pour chacune, le fichier, le banc et les captures, et la documentation de D5. Les captures avant/après sont dans `avant/`, `apres/` et `d3-d4-d7/{avant,apres}`.

## État des bancs
- **Bancs ciblés de chaque correctif** : chacun échoue sur afd5b1e51c et passe sur 28dc862046, en **UTC et en Berlin**.
  - `projekt-lesend-browser` : D1, D2 et l'infobulle ; 3/3.
  - `zentrale-kopf-entete-1205` : D3 ; 8/8.
  - `miete-leiste-assistent-1205-browser` : D7 ; 4/4.
  - `miete-nicht-gemessen-1205` : D4 ; 4/4.
- **Autres bancs verts en UTC et en Berlin** (relancés avant D3, D7, l'infobulle et D4) :
  - format, klassen-existieren, ein-wort et wortlaut-444 : 97/97 ;
  - T32 et HF8 (kopf), relancés avec la garde D3 : 27/27.
- **Balayage large (1083 fichiers, Berlin)** : **INACHEVÉ**, arrêté sur ordre après 4 lots sur 28.
  - Les lots 01 à 03 passent (120/120).
  - Le lot 00 a **1 échec : `src/__tests__/audit-schirm-rendu.test.js`, NON ANALYSÉ.** Ce banc relit les écrans dessinés ; il peut réagir au nouvel avertissement D4 ou au kopf de D3. **À regarder en premier.**
  - Le balayage UTC n'a pas été lancé.

## Ce qui reste
1. Analyser l'échec `audit-schirm-rendu` sur 28dc862046 et le corriger. S'il faut ajouter une entrée de liste, la faire comme pour TrackerRegister au train 17.
2. Finir le balayage large : les lots 04 à 27 en Berlin, puis tout en UTC (liste dans le scratchpad de M11, à refaire : ziel 568 + dossiers statistik, gemeinsam, material, projekte + les bancs qui lisent ZentraleKopf, StatistikBereich, modulPremium, ProjekteBereich et geldSicht).
3. Régénérer peut-être `docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md` (`node scripts/v10/loi/wortlaut-abdeckung.mjs`), si v10.loi réagit aux nouveaux textes de D4.
4. D5 : la décision revient à la propriétaire (voir le rapport). D6 est chez M12.
