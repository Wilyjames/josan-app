# M4 · LE TRI DU REJEU K2 — 1 345 FAIL et 14 FEHLER rangés (07.11.2026)

**Pour C.rel-m4, copie à A et à B.** Rejeu K2 des 28 jours, instrument
`841b87597`, preuves `cdb7f09f5` (`coord/l4-k2-rejeu`), période 26.11.2026 →
07.01.2027. Tête de tri : `coord/l4-m4-t24` (fusion de `cdb7f09f5`).

```
node docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/tri-rejeu.mjs          # le tri, code nu
node docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/tri-rejeu.mjs --md     # les 703 grappes, avec exemple et lot
node docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/file-des-defauts.mjs   # la file, cause par cause
```

Codes nus **0** et **0** : **1 359 gestes lus, 0 sans case, 0 cause non
rangée**. Aucun chiffre de ce rapport n'est tapé à la main : ils sortent de ces
deux courses. Elles ne sont lues que dans les `BEWEIS-BANC-*.jsonl` (les
`JOURS-BANC/<jour>.json` en donnent le même compte : 4 740 PASS, 1 345 FAIL,
710 MONDE, 14 FEHLER).

## LES QUATRE CASES, ET COMMENT UN GESTE Y ENTRE

| case | gestes | ce que c'est |
|---|---|---|
| **A** l'app | **22** | la porte ne fait pas ce que la maison dit |
| **K** l'instrument | **402** | le banc, le lecteur, le joueur ou le registre se trompent |
| **M** le monde | **216** | l'objet ou l'état que le geste suppose n'est pas au monde |
| **I** l'incohérence | **719** | le Drehbuch attend autre chose que le contrat de l'app |

- **La traduction** (classe de la file vers la case) : A → A ; C et TROU → K ;
  DB → I ; M → M. CONS (une lecture qui ne trouve rien parce que la porte a
  refusé) et RIEN (un contrôle NICHT_SPIELBAR) ne rangent jamais un geste à eux
  seuls.
- **Un geste qui porte plusieurs causes** va dans la première case de
  **A > K > M > I** :
  - A d'abord : c'est ce que le rejeu doit apprendre ;
  - K ensuite : un instrument faux rend illisible tout le reste ;
  - M avant I : un Drehbuch ne se juge pas contre un monde incomplet.
- **Le « A 1 163 » du comparateur n'est pas cette case A.** Pour
  `vergleich.mjs`, A veut dire « le banc diffère de l'oracle, par le moteur ou
  par le monde ». Ici, A veut dire « défaut d'app prouvé à la source ».

## LES CINQ PORTES DE TÊTE

| porte | FAIL | case | défaut | n | exemple (jour · geste · attendu → obtenu) | lot |
|---|---|---|---|---|---|---|
| `durchfuehrungRepository.setzen` | 166 | **M** | D-MONDE-PLAN-NON-ENVOYE | 161 | 26.11 · `…\|durchfuehrung-feststellen\|M04-B01-0600#v3` · ok → ok, NOTIFICATION « aucun avis n'est parti » | K3 (monde) · K4 (geste « Plan senden ») |
| | | I | D-GESTE-SANS-CLEF | 3 | 28.11 · `…\|nicht-durchgefuehrt-ohne-grund\|B05-M01#stoerung` · refus → refus, lecture « aucun maId dans le geste » | écrivain du jour |
| | | K / I | LECTURE-NEGATION · ENTREE-REFUSEE | 1 + 1 | 05.12 · `…\|ausfall\|M13#v3` · ok → refus « Grund ist Pflicht » | K2 · écrivain du jour |
| `bestaetigungRepository.antwort` | 81 | **K** | D-BANC-MAUVAIS-COMPOSANT | 77 | 03.12 · `…\|schicht-bestaetigen\|M01#v3` · ok → ok, balisage « ancre `wochenplan.besetzung` absente de SchichtBestaetigung » | K2 · `banc/schirme.mjs:110-115` |
| | | K / I | ECRAN-NON-RENDU · REFUS-ATTENDU-SANS-CAUSE | 2 + 2 | 26.11 · `…\|schicht-ablehnen-ohne-grund\|B02-1300-M10#stoerung` · refus → ok | K9 · écrivain du jour |
| `kraftstoffRepository.einreichen` | 32 | **I** | D-MOT-D-ETAT | 21 | 26.11 · `…\|kraftstoff-anfrage\|nr1#v3` · ok → ok, « aucune ne porte « offen » (états vus : eingereicht) » | écrivain du jour |
| | | I | D-MONTANT-LU | 6 | 03.12 · `…\|kraftstoff-anfrage\|nr22#v3` · « 250 € » attendu, 300,00 € vu | écrivain du jour |
| | | K | D-LECTURE-NEGATION | 3 | 05.12 · `…\|nr30#v3` · refus → ok | K2 · `leser.mjs:312-353` |
| | | **A** | D-MOTIF-NON-EXIGE | 1 | 26.11 · `…\|ohne-grund\|kraftstoffRepository.einreichen#kontrolle` · refus → ok | D2 (kraftstoff) |
| | | I | D-MOTIF-DE-REFUS | 1 | 13.12 · `k10-mitarbeiter-refus-antr-…einreichen#deckung` · le motif de la source porte « — », le geste « , » | écrivain du jour |
| `fuhrparkRepository.kfzKostenSpeichern` | 29 | **I** | D-MOT-D-ETAT | 12 | 01.12 · `…\|kfz-kosten\|KA-VT2603-leasing#v3` · « offen » attendu, « abgelehnt » vu au registre des Zuordnungen | écrivain du jour |
| | | **M** | D-MONDE-SANS-LA-LIGNE | 8 | 30.11 · `…\|KA-VT2603-kfz_steuer#v3` · 0 ligne au registre des Zuordnungen | K3 · K2 |
| | | I / K | ENTREE-REFUSEE 3 · LECTURE-NEGATION 3 · ECRAN-NON-RENDU 2 · MONTANT-LU 1 | 9 | 07.12 · `…\|kfzkosten-bezeichnung\|reifenwechsel#stoerung` · ok → refus « Betrag ist Pflicht » | écrivain du jour · K2 · K9 |
| `kraftstoffRepository.annehmen` | 28 | **K** | D-LECTEUR-PHASE-KRAFTSTOFF | 27 | 26.11 · `…\|anfrage-annehmen\|nr1#v3` · ok → ok, « freigegeben » attendu, « angenommen » lu | K2 · `banc/leser.mjs:538` |
| | | I | D-DREHBUCH-REFUS-ATTENDU-SANS-CAUSE | 1 | 26.11 · `…\|ohne-grund\|kraftstoffRepository.annehmen#kontrolle` · refus → ok | écrivain du jour |

**Aucune des cinq portes de tête n'a de défaut d'app, sauf un geste.** Les
316 FAIL de tête se rangent ainsi : 169 M, 116 K, 30 I, et 1 A
(`einreichen` sans motif). Pourquoi, porte par porte :

- **`setzen` (161), une garde voulue.** Depuis le hotfix du 06.11
  (`06629459c`, ordre de Wilfrid : « aucune exception »), la cloche
  « Schicht erfasst » ne part que si le plan a été envoyé :
  - le contrôle est `glockeFuerMaGesendet`, à
    `durchfuehrung/repository.js:463` et `planSenden.js:99` ;
  - le monde du banc n'a aucun envoi : `demo:state:wa` est null dans les 29
    instantanés, et aucun geste des 28 jours ne joue « Plan senden ».

  La porte se tait donc par contrat. Le remède est au monde, pas dans l'app.
- **`antwort` (77), un défaut de rendu du banc.** Le banc rend l'écran
  « plan » de l'Einsatzleitung avec la pièce du Mitarbeiter
  (`SchichtBestaetigung`). L'ancre `wochenplan.besetzung` vit pourtant dans le
  Wochenplan (`App.jsx:6721`). Le statut lu est juste : « bestätigt ». Seul le
  balisage juge le mauvais composant.
- **`annehmen` (27), un lecteur qui ignore la phase.** Le Leitstand range une
  Anfrage « angenommen » sous la phase « freigegeben » :
  - c'est `transaktionsPhase`, à `kraftstoff/logic.js:783-784`, lue par
    `LeitstandBelege.jsx:416` ;
  - `LESER.fuel` ne rend que le code du magasin.

  Le mot du Drehbuch est celui de l'écran. Les 20 lectures « journée du
  Mitarbeiter » du même geste relisent la Schicht au lieu de la demande
  (D-LECTEUR-HEUTE-SCHICHT, K).
- **`einreichen` (21) et `kfzKostenSpeichern` (12), le mot du Drehbuch.**
  « offen » n'est pas un statut de Kraftstoff : la liste des statuts est à
  `kraftstoff/logic.js:233`, et une nouvelle Anfrage est « eingereicht ».
  C'est le Drehbuch qui se trompe.

## LES 14 FEHLER : AUCUN N'EST UN DÉFAUT D'APP

| porte | n | case | défaut | preuve | lot |
|---|---|---|---|---|---|
| `ln.sakraAnschreiben` | 7 | K | D-PORTE-DANS-UN-HOOK | fermeture de `useLnManagement` (`ln/hooks.js:856`), pas un export : elle se joue à l'écran | K2 · K9 |
| `admin-accounts.invite` | 2 | K | D-PORTE-SERVEUR-HORS-BANC | `supabase/functions/admin-accounts` : fonction du serveur, à dire NICHT_SPIELBAR | K2 |
| `unterwegsMappe.fileAblegen`, `lohnKonfiguration.nachweisSatzSetzen` | 2 | I | D-DREHBUCH-PORTE-INEXISTANTE | aucun fichier de `src/` ne porte ces méthodes (hors des relevés de diagnostic) | K4 |
| écrans `dokumentation`, `ma-abweichung`, chargement de la Verwaltung | 3 | K | D-LECTEUR-MANQUANT | aucun lecteur au banc pour ces écrans | K2 |

## LA LISTE DES CORRECTIONS PROPOSÉES, PAR LOT

Le nombre de gestes vient de `tri-rejeu.mjs --md`, compté au défaut qui donne
au geste sa case.

- **A · l'app : 22 gestes, tous unitaires.** Aucun ne porte de l'argent qui
  se perd ; chacun est à ouvrir par son lot :
  - **D-IDEM (10)** : D-IDEM-CREATION, la queue des portes de création sans
    clef. Déjà confirmée 49/49 le 15.10, encore BLOQUÉE sur la forme du
    correctif. Portes : `chatRepository.bloeckeVerschieben`,
    `kraftstoffRepository.chatSenden`,
    `materialRepository.rueckgabeEinreichen` / `transferBuchen`, `todo*` ×4,
    `fahrgemeinschaftenRepository.fahrerWechseln`.
  - **Par domaine (12)** :
    - D-MOTIF-NON-EXIGE (5) : `kraftstoff.einreichen`, `bewegungBuchen`,
      `rueck.erfassen`, `rueck.validieren`,
      `sonstigeAntraege.vorschussAbziehen` ;
    - D-AVIS-QUI-NE-PART-PAS (3) : `material.bewegungBuchen` ×2,
      `lohn.freigeben` ;
    - D-JOURNAL-MUET (2) : `datencenter.einstellungenSpeichern`,
      `fuhrpark.zuordnungPeriodeLoeschen` ;
    - D-RUECKWEG-INCOMPLET (1) : `unterkunftVertrag.aendern` ;
    - D-PORTE-CASSE-A-VIDE (2) : `chatRepository.dispoSenden`, une TypeError
      au lieu d'un refus.

  **Ces 22 ne sont pas encore re-prouvés au rejeu.** Leurs règles datent de la
  file du 15.10. Chaque lot doit rejouer son geste et le confirmer avant de
  corriger.
- **K2 · l'instrument : 402 gestes.** (Dont 1 D-GABARIT-SANS-REGLE : le résolveur n'a pas de règle pour `materialRepository.uebergabeBestaetigen`.)
  1. `banc/schirme.mjs:110-115` : l'écran « plan » de l'Einsatzleitung doit
     rendre le Wochenplan ou se dire non rendu, jamais `SchichtBestaetigung`.
     Lève 77 gestes.
  2. `banc/leser.mjs:538`, `LESER.fuel` : offrir aussi la phase
     `transaktionsPhase(a)` comme libellé. Lève 27 gestes.
  3. `LESER.heute` : l'ancre `mitarbeiter-kraftstoff-anfrage` doit se relire
     sur la demande, pas sur la Schicht. 20 lectures, sur les mêmes gestes que
     le point 2.
  4. `leser.mjs:312-353` : une attente négative ne se cherche pas comme un
     état (D-LECTURE-NEGATION). 73 gestes.
  5. `aufrufer.mjs` : D-APPEL-PAR-OBJET (66 gestes, portes exposées) et
     D-VERSION-PERIMEE (16).
  6. `pruefer.mjs`, CLOSED MONTH : dater l'écriture de la ligne écrite, pas du
     jour joué. Le gabarit « ligne datée du 27.11 » a été résolu sur une ligne
     du 30.10 (D-CONTROLE-MOIS-DU-JOUR, 3 gestes, `bueroRepository`).
  7. FEHLER : dire NICHT_SPIELBAR pour une fonction du serveur (2) ; un
     lecteur pour `dokumentation` / `ma-abweichung` (3) ; les portes de hook à
     la phase écran (7).
  8. D-STALE-VERSION-HORS-BANC (88) reste le trou connu : la garde est derrière
     `!DEMO`. Ni vert ni rouge.
- **K9 · la phase écran : 34 gestes.** D-ECRAN-NON-RENDU, et la phase écran
  des portes de hook.
- **K4 · le registre et les recettes : 13 gestes.**
  - le Drehbuch et ses kontrollParameter :
    - D-ESSAI-MOTIF-ETAT-PREALABLE (4) : poser l'essai sans motif sur un objet
      dans l'état où la porte demande le motif ;
    - D-RUECKWEG-RECETTE-MEME-PORTE (1) : l'inverse de
      `rueckzahlungErledigen` est `rueckzahlungWiederOeffnen` ;
    - D-RUECKWEG-AUTRE-OBJET (1) et D-RUECKWEG-SANS-AKTEUR (1) ;
    - D-DREHBUCH-PORTE-INEXISTANTE (2) ;
  - le registre :
    - D-REGISTRE-LECTURE-QUI-ECRIT (1) : `dispoGruppeRepository.stumm` est
      rangée « L » et elle écrit ;
    - D-PORTE-DU-NACHTRAG (1) : `bueroRepository.monatOeffnen` exige le mois
      clos (`lohn/buero.js:843`), comme `abrechnungNachtragen` ;
  - toujours chez K4 : le geste « Plan senden » chaque semaine (voir K3).
- **K3 · le monde : 216 gestes.**
  1. Envoyer le plan de chaque semaine, ou jouer « Plan senden »
     (`planAnAlleSenden`) au Drehbuch. Lève les 161 `setzen`. C'est aussi une
     condition de la Bestätigung depuis le 06.11 (`schichtFreigegeben`).
  2. D-MONDE-SANS-LA-LIGNE (55) : les lignes que la lecture cherche.
  3. Le trou « Kraftstoff sans schichtId » déjà annoncé (3 écarts).
- **Écrivains du Drehbuch : 711 gestes en I**, sans changement de nature
  depuis la file du 15.10 :
  - D-DREHBUCH-ENTREE-REFUSEE 297 ;
  - D-MOT-D-ETAT 200 ;
  - D-DREHBUCH-REFUS-ATTENDU-SANS-CAUSE 76 ;
  - D-MOTIF-DE-REFUS 66 ;
  - D-MOIS-CLOS-REFUSE 29 ;
  - D-DREHBUCH-RECHT-ENTZOGEN 17 ;
  - D-DREHBUCH-REFUS-SILENCIEUX 7, attente « still » ;
  - et la suite, dans `--md`.

## CE QUE M4 A CORRIGÉ DANS SES PROPRES OUTILS

- **Un trou de ma file.** 50 gestes FAIL ne portaient QUE des contrôles
  NICHT_SPIELBAR, et la file les disait « rangés ». La raison du rouge (le
  motif « refus attendu pour X, obtenu Y ») n'était rangée nulle part. Le
  motif devient maintenant une cause.
- **Douze règles nouvelles**, chacune avec sa preuve relue à la source à
  chaque course. Sans la preuve, la cause retombe à la règle d'avant.
  - Banc `m4-tri-rejeu.test.js` : 22 tests verts.
  - Sept mutants (envoi, composant, phase, même porte, injouable, mois, FEHLER)
    font tous tomber un test.
  - `D-REGISTRE-LECTURE-QUI-ECRIT` passe avant toute règle de famille :
    sinon, IDEMPOTENCE la prenait pour une D-IDEM-CREATION, ce qui en faisait
    un faux défaut d'app.
- **Le mineur gardé pour après le rejeu (P4, verdict C.rel-m4 instrument T2)**
  est corrigé. La fenêtre de `MOIS_CLOS` (`banc/spieler.mjs:79`) s'arrête
  aussi à la fin de phrase. La proposition de C.rel-m4, « Monat offen. Ohne
  Grund wird nichts geschlossen », était acceptée à tort comme mois clos ; elle
  ne l'est plus.
  - Rouge, puis vert : 16 sur 16.
  - Le mutant P4 (fenêtre de 200) meurt, et le mutant « sans arrêt de phrase »
    aussi.
- **`kraftstoff-sans-source.mjs` relit l'instrument posé.**
  - Les corrections `bewegungId`, `rueckzahlungAnfordern` et `dateiId` sont
    relues au texte. Code nu 0, `ecarts: []`.
  - Le rejeu les confirme : `rueckzahlungErledigen` 3 PASS,
    `rueckzahlungWiederOeffnen` 2, `bewegungStornieren` 2.

## DROITS-FUITES ET BANCS-GARDES

droits-fuites : objets touchés = aucun objet de l'app. Fichiers touchés :
- les outils M4 : `file-des-defauts.mjs`, `tri-rejeu.mjs` (nouveau),
  `kraftstoff-sans-source.mjs` ;
- l'instrument : `scripts/v10/lauf4/banc/spieler.mjs:79`, une regex ;
- deux bancs : `m4-tri-rejeu.test.js` (nouveau) et `m4-instrument-t24.test.js`
  (un cas ajouté) ;
- ce rapport et `TABLEAU/M4.md`.

`App.jsx`, `roles.js` et `styles.js` sont inchangés. Aucune paie, aucun SQL,
aucune donnée personnelle.

bancs-gardes = EXIT :

| garde | EXIT | note |
|---|---|---|
| `tri-rejeu.mjs` | 0 | |
| `file-des-defauts.mjs` | 0 | |
| `kraftstoff-sans-source.mjs` | 0 | |
| `refus-motif-leer.mjs` | 0 | 0 violation sur 7 873 gestes |
| ESLint, 6 fichiers | 0 | |
| `npm run build` | 0 | |
| `src/__tests__/lauf4/` | 1 | 2 241 verts, 9 rouges, 5 sautés |
| `liens.mjs --plan --controle` | 1 | |

Les deux EXIT 1 :
- **les 9 rouges de `src/__tests__/lauf4/`**, dans 7 fichiers : ecran-leseplan,
  joubar, kontrollen ×2, leser-anker-poser, liens ×2, profil-tage, profile. Ce
  sont des artefacts qui naissent à la pose. Ils sont **les mêmes 9 sur la
  tête propre `cdb7f09f5`**, rejoués dans un worktree : je ne les ai pas faits ;
- **`liens.mjs --plan --controle`** : le Drehbuch d'ici porte 7 873 gestes et
  la table 7 869. Le seul écart vient de la tête du rejeu fusionnée, et la
  table est régénérée par le poseur.

Les `BEFUNDE-M4-*.jsonl` que la file régénère sont restaurés : aucun artefact
fabriqué n'est commité.

## T2 — VERDICT C.rel-m4 DU 07.11 (REJETÉ, 1 Majeur) : CORRIGÉ

- **Majeur.** La règle D-MONDE-PLAN-NON-ENVOYE ne lisait qu'une branche de
  `glockeFuerMaGesendet`. Sans envoi, la cloche part aussi quand la semaine
  de la Schicht est finie (`planSenden.js:102-103`). Correction :
  - la règle ne range en M que si le dimanche de la semaine est atteint ou
    pas encore passé au jour joué. La semaine se lit dans
    `aufruf.objekt.woche`, sinon dans `eingabeRoh.datum` (`finDeSemaine`) ;
  - si la semaine est finie ou illisible, la cause n'est **pas rangée**
    (null), jamais au monde ;
  - les DEUX branches de la garde sont relues au texte.

  Les tests :
  - le cas rouge **G1** (semaine du 23.11 au 29.11, constat le 02.12, aucun
    envoi) donne null ;
  - la règle d'avant fait tomber 2 tests ;
  - deux mutants tombent aussi : semaine ignorée, branche non relue. Ce
    dernier est mordu grâce à `quellen.texte`.

  Les 161 restent M : toutes les semaines sont en cours, ce que C.rel-m4 a
  mesuré lui aussi.
- **Mineur 1.** « nicht gefunden » ne range l'essai en I que sur preuve :
  - un id littéral absent de l'instantané de la veille donne I (cas `tausch`,
    `vt2609-av-m09-tausch` est absent des instantanés du 25 au 27.11) ;
  - un gabarit « {…} » sans règle au résolveur donne
    **D-GABARIT-SANS-REGLE** (K2), le cas de `uebergabeBestaetigen` ;
  - sinon, null.

  Mutants N1 et N2 tués. Effet : un geste passe de I à K, d'où **A 22 · K 402 ·
  M 216 · I 719**, toujours 0 sans case.
- **Mineur 2** (`liens`, 7 873 contre 7 869) : il reste au poseur. La table se
  régénère à la pose, rien n'est à faire dans cette branche.

## a9rw — LES 5 MONDE DE `rueckzahlungAnfordern`, RANGÉS NOMMÉMENT (M, K3)

B.k2 (dy5b) corrige son ARRIVÉE. Les « 3 écarts » des 05.12 et 15.12 ne sont
pas a9rw : ce sont deux `verlauf-lesen` et un `akte-lesen`. a9rw, ce sont
**5 gestes MONDE**, hors des 1 359 FAIL et FEHLER :

| jour | geste |
|---|---|
| 28.11 | `…\|qm\|falscher-akteur\|kraftstoffRepository.rueckzahlungAnfordern#kontrolle` |
| 28.11 | `…\|gf\|veraltet\|…rueckzahlungAnfordern#kontrolle` |
| 28.11 | `…\|kraftstoff\|ohne-r2\|…rueckzahlungAnfordern#kontrolle` |
| 03.12 | `…\|kraftstoff\|recht-entzogen\|…rueckzahlungAnfordern#kontrolle` |
| 03.12 | `…\|kraftstoff\|monat-zu\|…rueckzahlungAnfordern#kontrolle` |

**Case M, au monde (K3).** Mesuré dans les BEWEIS et les instantanés :

- **La cause immédiate : le seul candidat est déjà consommé.**
  - Le monde ne porte qu'UNE Anfrage approuvée de M09, `64b7b7ee` (« nr 5 »,
    « angenommen »).
  - À 18:56 le 28.11, l'essai `passage` (PASS) crée sa Rückzahlung :
    `0e4840f4`, 400 €.
  - Les 5 essais qui suivent ne trouvent plus de demande sans Rückzahlung non
    stornée. Le résolveur l'exclut à bon droit : c'est la règle de l'écran,
    `rueckzahlungsFaelle`.
- **Le trou de fond, a9rw : la demande n'a pas de `schichtId`.** L'écran ne
  l'offrirait donc pas du tout (`kraftstoff/logic.js:1801`,
  `if (!a || !a.schichtId …) continue`).
  - Le résolveur ne reprend pas cette condition : la porte ne l'exige pas
    (choix motivé de l'instrument T2, accepté).
  - C'est pour cela que le `passage` passe au banc alors que l'écran ne
    l'offrirait pas.

**Remède (K3) :**
- une Anfrage approuvée par essai ;
- un `schichtId` sur chacune, pour que le geste soit aussi celui de l'écran.

Aucun défaut d'app, aucun instrument : la porte et le résolveur font ce que la
maison dit. Cela ne bloque pas la pose.
