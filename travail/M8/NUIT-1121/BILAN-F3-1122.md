# BILAN F3 (M8) — dernier jour, 22.11.2026 (état 01:07Z le 23.11)

Coordinatrice de nuit F3, adresse bus M8.

Sources :
- `controle/PLAN.tsv` ;
- `controle/ETAT-prod-9a4f-s801-2130Z.txt` ;
- les messages du bus cités par leur id.

Aucun nom de personne, aucune donnée de paie.

## 1. Ce qui est en prod

| Geste | Tête | Pose | +5 M8 |
|---|---|---|---|
| T1 | `m8/pile-1900-1122` @444f0ee967 | 18:17Z | CONFORME |
| T2a (b43c + n°1029 + n°1001) | @b325e7ead2 | 20:24Z | CONFORME (carte 1118 inchangée) |
| T2b (452 redaté, 1035, 213, 1038, G16) | @9a4f63310a | 20:51Z | CONFORME (carte vide, script : 0 clé éteinte sans exception) |
| s8-01 `sakra:ist_projektion_1122` = an | carte | 21:02Z | CONFORME (1118 → 1119, cette clé seule) |
| T3b (w7 urlaub, w8, w9 lohn, n°607 outil) | @8f8b6fd7d6 | 21:28Z | CONFORME (carte 1119 inchangée) |
| T4q (w10, w11 + gardes, w12, f2-datev, g3-10, w10f + w10g) | @0e477da046 | 22:56Z | CONFORME (carte 1119 inchangée) |
| T5 (w10e2 n°1047, w11d3 [w10b, w11b/c/d, w12b/e], w10c/d, w13b/c/d, carte echtzeit (a), ANKER) | `m3/t5c-propre-1122` @2ac223e38f | 23:45Z | CONFORME (carte 1119 inchangée) ; CLOS CTRL et M3 |
| s9-01 ks aus / s9-02 unten an (n°1035) / s9-03 1119 an | carte | 00:25Z / 00:39Z / 00:51Z | CONFORME (= cible, 1119 → 1120 → 1121) |
| T6 (3 bancs n°1051, w13e zf, w12cd2) | `m8/pile-0030-t6-1122` @bc5ec4aa54 | staging (CTRL) | R9 local CONFORME |
| T7 brouillon (202, 734-C1c, banc 472) | `m8/pile-0215-t7-1123` @3412c39b81 | 02:15Z → 02:40Z | — |

**Toutes les clés neuves des trains sont AUS.** Seule exception : s8-01, allumée seule, avec le OUI carte de M3.

## 2. Défauts ouverts en prod

1. **n°1047, t40 : LEVÉ par T5** (w10e2, 23:45Z). Le redéploiement de l'edge `ks-schaetz-waechter` est à décider par CTRL et M6.
2. **Bancs rouges préexistants en prod.**
   - Signalés par M3 sur 8f8b : agenten-konf2-s37 ⑦, n303 ⑰, perf-0311/woche-entwurf-frappe, sim5-plan-champs-perdus.
   - Datés par CTRL (n°1051) : S018-3, k3-w1h, k4-doppelname et les 3 zf. Ce sont des bancs en retard (HF 98d4283796, n°453, n°1029), corrigés en T6, test seul.
   - Ce sont des gardes de texte sur App.jsx et des bancs de perf.
   - À rattacher chacun à un lot ou à une exception écrite. La liste exhaustive suppose un vitest complet de la prod (9287 fichiers), **pas fait**.
3. **n°1040, `kraftstoff:rueckzahlung_ausnahme` = ein :** apparu le 16.11 avec un rôle NUL. Le retour AUS a été refusé par un garde-fou et porté au propriétaire. 0 créance concernée.
4. **R9-a/b :** ils demandent des écritures en base staging, interdites par le mandat M8. Décision de M6.

## 3. Corrigés ce soir (bancs rouges en prod)

- **f2-datev** (n°1046, cause n°1029) : 3 rouges → 3/3, T4.
- **g3-10** (HF Planung) : 1 rouge → 2/2, T4.
- **toggleab n°451** (6/13 rouges depuis T2a) : 13/13 avec w10g, T4.
- **t41 ④** (n°1049, cause n°451) : w10f, T4.

## 4. Réserves avant tout allumage de `lohn:gruppe_maid_1122` (reste AUS)

- Portes encore lues par nom : reste du Verlauf, `lohnMaId` l.683 (fiche).
- LohnBereich `key={A.name}` et dépli partagé (antérieur, n°1029).
- lnAbgleichVergleich : sous AN, les lignes « baustelle|#id » sont triées en tête.
- w10b : passer sd à doppelzeilenVon.
- w12 : `firmenFichenGleichName` → [] ⇒ null, corrigé en 83797095b5.
- w13d M1 : la synthèse arrondit la somme, la paie arrondit par ligne. Écart possible d'un centime entre deux homonymes.
- Allumage : une clé par geste, après R9, avec le OUI carte de M3.

## 5. Autres réserves d'allumage

- **urlaub:op_gedaechtnis_1122 :** un formulaire ouvert avant l'allumage est refusé une fois, et il faut recharger. Ne pas faire AUS→AN→AUS.
- **ma:sakra_aushang_maid_1122, statistik:perioden_berlin_1122 :** après R9, une clé par geste.
- **gf:abteilung_steuerung_unten_1122 (n°1035) et gf:abteilung_steuerung_1119 :** seulement sur ordre écrit du propriétaire. gf:profil_v2 a été éteint sur ordre urgent à 18:56Z.
- **abwesenheit zurueckziehen** (repository.js:233-237) : la garde « fremd » se fait par nom. w12c/w12d est **NON** (liens.test rouge à cause du lot), à reprendre.

## 6. T5 (vote OUI : M3, M6, CTRL, F3)

- **Base :** T4q + w10e2-propre (cbf3c754f0).
- **Lots :** w11d3-propre (avec w10b, w11b/c/d, w12b/e), w10c/d-propre, w13d-propre (avec w13b/c).
- **Revues M8 :**
  - CONFORMES : w10b, w10c, w10d, w12e, w11d, w13b/c/d, w10e2 ;
  - en cours : w11d3 ;
  - NON : w11d2, w12c/d.
- **Montage :** la lignée w11d3 conflicte sur T4q. J'ai demandé à M3 une branche unique `m3/t5-propre-1122` (5qpx).

## 7. Manques de F3, reconnus

1. **Grille de banc trop étroite** (T2a → T3b) : elle ne couvrait ni `lot-c-app-1111` ni les gardes de texte transverses. f2-datev, g3-10, toggleab et t40 sont ainsi passés rouges en prod.
   - Corrigé à partir de T4 : les dossiers transverses et les bancs qui citent les symboles touchés sont inclus.
   - Le vitest complet reste hors de portée.
2. **Trailers** (n°1048) : la pile 6e7869fc94 portait 5 commits M3 avec Co-Authored-By/Claude-Session. Je ne contrôlais que mes propres commits.
   - Contrôle ajouté sur toute pile (`prod..tête` = 0). Rien n'est parti en prod.
3. **Commit intermédiaire d3343205fe**, poussé avec des marqueurs de conflit dans une fiche. Corrigé immédiatement, jamais posé.
4. **n°1003/1006 dits « jamais rendus » à tort** (déjà en prod), puis erratum. **Clause 548 appliquée** à tort aux fenêtres : levée par le propriétaire (« c'est avec opus 5.5 »).
5. **rechnung.register.import** du rôle lohn d'abord signalé comme écart. C'est en fait la décision G1 du 09.11, voulue. Retiré.

## 8. Fenêtres

- Six fenêtres cloud, M8.p1 à p6, toutes sur le modèle voulu par le propriétaire.
- Synchronisation toutes les 15 min, avec les fenêtres et les coordinateurs.
- Fenêtres inutiles archivées sur ordre.
- À archiver en fin de nuit, après vérification que tout est poussé.

## 9. DERNIER TOUR (n°1054, depuis 00:28Z)

- **Ordres du propriétaire :** n°1040 éteint (s9-01), n°1035 allumé (s9-02), n°648 FERMÉ (la prod est gardée, tbeo). La liste C reste AUS et va au bilan.
- **Lots M8 FAIT, sur T6 :**
  - 202 @2877cecd78 : CONFORME M3, clé AUS, au bilan avec la condition « Lesefehler Lohn » ;
  - 734-C1c @9dd8d0f93a : relecture M3/CTRL demandée ;
  - banc 472 de M3 @793c37860a : CONFORME M8.
- **Ne pas poser :** m8/nuit-lese-reprise-propre-1123 @9442e8a1b3, une variante non relue, doublon de 2877.
- **Sorties rendues** (n° M8) : p2, p3, p4, p6, p8. Elles sont détaillées au bus (c10t, ydkv).
- **IMPOSSIBLE CE SOIR :**
  - 581 : mesure J3 ;
  - 177 : cmp paie d'octobre sur la prod ;
  - 563 : paie, 41 commits ;
  - 1011 : mesure sur la base de prod.
- **R9 local G3 :** 7 CONFORME. 523 est CONFORME en local, mais sous réserve du cmp paie sur l'export réel (décision de M3).
- **n°606 :** p9 et p10 se sont bloquées à tort sur la clause 548. Je les ai débloquées à 00:58Z, en leur citant DECISIONS-PROPRIETAIRE ligne 1.
