# État de la COORDINATION (session_01XpNVG6GcYKFZtTFzbKcbPz) : passé, présent, futur

## PASSÉ (tout ce qui a été fait)

### Avant le plan 1217 (reprise d'un autre compte, 15–16.12)

La Chefin m'a fait reprendre toutes les fenêtres de l'autre compte (« Prend toutes les fenêtres de l'autre compte et continue ici »). Le prompt REPRISE de l'autre coordinatrice a été suivi.

**Missions héritées :**
- O1–O4, O9–O12 ;
- TEL-PREMIUM ;
- V2 vague 1 ;
- Planspiel (noir premium comme l'Entwurf, animation au centre, fidèle au code) ;
- signaux et Abläufe redécoupés selon le code et les profils ;
- adaptation du jumeau aux nouveaux Abläufe et signaux sans perte de fonction ;
- FIX-VITESSE, FIX-COHÉRENCE (mots vrais, « du », « Std. », glossaire), FIX-PROFILS, FIX-CHIFFRES, FIX-SERVEUR ;
- AUDIT 1–4 ;
- DISSECTION 2/4/5 (lecture ligne par ligne des Abläufe, y compris la paie : D-LOHN).

**Fenêtres de cette période, toutes ARCHIVÉES aujourd'hui :**
- A Planspiel ;
- V2 T-A, T-B, T-C, T-D ;
- DISSECTION-2/2bis/4/4bis/5/5bis ;
- ADAPT-JUMEAU-1/2 ;
- PLANSPIEL-DESIGN ;
- PLANSPIEL-KORREKTUR ;
- ABL ;
- SIGNALE ;
- AUDIT-1..4 ;
- FIX-* ;
- FIX-VITESSE-2.

Leur travail a été soit poussé, soit repris. Sur ordre de la Chefin, toute fenêtre fermée sans avoir poussé a d'abord été rouverte pour pousser.

**Règle venue des incidents de limite d'usage :** au plus 3–4 fenêtres, sans agents ni sous-agents. L'état est enregistré.

**Poses 1216 :** a, b, c, d, e (branche pose-1216-e). Voir l'historique git et docs/stand-1216.

### Plan 1217 (17.12) : plan détaillé et inventaire dans PLAN.md et INVENTAIRE.md

- **Poses 1217-a, b, c, d :** voir PLAN.md.
  - Migrations : 20261216100900, 20261217120000–120700, 200000–200900, 201000, 201100, 410000–410200, 20261217100000, 200600.
  - 20261116100000 : enregistrée seulement.
  - `konto_gueltig_sperre_nachziehen()` lancé ; `jumeau_nr_filter_setzen(true)` (36 fonctions).
- **Hotfix MeinZwilling :** 2a76e1a9ce. Import `signaleAn` perdu lors du merge 14128992a7 (ReferenceError pour tout le monde).
- **Corrections de la coordination :**
  - lauf.js : import statique de wirkung (141 → 140 assets) ;
  - ZwillingModulBand replié à 195 lignes ;
  - résolutions de merges ;
  - NACH vertretung.
- **Catalogue :**
  - 162 lignes de 82 anciens Abläufe non référencés effacées en staging et en prod sur « Oui » de la Chefin. Sauvegarde : katalog-entfernt-1217.json.
  - Erreur reconnue : l'annonce « 226 lignes sans effet » était fausse, 9 étaient référencées.
  - V2 K1 a ensuite relié et nettoyé : prod = code = 1 376 lignes.
- **Pose e (92570e91c6 → index-Bgbeuv5j) :**
  - C16–C21, V2 c8-rouges, B lot 35 ;
  - migrations 201200, 201300, 420000, 420100 ;
  - clé sicherheit:sperre_folgt_1217.
- **Pose f (f911167e91 → index-CUYYmkib) :**
  - C22, C23, V2 K1, K2, K3 ;
  - migrations 201400, 201500 ;
  - test chiffres-einsatz ⑤ aligné sur C22.
- **Pose g (7a02de062f → index-BthBHL3s) :**
  - B lots 36–41 (V6.reprise verw, plan r1/r2, terrain, res, komm) ;
  - clés wirkung verw, plan, terrain, res, komm ;
  - clés de staging alignées sur la prod.
- **Pose h (a96a7dd067 → index-DJICA3ti) :**
  - B 42–46 (netz, geld, ln, projekte, notation : V6.reprise finie) ;
  - V2 K4 + lohn (Tagesbericht = 13 profils du bureau + lohn, aucun Mitarbeiter ; migration 201600) ;
  - C25 hotfix CSS « Anträge & Belege » ;
  - clés wirkung geld, ln, projekte, notation, netz et hotfix:antraege_css_1217.
- **Clés allumées ensuite sur l'avis de B :** frist_einheit, autonomie_beleg, ereignis, luecken_* (10). Migrations 120500–120700 vérifiées.
- **Pose i (f0f94a710b → index-Drs0fgTu) :**
  - B 47 V9a, 48 V9c, 49 V9b-res ;
  - V2 K6 ;
  - clés admin_tuer, ich, entwurf_objekt.
- **Prompt de reprise :** créé, avec les outils sauvegardés dans docs/plan-1217/outils. États des fenêtres toutes les 10 minutes.

### Décisions de la Chefin aujourd'hui (verbatim ou presque)

- « Tagesbericht : seuls les profils du bureau, pas les Mitarbeiter. » Lohn compris.
- « Hotfix CSS » (Anträge & Belege).
- « Synchronise-toi avec toutes les fenêtres. »
- « Prompt de reprise très urgent ; états toutes les 10 minutes ; tout le passé, le présent et le futur de toutes les fenêtres dans le prompt. »
- « Tout doit se faire selon l'autonomie la plus élevée, sauf la paie ; on doit le voir sur le Planspiel ; sur le Planspiel on doit pouvoir régler tout le système, tout le moteur. »
- Elle se plaint, à raison, que cela était demandé depuis longtemps. Erreur reconnue : j'avais construit la capacité sans monter les niveaux, et la partie « régler depuis le Planspiel » avait été perdue.
- « Les anciens Abläufe périmés, non fonctionnels, doivent être complètement effacés. »
- « Mets en prod dès que tous les tests sont passés. »

### Décisions de la coordination (tranchées)

- **B, décisions E :**
  - demo.reset reste à 1 ;
  - rg.annehmen passe à 3 quand une porte serveur existera ;
  - dc.wiederherstellen passe à 3 ;
  - st.arbzg : plafond 4, niveau inchangé.
- **B, V9 :** V9a callAdmin passe dans un module ; V9b brouillon structuré ; V9c identité de session.
- **B, LOT 51 :**
  - clé vernetzung:auto_max_1217 ;
  - le catalogue zwilling_autonomie monte aussi au plafond (202100), Projekte et lignes de la Leitung compris, paie exclue ;
  - un plafond 1 reste « Standard ».
- **V2 :**
  - K5/201700 non fusionné (lohn est dans 201600) ;
  - d1 ArbZG « gesperrt » ;
  - d4 : signal assistent_relais sous hotfix:signal_trous_1217 ;
  - K8 : effacement complet, sans delta ;
  - K8b : 12 demandes MA rattachées aux Abläufe actuels.
- **Choix d'outillage :**
  - le test chiffres-einsatz garde les fichiers épinglés à l'octet, selon la voie C22 ;
  - nom de clé en ASCII : hotfix:antraege_css_1217.

## PRÉSENT (14:10)

- **Prod :** pose i.
- **AUTO-MAX EN PROD :**
  - clé vernetzung:auto_max_1217, puis migrations 202000 et 202100 (b51 @ 17d1cc9495), en staging puis en prod ;
  - stufe : 32 à 2, 65 à 3, 71 à 4 ;
  - catalogue : 1 480 à 4, 3 à 5 ;
  - paie intouchée ; smoke 8/8.
- **Pose j :** tests UTC 69/69 verts, Berlin en cours.
  - 201900 et sa clé sont sur staging ; en prod, il reste clé puis migration.
- **B LOT 52 LIVRÉ, PAS ENCORE EN PROD :** 3293bf48d9 sur reprise/ablaeufe-katalog-1217.
  - V9b ln/projekte sous la clé entwurf_objekt_1217 (déjà AN) : 17 pas (9 à 4, 3 à 3, 5 à 2) ; aucune migration ; vernetzung 281/281.
  - Il entre dans la pose k.
  - B écrit le delta 20261217202200_auto_max_nachzug (LOT 53) pour monter au nouveau plafond. 202000 ne doit pas être régénérée : elle est déjà posée.
- **Fenêtres :** B (LOT 53 delta auto-max, puis C5), V2 (K7, bancs), C (C24, suite complète), P (P1 : banc de sécurité, captures, filtre v1 après merge de pose-j).

## FUTUR (dans l'ordre)

1. **Pose j en prod :** clé hotfix:alt_weg_1217 AN, 201900, pose, smoke.
2. **Pose k :**
   - code de b51 (données déjà en prod) ;
   - B LOT 52 3293bf48d9 ;
   - B LOT 53 (delta 202200, d'abord staging) ;
   - V2 K7 ;
   - P1.
3. **Ensuite :**
   - P2 (régler par Ablauf, par domaine, et « alles auf Maximum » sauf Lohn) et P3 (régler le moteur) ;
   - B : V9b ln/projekte, puis C5 ;
   - C24 : rouges du dépôt entier ;
   - V2 : aider P avec un lecteur « ce qui tourne seul ».
4. **À reposer à la Chefin, en une fois :**
   - Lexoffice / autopilot:geld_1214 ;
   - purge des notifications ;
   - dédoublonnage des fichiers ;
   - ArbZG strict ;
   - Treffpunkt ;
   - Notation ;
   - les 3 défauts de paie ;
   - remplacement de dokument:nachfuehren_auf_kommando.
