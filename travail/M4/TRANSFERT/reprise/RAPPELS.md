# REPRISE · fenêtre RAPPELS (couloir C-KOMM + L4/L5/L6 + items P100/P101/P106/P108/P123/B17/P28)

Écrit le 14.11.2026, 17:2xZ, sur ordre de M4 (transfert du couloir vers le coordinateur M6).
**Construit à partir des lignes du registre** `travail/M4/plan/registre/TRAIN-40|41|42.txt`
(numéro de ligne cité pour chacun), pas de mémoire. Aucun nom de personne, aucun secret,
aucune donnée de paie.

Le couloir : `src/modules/todo/*`, `src/modules/koordination/components/KoordinationWaechter.jsx`,
`supabase/functions/push-dispatch`, et **tout C-KOMM** (chat, dispoteam/komm, notifications),
repris de M3.

---

## 1. LES ITEMS, UN PAR LIGNE DU REGISTRE

Forme : **item · train · état @sha · prochaine étape · rouges connus**

### TRAIN-40

**P2 L6** — *« Push serveur : le lien profond encode l'id (+ & #) »* (TRAIN-40.txt:33, porteur RAPPELS, pas de clé)
· train 40 (« déployer l'Edge ») · **état : banc posé** `m4/t41-rappels-1114@dbf080c5ef`
(`src/__tests__/rappels-1114/l6-push-dispatch-tieflink-encode.test.js`, vert)
· prochaine étape : le **déploiement de l'Edge `push-dispatch`** n'est pas fait et n'est pas de
mon ressort (je ne pose ni ne déploie rien) — à faire valider par M4 avec la session de déploiement
· rouges : aucun.

**P3 P28** — *« lot j : le rappel WhatsApp nomme la section PARAMETER (et non ZUGRIFF) »* (TRAIN-40.txt:44)
· train 40 · **état : FINI, vert** · le banc est
`src/__tests__/rappels-1114/p28-texte-param-und-tag.test.js`, et la ligne d'`App.jsx` (fichier à
JETON) a été **déposée** dans `travail/M4/lignes/T40/P28.txt` puis posée par le porteur
· prochaine étape : aucune · rouges : **plus aucun** — mesuré vert sur le 42 `@62841b3bc4`
(il était rouge tant que la ligne n'était pas posée ; ce rouge est levé et n'est plus déclaré).

### TRAIN-41

**P2 L4** — *« Rappel d'échéance des tâches envoyé tout seul une fois par jour »* (TRAIN-41.txt:66, porteur RAPPELS)
· train 41 · **état : FINI, vert** `m4/t41-rappels-1114@dbf080c5ef`
· règle : `src/modules/todo/erinnerungsWaechter.js` ; appelant :
`src/modules/koordination/components/KoordinationWaechter.jsx` ; banc
`src/__tests__/rappels-1114/l4-g27-fristerinnerung-genau-einmal.test.js` (**23 verts**, voir §4)
· **interrupteur `todo:frist_erinnerung`, AUS** — fiche `docs/schalter/` ; le banc joue les deux états
· prochaine étape : rien ; l'allumage est une décision de déploiement · rouges : aucun.

**P3 P49** — *« Cloche Schicht sans cible : seulement Im Plan öffnen »* (TRAIN-41.txt:79, C-KOMM)
· train 41 · **état : FINI, vert**, dans le 41 (commit d'assemblage `60cd4d69f2`)
· banc `src/__tests__/rappels-1114/p49-schichtglocke-ohne-ziel.test.js`
· **PIÈGE** : mon resserrement de P49 a cassé `src/__tests__/szenario.27b-P13-transversal.test.js:173`
(TypeError sur `prim`). Réparé en donnant au décor le `ziel` que l'unique producteur écrit toujours
(`ereignisse.js:455-465` écrit `ziel: { tab: "plan", ...ziel }` ; la graine `repository.js:153` de même).
Les deux assertions ont été gardées · rouges : aucun.

**P3 P72** — *« Notifications : un objet sans destinataire est refusé (envoi seul) ou écarté (lot) »* (TRAIN-41.txt:102, C-KOMM)
· train 41 · **état : FINI**, règle dans le 41 (`60cd4d69f2`) :
`src/modules/notifications/repository.js#nichtAvisMotif`, appelée dans `sende` (l. ~2122) et dans
`sendeAlle` (l. 2177, **un refus dans le lot refuse le lot** — décision du propriétaire QCM 30.10.2026 :
une cloche passée sous silence serait pire)
· bancs `p72-d1-20-avis-sans-destinataire.test.js` (5) et `p72-d1-24-un-non-avis-ne-s-ecrit-pas.test.js` (118 lignes)
· **la clause ④ de d1-20 a été REPOINTÉE** (voir §5) : `m4/t41-p72-d1-20-refus@3bb7a3ff68`
· rouges : aucun sur le 42 `@62841b3bc4` ; **voir §5 pour les 6 rouges de `m4-rejeu-des-presumes`, qui
viennent de cette règle sans être un défaut de cette règle.**

**P3 P47 / P50 / P62** — (TRAIN-41.txt:77, 80, 92) · porteurs **C-PLAN** et **C-MA**, pas moi.
Je n'en portais que des **parts**, livrées dans `src/__tests__/rappels-1114/parts-p47-p50-p62.test.js`
(vert sur le 42) · prochaine étape : le reste est au porteur du couloir nommé dans le registre.

### TRAIN-42

**P2 B17** — *« abwesend montré aussi pour les congés, pour qu'on ne devine plus la maladie »* (TRAIN-42.txt:37)
· train 42 · **état : FINI, vert** `m4/t41-rappels-1114@dbf080c5ef`
· règle `src/modules/dispoteam/komm/kommRubriken.js#antragZeile` + `KommRubriken.jsx` ;
banc `b17-abwesenheit-maske.test.js` (13)
· **interrupteur `komm:abwesenheit_maske`, AUS**, fiche `docs/schalter/komm-abwesenheit-maske.md`
· **à savoir** : le masque ne couvre PAS `krank` — un arrêt maladie reste nommé à qui a le droit de le
voir ; c'est le congé qui devient « Abwesenheit » pour les autres. La raison est écrite dans la fiche
· rouges : aucun.

**P2 L5** — *« Vérifier en prod le cron team-anforderung-auto-erinnern (*/15) ; m-R1 Letzte Erinnerung d'emblée après 3 jours »* (TRAIN-42.txt:56, porteur RAPPELS)
· train 42 · **état : NON FAIT, et il ne peut pas l'être depuis cette fenêtre.**
La vérification demande de **lire la prod**, ce qui m'est interdit (je n'ouvre ni staging ni prod).
· prochaine étape : M4 doit confier la lecture prod à une session qui l'a ; la part m-R1 est dans la
ligne P100 ci-dessous · rouges : aucun (rien n'a été écrit).

**P3 P100** — *« Cloches : la pastille d'un Bereich ouvre l'onglet qui porte le compte (G4) ; Letzte Erinnerung d'emblée après 3 jours (m-R1) ; rappel refusé si le nom désigne deux personnes (m-S3b) ; No… »* (TRAIN-42.txt:68, C-KOMM — **ligne tronquée dans le registre**, à relire en entier avant de conclure)
· train 42 · **état : trois parts FINIES**, sur `m4/t42-rappels-1114@6ee7990687` :
  - **G4** (`9709deca16` puis `504e80b9ae`) — `src/modules/gemeinsam/modulBereiche.js` +
    `ModulBereiche.jsx`. **Forme (b) décidée par M4 (13:54Z) :**
    `zahlReiter = { [bereichId]: [ { seg, n }, … ] }`, liste **ORDONNÉE** ; la pastille = la **somme**
    des `n` ; le clic ouvre le **premier seg de la liste** qui a `n > 0`.
    Puis **correction M4 (14:20Z)** : la somme **ne compte pas** un onglet caché (`da`) — un chiffre
    qu'on ne peut pas atteindre mentirait. Banc `p100-g4-pastille-ouvre-l-onglet.test.js` (**26**).
    **Interrupteur `ui:bereich_pastille_ziel`, AUS**, fiche
    `docs/schalter/ui-bereich-pastille-ziel.md`. **Appel complet pour les appelants :**
    `bereichZahl(bereiche, b.id, zahlen, zahlReiter, da)`.
    → **prochaine étape : les APPELANTS sont à M5** (Material C7, Fahrgemeinschaft C6b), sous la MÊME
    clé. Mesuré : **aucun des sept appelants ne passe `zahlReiter` aujourd'hui**
    (`FahrgemeinschaftBereich:288`, `MaterialVerfolgung:830`, `MaterialModulKopf:45`,
    `UnterkunftBereich:290`, `KraftstoffLeitstand:106`, `ProjekteBereich:432`,
    `MitteilungenZentrale:188`) → sous EIN **rien ne change** tant qu'ils n'ont pas donné leur liste :
    allumer la clé d'avance est inoffensif.
  - **b3-2** (notfall avant Stichtag) — `src/modules/notifications/stichtag.js` + `logic.js#aktionenFuer`,
    banc `p100-b3-2-notfall-avant-stichtag.test.js` (14), **interrupteur
    `glocke:stichtag_accuse_knopf` AUS**, fiche `docs/schalter/glocke-stichtag-accuse-knopf.md`.
  - **m-S3b** (homonymes) — `src/modules/notifications/logic.js#empfaengerMaAdresse`, banc
    `p100-m-s3b-homonymes.test.js` (**16**), **interrupteur `glocke:erinnerung_homonym_refus` AUS**,
    fiche `docs/schalter/glocke-erinnerung-homonym-refus.md`.
    **Les 3 lignes d'`App.jsx` (fichier à JETON) ont été déposées** dans
    `travail/M4/lignes/T42/P100-mS3b.txt` (l. 408 import, l. 5977, l. 6171) **et sont POSÉES** au 42.
    Le témoin ⑤ du banc a donc été **retourné** (`6ee7990687`) : il dit maintenant que les deux
    fabriques passent par la règle, que l'ancienne adresse par `find` a disparu, et que `maByName`
    n'a PAS été retiré d'`App.jsx`.
    **PIÈGE À NE PAS REFAIRE** : la localisation d'origine disait `lohn.js:1093`. **C'est faux.**
    Mesuré : `maByName` (`src/lib/lohn.js:1099`) **doit rester tel quel** — trois appelants en
    dépendent, dont **deux portes d'argent** (`src/lib/lohn.js:246`, le matricule de la ligne de paie,
    et `src/modules/lohn/logic.js:179`, `zuschlaegeErlaubt`). La faire refuser casserait la paie pour
    corriger une cloche. Le défaut était dans les deux fabriques d'`empfaengerFuer` d'`App.jsx`.
  - **mn8** — banc `p100-mn8-erinnerung-par-la-presence.test.js` (11), **joué VERT sur la référence de
    prod `86cba9abef`** dans un arbre détaché, ce qui était la condition posée par M4 pour la
    forme (b). **Limite nommée, clause ⑤** : une Erinnerung posée AVANT le 29.10 sur une entrée
    étrangère reste et ne peut pas être retirée — c'est une question de **DONNÉES**, inscrite dans
    TROUS ; M4 a dit qu'il la lirait lui-même en prod après la pose du gel. **Rien à coder.**
· rouges connus pour P100 : **aucun** sur le 42.
· **prochaine étape P100** : relire la ligne 68 du registre EN ENTIER (elle est tronquée après « ; No »)
pour voir s'il reste une part non traitée.

**P3 P101** — *« Team Alle Mitarbeiter : retrait d'un message abusif par la direction ; limite de débit ; id préfixé par l'id serveur »* (TRAIN-42.txt:69, C-KOMM)
· train 42 · **état : deux parts FINIES** sur `m4/t42-rappels-1114` :
  - **part 1, le retrait par la direction** (`008cd24a8b` + correctif `c4644e01ec`).
    Serveur : migration **`20261113433745_p101_alle_entfernen_leitung.sql`** déjà posée (A.mig, v2 aux
    quatre yeux) — rpc `team_alle_entfernen(p_id text, p_grund text default null) → boolean` ;
    **42501** si l'interrupteur est AUS ou sans le droit ; **22023** si le motif dépasse 500 signes
    après `btrim`. L'UPDATE pose `zurueckgezogen_am`, `entfernt_von`, `entfernt_am` et écrit
    `team.alle.entfernt` au journal. **Le texte reste en base : c'est un masquage marqué, JAMAIS un
    DELETE.** Client : `src/modules/chat/alleEntfernen.js` (règle pure),
    `src/modules/chat/teamRechte.js#teamServer.alleEntfernen` (la porte, **qui garde `e.code`** — sans
    lui, 42501 et 22023 se confondraient avec une panne de réseau),
    `src/modules/dispoteam/komm/kommTeile.jsx#LeitungEntfernen`, et six retouches de
    `KommTeam.jsx`. Banc `p101-part1-alle-entfernen-leitung.test.js` (**25**).
    **Interrupteur `chat:alle_entfernen_leitung`, AUS**, fiche
    `docs/schalter/chat-alle-entfernen-leitung.md`.
    **DANS LA FICHE, À NE PAS OUBLIER** : au rollback, **ne pas supprimer** les deux colonnes
    `entfernt_von` / `entfernt_am` — elles portent la trace des retraits déjà faits.
    **PIÈGE, ma faute, corrigée** : mon premier jet écrivait `const STANDARD = ["master","chefin"]`.
    `rollen-inventar-wache` l'a nommé à la ligne. Le standard de ce droit **vit déjà au catalogue**
    (`src/lib/rechteKatalog.js:85-87`, `sonder.vollzugriff`) et `standardRollen()` le rend : on appelle
    donc **`hatRecht(recht, profil)` à DEUX arguments**, sans repli écrit. La clause ⑧ du banc est le
    témoin qui empêche la faute de revenir, et elle n'écrit aucun nom (elle prend l'inventaire à la
    maison, `ROLLE_ZU_DROLE`).
  - **A21, l'id préfixé** — `src/modules/chat/gruppen.js#neueGruppenNachrichtId`, banc
    `p101-a21-client-id-prefixee.test.js` (12), **interrupteur `chat:teamchat_id_drossel` AUS**, fiche
    `docs/schalter/chat-teamchat-id-drossel.md`.
· **CORRECTION de cette fiche, 14.11 17:5xZ — ma ligne précédente était imprécise.** J'avais écrit
que la « limite de débit » n'était pas faite et restait à reprendre. Mesuré depuis :
**elle n'est pas à moi.** `DECISIONS-PROPRIETAIRE.md:116` (M4, 12:12Z, E75) tranche : « Parts 2-3 =
P2 A21 (serveur A.mig 433740) ; client gruppen.js par RAPPELS ». Et le code le dit déjà à la ligne :
`src/modules/chat/gruppen.js:48-49` — « LA LIMITE DE DÉBIT N'EST PAS ICI : elle est entière au
serveur (edge_drossel_zaehlen). Le client ne la devine ni ne la compte. » La fonction serveur existe
(`supabase/migrations/20261104031000_audit_g6_edge_drossel.sql:41`) ; aucune migration de ce dépôt
ne la branche sur `team_gruppen_nachrichten` (grep croisé : aucun fichier ne porte les deux mots),
donc la migration 433740 **reste à poser par A.mig via M4** — jamais par moi.
· **état P101 : la part CLIENT est COMPLÈTE** (part 1 + l'id préfixé). **Prochaine étape : aucune pour
moi** ; suivre A.mig pour 433740.
· rouges : aucun.

**P3 P106** — *« Tâches MA : cartes Rückgabe / Nachweise ; phrase Sakra-Kanal (GF, Admin, Teamleitung écrivent aussi) »* (TRAIN-42.txt:74, C-KOMM)
· train 42 · **état : FAIT** (14.11, 18:23Z) — `m4/t42-p106-1114@e37822eac1`, base 42 `434a242c5a`, E64 = 0.
· **UNE clé AUS pour tout l'item** (arbitrage CTRL 18:01Z) : `chat:ma_todo_rueckgabe_nachweise_sakra`,
déclarée dans `src/modules/chat/maKanaele/p106Schalter.js` (`P106_SCHALTER` + littéral + `p106An`).
AUS = l'écran d'aujourd'hui, octet pour octet. Clé CLIENT → pas dans ETAT-CIBLE.json.
Fiche : `docs/schalter/chat-ma-todo-rueckgabe-nachweise-sakra.md`.
· les trois parts : ① la phrase nomme les quatre membres permanents, **mot pour mot depuis
PLAN-V2.md l.68** ; ② un `dokument_anfordern` reçoit un bouton vers Profil (cible déjà tranchée,
`anforderungen/fuerDichAnsicht.js:40`, « TRANCHÉ D1 »), **abteilung « einsatzleitung » inchangée** ;
③ les cartes Rückgabe reprennent la lecture qui existe (la date est posée sur la SORTIE, et
`maB3/MaterialMa.jsx:57-59` la lit déjà ainsi).
· banc : `src/__tests__/rappels-1114/p106-cartes-rueckgabe-nachweise-et-la-phrase.test.jsx`,
15 clauses, les trois parts dans LES DEUX états, 15/15. Il MORD (3 points d'effet retirés pour
l'essai → 4 rouges, puis restauré). Voisins : 114 fichiers, 847 verts, 2 rouges PRÉEXISTANTS
(rejoués rouges à l'identique sur la tête 42 non touchée 62841b3bc4). Les 2 bancs k5 restent verts.
· **PIÈGES À RETENIR** : (a) la part ③ ne montrera RIEN tant que la Materialwirtschaft ne pose pas
de date — `rueckgabeBis` est optionnel sur la sortie et **rien ne l'écrit aujourd'hui**
(`material/maKartenPuces.js:3-4`, « côté Dispo / Material-Manager en pause ») ; ne pas lire
« 0 carte » comme une panne. (b) l'id de la carte Rückgabe est un CHOIX de cette fenêtre :
`<artikelId>|<baustelle>`, la clef interne de la position (`material/logic.js:2869`), parce que la
position n'a pas d'id. (c) `MaTodoKarten` l.63 faisait `l.offen.map(anforderungKarte)` : avec un 2e
paramètre d'options, `map` passait l'INDEX — l'état est désormais passé explicitement.
· prochaine étape : aucune · rouges : aucun qui soit à moi.

**P3 P71** — *« Notifications : faecherBasis ne replie le profil qu'après le préfixe ;
aufgabe:<id>:<rôle>:status plus fusionné entre rôles »* (TRAIN-41.txt:101, PLAN-3 l.96, C-KOMM)
· train 41 · **état : FAIT** (14.11, 17:53Z) — `m4/t41-p71-faecher-1114@98e71b16d2`, base `de9ab99c9b`,
E64 = 0. Signalé ABSENT du candidat par M4 à 17:45Z ; contrôlé CONFORME par CTRL à 17:56Z et donné
à ASM-41-42 (il ira au 42 par la cascade, pas en double).
· les deux lignes posées sont **identiques à l'écriture de M2** (`m2/train33-candidat-1111
@5bef8e723a`), vérifié par `diff`. Le profil « au milieu » ne compte que JUSTE après le préfixe.
· banc neuf `src/__tests__/rappels-1114/p71-faecher-le-profil-ne-se-replie-qu-apres-le-prefixe.test.js`,
écrit ROUGE d'abord (une seule ligne là où il en fallait deux), 5/5 ; voisins : 85 fichiers, 696 verts.
· prochaine étape : aucune · rouges : aucun.

**P3 P108** — *« À PROUVER par le contenu : hotfix sakra-team, hotfix plan-update, cloche Team côté client (C7 du 38, dtZielFaden) »* (TRAIN-42.txt:76, C-KOMM)
· train 42 · **état : FINI** — banc `src/__tests__/rappels-1114/p108-preuve-par-le-contenu.test.js`.
Les trois « À PROUVER » sont levés : les deux hotfix (`8fb128851d`, `05751add35`) sont **ancêtres de la
référence de prod** (`git merge-base --is-ancestor`), et `dtZielFaden` est identique entre le gel et la
prod. **Ce banc ne peut rien dire d'un déploiement** : il lit le contenu du dépôt, et il le dit lui-même
· prochaine étape : aucune · rouges : aucun.

**P3 P123** — *« Team/Chat : l'e-mail sert encore de nom (App.jsx l.2962 wer, invitations) »* (TRAIN-42.txt:78, **« jeton seul »**)
· train 42 · **état : RIEN POUR MOI.** Cherché hors `App.jsx` : rien trouvé. La ligne est marquée
« jeton seul » au registre, et les lignes d'`App.jsx` sont portées par DATENCENTER (B10)
· prochaine étape : suivre DATENCENTER · rouges : aucun.

---

## 1 bis. LA PORTE DU RENDU REFUSE ② — À RÉGLER AVANT L'ASSEMBLAGE (14.11, 18:20Z)

Jouée par cette fenêtre : `node scripts/porte-rendu.mjs --base de9ab99c9b --couloir RAPPELS --ohne-build`
sur `m4/t41-sandkasten-1114`. Ce qu'elle a dit avant d'être arrêtée :
① la base est un ancêtre : **PASSE** · ③ aucun jeton, aucune migration : **PASSE** ·
② **les fichiers touchés sont dans le couloir : REFUS** · ④ NE SAIT PAS (`--ohne-build`) ·
⑤ « 1311 banc(s) sous le piège ». **Arrêtée là** : ② refusait déjà donc le verdict était écrit, et
elle tenait le seul vitest plus de 30 min. ⑤⑥⑦⑧⑨⑩ **n'ont pas été jugés** — à rejouer par ASM.

**La cause est une carte, pas un rendu.** `scripts/porte-rendu.couloirs.json` ne donne à RAPPELS que
trois zones — `src/modules/todo/**`, `src/**/koordination/components/KoordinationWaechter.jsx`,
`supabase/functions/push-dispatch/**` — et **la carte ne connaît AUCUN couloir C-KOMM** (couloirs
listés : A11Y-TUTO, AUTH, BANCS, DATENCENTER, DIAG, DROITS-LIB, FEHLER, HORS-LIGNE, LIGNES, PERF,
RAPPELS, SOCLE-RESEAU, SQL, VERLAUF). Or C-KOMM a été remis à cette fenêtre par M3 et tous les items
du 42 y vivent. Fichiers hors zones, mesurés : `src/modules/notifications/logic.js`,
`src/modules/notifications/repository.js`, et pour P106 `src/modules/chat/maKanaele/**`.
**De plus** `porte-rendu.mjs:201` compte un banc MODIFIÉ (non créé) comme « fremd » sans
`--gel <ref>` : cela touche `sim5-postfach-profile.test.js`, `lauf500.familie12`, `lauf500.familie20`.

Trois sorties, **décision du coordinateur, pas de cette fenêtre** : (a) la carte gagne une entrée
C-KOMM, ou RAPPELS gagne `src/modules/notifications/**` et `src/modules/chat/**` — c'est le fichier
d'un autre, rien n'y a été touché ; (b) ASM joue avec `--ausnahme … --wegen …` et `--gel` ;
(c) un autre couloir est passé en argument.

## 2. CE QUI N'EST PAS DANS LE REGISTRE ET QUI ATTEND

**ajout41 — la carte « N ungelesen » de MA Heute** (`src/modules/ma-design/MaHeute.jsx` l.411/427).
Banc de **MESURE SEULE** livré : `src/__tests__/rappels-1114/ajout41-neu-in-team-un-chiffre-sans-entree.test.js`
(11 verts). Il prouve par cinq chemins que la carte peut dire « N ungelesen » **et** « Noch keine
Nachrichten. », parce que `neuInTeamDaten.js` construit `ungelesen = teamUngelesenSumme(...)` **sans
filtre** et `eintraege = neuInTeamGemischt(...)` **avec six filtres** (dernier message seulement, max 3).
**Décision M4 (13:55Z) : c'est K-CHAT-2, HORS TRAIN, il reste sur la branche.** Forme (c), porteur moi,
**après le train 43**. **N'écrire RIEN dans ces fichiers sans le feu du coordinateur.**

**nav37 — 7 bancs navigateur.** La cause annoncée (« chat/repository.js importe en statique
`paletteLaden`, qui tire `seedPalette.js` et son await de haut de module ») est **inexacte dans son
remède**, et c'est mesuré par trois commandes :
1. `esbuild --bundle --format=iife src/modules/chat/repository.js` **sans** define → EXIT 1,
   « Top-level await is currently not supported with the "iife" output format », à
   **`src/modules/ma-design/seedPalette.js:95`** (et non dans un seedPalette de maTeamB1) ;
2. la **même** commande **avec** `--define:import.meta.env.DEV=false` → **EXIT 0** ;
3. `paletteLaden.js` **seul**, en IIFE, sans define → EXIT 1, même message — **son import est DÉJÀ
   dynamique** ; l'IIFE ne sait pas découper, il inline le morceau, donc l'await revient.
→ **Rendre l'import dynamique ne corrige RIEN.** Le remède est un `define: { "import.meta.env.DEV": false }`
dans l'étape d'empaquetage des bancs navigateur — un seul réglage, sept bancs. Toucher
`ma-design/seedPalette.js` casserait la promesse que `seedPalette()` reste synchrone pour `demoData()`
(écrite dans son commentaire). **Décision chez M4, rien écrit.**

---

## 3. MES TRANCHES DE BANCS lauf4 — SUR QUEL SHA, ET LE RÉSULTAT

Périmètre arrêté par le contrôleur (option ② : mon couloir + les bancs partagés, **pas** les
**8133** fichiers de la suite entière — mesuré par `npx vitest list --filesOnly` ; une suite entière ne
tient pas dans une fenêtre, la tentative a été tuée par l'hôte à sa limite maximale).

**Base de toutes les tranches : le 42 `@62841b3bc4`** (« t42 cascade · ASM-41-42 »).

**(a) Mon couloir — 26 fichiers** (`src/__tests__/rappels-1114/` ×15, `src/__tests__/rappels-push/` ×7,
`m2-s-edge/push-dispatch.test.js`, `m2-s-edge/push-dispatch-archiv-pglite.test.js`,
`lauf4/liens.test.js`, `lauf4/liens-format.test.js`) :
```
Test Files  1 failed | 25 passed (26)
Tests       5 failed | 299 passed (304)
```
Le seul fichier rouge est **`liens.test.js`**, et ses 5 rouges sont les **attendus** (les artefacts
régénérés vivent sur la branche du gel, pas sur le 42) ; le contrôleur ne les compte pas.
→ **Hors attendus : 25/25 fichiers, 299/299 essais. Aucun rouge de mon couloir.**

**(b) `src/__tests__/lauf4` — 241 fichiers, en deux moitiés** (une fenêtre ne les prend pas d'un coup) :
```
moitié 1 (120 fichiers)  Test Files  5 failed | 115 passed (120)   Tests  8 failed | 1340 passed | 2 skipped (1350)
moitié 2 (121 fichiers)  Test Files 15 failed | 106 passed (121)   Tests 30 failed |  971 passed | 3 skipped (1004)
```
**Les 38 rouges, classés contre la référence de prod `86cba9abef` — EN QUATRE TAS :**
1. **attendus, non comptés** (8) : `liens.test.js` (5) + `kontrollen.test.js` (3) ;
2. **préexistants en prod** (2) : `sceaux-morts-aucun-de-plus` → « ② AUCUN SCEAU MORT DE PLUS que les
   vingt-et-un connus » ; `leser-anker-poser` → « ⑬ l'artefact sur disque est au niveau de son
   générateur ». **Même fichier ET même clause en prod**, donc du fond ;
3. **4 fichiers du GEL 39** (4 rouges) : verts en prod, **déjà rouges sur le gel final `db9e585574`** —
   `ecran-leseplan`, `leser-anker-uebertragen`, `profil-tage`, `joubar` ;
4. **12 fichiers apparus dans la LIGNE DU 41** (24 rouges) : verts en prod **et** verts au gel final,
   rouges au 42 — `m4-rejeu-des-presumes` (6), `rueckweg-im-passage` (3), `invariant-refus-motif-plein` (2),
   `kontrollen-motif` (2), `heritage`, `lesung-portes`, `gs0-d2-l-homme-nomme-en-prose…`,
   `konversion-1-7`, + les 4 de la moitié 1 qui n'étaient pas déjà rouges au gel.
   **Datation par commande** (mêmes fichiers, cinq arbres) : prod 0 rouge → gel 39 avant kontrollen
   `48b0970094` 6 rouges → **gel 39 après kontrollen `db9e585574` 1 rouge** → 41 avant recascade
   `f5001e8a38` 7 → recascade `501f877d28` 8 → 42 `62841b3bc4` 8.
   Intervalle fautif : **`db9e585574..62841b3bc4`** (170 commits, dont **deux seulement** touchent le
   drehbuch ou `kontrollen.mjs` : `dff8750d38` et `72db9cb3be`). **La bisection est partie chez DIAG**
   (son couloir), sur recommandation du contrôleur.
→ **Aucun rouge de mon couloir dans (b).**

**`banc-spielen.test.js`** : **VERT sur le 42 `@62841b3bc4` (165/165)**. Rouge sur ma branche et
**déjà sur ma base `12deb99783` avant tous mes commits du jour** — donc aucun de mes commits.
Message : `expected [] to deeply equal [ Array(1) ]`, reçu `[]`. Clos par le contrôleur : le témoin a été
retourné au 41 par DIAG (`f26c0df5f2`).

---

## 4. ladewache (A11Y) — l'inventaire épinglé des écouteurs de pointeur

Branche **`m4/t41-ladewache-1114@0d2d9ee324`** (2 commits : l'acte, puis la prose).
Le banc `src/__tests__/v10.ladewache-echter-geste.test.js` ⑦ épingle la liste des fichiers de `src/`
qui posent un écouteur de pointeur. Mon correctif **FEHLER 14** en a ajouté un quatorzième
(`src/modules/todo/erinnerungsWaechter.js`, `pointerdown` en capture sur `document`) et l'inventaire a
rougi : `expected { …(14) } to deeply equal { …(13) }`.

**L'écouteur est voulu** (la tour écrivait AU MONTAGE — cloche, `state:aufgabenerinnerung`, journal —
avant que personne n'ait rien fait ; même motif que `lib/geo.js`, déjà dans la liste) **et borné, mesuré
et non supposé** : les clauses qui existaient tournaient **sans `document`** (les gardes
`typeof document !== "undefined"` sautent), donc le côté écouteur n'avait jamais été joué. **Huit clauses
neuves** (`l4-g27-…`, 15 → **23 verts**) avec un faux `document` qui dédoublonne comme le DOM :
capture, pose UNE fois, **pas de fuite**, retrait à la première geste, geste refusée sans effet,
**fond neutre** (ni `preventDefault`, ni `stopPropagation`, ni `stopImmediatePropagation`), et hors
navigateur.

**La subtilité à ne pas « corriger » par erreur** : quand le dernier abonné part AVANT toute geste, les
deux écouteurs **RESTENT**. C'est **voulu** — une geste de cet intervalle doit compter pour la page.
Un nouvel abonné rappelle `addEventListener` avec **la MÊME fonction et la même capture**, que le DOM
ignore : au pire un couple, jamais deux. **Ne pas retirer les écouteurs quand le set se vide**, cela
ferait manquer une geste à un abonné ultérieur.

**Signalé, pas touché** : le faux `document` a révélé un `visibilitychange` (sans capture) posé par
**`src/lib/storage.js:3300`** au chargement, qui arrive là parce que `todo/repository.js` tire
`storage.js`. Hors inventaire ⑦ (pas un geste de pointeur) ; sans le nommer, mes clauses auraient
compté un écouteur qui n'est pas le mien. Noté « pour mémoire » par le contrôleur, pas de porteur.

Résultat : `v10.ladewache-echter-geste.test.js` **21/21** · `l4-g27-…` **23/23** · **aucun fichier d'app touché**.

---

## 5. A2 — « Meldung ohne Empfänger » : UNE SEULE CAUSE, ET CE N'EST PAS LA RÈGLE

### 5.1 La clause ④ de `p72-d1-20`, repointée
`m4/t41-p72-d1-20-refus@3bb7a3ff68` (**un seul fichier de banc**, aucun fichier d'app).
J'exigeais que le refus **MORDE pendant le jour joué** (`refus.length > 0`). **Mesuré sur quatre têtes
plus la prod : rouge partout, le même message partout** — et le banc **n'a jamais été vert** depuis sa
naissance au 41 (`git ls-tree` : absent du gel 39 et du 40, présent au 41 et au 42). Ce n'était la
régression d'aucun train : **une clause que j'ai écrite fausse.**
**Pourquoi** : le défaut est corrigé **deux fois**, et la première est **en AMONT** —
`scripts/v10/lauf4/banc/aufrufer.mjs:3516-3517` porte un adaptateur (`avisTor`) qui **déballe
l'enveloppe** avant l'appel. Plus rien de mal formé n'atteint `nichtAvisMotif`, et la garde aval n'a plus
rien à refuser, **à raison**. Cet adaptateur est présent **au gel 39 ET en prod** (`grep -c` = 2 des deux côtés).
**Le remède** : le banc **présente lui-même** un non-avis à la porte et exige le refus avec son motif
(cinq formes, dont **l'enveloppe d'appel mot pour mot**, plus un **lot** qui en contient un seul et se
refuse en entier), **et** qu'elle n'y réponde **pas en aveugle** (trois motifs distincts, sinon une porte
qui refuse tout passerait). **Les trois autres assertions de ④ sont mot pour mot celles d'avant.**
Mutants joués puis défaits : (A) la porte ne refuse plus rien → rouge, « promise resolved … instead of
rejecting » ; (B) la porte refuse tout → rouge aussi, **mais par le `beforeAll`**, pas par mes
assertions de spécificité — dit comme tel, je ne le revendique pas. Arbre propre : **5/5**.

### 5.2 Les 6 rouges de `m4-rejeu-des-presumes` — DIAGNOSTIC COMPLET, AUCUNE LIGNE ÉCRITE
Reproduit : `Tests 6 failed | 12 passed (18)`. **La pile ne pointe aucun geste** :
```
Error: Meldung ohne Empfänger: nichts wird geschrieben.
 ❯ Object.sendeAlle      src/modules/notifications/repository.js:2177
 ❯ Object.raus.<computed> src/lib/torwache.js:139
 ❯ zustandSetzen         scripts/v10/lauf4/banc/sandkasten.mjs:198
 ❯ tagSpielen            scripts/v10/lauf4/banc/spieler.mjs:493
```
`sandkasten.mjs:198` **repose un monde enregistré en le faisant passer par la porte d'ÉMISSION**
(`sendeAlle(kopie(z.meldungen))`). **Une remise en place n'est pas une émission.**

**Et le monde enregistré porte UN cadavre, le même partout** : id `nx-1796467320000-912zzf`,
`created_at 2026-12-05T10:42:00.000Z`, `prioritaet "info"`, champs
`akteur, basis, clientRequestId, created_at, drole, id, prioritaet, rolle, schreibRechte`,
`basis = { art:"rest", tabelle:"app_state", methode:"PATCH", filter:{key:"state:notifv2"} }`,
`clientRequestId = "lauf4:2026-12-05|k10-mitarbeiter-refus-profil-notificationsrepository-sende#deckung"`.
(Le champ `akteur` porte un nom de personne : **non recopié ici**.)
**Aucun `an`, et aucun `n` imbriqué** — d'où un motif sans la phrase de l'enveloppe. Ce n'est pas un
avis : c'est le **descripteur `basis` d'un geste**, fusionné au contexte d'acteur, écrit comme une cloche
sous un id **fabriqué**. C'est exactement ce que `p72-d1-20` avait compté sans le nommer
(« 4 041 des 4 052 cris venaient d'une seule entrée de cette sorte, réémise à chaque bac à sable »).

**Cause par jour — identique pour les six, c'est le monde de DÉPART qui la porte :**
```
2026-12-06  ← monde 2026-12-05 : cadavre présent
2026-12-11  ← monde 2026-12-10 : cadavre présent
2026-12-14  ← monde 2026-12-13 : cadavre présent
2026-12-15  ← monde 2026-12-14 : cadavre présent
2027-01-06  ← monde 2027-01-04 : cadavre présent
master|t8-9-monat-schliessen|2026-11#v3  ← chaîne du 2026-12-06, même monde 2026-12-05
```
Sur les **29** instantanés : **propres du 2026-11-25 au 2026-12-04, porteurs du 2026-12-05 au
2027-01-07 — 19 fichiers.** Le cadavre naît le jour où le geste de couverture a tourné et ne part plus.

**Le geste est SAIN** : `docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/2026-12-05.deckung.json`,
`k10-mitarbeiter-refus-profil…#deckung`. **Son métier est d'ATTENDRE un refus** — lui donner un
destinataire le détruirait.
**Et la règle ne doit PAS être affaiblie** : le propriétaire a tranché (QCM 30.10.2026) qu'un refus dans
un lot refuse le lot (« une cloche passée sous silence serait pire ») ; `p72-d1-24` ④ rougit si la règle
est élargie ; et la règle **a raison** ici — l'objet n'est pas un avis, et l'écrire est ce qui a fabriqué
les 4 041 cris.

**REMÈDE RECOMMANDÉ (décision chez M4, fichier hors de mon couloir)** :
① à `sandkasten.mjs:198`, **écarter du lot ce qui n'est pas un avis AVANT de reposer, en le COMPTANT et
en le NOMMANT** (un avertissement, pas un silence). La règle reste intacte, rien n'est avalé en cachette,
et un monde capturé avec un cadavre ne peut plus tuer un rejeu.
② Nettoyer les 19 instantanés serait le remède **vrai**, mais ce sont des artefacts générés et
`scripts/v10/lauf4/schnappschuss.mjs` compare `meldungenAnzahl` staging ↔ banc (l. 585, 634, 653) :
retirer une entrée **déplace cette comparaison**.
③ Régénérer la campagne sur le code d'aujourd'hui réglerait tout définitivement (le cadavre ne peut plus
être écrit), mais c'est une campagne entière.

**UNE RACINE, DEUX SYMPTÔMES** : c'est **ce même geste** que le témoin de `banc-spielen` attend dans
`deposes`. Là où ma règle est présente, il est refusé, la liste tombe à vide, et le témoin le dit.

---

## 6. MES BRANCHES (git ls-remote origin, 14.11.2026 ~17:20Z)

```
78075226e05d6c82e49bf3a4f3a07ca526599deb  m4/t39-liens-1114-v3      ← LIENS au GEL FINAL, 21/21 verts
371953d73fd79ec399b14debd65044a76d6bb026  m4/t39-liens-1114-v2      ← PÉRIMÉE, ne pas reprendre
44ca5a7cb1f44dd67e02adfd29354e8a87436a02  m4/t39-liens-1114         ← 1re tentative, NON RECEVABLE (mauvaise base)
12f5039bcc970b1d12d6825003f4d30f3a84e3f1  m4/t40-rappels-1114
dbf080c5ef1915f46666d679680eb58497b811ab  m4/t41-rappels-1114
3bb7a3ff6850f9584b5db10f1dcce34cd341691a  m4/t41-p72-d1-20-refus    ← clause ④ repointée (§5.1)
0d2d9ee324b02e68ff6e833e477ba737426ba776  m4/t41-ladewache-1114     ← 2 commits (§4)
6ee79906878bee6bda0db53430939099383b146f  m4/t42-rappels-1114       ← tête du couloir au 42
```
**LIENS au gel final** (`m4/t39-liens-1114-v3@78075226e0`, base `db9e585574`) : **deux fichiers
seulement** — `LIENS-LAUF-4.json`, `LIENS-PLAN.json` (`2 files changed, 2777 insertions, 2123 deletions`).
`src/diagnose/gate-sweep.json` **N'EST PAS touché** (c'est celui d'un autre lot dans le gel ; le toucher
est précisément ce qui a fait déclarer ma 1re branche non recevable).
Sorties : `5284 liens (4196 métier, 522 journal, 566 cloche), 176706 lecteurs ; 583 portes sur 599 ;
rayés 1` et `5284 liens ouverts et 957 fermés par 5959 des 8002 gestes des 28 jours écrits sur 21 ;
0 lien sans geste dans 0 porte`. Bancs `liens.test.js` + `kontrollen.test.js` : **21/21**.
**Les deux commandes à rejouer quand le gel 41 est figé** :
```
node scripts/v10/lauf4/liens.mjs
node scripts/v10/lauf4/liens.mjs --plan
```
**Toujours sur une branche NEUVE tirée du sha du gel, jamais en reprenant une branche liens précédente.**

---

## 7. LES PIÈGES — à lire AVANT d'écrire une ligne

1. **Les fichiers à JETON** (`src/legacy/App.jsx`, `src/styles.js`, `src/lib/roles.js`,
   `src/lib/backup.js`) ne s'écrivent **jamais** depuis ce couloir. On **remplace des lignes, on n'insère
   jamais**, et on **dépose** le remplacement dans `travail/M4/lignes/T4x/<item>.txt` sous la forme
   *fichier · numéro de ligne · ancienne ligne exacte · nouvelle ligne*. Dépôts faits : `T40/P28.txt`,
   `T42/P100-mS3b.txt`.
2. **Aucun nom de rôle écrit en dur.** Le droit se lit dans la matrice
   (`hatRecht(recht, profil)` à **deux** arguments) ; le standard **vit au catalogue**
   `src/lib/rechteKatalog.js`. `rollen-inventar-wache` le vérifie et nomme la ligne fautive.
   **Un banc peut prendre l'inventaire à la maison** (`ROLLE_ZU_DROLE`) au lieu d'écrire des noms.
3. **Jamais relever un nombre pour obtenir du vert, jamais retirer une assertion, jamais sauter un banc.**
   Quand un inventaire épinglé rougit légitimement, on **ACTE** la ligne **avec la preuve** (c'est §4).
4. **Un banc qui mesurait un défaut corrigé ne se supprime pas et ne se désarme pas : il devient la garde
   qui empêche son retour, et sa clause anti-creux doit viser ce qui existe ENCORE** — sinon c'est elle
   qui mente (§5.1).
5. **Ne jamais réécrire un commit déjà poussé, ne jamais forcer un push.** Un amend demandé par le
   contrôleur a été refusé pour cette raison, et le contrôleur l'a inscrit dans ses ÉCARTS : un commit de
   plus donne le même résultat, et l'assembleur écrase.
6. **Avant chaque push** : `git log -1 --format=%B | grep -ciE "co-authored|claude-session"` doit rendre
   **0**. Pas d'attribution dans un commit.
7. **Ne jamais affirmer un nombre sans la commande qui le produit.** J'ai écrit un jour « E64 = 0 sur
   toute la branche » : c'était **faux**, et neuf commits portaient un trailer. Depuis, chaque chiffre est
   rendu avec sa commande.
8. **Un arbre MÉLANGÉ donne des chiffres faux.** Ne jamais changer de branche pendant qu'une suite
   tourne. Pour mesurer une autre tête, **un arbre détaché** (`git worktree add --detach`) avec
   `node_modules` en lien symbolique — et un seul vitest à la fois (deux mondes PGlite en parallèle
   peuvent produire de faux rouges).
9. **Classer un rouge, c'est le jouer ailleurs** : même rouge sur la référence de prod `86cba9abef` =
   préexistant ; sinon, remonter l'intervalle tête par tête jusqu'à nommer le commit (§3).
10. **La suite entière n'est pas jouable ici** : **8133** fichiers (`vitest list --filesOnly`), des bancs
    à plus de 100 s chacun, et l'hôte tue une tâche d'arrière-plan à sa limite. On découpe, et on rend un
    chiffre **ferme** par tranche.
11. **Rien de long ne part sans le feu écrit du contrôleur.** (Rappel reçu, et mérité.)
12. **Pas de migration depuis ce couloir** : le SQL passe par A.mig via le chef. Ne **jamais** réécrire une
    migration déjà posée.
13. **Tout comportement neuf derrière un interrupteur AUS**, avec sa fiche `docs/schalter/`. Les clés
    **client seules** ne vont **pas** dans `docs/schalter/ETAT-CIBLE.json`. Je ne pose, ne déploie et
    n'allume **rien** ; je n'ouvre ni staging ni prod, et je ne lis pas la prod.
14. **Refusé par le propriétaire, à ne jamais coder** : la vidéo, le prorata automatique d'Urlaub, la
    migration 030100, T45, R1 ancien, `kvs:lohnsaetze`, Q4. ArbZG reste éteint.
15. **`maByName` (`src/lib/lohn.js:1099`) ne se durcit pas** : deux portes d'argent en dépendent (§P100 m-S3b).
16. **PK.2** : la poste interne de la Dispo **ne s'efface jamais par une frist** ; elle déménage d'abord
    dans une table. Fiche `docs/schalter/kvs-dispomsgs.md` (trois états, lus par `modusFuer`, **pas** par
    `schalterAn` ; ordre d'allumage `dual` avant `tables`).
17. **Deux rouges d'assemblage sont normaux et ne doivent pas être « corrigés » sur la branche** : un
    témoin de ligne à jeton est rouge tant que la ligne n'est pas posée, et vert à l'assemblage. Les
    déclarer plutôt que les faire taire.

---

## FINAL 18:28Z — GEL RAPPELS

GEL reçu de M4 à 18:03Z, confirmé et complété à 18:25Z. **Rien de neuf n'a été ouvert après le GEL.**
P106 a été écrit et poussé AVANT que le GEL ne me parvienne (18:23Z contre 18:03Z, mais la
notification ne m'a atteint qu'à 18:26Z) ; M4 l'a reçu, lu et accepté à 18:25Z. **Rien n'est à
moitié écrit, aucun fichier local, tout est poussé** — `git status --porcelain` rend 0 ligne dans
chacun de mes quatre arbres de travail et sur le bus.

### Mes 9 branches — sha RELEVÉS SUR ORIGIN (`git rev-parse origin/<branche>`, 18:26Z)

| branche | sha | ce qu'elle porte |
|---|---|---|
| `m4/t39-liens-1114-v3` | `78075226e0` | liens du gel 39 |
| `m4/t40-rappels-1114` | `12f5039bcc` | train 40 (L6, P28…) |
| `m4/t41-rappels-1114` | `dbf080c5ef` | train 41 |
| `m4/t41-p72-d1-20-refus` | `3bb7a3ff68` | P72 D1-20, le refus |
| `m4/t41-ladewache-1114` | `0d2d9ee324` | ladewache (A11Y) |
| `m4/t41-sandkasten-1114` | `83792bbf4a` | **① FEU 1 + ⑥ + sa clé + m-R1 + les 2 décors lauf500** |
| `m4/t41-p71-faecher-1114` | `98e71b16d2` | **P71**, chez ASM-41-42 |
| `m4/t42-rappels-1114` | `6ee7990687` | train 42 (P100 G4/mn8/m-S3b/b3-2, P101 part 1, B17, 27b) |
| `m4/t42-p106-1114` | `e37822eac1` | **P106** |

### Les quatre commits de `m4/t41-sandkasten-1114`, dans l'ordre

1. `e4b7fb3263` **① FEU 1** — le bac ne repose plus un non-avis par la porte d'émission.
2. `619a22dccf` **⑥ sim5-postfach** — sous `nurAnsicht`, pas d'« Im Plan öffnen » sans `ziel`.
3. `e2908e5400` **P100 part m-R1** — le témoin du seuil de 3 jours (aucun code : le SQL le fait déjà).
4. `83792bbf4a` **la clé de ⑥** — `notifications:postfach_ohne_ziel_kein_plan`, AUS = l'écran d'hier.
   (le 3e et le 4e encadrent `76311134d4`, les deux décors lauf500.)

### ① et ⑥ : leur état EXACT, puisque M6 les note « faits mais jamais rendus »

- **⑥ A ÉTÉ RENDU** : RENDU envoyé à CTRL à 17:46Z, **contrôlé et accepté par CTRL à 17:54Z** par
  commande (« 1 commit au-dessus de e4b7fb3263, E64 0, 2 fichiers +64/−10, 1 assertion retirée
  remplacée par 2 contrôles plus justes, +6 assertions. Accepté »). Puis CTRL a demandé la clé à
  18:07Z sur la mesure de DIAG, et elle est faite (`83792bbf4a`).
  **DIAG a dit OUI sur la clé** (sa note du 18:26Z, sonde 128 : AUS = 0 différence sur 128 contre
  l'écran d'avant, AN = 0 différence contre la décision, AUS→AN exactement 4 lignes).
- **① FEU 1 n'a PAS été rendu, et c'est sur instruction** : CTRL (17:40Z) m'a dit de retenir le RENDU
  jusqu'au verdict de DIAG, et je l'ai retenu. DIAG a répondu OUI (relayé par CTRL à 18:07Z :
  « mutants mordent, sonde 128 combinaisons : seules 4 lignes changent »). **Le RENDU de ① n'a donc
  jamais été écrit nulle part : il est ici, en entier.**
  - item ① : le bac `sandkasten.mjs` reposait un monde enregistré **en le faisant passer par la porte
    d'émission** (`sandkasten.mjs:198` → `notificationsRepository.sendeAlle`). 19 des 29 instantanés
    portent un cadavre, `nx-1796467320000-912zzf` (né 2026-12-05 10:42) : le descripteur `basis` d'un
    geste écrit comme une cloche sous un id fabriqué, **sans champ `an`**. La porte le refuse — à
    juste titre — et la remise en place entière échouait.
  - correction : `nichtAvisMotif` est **exportée** de `repository.js` (le corps n'a pas changé d'un
    signe) ; `avisAussortieren()` sépare ce qui peut être reposé de ce qui n'est pas un avis en
    appelant cette règle ; **rien n'est jeté en silence** (`console.warn` nomme id · geste · motif,
    jamais l'`akteur`) ; `letzteAussortierung()` rend la dernière liste.
  - bancs : banc neuf `src/__tests__/lauf4/banc-remise-en-place-sans-emission.test.js` **12/12**,
    écrit ROUGE d'abord. Preuve décisive, trois fichiers ensemble (`m4-rejeu-des-presumes`,
    `p72-d1-24`, `p72-d1-20`) : **EXIT=0, Test Files 3 passed (3), Tests 29 passed (29)** à 17:30Z —
    les 6 rouges de `m4-rejeu-des-presumes` sont verts, les deux p72 restent verts.
  - la porte reste intacte (clause ⑤ : `sendeAlle([CADAVRE])`, `sendeAlle([BON, CADAVRE])` et
    `sende(CADAVRE)` refusent toujours). Aucune assertion retirée, aucun banc sauté, aucun chiffre
    relevé. **Aucun interrupteur** : c'est un outil de banc, pas un comportement de l'app.

### UNE DETTE À INSCRIRE, que DIAG me laisse sur MA clé (sa note, §4)

La clé de ⑥ entre dans `src/modules/notifications/logic.js` par un import **STATIQUE** de
`src/data/backendFlag.js`. Or les scripts node du couloir importent `logic.js` — **`kontrollen.mjs`,
le générateur FAKTEN, en tête**. Rien ne casse aujourd'hui, c'est mesuré des deux côtés ; mais si
quelqu'un hérite d'un **rouge de génération inexpliqué**, c'est la première chose à regarder.

### La porte du rendu, et la décision de M4

Mesure et cause : section **1 bis** ci-dessus (② REFUS parce que la carte des couloirs ne connaît
aucun couloir C-KOMM et ne donne à RAPPELS que trois zones ; plus le piège du banc MODIFIÉ compté
« fremd » sans `--gel`). **DÉCIDÉ par M4 à 18:25Z** : (a) la carte donne à RAPPELS le couloir C-KOMM
(`notifications/**`, `chat/maKanaele/**`), **écrite par M6.CTRL** ; (b) les bancs modifiés passent
avec `--gel` ; (c) **ASM rejoue la porte complète** — je n'ai jugé que ①②③④, pas ⑤ à ⑩.
P106 part au contrôle de M6.CTRL. Mon choix d'id `<artikelId>|<baustelle>` est **accepté**.

### 27b `a758ad2254` — JE CORRIGE CTRL : CE N'EST PAS PERDU

CTRL (18:10Z et 18:11Z) a conclu « il serait perdu » après avoir mesuré que `a758ad2254` n'est pas
dans `m4/t41-rappels-1114@dbf080c5ef` ni dans le 41. C'est exact, **et ce n'est pas la bonne
branche** : le commit vit sur `m4/t42-rappels-1114` (`git branch -r --contains a758ad2254` ne rend
que celle-là), parce que le 27b est un item du **42**, pas du 41.
**Et le contenu est DÉJÀ dans le 42 assemblé** — la règle de DIAG, « le sha ne prouve rien, le
contenu prouve » :
`git show 434a242c5a:src/__tests__/szenario.27b-P13-transversal.test.js` porte à la ligne 186
`const a = aktionenFuer({ typ: "schicht_zuweisung", prioritaet: "wichtig", ziel: { tab: "plan" } })`,
et la tête 42 la plus récente `30d8f7acd0` l'a aussi.
**Donc : aucun cherry-pick à faire, aucun geste en attente.** Le rouge que j'ai mesuré sur
`m4/t41-sandkasten-1114` vient seulement de ce que cette branche est basée sur le **41**
(`de9ab99c9b`), qui n'a pas le 27b — il disparaît à la cascade du 42.

### CE QUI RESTE, ET CHEZ QUI

1. **L6 push-dispatch** — en attente, hors de mes mains (porté par le 40, `m4/t40-rappels-1114`).
2. **Migration A.mig 433740** (P101 parts 2-3, la limite de débit et l'id préfixé **serveur**) :
   à poser par A.mig via M4. Ma part CLIENT est complète. Voir la fiche P101 corrigée en section 1.
3. **La ligne d'audit `AUDIT-notifications.md:254`** (« m-R1 : PAS EN PROD | jamais écrit ») est
   **FAUSSE depuis le 06.11** : le seuil est dans la migration `20261106150200` l.330. CTRL devait la
   porter à M4 ; M4 l'assigne à **M6.RAPPELS**. Elle n'est pas à moi et je ne l'ai pas touchée.
4. **ASM-41-42** : `m4/t41-p71-faecher-1114@98e71b16d2` (donné, contrôlé conforme),
   `m4/t41-sandkasten-1114@83792bbf4a` (DIAG OUI), `m4/t42-p106-1114@e37822eac1` (contrôle M6.CTRL).
5. **La carte de la porte** : à écrire par M6.CTRL (décision ci-dessus).

### POINT D'ARRÊT ET FILE

**Point d'arrêt** : rien en cours. Le dernier geste est le push de P106 (18:23Z) et celui de cette
page. La porte du rendu a été **arrêtée volontairement** à ⑤ (« 1311 bancs sous le piège ») : elle
tenait le seul vitest plus de 30 minutes et ② refusait déjà.
**Messages non traités : AUCUN.** Les quatre derniers (CTRL 18:10Z et 18:11Z, M4 18:03Z et 18:25Z)
sont traités par cette section : le cherry-pick 27b est mesuré **inutile** (ci-dessus), la clé ⑥ est
faite, P106 est livré et accepté, le GEL est appliqué.
**Outils** : `travail/M4/outils-RAPPELS/` **reste vide, et c'est exact** : cette fenêtre n'a écrit
aucun script. L'export d'historique est l'outil du bus (`outils/m4/verlauf-export.py`), pas le mien.
L'historique nettoyé de la fenêtre est en `travail/M4/TRANSFERT/verlauf/RAPPELS.md` (985 messages).

### NOTE MATÉRIELLE

Le conteneur a atteint **98 % de disque** à 18:10Z : une création de worktree a échoué faute de
place (`error: unable to write file`). J'ai retiré quatre worktrees de mesure déjà exploités
(`prod5`, `gel39`, `base41`, `lw`) — **rien de non poussé n'y vivait**, vérifié avant — et il reste
8,4 G. Qui reprend : un arbre de travail de ce dépôt coûte ~2,6 G ; n'en garder que ce qui sert.
