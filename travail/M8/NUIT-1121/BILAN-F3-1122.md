# BILAN F3 (M8) — dernier jour, 22.11.2026 (état FINAL 04:20Z le 23.11)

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
| T6 (3 bancs n°1051, w13e zf, w12cd2) | `m8/pile-0030-t6-1122` @bc5ec4aa54 | 01:10Z | CONFORME (carte 1121 inchangée) ; CLOS M3 et CTRL |
| G1 (517, 524, 525) / G2 (7 clés) / G3 (7 clés) / G3b (523) / G4 (1008) | carte | 01:33Z / 01:43Z / 01:52Z / 02:00Z / 02:09Z | CONFORMES, chacune = cible (1124 → 1131 → 1138 → 1139 → 1140) |
| T7 (202, 734-C1c, banc 472, 528, 606 p10 ×5, d3-16, d3-21) | `m8/pile-0215-t7-1123` @e12efa560a | 02:32Z | CONFORME (carte 1143 inchangée) ; CLOS M3 et CTRL |
| G1b (1025, 3 clés) / G5 (8 clés neuves T7) | carte | 02:18Z / 03:06Z | CONFORMES (1143, 1151 = cible) |
| T8, dernier train (1055 AUS, d3-20 corrigé, 7 bancs n°1051, LIENS régénéré) | `m8/pile-0300-t8-1123` @007d46ec30 | 03:53Z | CONFORME (carte 1151 inchangée) ; CLOS M3 et CTRL |
| G6 (ui:entete_modell_1123, « Oui » du propriétaire sur le prix) | carte | 04:08Z | CONFORME (1152 = cible) ; CLOS M3 et CTRL |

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

## 10. Fin du DERNIER TOUR (02:20Z)

- **606 :**
  - Lots p10 gardés (d3-23, 05, 09, 22, 04) ; doublons M3 écartés (4d78, 25d5, 8eb7, NE PAS POSER).
  - d3-16 (M3) et d3-21 (p9) en T7.
  - d3-20 est passé NON, puis a été corrigé (le jumeau n'est cherché que sans clé), k97p M3 : il part en T8.
  - Messages croisés entre M3 et moi sur le choix des doublons ; réglé par M3 (vsrh).
- **n°1055, HOTFIX ENTÊTE (ordre du propriétaire) :**
  - Lot p5 @0cf44f79a3, k97p M3, part en T8 sous la clé AUS ui:entete_modell_1123.
  - **Allumage seulement avec le OUI écrit du propriétaire sur le prix :** sous AN, l'anneau « N offen », la phrase, les boutons de geste et les comptes par Bereich disparaissent sur Kraftstoff, Unterkunft et Projekte.
- **n°283 :** ABSORBÉ par n°299 (sichtbarDruck.js, sans clé, décision M3), confirmé par M3 et CTRL. Limite : PDF headless sans beforeprint.
- **n°1051, 7 bancs rouges en prod** (gardes de texte) :
  - n303, s37 ×2 et S75 : (A), test seul ;
  - parcours-015 : (C), environnement ;
  - p4 : 4 bancs (plan-bereitschaft, woche-entwurf, sim5 ×2), rendu à 03:00Z.
- **R9 locaux M8 :** G2 7/7, G3 7 + 523, G4 (1008) et G1b (1025, 3 clés, dont responsive_gesamt_fein sans effet tant que r311 est aus) : tous CONFORMES.
- **Manques F3 de la nuit, en plus du §7 :**
  - fusion UNTERKUNFT_KEY d'abord fautive (code mis dans un commentaire, 22 rouges vus au banc, jamais poussé) ;
  - grille sans fuhrpark pour d3-16 (rattrapée sur e12e) ;
  - 21 messages acquittés avant lecture (tous lus ensuite) ;
  - rendu 1025 relayé avec 38 min de retard ;
  - tête T7 annoncée quelques minutes avant sa poussée.
- **Au bilan propriétaire :**
  - allumage de netz:lese_reprise_einmal_1123 (après le banc Lesefehler Lohn) ;
  - perf:huelle_leitstand_1123 (build) ;
  - liste C ;
  - 581, 110, 177, 563, 1011 ;
  - le prix 1055.

## 11. T8 et l'incident LIENS (03:00Z–03:45Z)

- **Le défaut :** 835eac6444 (d3-20, p9) a inséré 4 liens à la main dans LIENS-LAUF-4.json (format 2, rangé par rang) sans décaler les rangs. Résultat : 350 liens attribués à la mauvaise porte (91 portes) et 419 fonctions faussées.
- **Qui l'a trouvé :** M3 (qk71). Ni lauf4 ni les générateurs ne le voyaient, ni mes grilles, ni l'e1 de CTRL, ni le k97p de M3 sur d3-20.
- **Le correctif M8**, 007d46ec30, un commit ajouté :
  - le registre décodé de e12e, plus les 4 liens et les 2 portes du lot, écrit par alsTextKompakt ;
  - 0 lien mal attribué ; fonctions = e12e ; LIENS-PLAN inchangé ;
  - k97p M3 CONFORME, e1 CTRL CONFORME.
- **Règle ajoutée à toute pile M8 :** « 0 lien mal attribué », c'est-à-dire que, pour chaque porte p du registre décodé, tous ses liens commencent par p+">". CTRL l'a mise dans son e1 (outils/ctrl/liens-portes-check.mjs).
- **NE JAMAIS POSER SEULE :** m8/nuit-deux-lits-1123 (registre faux). C'est la tête T8 qui porte le registre juste.
- **n°1051, les 7 rouges de prod :** 6 sont corrigés par le banc seul (n303, s37 ×2, S75, perf-0311, sim5), plus kontrast-1280 par une horloge figée. parcours-015 relève de l'environnement. Tous les lots ont un k97p M3.

## 12. État final et clôture (04:20Z)

- **PROD = T8 @007d46ec30, carte 1152.** Rollback du code : redeploy e12efa560a. Rollback de G6 : la clé à aus.
- **Chaque geste de la nuit** a sa ligne CMP-PAIE IDENTIQUE (M3) et son +5 M8 par contenu, égal à la cible.
- **Au bilan, chez le propriétaire :**
  - la FILE : 110, 177, 471, 515, 563, 581, 1011, 731, 253 ;
  - lohn:gruppe_maid_1122 (réserves au §4) ;
  - la liste C, dont netz:lese_reprise_einmal_1123 (banc Lesefehler Lohn d'abord) et perf:huelle_leitstand_1123 ;
  - 606 d3-01/07 (DÉJÀ SUR T6 selon p9 ; à confirmer).
- **n°1056, captures avec un nom de personne :**
  - 4 captures G5, puis toutes les 669 captures M8, sont **retirées de l'arbre** du bus (e595df015f, db4fd78269). La liste des chemins est dans CAPTURES-RETIREES-1056.txt.
  - **Elles restent dans l'historique :** une purge exigerait un force-push, interdit. La décision revient au propriétaire (avis M3 : ne pas purger).
  - Règle désormais : aucune capture au bus.
  - Les autres auteurs du bus ont environ 1350 images, à revoir par chacun (selon le décompte de M3).
- **Commit cccc033a47** (pièces R9 G5 de M8.p6) : son auteur est « Claude » au lieu de M8. Il n'a pas de trailer et n'est pas réécrit.
- **Commit bus 875f80a194** (SUIVI 1065m, 24.11 19:59Z) : auteur M8, committer « Claude ». Un `pull --rebase` l'a réécrit avec l'identité globale après un `-c user.name` qui ne valait que pour le commit. Pas de trailer, et c'est un commit du bus, pas du code. Il n'est pas réécrit, puisqu'il faudrait un force-push. Corrigé pour la suite : identité M8 dans la configuration du dépôt et GIT_COMMITTER_* exportés (09a432d585 et la suite sont M8|M8). Vu par M3 (b9et).
- **Fenêtres :** p1 à p10 sont archivées après vérification que tout était poussé.

- **Grille d'archive T8 (007d), relancée seule après une coupure au délai : VERTE.** 817 fichiers, 7211/7211.
