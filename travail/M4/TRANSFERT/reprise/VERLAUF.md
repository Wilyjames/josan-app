# REPRISE — couloir VERLAUF (fenêtre M4.VERLAUF) — 14.11.2026, écrite à 17:25Z

Faite à partir des LIGNES DU REGISTRE `travail/M4/plan/registre/TRAIN-40..42.txt`, pas de mémoire.
Chaque état est VÉRIFIÉ par git sur les candidats, par marqueur de contenu (`git ls-tree`, `git show | grep`),
jamais sur la foi d'un `git cherry` — le patch-id change quand l'assembleuse REPOSE un travail, et il sort
alors « absent » alors qu'il est là. Têtes lues :
- `m4/train40-cand-v2-1114` @52a0ddf0a8 ;
- `m4/train41-cand-v2-1114` @2d4c8191ba (elle a bougé quatre fois dans l'heure : ef7531a740 → 7b3ddd1fdf →
  258c347561 → 2d4c8191ba ; relire la tête AVANT de conclure quoi que ce soit) ;
- gel 41 de comparaison @e0744362ca.

## Le couloir
Fichiers du couloir VERLAUF (`scripts/porte-rendu.couloirs.json`, zones) :
`src/lib/verlauf.js`, `src/lib/verlaufTabelle.js`, `src/lib/duplikationSchreiben.js`,
`src/lib/baustelleCascade.js`, `src/data/repositories/planung.js`.
PLUS, hors zones mais attribué à cette fenêtre : **écrivain unique de `src/modules/verlauf/aktionen.js`**
(la table `AKTION_LABEL`, les libellés allemands du journal).
Tout le reste demande une exception déclarée à la porte (`--ausnahme … --wegen …`).

## Items du registre

| item · train · ligne du registre | état (vérifié) | prochaine étape | rouges connus |
|---|---|---|---|
| **F6** · 40 · TRAIN-40 l.20 « Plan : une semaine archivée ne revient plus par plan:index ni par la copie KV » | FAIT, au candidat 40 ET au 41 (`planung.js` importe `planWocheArchiv.js`). Branche `m4/t40-f6-schluessel-1114` @6b69caab79 (clé unique documentée, doublon fermé) | rien | porte ⑤ du 40 : rouge DÉCLARÉ (la carte temps réel n'est pas régénérée sur un candidat — décision M4) |
| **F10** · 40 · TRAIN-40 l.21 « H3 critique : la réindexation d'un Duplizieren ne réécrit plus 8 magasins après une lecture tombée » | FAIT, aux DEUX candidats (banc `duplikation-lesefehler-schreibt-nicht.test.js` présent) | rien | — |
| **H2** · 40 · TRAIN-40 l.26 « perf-plan-2 : une lecture de domaine se sert de la lecture entière déjà en vol » | FAIT, aux DEUX candidats (banc `verlauf-seite-domaene-aus-ganzer-lesung.test.js` présent) | rien | — |
| **F3** · 41 · TRAIN-41 l.53 « Journal : la vidange par paquets de 50 vers les archives ne tournait jamais » | FAIT au 41 (banc `paquet-01-das-paket-das-nicht-begrenzte.test.js`). Correction de défaut : PAS d'interrupteur | rien | — |
| **F3 bis** (suite de F3) | FAIT au 41 : le témoin ⑦ de K-1676 suit la ligne qu'il épingle (commit @26548cf9c1, vérifié au contenu l.234) | rien | — |
| **H1** · 41 · TRAIN-41 l.58 « W1 : une seule lecture du Verlauf à l'ouverture du Wochenplan (verlauf_seite_brut) » | FAIT au 41 (fiche `docs/schalter/verlauf-ein-lesen.md` + banc `m3-w1/w1-verlauf-ein-lesen-pglite.test.js`). Interrupteur `verlauf.ein_lesen` AUS | rien. L'entrée ETAT-CIBLE a été ABANDONNÉE (décision : ETAT-CIBLE ne couvre que les gardes lues par une migration ; la fiche suffit) | — |
| **F9** · 41 · TRAIN-41 l.55 « Remise à zéro des tableaux … cloche chefin avec le nombre » (porteur : jeton) | FAIT au 41 : mon banc `m4-t41-verlauf/f9-der-knopf-sagt-was-wirklich-verschwunden-ist.test.js` est au candidat (déposé sur le bus, posé avec F9 par le porteur du jeton) | rien | — |
| **5C-R1** · 41 · plan 5C (sortie W1 de l'écran Speicher + « Alle Uploads » sans perte silencieuse) | FAIT au 41 : `src/modules/dateien/SpeicherView.jsx` et `src/modules/dateien/speicherAlle.js` présents ; posé par @bf3d9a1ad9 avec le bloc App.jsx l.14839-14976 | rien | il a fait tomber `fileindex-loeschwege` ② — CORRIGÉ, voir ci-dessous |
| **fileindex** · 41 (rouge neuf, pas une ligne de registre) | FAIT : `m4/t41-fileindex-1114` @d1edf3ef73, AU CANDIDAT 41 (vérifié au contenu : « acht Löschwege, acht Türen ») | rien | — |
| **F4** · 42 · TRAIN-42 l.43 « Verlauf : la colonne akteur nomme la personne (distanz, fuhrpark, kanal) » | REPORTÉ AU 41 par décision M4 (le registre met P52 au 41) : `m4/t41-p52-akteur-1114` @6532afa4a8, commit 1 @edf5c72513. `m4/t42-f4-1114` @a28635926c NE DOIT PLUS ÊTRE PRISE (double) : la cascade 41 → 42 la portera | assemblage du 41 | — |
| **P52 part 1** · 41 · TRAIN-41 l.82 « Verlauf : akteur = la personne (adresseGeaendert, fahrzeug_dokument_angelegt, kanal senden) » | FAIT, branche `m4/t41-p52-akteur-1114` @6532afa4a8 (3 commits : @edf5c72513 akteur, @1968193bf6 renommage du dossier de banc, @6532afa4a8 part 2). `adresseGeaendert` était DÉJÀ au 41 et bien fait, par une autre fenêtre | assemblage du 41 | — |
| **P52 part 2 = A18** · 41 / 42 · TRAIN-41 l.82 (second membre) = TRAIN-42 l.21 « Documents : la demande de correction feld passe sous le droit dateien » | FAIT, variante (A) décidée par M4 (« dateien OU destinataire »), dans @6532afa4a8. Interrupteur `dokumente:korrektur_feld_recht` AUS + fiche | **DANGER, voir Pièges n°1 : CE TRAVAIL EXISTE EN DOUBLE** | — |
| **F8** · 42 · TRAIN-42 l.44 « Sauvegarde : sammleBackup de baustelleCascade.js photographie aussi avec les notes H3 » | **PAS COMMENCÉ**. Mesuré : au candidat 41, `baustelleCascade.js` ne contient AUCUNE occurrence de « notiz » — les notes H3 n'entrent pas encore dans la photo | à écrire sur la tête du 42, dans le couloir (baustelleCascade.js), derrière un interrupteur AUS si le comportement est neuf | — |
| **aktionen.js au 40** (libellés, pas une ligne de registre : la ferme 40 n°16) | FAIT : `m4/t40-aktionen-1114` @72e6993fba (2 commits), poussé au 40 par l'assembleuse @d98b227071 | rien | — |
| **t39 témoin Tankbeleg** · 39 | CONSOMMÉ (dans le gel). C'était un TÉMOIN : le défaut annoncé n'existait pas, le wrapper local posait déjà « ln ». La correction ordonnée n'a PAS été livrée, à raison | rien | — |

## Chaque ligne de `travail/M4/AKTIONEN-DEMANDES.md`
État au bus @3064c018f9, colonne « posé @commit » remplie ligne par ligne par cette fenêtre à 16:38Z :

| clé | état |
|---|---|
| `auditmappe_rahmen` (41, P3 P82) | POSÉ @1e9e075692, par les lignes `T41/P82-aktionen.txt` du bus |
| `rechnung_zuordnung_zurueckgesetzt` (41, trouvé au balayage, personne ne l'avait demandé) | POSÉ @1e9e075692 (2ᵉ ligne du même fichier) |
| `nachweis_entfernt` (40, P3 P33) | POSÉ @be40a1d7ec (dans `m4/t40-aktionen-1114` @72e6993fba) |
| `kasten_neu_zugeordnet` (40, P3 P21) | POSÉ @be40a1d7ec, texte FINAL « planung: » et non « plan: » |
| `problem_in_bearbeitung`, `problem_erledigt` (40, UK-01) | POSÉS @be40a1d7ec. Les libellés ont été ÉCRITS D'APRÈS LE CODE ÉMETTEUR (le porteur n'avait rien déposé dans le délai), et le commit le dit |
| `antrag_zurueckgezogen` (41, P3 P55) | RIEN À POSER : le libellé exact demandé était au gel @e0744362ca l.74 avant le train |
| `urlaubkuerzung_entschieden`, `urlaubkuerzung_zurueckgenommen` (41, P1 P36) | POSÉS @dd012644c6 |
| `nachtrag_zahlung_erfasst` (41, PN-07) | POSÉ @2b204b130e |
| `bewegung_storniert` (41, KS-10 / AB-98) | POSÉ @2b204b130e avec « Kraftstoff-Buchung storniert ». La demande disait « Kontobewegung » ; le mot a été TRANCHÉ par M4 en faveur de « Buchung » (c'est le mot de la porte) et la ligne de la table a été corrigée |
| `material_stammdaten_gesaet` (41, MT-06) | RETIRÉE par son porteur — NE PAS POSER |
| `befund_wiederkehrend` (41, GF-21) | EN ATTENTE : l'émetteur est ABSENT du candidat (balayage : code non émis) |
| `nachtrag_nachweis_ergaenzt` (41, PN-08) | EN ATTENTE : émetteur absent du candidat |
| `rueckzahlung_ausnahme_gewaehrt` (41, KS-04) | EN ATTENTE : émetteur absent du candidat |
POURQUOI les trois « en attente » ne se posent pas d'avance : le banc `k1676` ⑨ (« les codes MORTS de la table
sont EXACTEMENT les codes historiques ») devient ROUGE si un libellé entre sans son émetteur. Chacun est à poser
DANS LE MÊME TRAIN que son émetteur, en UNE ligne, texte déjà écrit dans la table.

## Branches (`git ls-remote origin`, 17:23Z) — celles de CETTE fenêtre seulement
Attention : le préfixe `m4/` est partagé par les treize fenêtres. Seules celles-ci sont du couloir VERLAUF.
- `m4/t39-verlauf-1114` 055d0426d1 — consommée (témoin au gel)
- `m4/t40-f6-schluessel-1114` 6b69caab79 — F6, au 40 et au 41
- `m4/t40-verlauf-1114` 8e4d5f40ea — R7 + H2, TOUJOURS EN ATTENTE du 40. **Base = le GEL, pas le candidat 40** (voir Pièges n°3)
- `m4/t40-aktionen-1114` 72e6993fba — 4 libellés, poussé au 40
- `m4/t41-verlauf-1114` dff64463e1 — F3, F3 bis, H1, 5C-R1 (part hors App.jsx), F6, F10, H2… **deux de ses commits portent des lignes interdites, voir Pièges n°2**
- `m4/t41-fileindex-1114` d1edf3ef73 — au 41
- `m4/t41-p52-akteur-1114` 6532afa4a8 — P52 parts 1 et 2, 3 commits. **C'est CELLE-CI qu'il faut prendre**
- `m4/t41-p52-feld-1114` ef40cd176c — SUPERSÉDÉE par la précédente (même contenu, cherry-pick). NE PAS PRENDRE
- `m4/t42-f4-1114` a28635926c — NE PLUS PRENDRE (P52 part 1 est passé au 41 ; la cascade 41 → 42 le portera)

## Les pièges

1. **A18 EST ÉCRIT DEUX FOIS, PAR DEUX FENÊTRES, AVEC LA MÊME CLÉ.** Une autre fenêtre a rendu A18 pour le 42 :
   commit @2eb7146154 (14.11, 12:58), qui touche `src/lib/dokument/ablage.js` (+4 −2), écrit
   `src/__tests__/…/a18-1114/korrektur-feld-unter-dateien.test.js` ET `docs/schalter/dokumente-korrektur-feld-recht.md` —
   LE MÊME CHEMIN DE FICHE que le mien — avec LA MÊME clé `dokumente:korrektur_feld_recht`. Sa version est la
   variante (B) (« dateien » seul, jugé AVANT la lecture du document, donc sans exemption possible) ; la mienne est
   la variante (A) que M4 a décidée à 16:33Z, soit QUATRE HEURES après son commit. Posés tous les deux : conflit
   dans `ablage.js` et fiche écrasée. UNE SEULE POSE. Le plus économique est de fondre sa condition d'une ligne et
   mon exemption nommée. Détail technique : elle lit l'interrupteur par `src/lib/schalterKarte.js` (synchrone), moi
   par un import paresseux de `src/data/backendFlag.js` ; `schalterKarte.js` est DÉJÀ dans le graphe de la règle et
   n'est pas dans la liste VERBOTEN du banc `t40-regel-graph-rein` — si vous fondez, prenez SON lecteur.
2. **Deux commits de `m4/t41-verlauf-1114` portent des lignes d'attribution interdites** (règle E64) : @2317baa153
   (F10) et @4da47c8122 (H2). NE JAMAIS LES POSER TELS QUELS : reposer leur CONTENU (c'est ce que l'assembleuse a
   fait, les deux items sont aux candidats) ou les refaire en commits propres. VÉRIFIÉ : **0** ligne interdite dans
   l'histoire des DEUX candidats depuis le gel, et aucun de ces deux commits n'y est ancêtre. Le train est propre ;
   le piège est la branche.
3. **Une branche `m4/t40-…` de cette fenêtre n'est PAS basée sur le candidat 40.** `m4/t40-verlauf-1114` sort du
   GEL @e0744362ca, comme le candidat : elles sont SŒURS, pas mère-fille (merge-base = le gel). Mesuré : poser des
   libellés `aktionen.js` dessus rend `k1676` ⑨ ROUGE, parce que les émetteurs n'arrivent qu'avec les autres lots du
   train. D'où la branche neuve `m4/t40-aktionen-1114` sur le candidat. Vérifier la base AVANT de poser.
4. **`aktionen.js` se cite par ligne, et le fichier le dit lui-même** (l.1368 : « REMPLACER JAMAIS INSERER »).
   Un libellé entre SUR la ligne de son voisin documenté, jamais en dessous : le fichier fait 1486 lignes avant
   comme après. Et la l.789 du 40 a été alignée AU CARACTÈRE sur celle du 41 pour que la cascade 40 → 41 soit un
   non-événement et non un conflit : ne pas « corriger » les numéros d'émetteur qu'elle cite.
5. **Un libellé n'entre qu'APRÈS son émetteur** (banc `k1676` ② et ⑨, les deux sens). C'est la règle qui tient les
   trois lignes « en attente » ci-dessus.
6. **Un `grep` brut sur les branches invente des libellés manquants.** Les lignes d'audit interne portent un champ
   `aktion:` sans être des codes de journal : filtrer sur `logEreignis` / `spure`, sinon on « trouve » une vingtaine
   de clés qui n'existent pas.
7. **La porte du rendu refuse ce couloir sans exceptions déclarées.** Un item VERLAUF touche souvent
   `src/lib/dokument/`, `src/modules/ln/`, `src/modules/fuhrpark/`, `docs/schalter/`, `src/__tests__/` — tous hors
   zones. Il faut `--ausnahme` POUR CHAQUE fichier du diff contre la base (relire `git diff --name-status` juste
   avant : une branche qui gagne un commit gagne des fichiers), `--wegen`, et `--gel e0744362ca` pour un banc
   MODIFIÉ né après le gel. Dernière passe sur @6532afa4a8 : REFUS sur ② (quatre fichiers non déclarés) et sur ⑤
   (39 rouges sur 10080 — NON ATTRIBUÉS : la porte ne liste pas les fichiers, et le candidat porte déjà 7 fichiers
   rouges à lui). ⑦ est passé en disant « aucune clé neuve » ALORS QU'UNE CLÉ EST POSÉE : ce vert-là n'est pas
   gagné, la porte ne voit pas un interrupteur déclaré seulement dans une fiche.
8. **La tête du candidat 41 bouge toutes les quelques minutes.** Quatre têtes en une heure. Toujours `git fetch`
   puis relire la tête avant de mesurer, et dire sur QUELLE tête on a mesuré.
9. **Ne jamais conclure « absent du candidat » sur un `git cherry`.** Quand l'assembleuse repose un travail, le
   patch-id change et le commit sort `+` alors que le contenu est là. Vérifier au CONTENU.
10. **Les sept rouges du 41 qui restent** (mesurés sur @2d4c8191ba, 12 des 19 d'origine sont redevenus verts) ne
    sont PAS de ce couloir : `eventlog-direkt-garde` et `qcm-f8-prod-sicherungen-ausserhalb` (un seul script les
    tient tous deux), `audit-gesten-und-gardes` ③, `t40-regel-graph-rein`, `lauf4/kontrollen`, `sim5-postfach-profile`,
    `gs0-d2-l-homme-nomme-en-prose` ③. Les diagnostics (cause, commit, train, porteur) sont rendus à la coordination.

## Ce qui reste à faire dans ce couloir
1. **F8** (42) — pas commencé, c'est le seul item de registre encore ouvert.
2. **A18** — attendre l'arbitrage sur le double écrit (piège n°1) : fondre, ou retirer ma part.
3. Les **trois libellés en attente** d'`AKTIONEN-DEMANDES.md`, à poser avec leur émetteur.
4. Rien d'autre : aucun item du registre de ce couloir n'est en cours, tous les travaux sont poussés.

---

## FINAL 18:09Z — gel de la fenêtre VERLAUF (ordre « GEL VERLAUF » de M4, 18:03Z)

### Branches sur origin (vérifiées par `git ls-remote`, pas de mémoire)
| branche | sha | état |
|---|---|---|
| `m4/t42-f8-1114` | **24663adea6** | F8 ENTIER, 2 commits : 1dfd6993df = (B), 24663adea6 = (A). Base 42 @f3d59a446a. |
| `m4/t42-f4-1114` | a28635926c | F4 livré, enfant propre de la ligne v2 (base dd012644c6). |
| `m4/t41-p52-kunde-1114` | a58cdfcf43 | clause ⑧ kunde, CONFORME à ASM-41-42. |
| `m4/t41-p52-feld-1114` | ef40cd176c | P52 (2) variante (A). |
| `m4/t41-p52-akteur-1114` | 6532afa4a8 | P52 (1) + renommage du dossier de bancs. |
| `m4/t41-fileindex-1114` | d1edf3ef73 | tour de banc fileindex ②, au 41. |
| `m4/t40-aktionen-1114` | 72e6993fba | 4 libellés du 40, poussés au 40 par ASM (@d98b227071). |
| `m4/t40-verlauf-1114` | 8e4d5f40ea | **ne pas cascader** : sœur du gel, pas du candidat (piège n°3). |
| `m4/t41-verlauf-1114` | dff64463e1 | porte 2 commits à attribution interdite (piège n°2) : ni l'un ni l'autre n'est ancêtre d'un candidat. |

Dépôts sur le bus : REPRISE @fa88e850a0 · historique nettoyé @f864e32fc9 (997 messages) · lignes T40 @5dd0870c6e · demandes de libellés @80a99706b3.

### F8 — POINT D'ARRÊT EXACT
F8 n'est pas « en cours » : il est **livré en entier**, les deux moitiés, poussé.
- (B) @1dfd6993df : `src/lib/kaskadeFotoH3.js` (neuf) · `baustelleCascade.js` l.16 + l.3077 remplacées · `aktionen.js` l.115 remplacée (label `kaskade_foto_unlesbar`) · fiche `docs/schalter/planung-kaskade-foto-h3.md` · banc `src/__tests__/m4-t42-verlauf/f8-die-photo-sagt-was-sie-nicht-lesen-konnte.test.js`. Contrôlé par CTRL (18:11Z) : conforme.
- (A) @24663adea6, **jeton M4 tenu à la lettre** : `src/lib/backup.js` l.2266 et l.2267 REMPLACÉES, 2307 lignes avant et après, `BACKUP_VERSION` intact, l.2272 (2306 car., 3 autres fonctions) intacte, aucune signature changée, aucun interrupteur lu dans le fichier à jeton. Le garde est dans le couloir (`fotoOhneNotizWennAus`, baustelleCascade.js:3078).
- Interrupteur `planung:kaskade_foto_h3` **AUS**. Rien posé, rien allumé, rien déployé.
- Bancs : f8 7/7 · h3-module 208/208 · cascade+backup+hotfix+r35+szenario-100 123/123 · r26+werksreset (5 fichiers) 117/117 · k1676 8/9.
- Les deux fichiers modifiés gardent leur nombre de lignes exprès (3189 et 1486) : `src/diagnose/gate-sweep.json` cite `baustelleCascade.js` par numéro (:3033, :3077, :3078).

### CE QUI N'EST PAS FAIT, ET POURQUOI
**Le libellé `lohn_einstellung_gesetzt`.** CTRL a donné le GO à 18:11Z (un commit SÉPARÉ, 1 ligne remplacée, Wortlaut repris d'une source existante). Le « GEL VERLAUF » de M4 (« rien de neuf ») est arrivé dans le même paquet. **J'ai choisi le gel** : le commit n'est pas fait. Mesure à reprendre telle quelle : l'émetteur `src/modules/lohn/einstellungen/repository.js` est DANS le 42, le libellé manque à `aktionen.js`, donc **k1676 ② est rouge au 42 sans moi** ; une ligne remplacée dans `aktionen.js` le rend vert pour tout le train. La condition de CTRL (Wortlaut d'une source existante, sinon s'arrêter et le dire) n'a PAS été vérifiée : à faire avant de poser.

### PROCHAINE ÉTAPE POUR LE REPRENEUR
1. Relecture tierce de F8 par DIAG (src/lib + backup.js). Trois points nommés : (1) le message de l.2266 est-il identique au caractère près ? (2) un champ frère de `keys` est-il sans effet sur `backupPruefen`/`backupFormFehler` et sur le fichier téléchargé ? (3) `fotoMitNotiz` laisse-t-il le refus repartir intact et avale-t-il sa propre panne de journal ?
2. Le libellé de Lohn, au feu, avec la condition de Wortlaut ci-dessus.
3. La 42 a avancé (@30d8f7acd0, P48) : **pas de rebase**, ASM cherry-pickera.
4. Correction du registre TRAIN-42 l.44 (`sammleBackup` est dans backup.js l.751, pas dans baustelleCascade.js) : c'est M4 qui l'écrit, pas ce couloir.

### MESSAGES NON TRAITÉS
Aucun en attente de lecture. Un seul non EXÉCUTÉ : le GO de CTRL de 18:11Z sur le libellé de Lohn, gelé (ci-dessus).

### ATTENTES
Relecture tierce DIAG · vérification de (A) par CTRL · décision sur le libellé de Lohn · correction du registre par M4.

### Ce que le diagnostic ⑦ a laissé au train (hors de ce couloir)
`scripts/porte-rendu.mjs` ⑦ n'extrait les clés que par 5 motifs exigeant une chaîne EN DUR (l.294-300) : 109 sites de lecture neufs depuis le gel, **10** littéraux, **99** invisibles ; **13** clés client neuves hors de sa vue (toutes avec fiche à ce jour). Correction recommandée, la plus petite : si `schalterWort` est vrai et l'ensemble des clés VIDE, dire NE SAIT PAS au lieu de PASSE. Couloir PERF — ce couloir n'y a pas touché. Même angle mort dans `aktionen-balayage.js` (l.42) : un code émis en variable est compté MORT (il m'a mordu sur F8, corrigé en littéral).

PROPRE VERLAUF : couloir gelé à 18:09Z. Tout est poussé (origin = les sha du tableau ci-dessus), les deux arbres de travail sont propres, 0 attribution interdite (E64) sur mes commits du 42, aucun geste en cours, aucun item de registre de ce couloir ouvert sauf le libellé de Lohn décrit ci-dessus.

---

## ADDENDUM 18:14Z — verdict de la relecture tierce, et la condition qui reste à poser

DIAG a rendu (relayé par CTRL à 18:13Z) : **OUI sur (B)**, et **une condition sur (A)** —
« le banc doit verrouiller l'identité du refus ».

Je ne la pose pas : le GEL de M4 interdit un commit neuf, et M4 a confirmé la veille à 18:12Z.
Elle est donc écrite ici, prête à poser, pour que personne n'ait à la redériver.

### Ce que la condition demande, et pourquoi elle est juste
(A) touche la ligne même du refus (backup.js l.2266). Mes 7 clauses prouvent que la ligne de
Verlauf arrive, que rien n'est écrit et que le stand AUS est identique — mais **aucune ne
verrouille que le refus lui-même est resté LE MÊME**. Un jour où quelqu'un remplacerait
l'`Object.assign` par une erreur neuve (autre classe, autre texte), mes bancs resteraient verts
alors que les appelants qui lisent ce refus — écran, hotfix de cascade, bancs r26 — verraient
passer autre chose. DIAG a raison.

### L'assertion exacte à ajouter (banc f8-die-photo-sagt-was-sie-nicht-lesen-konnte.test.js)
Une clause ⑧, sans toucher au code de production :
1. jouer `cascadeQuiTombe()` **interrupteur AUS**, garder `{ nom: jete.constructor.name, msg: String(jete.message) }` ;
2. rejouer **interrupteur ALLUMÉ**, garder la même paire ;
3. `expect(apres).toEqual(avant)` — classe ET message identiques, caractère pour caractère :
   la ligne de Verlauf est la SEULE différence entre AUS et ALLUMÉ ;
4. `expect(jete.message).toBe("Löschen abgebrochen: Stand nicht vollständig lesbar (state:material)")`
   — le texte de R24-01 en littéral, pour qu'un changement de formulation soit vu ;
5. `expect(Object.keys(jete)).toEqual(["h3Unsicher"])` — (A) n'ajoute QUE ce champ ;
   `fotoMitNotiz` ne doit pas avoir posé `verweigert` ni rien d'autre sur l'erreur de passage.
Mutant qui doit la tuer : remplacer l'`Object.assign` de backup.js l.2266 par
`throw new Error("Stand nicht lesbar")` — la clause ⑧ doit partir au rouge.

### Deux précisions d'horloge et de canal, pour le repreneur
· Le GO de CTRL sur le libellé `lohn_einstellung_gesetzt` était parti **vers 18:04Z** ; le tampon
  « 18:11Z » de son message était une erreur d'heure de sa part. Rien ne change au fond : le gel
  primait, et **M4 a tranché à 18:12Z — c'est M6.VERLAUF qui posera ce libellé après REPRIS,
  avec la vérification du Wortlaut D'ABORD** (chercher la formulation dans l'écran ou le
  repository de Lohn ; s'il n'y en a pas, s'arrêter et le dire, condition de CTRL).
· La boîte du bus pour le nouveau contrôle est `inbox/M6.ctrl`, écrite par
  `node outils/bus.mjs ecrire --a M6.ctrl` (`init` crée d'abord ./.bus ; `BUS_DIR` déplace ce
  dossier hors du dépôt). Ma ligne PROPRE y a été relayée par CTRL.

### État à cette minute, inchangé
F8 entier et poussé (`m4/t42-f8-1114` @24663adea6), interrupteur `planung:kaskade_foto_h3` AUS,
tout poussé, les deux arbres de travail propres, aucun geste en cours.
**Deux gestes en attente, tous deux écrits ci-dessus : le libellé de Lohn, et la clause ⑧ de DIAG.**
