# RAPPORT — a/l-f12-1111 (A.l-f12, poste « F12a–e »), 11.11.2026

Base : `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09 (candidate du train 30 ; `coord/train-ecrans-5` ne la contenait pas encore au départ).
Fichiers du poste (seul propriétaire) : `src/lib/backup.js`, `src/lib/geo.js`, `src/lib/format.js`, `src/lib/export/datev.js`, `src/lib/export/datevBuchungsstapel.js` et leurs bancs.
Aucune migration (aucun numéro utilisé). Aucun geste prod/staging. Aucune PR. Aucune suppression de données.

## FAIT

| id | fichier | état sur la candidate | correction | commit | banc (rouge avant → vert après) |
|---|---|---|---|---|---|
| F12a (diagnose H1, HAUTE) | backup.js:819 et :1811-1821 | PRÉSENTE | une ligne d'index `{ id, name }` se lit par son id (`fileindexIds`) à la sauvegarde ET dans `blobsDerFamilie` à la restauration | a31051132 | `src/lib/__tests__/l-f12-1111/f12a-fileindex-objektzeilen.test.js` (3 rouges → 3 verts) |
| F12b (diagnose H2) | backup.js:797/:807 (+ :1387/:1393, même famille) | PRÉSENTE | refus « Verlauf zu lang » en allemand : « Sicherung abgebrochen: … » / « Löschen abgebrochen: … » ; la garde elle-même ne bouge pas | f227af1e1 | `l-f12-1111/f12b-verlauf-lesegrenze-deutsch.test.js` (4 rouges → verts) ; bancs existants suivis : `interaktion.backup-portee.test.js`, `bugs947/l04/JOSAN-V2-R11.test.js` (texte seulement) |
| F12c (diagnose H3) | backup.js:1651-1652 | PRÉSENTE | les deux motifs de la marque de divergence en allemand (« Die Wiederherstellung hat die Tabellen nicht erreicht: … », « Die Sicherung enthielt keine Tabellen: … ») | f227af1e1 | `n458-werksreset-…-tabellen.test.js` ⑤b et ⑥ (2 rouges → verts) |
| F12d (einsatzsteuerung) | **pas** geo.js : `modules/einsatzsteuerung/strecke-holen.js:71-74` | PRÉSENTE chez l'appelant ; `geo.js` distingue déjà (`geocodeMitGrund`) | RENDU « FAUTE F12d » envoyé à M1.c-einsatz (bus, correction proposée + banc `.rouge`) | — | geo.js inchangé |
| F12e (durchfuehrung H2) | format.js:237 `splitUhrzeit` | PRÉSENTE | « 7:00-15:00 » rend « 07:00 » (rejeu de e0148ce982) | 5b211b05f | `l-f12-1111/format-rejeu-rev-lib.test.js` ; `format.test.js` suivi (7b2707d143) |
| F12f (abwesenheit H1) | export/datev.js:155 `csvFeld` | PRÉSENTE (106b97db78 jamais partie dans un train) | rejouée AVEC une frontière : garde anti-formule pour les CSV de tableur (Abwesenheiten, Miete) ; les fichiers DATEV d'import (Lohn-CSV, EXTF, Buchungsstapel) restent identiques à l'octet près | 92fd75dea | `src/lib/export/__tests__/l-f12-f12f-csv-formel.test.js` (2 rouges → 6 verts) |
| rejeu rev-lib / mod-lib, part format.js | format.js | absent de la candidate | `uhrzeitGueltig` (P091-4 part lib), `euro()` au centime de `rund2` (G2), `zahlAusDe` ne devine plus « 1,234.56 » ni « 0.500 » (G3/G4), initiales à émoji (K1), jamais « -0,0 h » (K2) — fichier repris tel quel de a/rev-lib-1111 (6 lignes) | 5b211b05f | `l-f12-1111/format-rejeu-rev-lib.test.js` (10 rouges → 14 verts) |
| lenteur de la sauvegarde | backup.js `sammleBackup` | trouvé en revue | les lectures partent par vagues (24 magasins / 12 fils et vignettes / 6 pièces) — le lecteur groupé (`rohLesung.js`, 60 par envoi) ne groupait rien tant qu'elles partaient une à une ; ordre des clés de la photo inchangé | 5b211b05f | `l-f12-1111/sicherung-lesewellen.test.js` |
| restauration : clés protégées | backup.js `backupWiederherstellen` | trouvé en revue | une photo qui porte `state:admin_reset_audit` ou une clé `backup:*` ne les réécrit plus (l'audit « survit », le filet du geste reste le sien) ; rien n'est effacé, le retour les nomme (`geschuetzt`) | (commit suivant) | `l-f12-1111/wiederherstellung-schont-audit-und-netze.test.js` (3 rouges → 4 verts) |

## CHIFFRES AVANT / APRÈS

- `sammleBackup`, banc `sicherung-lesewellen` (périmètre + 30 semaines + 40 pièces + 20 fils + 12 Mitarbeiter ; 4 ms par lecture) :
  avant **221 lectures, 221 vagues, 1 en vol au plus, 933 ms** → après **221 lectures, 20 vagues, 24 en vol au plus, 86 ms**.
  En production chaque vague devient au plus un envoi groupé (60 clés) : ≈ 221 allers-retours → ≈ 20.
- F12a ② mesuré avant correction : une photo à lignes-objets restaurée sur un index en chaînes faisait PARTIR `file:f1` du magasin (perte d'une pièce) ; après : la pièce reste.

## DÉCISIONS TRANCHÉES (délégation, PROTOCOLE §5)

1. **F12c en allemand** — le commentaire d'origine disait « il est donc en français ». Tranché par analogie avec AUD-D19-G1-003/005 (04.11.2026) : le motif de la cascade, lu au même écran de la Diagnose, est passé à l'allemand. Les marques déjà posées en français se traduisent à la lecture chez l'audit 11 (`divergenzFuerDiagnose`, a/mod-diagnose-demo-1111) — pas mon fichier.
2. **F12f : pas d'apostrophe dans les fichiers DATEV** — R34 (27.10.2026) : « DATEV-Dateien bleiben … (Import-Verträglichkeit) ». Une apostrophe y changerait une ligne exportée (Belegfeld « -RE12 » : jeu de caractères A-Z 0-9 $ & % * + - /). Donc : aucun montant, aucune ligne de paie exportée ne change ; pas d'interrupteur nécessaire. Si l'on veut un jour la garde AUSSI dans le Lohn-CSV DATEV, c'est un changement de ligne exportée → interrupteur AUS + fiche `docs/schalter/`.
3. **`euro()` par `rund2`** — affichage seulement, et c'est la règle déjà tranchée par Wilfrid (BLANC-O4-PAIE-04, « le demi vers le haut ») : 77,165 s'affiche 77,17 € comme le total payé. Aucun calcul de paie ne change (les montants stockés passent déjà par `rund2`).
4. **Clés protégées à la restauration : liste d'exclusion, pas liste d'admission** — on ne saute que ce que la doctrine du fichier nomme (audit des remises à zéro, `backup:*`) ; toute autre clé d'une photo s'écrit comme hier, pour ne perdre aucune donnée d'une ancienne photo.
5. **backup.js : nombre de lignes** — non tenu (2271 → 2267) ; ce n'est pas un des trois fichiers à invariant. format.js 402, datev.js 385, datevBuchungsstapel.js 300 : inchangés.

## FAUTES ENVOYÉES (bus)

- FAUTE F12d → M1.c-einsatz : `strecke-holen.js:71-74`, `geocodeMitGrund` (voir tableau).

## À SAVOIR POUR LE TRAIN

- `a/lot-c-sid-1111` (b620c01cd) modifie backup.js aux lignes 71, ~1058, ~1149, ~1350, ~1420 (sid + `ruf`) : aucune de mes zones ; mon import est sur la ligne de `roles.js`, pas sur la ligne 71.
- Les bancs `src/__tests__/rev-lib-1111/{datev-csv-formel,split-uhrzeit-null,initials-emoji}.test.js` et les parts format de `mod-lib-1111/{g1-g7,k1-k6}` (a/rev-lib-1111) restent verts avec cette branche (mêmes sorties) ; ils ne sont pas repris ici (pas mes fichiers).

## BANCS (codes nus)

(voir la section mise à jour en bas, à chaque RENDU)

## POINT D'ARRÊT

En cours — voir la fin du fichier.
