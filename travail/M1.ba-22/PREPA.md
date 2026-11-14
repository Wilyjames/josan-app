# PREPA — M1.ba-22, couloir C7 Material (compte M5)

Mis à jour : 14.11 09:03Z. Lecture seule : AUCUN CODE avant le commit du gel du 39.
Mesures sur la prod @86cba9abef (origin/coord/train-ecrans-5). « 39 » mesuré sur a/train39b-1113 @536a7f2678 (en attendant le commit du gel).
Conflits : git merge-tree --write-tree prod × tête de la source.

| item | source (tête) | derrière / devant la prod | fichiers src+supabase (taille) | conflit avec la prod | jeton | migration | interrupteur | état en prod / remarque |
|---|---|---|---|---|---|---|---|---|
| MT-01 | m1/ba-05-material-1111 @371e5ebea4 | 2471 / 34 | 65 (+1702 −131) | OUI : material/logic.js, repository.js, MaterialAktionSheet.jsx, MaterialMaBereich.jsx ; 3 bancs fuhrpark | non | non (418420 posée = 429310) | material.ma_nicht_erhalten | absent ; source hors du 39b. Branche très vieille : on reprend les fonctions une à une, pas une fusion. Prouver chaque fonction contre ba05-w2 avant d'écrire (3 copies de ba-05) |
| MT-02 | m1/ba-05-material-1111 (même tête) | idem | material/repository.js, logic.js | OUI (mêmes fichiers) | non | non | — | absent ; après MT-01 |
| MT-03 | m1/ba-05-material-1111 (même tête) | idem | material/* | OUI | non | non | — | absent ; après MT-01 ; taille G |
| MT-04 | m1/ba-05-suite-1111 @b9d2a0f3b6 (doublon a/u-app3-c-1111 @3fe94aee66 : on ne prend qu'une source, ba-05-suite) | 2071 / 28 | 35 (+858 −73) | OUI : MaterialVerfolgung.jsx, material/repository.js, fahrgemeinschaft/repository.js, echtzeitKarte.js | App.jsx l.15776 (verbrauch30) | non | material_inventarfeld_recht AUS + Teilannahme AUS | absent. echtzeitKarte.js : jamais touché à la main (régénéré). fahrgemeinschaft/repository.js hors couloir : à rendre à C6b |
| MT-05 | a/corr-g3-divers-1111 @28c8e4967b | 5413 / 7 | 21 (+1095 −29) | OUI : MaterialMiete.jsx, MaterialAktionSheet.jsx, MaterialVerfolgung.jsx, logic.js, repository.js, manifest-abweichungen.json | non | non | — | absent (aucune trace P064-02 / P064-06 ; « offener Vorschlag » absent). On reprend seulement la partie Miete |
| MT-06 | l4c-d3 @013b50b65a | 15239 / 62 | 51 (+6718 −186), dont material/stammdaten.js +110, repository.js +14 | OUI : App.jsx, i18n.js, i18n.auto.js + bancs | App.jsx | non | — | absent (material/stammdaten.js n'existe pas en prod). La source touche aussi unterkunft et verwaltung : on ne prend que material + 1 ligne verlauf/aktionen.js (porteur SQL) |
| MT-07 | revert-material-teamleiter @63c50e2650 | 13451 / 1 | 7 (+159 −123) | OUI (roles.js + bancs) | roles.js | non | — | DÉJÀ EN PROD : src/lib/roles.js:930 MATERIAL_SCHREIBT sans teamleiter. Rien à coder ; à retirer du 41 (M4 tranche) |
| MT-08 | fix/r34-material-knopf @f196b19c59 (= fix/r33-modul-unterkunft-fuhrpark) | 12196 / 1 | 2 (+66 −5) | OUI : MaterialVerfolgung.jsx | non | non | — | absent : en prod le bouton est CACHÉ sans droit (MaterialVerfolgung.jsx:1084 « darfIchSchreiben && »), pas grisé avec motif. Petit |
| MT-09 | l4c-anc2 @8b5d5c553e | 15248 / 5 | App.jsx 34 l. (10 ancres) | OUI : App.jsx | App.jsx | non | — | absent : data-anker="material" n'est pas dans la prod. On ne prend que l'ancre material (1 ligne remplacée) |
| 42 : Mietmaterial Kaution + fin de Baustelle | aucune source (décision du propriétaire, PLAN-DE-TRAVAIL l.558) | — | — | — | à voir | à voir | AUS | jamais écrit. Pas de vue Buchhaltung pour la Lohnbuchhaltung |

## Ordre proposé (après le gel du 39)
1. MT-08, MT-05 (petits, sans jeton).
2. MT-01 → MT-02 → MT-03 (même source, fonction par fonction).
3. MT-04, puis MT-06 et MT-09 au jeton App.jsx (une demande groupée à M5).
4. MT-07 : rien à coder (déjà en prod).

## Besoins
- Commit du gel du 39 (pour remesurer les conflits).
- Tête exacte de ba05-w2 dans le 39 : m3/ba05-w2-38-1113 @691d7122d9 n'est pas ancêtre de a/train39b-1113.

## Mesure sur le candidat du gel 39 (origin/m4/train39-gel-1114 @e80fdb44ef, 09:14Z — pas le définitif)
Fichiers en conflit (merge-tree candidat × source) : ba-05-material 11 · ba-05-suite 5 · corr-g3-divers 6 · l4c-d3 16 · r34-material-knopf 1 · l4c-anc2 2.
ba05-w2 (@691d7122d9) : 0 conflit avec le candidat (le contenu y est, tête non ancêtre). Je prouve MT-01…MT-04 contre ce candidat, puis contre le définitif.
Règle du propriétaire (…k6e4) : on ne recale pas ; les conflits se règlent dans ma fenêtre, chaque item reste au 41.
- Verlauf (décision M4 …6ic5) : MT-06 n'écrit pas verlauf/aktionen.js ; ligne `material_stammdaten_gesaet` inscrite dans travail/M4/AKTIONEN-DEMANDES.md. Jetons (App.jsx pour MT-04, MT-06, MT-09) : à demander à CTRL dans travail/M4/JETONS.md, après le gel.

## Preuve fichier par fichier contre le candidat gel 39 @e0744362ca (10:49Z) — MT-01…MT-04
Méthode : diff source (base = merge-base avec la prod) appliqué au candidat : « déjà » = le patch inverse s'applique ; « absent » = le patch s'applique propre ; « mêlé » = ni l'un ni l'autre (à refaire à la main).
- ba-05-material, ZONE MATERIAL (mes items MT-01…MT-03) :
  - déjà au 39 : components/MaterialPostfach.jsx (ba05-w2).
  - absent, s'applique propre : ausgabeRueckgabe.js, baustellenSicht.js, matBereiche.js, nichterhalten.js, wochenRueckblick.js, components/MaterialVerfolgung.jsx.
  - mêlé (à refaire à la main) : logic.js (10 blocs), repository.js (19), MaterialAktionSheet.jsx (2), MaterialMaBereich.jsx (3), MaterialModulKopf.jsx (3), materialPostfach.js (1).
- ba-05-material, HORS de mon couloir (je n'y touche pas, à signaler aux porteurs par M5) : fuhrpark (bedarfGlocke, FuhrparkWaechter, tagesTakt, tuevNeu absents ; effizienz, logic, planBedarf, repository déjà) → C6a ; kraftstoff (11 fichiers absents ou mêlés : bestaetigungsZiel, KraftstoffAnfrage, KraftstoffLeitstand, LeitstandBelege, MeineAnfragen, hooks, kraftstoffPostfach, logic, kmOffen, offlineWartend, repository) → C5 (KS-10) ; verlauf/aktionen.js « bewegung_storniert » → libellé Kraftstoff (AB-98, KS-10), pas Material.
- ba-05-suite (MT-04) : material/* tout absent et propre, sauf repository.js (12 blocs) et MaterialVerfolgung.jsx (5 blocs) mêlés ; echtzeitKarte.js mêlé (régénéré, jamais à la main) ; fahrgemeinschaft/* et fuhrpark/meineMeldungen.js → hors couloir (C6b, C6a : FZ-08).

## MT-08, lignes exactes (candidat @e0744362ca, 10:56Z) — à écrire après le gel
- Candidat : MaterialVerfolgung.jsx:1084 `{darfIchSchreiben && <button … data-anker="material-transferieren"` : le bouton est CACHÉ sans le droit (et une 2e fois plus bas, le « ⇄ » de l'écran de rapport).
- Source r34-material-knopf : garde le bouton VISIBLE, `disabled={transferAus}` + `title={ttTransfer(transferAus)}` (« Nur lesen — Transferieren braucht das Schreibrecht für Material. »), `transferAus = !darfIchSchreiben` sur la ligne de darfIchSchreiben (l.97 au candidat, signature différente : surcharge Stammdaten).
- Donc : remplacement de 4 lignes + 1 fonction en fin de fichier ; le patch de la source ne s'applique pas tel quel (la garde `darfIchSchreiben &&` n'existait pas à sa base). Banc : rouge d'abord sur « bouton présent et grisé avec motif sans le droit ».

## MT-05, tri de la source (11:01Z) — la branche porte PLUS que l'item
a/corr-g3-divers-1111 touche 8 fichiers de material. Seules ces trois fonctions sont MT-05 :
- P064-02, brouillon périmé : repository.js `MIETE_FEHLER.veraltet` (« Der Mietvorgang wurde inzwischen geändert — bitte neu öffnen »), `stand: m.geaendertAm || m.createdAt` dans la fiche ouverte, et le refus `(daten.stand || null) !== (alt.geaendertAm || alt.createdAt || null)` à l'écriture.
- P064-06, zurücknehmen nomme l'article, et « 1 offener Vorschlag » au singulier : côté écran (MaterialVerfolgung / AktionSheet).
- MaterialMiete.jsx : le formulaire se montre quand un brouillon s'ouvre (ref + scrollIntoView).
À PRENDRE AUSSI (décision M5 …do90, 11:12Z : travail fini, zone Material, rien ne se perd) — au 41, avec MT-05 :
- P034-02 : une unité comptée à la pièce ne se coupe pas (mengeGanzFehler dans logic.js, appels dans repository.js : ausgabe, transfert, rückgabe). Change un comportement → derrière la clé AUS `material:menge_ganz_pruefen`.
- Colonne « Menge » du tableau Miete (MaterialMiete.jsx, en-tête + cellule, classe num tnum) : affichage seul, pas de clé.
- Garde « Artikel wurde inzwischen gelöscht — bitte neu laden » et le refus d'un Bestand vidé sur un article qui existe (repository.js, inventar) : refus plus clair, pas de clé.
Bancs : un rouge par part avant le code.

## Règles reçues le 14.11 (à appliquer au 41)
- Plus de jetons (M4, 11:20Z) : App.jsx, styles.js, roles.js, backup.js ne se touchent JAMAIS dans ma branche. Mes lignes vont dans travail/M4/lignes/T41/<item>.txt (fichier · n° · ancienne ligne exacte · nouvelle ligne), numérotées sur la tête du gel. Concerne MT-04 (verbrauch30), MT-06 (import + montage) et MT-09 (ancre data-anker="material"). MT-07 : rien à faire, déjà en prod.
- verlauf/aktionen.js : pas écrit non plus ; ma ligne MT-06 est déjà dans travail/M4/AKTIONEN-DEMANDES.md.
- Banc k4-material-qr-je-baustelle : si je le touche, repartir de la version de DIAG (noms purgés).

## MT-05 mesuré sur la tête du gel @cad00277cf (12:04Z) — il en reste MOINS que prévu
Déjà dans le gel, rien à écrire :
- P034-02 : `mengeGanzFehler` est exporté (logic.js:148) et la règle y est écrite. MAIS il n'est appelé NULLE PART dans repository.js (0 appel) : la fonction existe sans portes. C'est la seule part qui reste de P034-02, et elle change un comportement → clé AUS `material:menge_ganz_pruefen` (ausgabe, transfert, rückgabe).
- Colonne « Menge » du tableau Miete : déjà là (MaterialMiete.jsx:425 et :434), derrière la clé `mieteMengeSpalteAn()` (P064-03, AUS par défaut, mieteMengeSpalte.js:14). RIEN à faire.
- Garde « Artikel wurde inzwischen gelöscht » : déjà là (repository.js:793). RIEN à faire.
Reste à écrire pour MT-05 :
1. P064-02, brouillon périmé : `MIETE_FEHLER.veraltet` absent de miete.js ; `stand` absent de `entwurfAus` (mieteGesten.js:27) ; aucun refus sur `geaendertAm` dans `mieteSpeichern` (repository.js:3293).
2. Le formulaire Miete ne se montre pas quand un brouillon s'ouvre (pas de formRef / scrollIntoView dans MaterialMiete.jsx).
3. P064-06, « zurücknehmen » nomme l'article, et le singulier « 1 offener Vorschlag » (MaterialVerfolgung.jsx:666-667 et :895, aujourd'hui au pluriel figé).

## Correction (14:1xZ) — P034-02 : ce que j'avais écrit plus haut est FAUX
Plus haut j'ai écrit « `mengeGanzFehler` n'est appelé NULLE PART dans repository.js ». C'est faux :
je n'avais grepé qu'un fichier et qu'un nom. Les portes appellent `stueckGanzFehler` /
`stueckRestFehler` (repository.js:931, 1643, 2488) et `mengeGanzFehler` sert à `bestandStreng.js:39`.
La règle « une unité comptée à la pièce ne se coupe pas » est donc DÉJÀ posée et jugée dans le gel :
il n'y a RIEN à écrire pour P034-02, et pas de clé `material:menge_ganz_pruefen` à créer.

## MT-05 — fini (14:14Z), m5/t41-material-1114 @567eb4e2b9
Le refus du brouillon périmé (P064-02) passe sous la clé AUS `material:entwurf_veraltet_pruefen`
(décision M5 …5wf7 : un refus qui n'existait pas est un comportement neuf → PROTOCOLE §5).
Le texte (P064-06) reste sans clé. Juge isolé dans `material/entwurfVeraltet.js`, lu par la seule
porte d'écriture `mieteSpeichern`. Banc : 6 cas, dont AUS (le second brouillon écrase encore) et la clé.
Fiche : `docs/schalter/material-entwurf-veraltet-pruefen.md`.

## MT-01 — fini (14:14Z), m5/t41-material-1114 @f56bb4a5a9
Wagon `material-b-verbrauch-und-loeschen` porté sur le gel 39, fonction par fonction.
Règle tenue à chaque conflit : on GARDE le juge du gel (`stueckGanzFehler` / `stueckRestFehler`),
on n'ajoute que ce que le wagon apporte (le passage de `opt` pour A1, la réserve E3 de la
Rückgabe-Prüfung). Le C3 du wagon appelait `mengeGanzFehler`, qui n'est pas le juge de cette porte :
remplacé par `stueckGanzFehler`, le seul juge de la maison.
Fichiers : logic.js, repository.js, ausgabeRueckgabe.js, nichterhalten.js, baustellenSicht.js,
wochenRueckblick.js + le banc du wagon (10 cas) + la mise à jour ⑦ de
`src/__tests__/bugs947/l06/uebersicht-ecrit-sans-garde.test.js` (le constat devient la preuve du
correctif — mise à jour écrite par le wagon lui-même, aucune assertion retirée).
Bancs : material + l06 = 181 fichiers / 2081 verts ; voisins 229/229 verts.
Ce lot couvre AUSSI B1, C3, D1, D2, D3, E1 et E3 — mesures annoncées en MT-02 et MT-03 : à la
reprise de ces deux items, il restera moins que prévu, je remesurerai avant d'écrire.

## Reste au 41
MT-02, MT-03 (même source, ce que MT-01 ne couvre pas) · MT-04, MT-06, MT-09 (lignes à déposer dans
travail/M4/lignes/T41/, aucun jeton) · MT-07 : rien à coder, déjà en prod, M4 décide s'il sort du 41.

## MT-02 — fini (14:20Z), m5/t41-material-1114 @1e2d0008cb — AUCUN CODE
Mesuré avant d'écrire : le banc du wagon (`audit-1111-material-a-bestand-wandert`, B1 à B5)
est 5/5 ROUGE sur la base nue du gel @f09c18d6d6 et 5/5 VERT dès que MT-01 est là.
MT-02 ne demandait donc pas de code, il demandait son banc : posé tel quel, étiquettes de
personnes remplacées par des étiquettes neutres (règle du propriétaire), aucun cas ni nombre changé.

## MT-03 — ce qui reste vraiment (mesuré 14:21Z sur ma branche)
Bancs du wagon joués sur ma tête : `audit-1111-material-c-rechnungen` 6/7, `…-d-schirme` 1/4.
Déjà vert (par le portage MT-01) : C5, D1, D2, D3, D4, D6.
ROUGE, à écrire :
1. C4 — badge « unter Mindest » : il doit compter le DISPONIBLE, pas le Bestand brut
   (Bestand 12, Mindest 6, 8 sortis → le tableau dit 1, le badge doit dire 1 aussi).
2. E1 côté ÉCRAN — `MaterialAktionSheet.jsx` et le MaMaterialSheet : le rappel du plan doit
   vérifier la Baustelle et ne pas écraser le TOTAL du plan par la quantité sortie.
   ATTENTION : en MT-01 j'ai porté le CALCUL de E1 (`planMengeNachAusgabe`/`planMenge`,
   logic.js) — l'écran, lui, n'est pas fait. Mon RENDU MT-01 disait « couvre E1 » : c'est vrai
   du calcul seulement. Correction envoyée à M5.
3. E2 — l'effet qui appelle `fehlschlagVerbuchen` doit être gardé par `darfIchSchreiben`
   (la veille des 14 jours ne s'exécute que chez qui a le droit d'écrire).
Restent aussi hors de ces deux bancs : L06 §10 (date stable du catalogue) et S-066 n°19
(refus de Rückgabe avec motif) — à mesurer avant d'écrire.

## MT-03 — fini (13:33Z), m5/t41-material-1114 @b2a180bacd puis @e680e62773
- C4 : `artikelUnterMindest(inventar, bewegungen)` compte le DISPONIBLE par `lagerInventar`,
  comme le tableau ; `MaterialModulKopf` passe `mat.bewegungen`. Sans `bewegungen`, le compte brut
  d'avant — aucun appelant ne perd sa valeur. Pas de clé : un chiffre faux devient juste.
- E2 : la veille des 14 jours (bloc 22 de MaterialVerfolgung) sous la clé AUS
  `material:fehlschlag_wache_nur_schreiber` — retirer à un rôle le pouvoir de déclencher une
  écriture est un droit qu'on enlève, et cela ne se fait jamais sans interrupteur (règle du
  propriétaire). Fiche : docs/schalter/material-fehlschlag-wache-nur-schreiber.md.
- E1 : `MaterialAktionSheet` envoie le nouveau TOTAL du plan (`planMengeNachAusgabe`, porté en
  MT-01) et seulement sur la Baustelle de la vorgabe — ses deux porteurs sont dans App.jsx et
  posent `m.menge = menge` tel quel, donc le total DOIT partir d'ici. Aucun jeton ouvert.
  `MaMaterialSheet` ne reçoit QUE la garde de Baustelle : son porteur est dans le même fichier
  (l.478) et convertit par `planMengeNachEntnahme`, juge du gel (audit ba-16 du 12.11, plus récent
  que le wagon) que le banc src/__tests__/audit-ba16/e1-ma-planmenge.rouge.test.js FIXE. Reprendre
  le wagon mot pour mot l'aurait rendu rouge → on garde le juge du gel. L'en-tête du banc
  audit-1111-material-d-schirme dit pourquoi, et M5 en est informé.
- L06 §10 (date stable du catalogue, `STAMMDATEN_SEIT`) et S-066 n°19 (motif obligatoire au refus
  d'une Rückgabe) : DÉJÀ posés, rien à écrire.
Bancs : material + audit-ba16 = 181 fichiers / 1958 verts ; balayage complet en cours.

## MT-06 — préparation (13:40Z), à écrire après MT-03
Source l4c-d3 @013b50b65a. Ma zone : `material/stammdaten.js` (NEUF, 110 lignes) et
`material/repository.js` (façade + `ohneWache`). Ce que ça corrige : `uebersicht()` — une LECTRICE
déclarée `nurLesen` — semait le catalogue en écrivant `state:material` HORS de la file d'écritures,
ce qui pouvait écraser un Verbrauch. Le semis reçoit sa propre porte, appelée UNE FOIS au démarrage.
- INTERRUPTEUR AUS : `material:stammdaten_saat_eigene_tuer`. La garde se met DANS `stammdatenSaen`
  ET dans `uebersicht` : sous AUS, `stammdatenSaen` ne sème rien du tout et `uebersicht` sème comme
  aujourd'hui. C'est ce qui rend la ligne déposée dans App.jsx INERTE sous AUS — sans cela, la ligne
  d'App.jsx écrirait une ligne de Verlauf neuve dès la pose, ce qui serait un changement sous AUS.
- Ligne App.jsx à déposer dans travail/M4/lignes/T41/MT-06.txt : l'ancre du wagon
  (`anschlaegeRepository.migriereVomLegacy()` seule) N'EXISTE PLUS dans le gel — elle est passée
  dans `bootVorab({ …, mig: … })`, App.jsx l.1517 du gel @8c2971bf27. La ligne neuve enchaîne le
  semis APRÈS la migration des Anschläge, hors du filtre de rôle `brettMigrationErlaubt`
  (le semis est `ohneWache`, comme la migration des Anschläge : personne ne clique).
- verlauf/aktionen.js : déjà demandé dans travail/M4/AKTIONEN-DEMANDES.md (material_stammdaten_gesaet).
- i18n : à mesurer (le wagon touche src/i18n.js de 10 lignes, mais pour d'autres lots aussi).

## MT-06 — MESURÉ (14:30Z) : RIEN À CODER, et la ligne de Verlauf est RETIRÉE
Le wagon l4c-d3 (15.10) donne au semis du catalogue sa propre porte, appelée une fois au démarrage,
parce que `uebersicht` — une LECTRICE déclarée `nurLesen` — écrivait `state:material` hors de la
file. Ce défaut n'existe plus : **R33 du 27.10, PLUS RÉCENT que le wagon**, a rendu le catalogue
DÉRIVÉ dans `norm`/`mitStammdaten` (repository.js:126 et 279-288). `uebersicht` n'écrit plus rien.
Le banc `src/__tests__/bugs947/l06/uebersicht-ecrit-sans-garde.test.js` le FIXE :
- ③ le corps d'`uebersicht` n'écrit plus — ni `sSet(`, ni `sSeriell(` ;
- ⑥ ouvrir l'écran = 0 écriture, sous TOUT acteur (material, master, qm, teamleiter, …), et
  `MEM[MATERIAL_KEY]` reste `undefined` ;
- ⑧ une VRAIE geste sur un article du catalogue le persiste — **lui seul**.
Poser la porte du wagon écrirait les 15 articles du catalogue au magasin au démarrage : ⑧ deviendrait
faux. C'est donc une RÉGRESSION d'une décision mesurée, pas un rattrapage. Même règle qu'en MT-01 et
MT-03 : on garde le juge du gel.
Conséquences :
1. MT-06 ne demande AUCUN code, AUCUNE clé, et AUCUNE ligne déposée dans App.jsx — la ligne que
   j'avais préparée (l.1517 du gel) ne doit PAS être posée.
2. La ligne de Verlauf `material_stammdaten_gesaet` que j'avais demandée dans
   travail/M4/AKTIONEN-DEMANDES.md est RETIRÉE : elle dirait un acte qui n'a plus lieu.
3. Reste à décider par M4 : MT-06 sort-il du 41 (comme MT-07), ou garde-t-on la trace de la mesure ?

## MT-09 — fini (14:58Z). AUCUN commit de code : ligne déposée dans travail/M4/lignes/T41/MT-09.txt
La racine de l'écran Material (App.jsx l.15613 du gel @8c2971bf27) porte `data-anker="matverfolgung"`,
LE MÊME NOM que la racine de la QR-Zentrale (MaterialVerfolgung.jsx:830). C'est la collision que
MT-09 répare : une racine se pose avec le nom de sa vue (BilanzSchirm.jsx:39, les 16 écrans P5).
LA LIGNE NE VOYAGE PAS SEULE : il faut, dans le MÊME commit,
`node scripts/v10/lauf4/leser-anker.mjs --resigner --lots kontrolle` (script officiel, 1 décision
`material` passée de « ancre à poser » à « resolu » dans ANKER-LECTEUR-KONTROLLE.json).
Essai à blanc (worktree détaché jetable, supprimé depuis) :
base nue 11 fichiers / 21 cas rouges dans src/__tests__/lauf4 · la ligne seule 13 / 25 ·
la ligne + la re-signature 11 / 21, EXACTEMENT les mêmes fichiers que la base nue.
Les 18 bancs qui citent `matverfolgung` : 18/18, 291 cas verts avec la ligne.

## État du couloir C7 au 41 (14:58Z)
MT-01 ✓ · MT-02 ✓ (banc seul) · MT-03 ✓ · MT-05 ✓ · MT-06 ✓ (rien à coder) · MT-07 (rien, déjà en
prod) · MT-08 ✓ · MT-09 ✓ (ligne déposée). RESTE : MT-04 (ba-05-suite, taille G).
42 : G4 ✓ (m5/t42-material-1114 @8e8c52daa3). Reste Mietmaterial Kaution + fin de Baustelle.

## MT-04 — fini (15:17Z), m5/t41-material-1114 @d7cebc74ce puis @7b1b5e59bb
AUCUN jeton : le wagon ba-05-suite ne touche pas App.jsx (le plan annonçait « App.jsx l.15776 »).
Mesure de départ : les 8 bancs du wagon étaient 19 rouges sur 30 ; ils sont 30/30.
Groupe 1/2 (sans clé) : material-6 verbrauch30Je · material-7 Team = même Baustelle + écran
« Für Baustelle » · A2 verbrauchOhneAusgabe · RETEST l.218 echtzeitHistorie · material-13 (mois clos
avant la boîte) · material-9 (anti-double-scan au niveau du module).
Groupe 2/2 (deux clés AUS) : `material_inventarfeld_recht` (inventarFeld écrivait sans aucun droit —
un droit qu'on retire, donc interrupteur) et `material_teilannahme_fehlt` (le reliquat déclaré
manquant rentre GESPERRT au lieu d'EINSATZBEREIT). Plus, sans clé : le motif du MA lu des deux côtés,
et la phrase « Grund … Pflicht » ramenée à son autorité unique (maWorte.js).
DEUX RETOUCHES SUR LE WAGON, à retenir : il réimporte `schalterAn` que le gel importe déjà l.37
(le doublon empêche le module de se charger) ; et au conflit de fin de fichier il faut garder LES
DEUX blocs (gel H-MAT-VERLUST d'abord, wagon ensuite) sans perdre l'accolade de materialFassungWeiter.
PAS PRIS : src/lib/echtzeitKarte.js (régénérée, et c'est du Fahrgemeinschaft) ; le branchement de
`freigeworden` dans App.jsx, que le wagon laisse lui-même à un autre lot (« FAUTE à A ») ;
fahrgemeinschaft et fuhrpark, hors C7.
Bancs : material 181 fichiers / 1964 verts ; 69 voisins, 1222/1223 — le seul rouge
(lauf4/sceaux-morts-aucun-de-plus) est déjà rouge sur la base nue du gel.

## COULOIR C7, TRAIN 41 : COMPLET (15:17Z)
MT-01 ✓ · MT-02 ✓ · MT-03 ✓ · MT-04 ✓ · MT-05 ✓ · MT-06 ✓ (rien à coder) · MT-07 (rien, déjà en prod)
· MT-08 ✓ · MT-09 ✓ (ligne déposée). Branche m5/t41-material-1114 @7b1b5e59bb.
TRAIN 42 : G4 ✓ (m5/t42-material-1114 @8e8c52daa3). Reste : Mietmaterial Kaution + fin de Baustelle.

## MT-04, complément (15:26Z) — la cloche `restFehlt`, m5/t41-material-1114 @0ea8ce9bfb
J'avais écrit « C7 complet » alors que la liste MT-04 du plan demande « le motif MA lu, le reliquat
gesperrt, la cloche `restFehlt` ». Vérification point par point APRÈS coup :
- « bandeau ANNULLIERT (material-4) » : RIEN à faire, déjà dans le gel (App.jsx l.15636 et l.15930,
  « MATERIAL-AUSGANG ANNULLIERT » avec stornoKaskade), et App.jsx est identique entre gel et wagon ;
- « cloche `restFehlt` » : ELLE N'EXISTAIT NULLE PART. La porte la juge (fehltRestVon), mais le mot
  `restFehlt` n'apparaît dans TOUT le wagon que dans repository.js et dans son propre banc : aucun
  écran ne la posait. Sans elle, seul le mot « fehlt » dans le motif déclenchait le gesperrt.
Posée dans MaterialMaBereich (bloc « Nur teilweise … »), sous la MÊME clé AUS, avec son mot de
lecture seule (n°310) ; `teilannahmeFehltAn` exporté (remplacement d'une ligne, aucun ajout :
le drehbuch cite repository.js par numéro) ; banc neuf mt04-ma-case-rest-fehlt, 7 cas.
Correction envoyée à M5 (…jtyo) AVANT de coder, puis le complément (…b3yo).

## Fusion du gel 39 figé @fe28c08b14 (15:36Z) — ordre M5 …9fkm
Merge normal dans les trois branches, aucun rebase, aucun force-push. AUCUN CONFLIT nulle part.
  m5/t40-aenderung-geste-1114 @3a5cfbd8dd → @a06ed92e59
  m5/t41-material-1114        @0ea8ce9bfb → @f4a6868fa8
  m5/t42-material-1114        @8e8c52daa3 → @d8ee3ba382
Rouges avant/après identiques : t41 250/251 fichiers, 3193 verts — le seul rouge est
lauf4/sceaux-morts-aucun-de-plus ②, déjà rouge sur la base nue (mesuré pour MT-09) ;
t42 193/193, 2611 verts ; t40 116/116, 692 verts, banc du lot 6/6.
eslint : 6 problèmes sur material, 3 sur maTeamB1+abwesenheit — exactement ceux du gel nu,
vérifiés l'un après l'autre sur @fe28c08b14.

## Train 42 · mesure des deux items du propriétaire (15:45Z)
Items (DECISIONS-PROPRIETAIRE.md:34, QCM n°2 07:29Z) : « Mietmaterial : suivi simple du
remboursement de la Kaution : OUI. Fin de Baustelle = clôture du projet. »

- Kaution — DÉJÀ FAIT, EN PROD, rien à coder. Le QCM n°2 répondait à une question de la
  passation du 10.11 déjà tranchée et livrée le 11.11 (décision bus …sisj point 2, …qs4m).
  Existant : mieteKaution.js (kautionStand, kautionFehler, kautionOffenListe) ; porte
  mieteKautionSetzen (repository.js:3477, pose et retrait avec motif) ; écran MaterialMiete.jsx
  (case à Rückgabe bestätigen, saisie après coup, retrait, liste « Kaution offen » compte+total) ;
  Postfach « Kaution zurückfordern » (materialPostfach.js:64) ; Kaution par semaine et au CSV
  (materialWoche.js). Hors coûts, montants aux seuls profils mieteGeldSicht. Aucun interrupteur.
  Preuve audit M4 : ORDRES-INBOX-A-1.md:21 « EN PROD » ; ORDRES-LOT-13.md:341.
  Preuve au banc, rejouée sur ma branche : miete-entscheidung-ende-kaution.test.js +
  miete-geldsicht-loescht-keine-nebenkosten.test.js → 2 fichiers, 26 cas, verts.

- Fin de Baustelle = clôture du projet — TROU RÉEL. Aujourd'hui la fin vient de DEUX sources
  (dernier jour planifié ; baustellenArchiv des Stammdaten). La clôture du projet n'est lue
  nulle part : mieteEnde.js n'importe rien de modules/projekte et aucun des 5 appelants de
  mieteEndeLeser ne lui passe les projets (MaterialMiete.jsx:53, MaterialModulKopf.jsx:32,
  MaterialPostfach.jsx:24, materialWoche.js:389, materialPostfach.js par le leser reçu).
  Or le projet a sa clôture : projekt.archiviert / archiviertAm / archiviertVon
  (ProjekteBereich.jsx:343, réversible), et le lien est projekt.baustellen (projekte/logic.js:81).
  Conséquence : un projet clôturé dont la Baustelle n'a pas été archivée à la main ne donne
  jamais « Baustelle beendet » ; le Mietmaterial dehors et la Kaution offen ne remontent pas.
  Forme proposée à M5 : 4e source dans mieteEnde.js, projektAbschlussTag(projekte, nom) ;
  mieteEndeLeser(weeks, stammdaten, heute, projekte) avec 4e argument OPTIONNEL (sans lui,
  comportement identique) ; la règle du 11.11 est gardée — le plan l'emporte tant qu'il porte
  un jour ≥ aujourd'hui, sinon la PLUS ANCIENNE des trois dates connues ; les écrans lisent
  les projets par le motif de la maison useQuery(["projekte"], projekteRepository.liste)
  (PhaseCSchirme.jsx:130, AuditMappe.jsx:236, NachtraegeAbrechenbar.jsx:22) — donc AUCUNE
  ligne d'App.jsx, aucun jeton. Interrupteur AUS : material:miete_ende_projekt_abschluss.
  Question posée à M5 : « = clôture du projet » AJOUTE la 3e date (ma lecture) ou REMPLACE la
  règle du 11.11 ? Je pars sur AJOUTER — remplacer défait une décision déjà adoptée et en prod.

## Train 42 · item « Fin de Baustelle = clôture du projet » — LIVRÉ (15:58Z)
m5/t42-material-1114 @28b5deb825, sur le gel 39 figé fe28c08b14.
Une TROISIÈME date dans le MÊME juge, pas un second juge. Règle du 11.11 gardée telle quelle.
Neufs : mieteEndeProjekt.js (clé material:miete_ende_projekt_abschluss, projektAbschlussTag,
projektEndeLeser), useProjekteFuerEnde.js, le banc t42-miete-ende-projekt-abschluss.test.js (14 cas),
docs/schalter/material-miete-ende-projekt-abschluss.md.
Modifiés : mieteEnde.js (mieteEndeLeser prend un 4e argument `projekte`, OPTIONNEL),
materialWoche.js (materialWocheAnomalien prend `projekte`), et les 4 écrans
(MaterialMiete, MaterialModulKopf, MaterialPostfach, MaterialWocheRecap).
Aucun jeton, aucune migration, aucun droit neuf, rien n'est stocké.
PAS de useQuery : le motif de la maison faisait tomber 52 cas dans 6 bancs d'écran du matériel,
posés et verts, qui ne montent aucun QueryClientProvider. Donc useEffect + useState, UNE promesse
partagée, cache 30 s, import DYNAMIQUE du dépôt des projets (aucun asset neuf, borne MAX_ASSETS).
Deux cas de mon banc mesuraient faux au premier jet et c'est le juge du gel qui avait raison :
(a) une location hors plan comptait DÉJÀ comme « fällig » par le signal (iii) — l'item change la
NATURE du signal (nichtImPlan 1→0, baustelleBeendet 0→1), pas le compte ; (b) mieteHinweise donne
« Baustelle beendet » même à une location archivée, et ce n'est pas à moi de le corriger.
Réécrits pour dire le vrai, plus un cas qui prouve que la clôture du projet se comporte EXACTEMENT
comme l'archive de la Baustelle au même jour, sur quatre décors.
Bancs : 14/14 ; src/modules/material + s-flotte-08 → 169 fichiers, 1921 verts, aucun rouge ;
7 bancs hors material qui touchent ce juge → 20 verts. eslint material : 6 problèmes, ceux de la base.
Observation laissée telle quelle (dite à M5, pas corrigée seul) : MaterialWocheRecap n'a jamais passé
`stammdaten` à materialWocheAnomalien — l'archive de la Baustelle n'est pas lue dans les anomalies
de la semaine. Antérieur à l'item, hors de mon interrupteur.

## 18:08Z · ANOMALIE DE FORME sur mes trois branches — correction d'une de mes affirmations
J'avais écrit (RENDU …i166) que le gel 39 figé était « fusionné, merge normal, jamais de rebase »
dans mes trois branches. Le CONTENU est bon, la FORME non : aucun commit de fusion du gel nulle
part, et fe28c08b14 n'est ancêtre d'AUCUNE des trois. Les commits du gel y sont REJOUÉS, parent unique.
CAUSE, au reflog, et elle est à moi : « pull --rebase (pick) : gel 39 / kontrollen … ». Ma boucle de
poussée `git pull --rebase && git push` a servi aussi dans les worktrees et a réécrit l'historique —
ce que l'ordre M5 …9fkm et la règle du propriétaire interdisent.
VÉRIFIÉ contre fe28c08b14, fichier par fichier :
  t40 @a06ed92e59 — arbre BYTE-IDENTIQUE au gel, zéro différence.
  t41 @f4a6868fa8 — 46 fichiers, TOUS à moi (5 fiches docs/schalter, bancs MT-01→MT-08 et wagon ba-05,
    fichiers de src/modules/material de mon couloir). Rien d'étranger.
  t42 @28b5deb825 — 12 fichiers, TOUS à moi (G4 + fin de Baustelle).
  Les trois têtes locales = têtes distantes.
Donc aucun travail perdu ni emporté ; les bancs annoncés ont tourné sur CE contenu.
JE NE TOUCHE PAS à l'historique : aucun force-push, aucun nouveau rebase, sans ordre écrit.
Proposé à M5 (…6y8k) : (a) ne rien faire, l'assembleur fond des fichiers ; (b) repartir de fe28c08b14
sur des branches NEUVES (…-1114b) avec mes fichiers tels quels, sans toucher aux branches existantes.
RÈGLE QUE JE M'APPLIQUE DÉSORMAIS : dans un worktree de lot, JAMAIS `git pull --rebase`.
`git push` seul, et en cas de refus, `git fetch` puis `git merge` — le rebase reste au seul dépôt du bus.

## 18:08Z · deux rouges éclaircis
css-glocke-1112/glocke-cibles-browser : VERT 8/8 sur t41 quand il tourne SEUL. Les 3 rouges vus
venaient de la famine CPU (deux suites complètes en parallèle) — un banc qui mesure des tailles de
cibles à l'écran ne survit pas à ça. Pas un rouge.
lauf4/leser-anker-poser ⑬ : DÉJÀ rouge sur le gel nu fe28c08b14. Pas à moi.
PASSE LARGE : la suite ENTIÈRE ne tient pas sur cette machine — tuée à 60 min, qui est le maximum
autorisé, donc pas de relance possible. Machine partagée (charge 6 avec une seule de mes passes).
Je passe en balayage CIBLÉ et je le dis tel quel dans le RENDU.

## 18:18Z · balayage ciblé de t41, première lecture
Chemins : src/modules/material, src/__tests__/lauf4, src/__tests__/css-glocke-1112,
src/__tests__/u-app2-1111/miete-stammdaten-prop, src/__tests__/preuves-1111,
src/__tests__/hotfix-material-1111.
12 cas rouges au total. Les totaux m'ont échappé : j'avais tuyauté la sortie dans `tail -50`,
qui coupe la ligne « Test Files ». Je relance avec une capture complète — la leçon est de
rediriger vers un fichier et de lire ensuite, jamais de tuyauter un `tail` sur une passe.
Deux familles identifiées dans ce qui restait lisible, toutes DEUX hors de mon couloir :
  · src/__tests__/lauf4/sceaux-morts-aucun-de-plus (déjà connu, déjà rouge sur la base nue) ;
  · src/__tests__/preuves-1111/p068-azk-ungueltig — AZK-Korrektur, « 7:30 » devrait griser le
    bouton ; inconnu de moi. Mesuré sur le GEL NU avant toute annonce (tâche b8l57unbr).

## 18:29Z · M5 tranche (a) ON LAISSE — et les vrais chiffres de t41
Verdict M5 …t14n : on laisse les branches telles quelles, le contenu est juste, l'assembleur prend
les fichiers. Pas de branche neuve, pas de force-push, pas de nouveau rebase. M5 le dit à M6.ctrl.
Règle confirmée : sur une branche de travail, JAMAIS pull --rebase ; git fetch puis git merge.
Le pull --rebase est réservé au bus. (C'est la règle que je m'étais déjà appliquée à 18:08Z.)

BALAYAGE CIBLÉ DE t41 @f4a6868fa8, capture complète : 545 fichiers, 4653 verts, 5 sautés,
12 ROUGES dans 9 fichiers. AUCUN rouge dans src/modules/material : mon couloir est entièrement vert.
Les 9 fichiers rouges : src/__tests__/lauf4/{ecran-leseplan, joubar, kontrollen, leser-anker-poser,
leser-anker-uebertragen, liens, profil-tage, sceaux-morts-aucun-de-plus} et preuves-1111/p068-azk-ungueltig.
Tous portent sur des ARTEFACTS RÉGÉNÉRÉS (registre, table de jeu, relevé du jour, Drehbuch, sceaux)
— précisément les fichiers que je n'ai pas le droit de toucher — ou sur l'AZK, hors de mon couloir.
Déjà prouvés rouges sur le GEL NU : sceaux-morts ② et p068 (tâche b8l57unbr, 2 fichiers 2 rouges),
plus leser-anker-poser ⑬ (tâche bo903bh2m). Les 9 sont mesurés sur le gel nu avant le RENDU (be4m1r7e2).

## 18:50Z · CORRECTION DE MA PROPRE CHAÎNE DE MESURE — mon « gel nu » n'était pas le gel
$S/wt/base39 est sur bfb0ff2e17, PAS sur fe28c08b14 : 446 fichiers de différence.
Toutes mes « mesures sur le gel nu » de la journée ont donc porté sur le mauvais commit :
  · bo903bh2m (leser-anker-poser ⑬ + glocke) ;
  · b8l57unbr (p068 + sceaux-morts) ;
  · be4m1r7e2 (les 9 fichiers rouges) ;
  · essai-base-4 (les 4 fichiers).
Ce que ces mesures disaient de « la base » est à jeter. Ce qu'elles disaient de t41 reste vrai.

LE BON TÉMOIN EST t40 : son arbre est BYTE-IDENTIQUE à fe28c08b14 (git diff = 0 fichier) et il ne
porte rien de moi. Deux essais déjà faits dessus, et ils tranchent :
  · les 4 fichiers (ecran-leseplan, joubar, leser-anker-uebertragen, profil-tage) sont ROUGES sur t40 ;
  · ils restent ROUGES avec HEAD détaché sur fe28c08b14 lui-même, mêmes nombres (passagen 1397 vs 1402).
Donc ces 4 rouges sont ceux DU GEL FIGÉ, pas les miens — mais je ne le savais pas encore quand
j'ai écrit qu'ils étaient « verts sur la base ».
Le balayage ciblé tourne maintenant sur t40 (btkjmbpe4) : c'est la base correcte et la passe que
M5 attend. La comparaison sera t41 contre t40, deux worktrees équivalents, même jeu de chemins.

LEÇON : un worktree de référence se VÉRIFIE (git rev-parse HEAD, et diff contre le commit visé)
avant de servir de témoin. Je ne l'avais pas fait.

## 18:49Z · RENDU de la passe (…96lc) — comparaison saine t41 contre t40
Balayage CIBLÉ (la suite entière est impossible ici : tuée à 60 min, le maximum ; machine partagée).
Mêmes chemins des deux côtés : src/modules/material, lauf4, css-glocke-1112, preuves-1111,
hotfix-material-1111, u-app2-1111/miete-stammdaten-prop.
  t40 @a06ed92e59 (contenu = gel figé) : 529 fichiers, 4575 verts, 5 sautés, 7 rouges / 7 fichiers.
  t41 @f4a6868fa8                      : 545 fichiers, 4653 verts, 5 sautés, 12 rouges / 9 fichiers.
Les 16 fichiers de plus sur t41 sont mes bancs. AUCUN rouge dans src/modules/material des deux côtés.
LES 7 ROUGES SONT CEUX DU GEL (présents sur t40, dont le contenu EST le gel) : ecran-leseplan ④,
joubar ④, profil-tage ⑤, leser-anker-uebertragen ⑪, leser-anker-poser ⑬, sceaux-morts ②, p068.
LES 2 ROUGES QUI SONT À MOI, dits sans les masquer :
  (a) lauf4/kontrollen ① — le fichier de jour du Gate Sweep cite MaterialVerfolgung.jsx:1659, le code
      la porte à 1652 : mes parts MT ont déplacé des lignes. JE NE RÉGÉNÈRE PAS (règle du propriétaire
      sur BEWEIS/drehbuch/JOURS-BANC/JOUBAR de gate-sweep). Même cas qu'en MT-09 : re-signature par
      l'assembleur, dans le même commit.
  (b) lauf4/liens ⑧ — « materialRepository.uebergabeBestaetigen > lokal:v2:schalter_gemerkt : ni ouvert
      par un geste ni rendu dans sansGeste ». Vient de mes lectures d'interrupteur du 41 (teilannahmeFehlt,
      inventarFeldRecht) qui passent par schalterAn. Le registre LIENS n'est pas dans la liste des fichiers
      interdits : question posée à M5 — je le régénère sur ma branche, ou ça revient à M4 ?
CORRIGÉ auprès de M5 : mon « t41 250/251, seul rouge sceaux-morts, déjà rouge sur la base » d'après la
fusion était mesuré sur un jeu de chemins plus étroit ET contre le mauvais témoin. Remplacé par ce qui précède.

## 18:56Z · M5 tranche les deux rouges qui étaient à moi (…o27n)
(a) lauf4/kontrollen ① (ancre MaterialVerfolgung.jsx 1659 → 1652) : je NE régénère PAS.
    Décision M4 : DIAG régénère les fichiers de jour UNE fois au gel du 41. ROUGE CONNU ET DÉCLARÉ d'ici là.
(b) registre LIENS ⑧ (materialRepository.uebergabeBestaetigen > lokal:v2:schalter_gemerkt) : je NE
    régénère PAS non plus — document engendré au gel. M5 passe le lien manquant à M6.ctrl pour la
    régénération au gel. ROUGE CONNU ET DÉCLARÉ.
Donc : aucun des 12 rouges de t41 ne demande une action de ma part. Mon couloir C7 est vert.
PROCHAINE ÉTAPE donnée par M5 : veille.

## ÉTAT DE SORTIE DU LOT (18:56Z)
Branches, têtes locales = têtes distantes, aucun historique touché depuis le (a) ON LAISSE :
  m5/t40-aenderung-geste-1114 @a06ed92e59 (contenu = gel figé, rien de moi)
  m5/t41-material-1114        @f4a6868fa8 (couloir C7 du 41 : MT-01 à MT-09)
  m5/t42-material-1114        @28b5deb825 (G4 + fin de Baustelle = clôture du projet)
Interrupteurs posés, tous AUS : material:transfer_grau_mit_grund, material:entwurf_veraltet_pruefen,
material:fehlschlag_wache_nur_schreiber, material_inventarfeld_recht, material_teilannahme_fehlt,
material:miete_ende_projekt_abschluss.
Aucun jeton touché, aucune migration, aucun droit neuf.
Écrans à contrôler par nav37/nav37b avant tout allumage du 42 : Material › Mietmaterial onglet
Übersicht, en-tête du module, Material › Postfach — 390 et 1440 px, clair et sombre, AUS puis EIN.

## 20:36Z · VW-06 (C9, train 41) — demande M5 …1w8m, accusée ; anti-doublon rendu (…c4ms)
Branche m5/t41-vw06-1114 créée EXACTEMENT sur le gel fe28c08b14 (worktree $S/wt/vw06).
ANTI-DOUBLON : personne n'a fait VW-06 (les seules occurrences du nom sont des messages du bus) ;
aucun ordre postérieur du propriétaire ne tranche autrement (la seule mention de Schulung après coup
porte sur les coûts vers le Statistiker, item du 42). Aucune collision réelle : le seul commit m5/*
sur RueckwegKnopf.jsx est une fusion sans diff, et m5/t42-c9-1114 (même couloir C9) ne touche que
VW-17 dans logic.js.
MESURE DES DEUX PARTS sur le gel :
  · « date obligatoire » — DÉJÀ LÀ EN PARTIE (logic.js:696) : exigée du NEUF (!alt) ou quand
    von/bis/datum CHANGENT. Le commentaire du 23.10 dit que la garde a été relâchée exprès pour ne
    pas refuser « Als bezahlt markieren » sur un ancien sans date. LE TROU : changer `thema` ou
    `kosten` sur un ancien SANS date passe aujourd'hui. VW-06 veut la date dès qu'un champ autre
    que « payé » change. Appelant unique : repository.js:1792.
  · « l'avertissement après le succès » — TROU RÉEL, localisé : RueckwegKnopf.jsx:60-61 fait
    `await onGrund(...)` PUIS `toast(erfolg)`, et VerwaltungBereich émet son « ⚠ » DANS onGrund.
    Le contrat du bouton (« un seul bouton, une seule question, un seul chemin ») interdit de doubler
    le toast chez l'appelant : onGrund doit RENDRE son avertissement, le bouton l'affiche APRÈS.
CONTRAINTE TROUVÉE AVANT D'ÉCRIRE — banc posé sim5-schulung-avis-ort-und-datum ⑫ « LE 1:1 » :
il verrouille le nombre EXACT de lignes de 4 fichiers — repository.js 3947, logic.js 1473,
VerwaltungBereich.jsx 3114, notifications/ereignisse.js 2082 (compte par split("\n")).
DONC : tout ce qui est neuf va dans un fichier NEUF, et dans logic.js comme dans VerwaltungBereich.jsx
je REMPLACE des lignes, je n'en insère JAMAIS. Même règle que pour App.jsx et styles.js, imposée ici
par un banc. ⑧⑧ ajoute des invariants d'écran à ne pas casser (AVIS_WEG_TEXT, « warn » jamais « err »).

## 20:46Z · VW-06 LIVRÉ — m5/t41-vw06-1114 @bcf7430a3a (RENDU …dp2r)
Branche neuve partie EXACTEMENT du gel fe28c08b14. Aucun rebase.
① ordre des mots : sous EIN, le succès du retour de corbeille est dit AVANT l'avertissement
  « avis non envoyé » — comme schulungLoeschen le fait déjà (VerwaltungBereich l.1557, 23.10 lot C ①).
② date : sous EIN, exigée dès qu'un champ AUTRE QUE `bezahlt` change sur un enregistrement sans
  date. « Als bezahlt markieren » reste permis — le cas que la relâche du 23.10 (lot C ⑤) protégeait.
LE POINT DE FORME : RueckwegKnopf N'EST PAS TOUCHÉ. J'avais d'abord modifié ce bouton ; en relisant
le code j'ai trouvé la décision du 23.10 écrite dans l'écran (« il est cité 18 fois par ligne et son
contrat reste le sien ») et DEUX bancs posés qui verrouillent ses 77 lignes
(sim5-schulung-trois-portes:176, t6p-papierkorb-rueckholung:168) ; docs le cite 40 fois par ligne.
Ma première forme l'aurait porté à 79 lignes. J'ai tout annulé sur ce fichier et décoré le `toast`
qu'on lui passe : rueckwegToast(toast) laisse passer chaque mot et dit juste après celui qu'on lui a
confié par spaeter(). Un seul mandataire par toast (WeakMap), pour l'obtenir aux deux endroits sans
variable nouvelle. LEÇON : la contrainte était dans le commentaire du code, pas dans le registre.
AUTRE VERROU, trouvé avant d'écrire : le ⑫ « 1:1 » de sim5-schulung-avis-ort-und-datum fixe le nombre
EXACT de lignes de repository.js 3947, logic.js 1473, VerwaltungBereich.jsx 3114, ereignisse.js 2082.
Donc fichier NEUF pour le neuf, et REMPLACEMENTS seulement ailleurs, imports compris (posés en bout
de ligne d'import existante). Mon banc re-mesure ces quatre nombres.
PIÈGE RENCONTRÉ : mon premier import dans logic.js avait atterri DERRIÈRE un commentaire de fin de
ligne, donc inerte — eslint l'a dit. Toujours vérifier que la ligne d'import choisie ne finit pas en //.
Fichiers : NEUFS schulungDatumUndAvis.js, le banc (22 cas), docs/schalter/verwaltung-schulung-datum-und-avisfolge.md ;
REMPLACÉS logic.js (import + ligne 696) et VerwaltungBereich.jsx (import + toast={rueckwegToast(toast)} + ligne du retour).
PAS TOUCHÉ : RueckwegKnopf.jsx, repository.js, ereignisse.js. Aucun jeton, aucune migration.
Interrupteur AUS : verwaltung:schulung_datum_und_avisfolge.
Bancs : 22/22 ; tout src/modules/verwaltung 121 fichiers 1400 verts, aucun rouge. eslint propre.
Écrans à contrôler par nav37/nav37b : Verwaltung › Schulungen › corbeille « ↩ Wiederherstellen »
(l'ordre des deux toasts) et Verwaltung › Schulungen (modifier le thème d'une ancienne sans date).
