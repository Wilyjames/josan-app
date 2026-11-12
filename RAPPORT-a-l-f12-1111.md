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
| restauration : clés protégées | backup.js `backupWiederherstellen` | trouvé en revue | une photo qui porte `state:admin_reset_audit` ou une clé `backup:*` ne les réécrit plus (l'audit « survit », le filet du geste reste le sien) ; rien n'est effacé, le retour les nomme (`geschuetzt`) | e437b6a68f | `l-f12-1111/wiederherstellung-schont-audit-und-netze.test.js` (3 rouges → 4 verts) |
| collision : journal des remises à zéro | backup.js `dashboardsZuruecksetzen`, `adminProtokolleLoeschen` | trouvé en revue | l'audit se relit AU MOMENT d'écrire, dans la file du magasin (`sSeriell`) : la ligne d'un geste concurrent (autre onglet, second Administrator) n'est plus écrasée | 99df02c01 | `l-f12-1111/reset-audit-zwei-master.test.js` (2 rouges → 3 verts) |
| R24-01 (M1.r24, BLOQUANT) | backup.js:874, :1071, :1263, :1368 | PRÉSENTE | une lecture tombée pendant la photo ARRÊTE le geste (juge `h3FotoSicher`, déjà celui du filet d'avant restauration) : téléchargement, remise à zéro (avant le premier vidage), effacement des protocoles, filet de « Monat öffnen ». Message allemand « … abgebrochen: Stand nicht vollständig lesbar (clé…) ». Porte neuve exportée `sammleBackupSicher` pour les appelants d'ailleurs | 88328c5726 | `l-f12-1111/r24-l2-backup-download-lecture-tombee.test.js` (banc rouge de origin/m1/r24-1111 @ce1c118aff repris + 4 cas) |
| R24-02 (M1.r24, MAJEUR) | backup.js:1723 | PRÉSENTE | une photo sans `plan:index` ne touche aucune semaine (correction proposée par M1.r24, une ligne pour une) | 88328c5726 | `l-f12-1111/r24-l2-backup-teilfoto-loescht-wochen.test.js` (rouge → vert) |
| lenteur du filet d'avant restauration | backup.js `vorWiederherstellungAblegen`, `vorWiederherstellungVoll`, `h3AlteTeileLeeren` | trouvé en revue | le filet (un morceau par clé, ≈ 200) se pose, se relit et se vide par vagues de 12 ; l'index bascule toujours en dernier, le vidage vient après | 730483582 | `l-f12-1111/filet-schreibwellen.test.js` (2 rouges → verts) |
| retour arrière non jugé | backup.js `letzteWiederherstellungRueckgaengig` | trouvé en revue (même racine que R24-01) | un morceau du filet dont la lecture tombe revenait `null` = « magasin vide » : le retour le vidait. Le retour juge la lecture de son filet et s'arrête AVANT la première écriture (« Stand vor der Wiederherstellung nicht vollständig lesbar (clé) — es wurde nichts zurückgespielt. ») | 70869c24d | `l-f12-1111/rueckweg-liest-geurteilt.test.js` (1 rouge → 2 verts) |
| vagues JUGÉES | backup.js `inWellen` | conséquence des vagues | le juge H3 regarde l'état de la clé à la fin de SA lecture ; en vague, une relecture réussie par un autre écran pouvait passer entre la chute et ce regard. Dès qu'une lecture tombe pendant une vague (compteur collant `lib/lesungGefallen.js`), la vague est relue une clé après l'autre et toute valeur qui diffère est notée non sûre | c1337807b | `src/__tests__/h3-module` : 14 fichiers / 208 tests verts (X1, R2 compris) |
| photo automatique : la mauvaise restaurée | backup.js `letztesResetBackupWiederherstellen` | trouvé en revue (RENDU 2) | « la plus récente des deux fait foi » : si la lecture de la plus récente tombait, l'ANCIENNE était restaurée à sa place sans un mot ; si les deux tombaient, « Keine automatische Sicherung vorhanden » (faux). Le geste juge ses deux lectures et refuse avant d'écrire | 6bc4f0fd7 | `l-f12-1111/reset-backup-juengste-oder-nichts.test.js` (2 rouges → 4 verts) |
| geo.js : estimation mise en cache | geo.js `routeKm` | trouvé en revue | la distance ESTIMÉE (vol d'oiseau × 1,3, quand OSRM ne répond pas) se rend mais ne se garde plus (ni mémoire, ni magasin `route:`) — « un refus ne se met pas en cache » (S128-6) ; une distance répondue se garde comme avant | f5ca3788a | `l-f12-1111/route-schaetzung-nicht-gemerkt.test.js` (2 rouges → 3 verts) |
| S-INDEX-06 (M2.s-index) | backup.js `sammleBackup` N+1 | PRÉSENTE | = « lenteur de la sauvegarde » ci-dessus (vagues) | 5b211b05f | `sicherung-lesewellen` |
| S-INDEX-16 (M2.s-index) | backup.js:2203 | PRÉSENTE, NON CORRIGÉE | il faut une lecture par préfixe « clés seules » dans storage.js (pas mon fichier) : demandée à A.l-storage | — | — |

## CHIFFRES AVANT / APRÈS

- `sammleBackup`, banc `sicherung-lesewellen` (périmètre + 30 semaines + 40 pièces + 20 fils + 12 Mitarbeiter ; 4 ms par lecture) :
  avant **221 lectures, 221 vagues, 1 en vol au plus, 933 ms** → après **221 lectures, 20 vagues, 24 en vol au plus, 86 ms**.
  En production chaque vague devient au plus un envoi groupé (60 clés) : ≈ 221 allers-retours → ≈ 20.
- F12a ② mesuré avant correction : une photo à lignes-objets restaurée sur un index en chaînes faisait PARTIR `file:f1` du magasin (perte d'une pièce) ; après : la pièce reste.

## DÉCISIONS TRANCHÉES (délégation, PROTOCOLE §5)

1. **F12c en allemand** — le commentaire d'origine disait « il est donc en français ». Tranché par analogie avec AUD-D19-G1-003/005 (04.11.2026) : le motif de la cascade, lu au même écran de la Diagnose, est passé à l'allemand. Les marques déjà posées en français se traduisent à la lecture chez l'audit 11 (`divergenzFuerDiagnose`, a/mod-diagnose-demo-1111) — pas mon fichier.
2. **F12f : pas d'apostrophe dans les fichiers DATEV** — R34 (27.10.2026) : « DATEV-Dateien bleiben … (Import-Verträglichkeit) ». Une apostrophe y changerait une ligne exportée (Belegfeld « -RE12 » : jeu de caractères A-Z 0-9 $ & % * + - /). Donc : aucun montant, aucune ligne de paie exportée ne change ; pas d'interrupteur nécessaire. Si l'on veut un jour la garde AUSSI dans le Lohn-CSV DATEV, c'est un changement de ligne exportée → interrupteur AUS + fiche `docs/schalter/`.
3. **`euro()` par `rund2`** — affichage seulement, et c'est la règle déjà tranchée par le propriétaire (BLANC-O4-PAIE-04, « le demi vers le haut ») : 77,165 s'affiche 77,17 € comme le total payé. Aucun calcul de paie ne change (les montants stockés passent déjà par `rund2`).
4. **Clés protégées à la restauration : liste d'exclusion, pas liste d'admission** — on ne saute que ce que la doctrine du fichier nomme (audit des remises à zéro, `backup:*`) ; toute autre clé d'une photo s'écrit comme hier, pour ne perdre aucune donnée d'une ancienne photo.
5. **R24-01 : la sortie choisie est le REFUS** (des deux issues justes nommées par M1.r24), par la règle écrite du fichier (« une sauvegarde qui se dit complète sans l'être est pire qu'une sauvegarde refusée ») et par analogie avec H3. Conséquence assumée : hors ligne, ou pendant une panne de lecture, « Backup herunterladen », la remise à zéro, l'effacement des protocoles et « Monat öffnen » (son filet) refusent avec un message allemand qui nomme la clé ; on rejoue quand la lecture revient. Aucun droit n'est retiré.
6. **Commits** : à partir de 88328c5726, plus de ligne Co-Authored-By ni de lien de session (consigne relayée par A.chef-lib) ; les commits déjà poussés ne sont pas réécrits.
7. **Nombre et numéros de lignes TENUS dans tous mes fichiers** : backup.js 2271, format.js 402, geo.js 458, datev.js 385, datevBuchungsstapel.js 300 — chaque ligne d'origine est à son numéro. Ce n'est pas de la coquetterie : `src/diagnose/gate-sweep.json` et les fichiers de jour du Gate Sweep citent backup.js PAR NUMÉRO DE LIGNE (banc `lauf4/kontrollen` ⑦), et le générateur lit même une forme de ligne (`const k = "foto:" + …`, gardée exprès dans `sammleBackup`).
8. **geo.js `routeKm`** : pas un changement de règle — l'estimation est toujours rendue pendant la panne ; seule sa mise en cache (qui figeait le trajet à une valeur estimée) tombe.

## FAUTES ENVOYÉES (bus)

- FAUTE F12d → M1.c-einsatz : `strecke-holen.js:71-74`, `geocodeMitGrund` (voir tableau).
- FAUTE R24-01 suite → A.l-revue-a : `lib/baustelleCascade.js:3077` — photo d'avant suppression de Baustelle non jugée ; correction : `sammleBackupSicher({}, "Löschen abgebrochen: Stand")` (dépend de cette branche).
- FAUTE S-INDEX-16 (part storage.js) → A.l-storage : porte « clés seules » par préfixe.
- Non envoyé, constaté : `modules/statistik/logic.js:1774` a son propre `csvFeld` (déjà gardé contre les formules) — rien à faire.

## BANCS EXISTANTS MODIFIÉS (et pourquoi — aucune borne montée)

- `src/__tests__/interaktion.backup-portee.test.js`, `src/__tests__/bugs947/l04/JOSAN-V2-R11.test.js` : le texte du refus suit l'allemand (F12b).
- `src/lib/__tests__/n458-…-tabellen.test.js` : + ⑤b, ⑥ (F12c).
- `src/lib/__tests__/format.test.js` : « 07:00 » (F12e, = 7b2707d143).
- `src/lib/__tests__/agenten-axe-r26-a5-form-der-photo.test.js` ⑧ : une photo VIDE restaurée rendait `entfernteWochen: 1` (la semaine partait, `plan:index` la nommait encore) ; R24-02 l'interdit → `{ geschrieben: 0, entfernteWochen: 0 }`.
- `src/__tests__/h3-module/h3-backup-filet-juge-a-la-lecture.test.js`, `h3-werksreset-tous-les-magasins-mixtes.test.js` : dans le faux `window.storage`, la panne d'une lecture se décide à son DÉPART (avant, après le `await HOOK`) — sinon, avec la photo par vagues, le scénario « tombe puis est relue » ne faisait plus tomber aucune lecture. Les attentes (refus nommé, rien d'effacé) sont inchangées.

## À SAVOIR POUR LE TRAIN

- `a/lot-c-sid-1111` (b620c01cd) modifie backup.js aux lignes 71, ~1058, ~1149, ~1350, ~1420 (sid + `ruf`) : aucune de mes zones ; mon import est sur la ligne de `roles.js`, pas sur la ligne 71.
- Les bancs `src/__tests__/rev-lib-1111/{datev-csv-formel,split-uhrzeit-null,initials-emoji}.test.js` et les parts format de `mod-lib-1111/{g1-g7,k1-k6}` (a/rev-lib-1111) restent verts avec cette branche (mêmes sorties) ; ils ne sont pas repris ici (pas mes fichiers).

## BANCS (codes nus) — joués sur la tête du RENDU 1

- Un banc par faute, `src/lib/__tests__/l-f12-1111` (11 fichiers, 43 tests) : **0**. Chacun vu rouge avant sa correction (détail dans le tableau).
- `npx vitest run src/lib/export` (4 fichiers, 20 tests) : **0**.
- Fusion de `origin/coord/train-ecrans-5` @fddbebab1 (train 30 + express 30b) faite (merge, pas de rebase), puis TOUT rejoué sur la tête fusionnée.
- Liste complète des bancs qui lisent backup / geo / format / export-datev (`git grep` sur src, élargie aux bancs h3-module, lauf4 et gate-sweep ; 365 fichiers, 3 commandes en parallèle) : part 1 **1** (135 fichiers verts / 1 rouge ; 1671 tests verts / 1 rouge / 2 sautés), part 2 **0** (128 fichiers, 1839 tests), part 3 **0** (101 fichiers, 1359 tests).
  Le seul rouge : `src/__tests__/lauf4/liens.test.js` ⑨ « table en retard : relancer node scripts/v10/lauf4/liens.mjs --plan » — **dû à cette branche, attendu** : la table des liens est un artefact fabriqué (pas mon fichier) qui recopie, porte par porte, les fonctions appelées ; `backupHerunterladen`, `dashboardsZuruecksetzen`, `adminProtokolleLoeschen`, `monatOeffnenSicherung` appellent maintenant le juge (R24-01). Le registre lui-même est identique à celui de la base (5100 liens, mêmes identifiants, vérifié par diff) ; seul le champ `portesCiteesInconnues` bouge. **À refabriquer au train** avec les autres artefacts.
  (Avant la fusion, deux autres rouges — `lauf4/sceaux-morts-aucun-de-plus` ②, `lauf4/un-trou-de-motif…` ③ — étaient rouges sur la base 2a8b95bc09 sans cette branche ; le train 30 les a levés.)
- `src/__tests__/h3-module` (14 fichiers, 208 tests) : **0**. `src/__tests__/lauf4/kontrollen.test.js` : **0** (fichiers de jour du Gate Sweep identiques à l'octet près).
- `npm run build` : **0**.
- eslint sur mes 5 sources et mes bancs neufs : **0** erreur. (4 erreurs préexistantes dans les deux bancs h3-module, lignes que je n'ai pas touchées : `process`, `__dirname`, variable inutilisée — famille F22b.)
- Invariants : App.jsx 22520, styles.js 21440, roles.js 1901 (non touchés) ; backup.js 2271, format.js 402, geo.js 458, datev.js 385, datevBuchungsstapel.js 300.
- La suite ENTIÈRE (5 748 fichiers) n'a pas été jouée jusqu'au bout : deux tentatives, interrompues (redémarrage de la machine, puis durée > 1 h) ; 132 660 tests étaient passés sans un rouge à la première interruption (état : F12a–c, F12f, format.js). C'est au train de la rejouer.

## RENDU 2 (complément, même branche)

- Un défaut de plus (ligne « photo automatique » du tableau). Bancs rejoués sur la tête : `l-f12-1111` 12 fichiers / 47 tests **0** ; liste complète (366 fichiers, 3 commandes) part 1 **1** (136 verts / 1 rouge = `lauf4/liens` ⑨, la table à refabriquer, inchangé), part 2 **0** (128), part 3 **0** (101) ; build **0** ; backup.js 2271 lignes.
- S-INDEX-16 : la porte `sSchluesselPraefix` existe sur a/l-storage-1111 (A.l-storage) ; je remplace backup.js:2203 quand cette branche est dans un train (elle n'est pas dans ma base).

## POINT D'ARRÊT

RENDU 1 et RENDU 2 envoyés (bus). Rien d'inachevé, rien de non poussé.
Reste, quand la base le permet : S-INDEX-16 (une ligne + banc, après la fonte de a/l-storage-1111) ; lenteur des ÉCRITURES de la restauration (elles restent une par une, exprès : l'ordre blobs → index → semaines et le compte « N von M Schlüssel geschrieben » en dépendent — à ne paralléliser que par classe d'écriture, avec banc) ; fautes que M1/M2 routeront vers mes fichiers.
