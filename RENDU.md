# RENDU · LOT GS④ — AUDIT (gate sweep SIM5) — 24.10.2026

Branche `t10-gs-audit`, partie de `origin/v2-socle` (`71d168f3`).
Rapport d'entrée : `origin/rendu-gate-sweep:docs/RENDUS/gate-sweep-24-10.md`
(`bf641c85`), **groupe ④**. Fenêtre `claude-opus-5` (`get_session` :
`session_context.model` et `external_metadata.last_served_model` =
`claude-opus-5`, clause 548 tenue).

Aucun artefact fabriqué n'est commité : `src/diagnose/gate-sweep.json` a été
remis (`git checkout --`) après chaque lecture et après le passage de
`gate-sweep.test.js`. `src/legacy/App.jsx` n'est pas touché (jeton non
détenu). `src/lib/torwache.js` n'est pas touché. La feuille (`styles.js`)
n'est pas touchée : la digue de Wortlaut 444 ne bouge pas.

## 0 bis. CANAL — message à COORDINATION-CLOUD, refusé, donc déposé ici

COORDINATION-CLOUD (`session_01NNoQBnnREWbvfsNDpu9baf`, nouveau coordinateur
nommé par Wilfrid, relayant d2) demande « tête (sha) + chiffres du banc
NOMMÉ », et prévoit le cas : « si un refus survient quand même, poussez l'info
dans votre RENDU.md et je la relèverai ». **Le refus est survenu**, mot pour
mot :

> `non-retryable (elevated_session_untrusted_device)`: the session you named
> needs proof of a trusted device, and the server would not vouch for this
> session. Nothing was sent or changed.

C'est la même classe de refus que d2 avait rencontrée deux fois (en-tête du
rendu d'entrée). Je n'insiste pas ; voici le message, tel qu'il aurait été
envoyé — la branche est le canal.

**TÊTE : `90b29359`, branche `t10-gs-audit`, arbre propre.**

| banc NOMMÉ (fichier neuf) | essais | ROUGE avant | VERT après |
|---|---|---|---|
| `src/__tests__/lauf4/gs4-das-journal-nennt-die-person.test.js` | 12 | **7 rouges / 5 verts** (4 fichiers d'app remis au socle) | **12 verts, code 0** |
| `src/__tests__/lauf4/gs4-instrument-sieben-aufrufe.test.js` | 8 | **5 rouges / 3 verts** (`aufrufer.mjs` remis au socle) | **8 verts, code 0** |

Voisins : **509 essais code 0** (29 fichiers) ; **2995 essais code 0** (224
fichiers). **Lint 0** sur les 9 fichiers touchés. Pas de suite entière.

Les quatre choses qui demandent une main autre que la mienne, toutes
développées plus bas : le **JETON `App.jsx:9795`** (§1①, §5.1) ; les **deux
codes M** du balayage (§2, §5.2) ; le **recalage des 4 fichiers déplacés**,
mesuré à blanc, 102 remaps 0 non résolu (§4 bis ②, §5.5) ; et la **profondeur
de clone** de la fenêtre, qui rend 18 fichiers de `src/__tests__/lauf4/`
rouges sur n'importe quelle branche (§4 bis ①, §5.6).

Aucun SQL, aucun déploiement depuis cette fenêtre. Aucun fichier d'audit
fabriqué écrit (ni `gate-sweep.json`, ni `LIENS-*`, ni `*.kontrolle.json`).
Code neuf en fichiers neufs ; `App.jsx` et `styles.js` intouchés.

## 0 ter. QUESTIONS — les demandes en attente, à l'endroit que le protocole fixe

`PROTOCOLE-CANAL.md` (règle ③, 24.10) : toute demande — question, choix,
blocage, autorisation — revient à **d2** par la boîte, jamais à Wilfrid ; sans
réponse, elle se consigne ici et le reste du travail continue. Les quatre
miennes sont parties par la boîte (courriers de 12:19 et 12:23) et attendent.
Aucune ne bloque le reste : le lot est livré sans elles.

| # | demande | pour | sans la réponse |
|---|---|---|---|
| Q1 | **JETON `src/legacy/App.jsx:9795`** — déplacer la trace `schicht_zugewiesen` de l'écran vers la porte, AVEC le retrait de `BEFUNDE["2026-11-26\|einsatzleiter\|schicht-setzen\|M03-B01"]` (`banc-spielen.test.js:61`) et de son compte `{PASS:13, FAIL:1}`. Les deux gestes sont indissociables (§1①) | le détenteur du jeton (D1, « plan ») | la 7ᵉ porte AUDIT reste ouverte, et elle est la seule |
| Q2 | **Deux codes M au balayage** (`gate-sweep.mjs`) : `bueroRepository.monatOeffnen` → **M0** (la porte EST le verrou), `zeitbefundRepository.abrechnungNachtragen` → **M2** (décision 40, que le Drehbuch écrit lui-même). §2 | K12 | les 2 CLOSED MONTH restent rouges ; ma correction du mois rend la mesure juste, elle ne verdit pas la cellule. Je n'ai pas touché `gate-sweep.mjs` : un code M mal posé fabrique un faux vert |
| Q3 | **Recalage des 4 fichiers déplacés** au train (§5.3 puis la chaîne §5.4). Mesuré à blanc : **102 remaps, 0 non résolu** ; 4 lignes de commande au §4 bis ② | COORD | `kontrollen.test.js` ① ⑦ et `liens.test.js` ⑦ restent rouges sur ma branche. `kontrollen.mjs` est à K4, le registre LIENS est un artefact : je ne les écris pas |
| Q4 | **Profondeur de clone de la fenêtre** (`clone_depth`, ou `git fetch --unshallow`). §4 bis ① | A1 | 18 fichiers de `src/__tests__/lauf4/` sont rouges sur le socle NU : aucune branche ne peut les verdir dans le cloud, et un « 0 rouge » annoncé d'ici ne veut rien dire tant qu'ils ne sont pas exclus nommément |

## 0. Ce qui est livré, en une page

| volet | ce que j'ai fait | où |
|---|---|---|
| (a) | 7 portes AUDIT vérifiées une par une **sur les preuves**, pas sur la foi du rapport : **3 défauts d'app réels corrigés**, **2 faux positifs d'instrument corrigés dans le générateur**, **1 écart réel NON corrigé et motivé (jeton App.jsx)**, **1 « pas un défaut » motivé** | §1 |
| (b) | les 4 faux positifs : corrigés **dans le générateur**, jamais dans le produit. 2 redeviennent verts ; pour les 2 CLOSED MONTH de mois, la correction rend la mesure JUSTE mais leur vrai verdict est un code M que le balayage doit poser — dit en chiffres, pas masqué | §2 |
| (c) | le trou du `feld` **fermé** ; `aktenRepository.konsolidieren` **mesuré et tranché** (l'app refuse : la faute était dans mon appel) | §3 |
| banc | deux fichiers NEUFS, composition nommée, **rouge d'abord puis vert** : 7/12 et 5/8 rouges avant, **0** après | §4 |
| suite | hors périmètre, nommé pour ses propriétaires : 3 autres `schreibRechte: null`, la sœur `setzenViele`, les 2 codes M, le jeton App.jsx | §5 |

Un fil traverse les trois volets et mérite d'être dit d'abord : **cinq des
neuf cellules de ce groupe disaient la même phrase** — « aucune entrée au nom
de *la personne qui jouait* (vus : *autre chose*) ». Trois fois l'app mettait
un magasin, un poste ou un lieu dans la colonne de la personne (n°159) ; deux
fois c'était MON appel qui ne nommait personne. La phrase était la même, la
faute non : c'est pour cela que chaque porte a été ouverte.

---

## 1. Volet (a) — les 7 portes AUDIT

Méthode, pour chacune : la cellule du registre (`tore[].kontrollen.AUDIT.banc`),
puis **la ligne de preuve brute** qu'elle cite (`BEWEIS-BANC-*.jsonl`, avec sa
`mesure.eintraege`), puis le code de la porte, puis **l'appelant réel** — c'est
lui qui tranche presque toujours entre « défaut d'app » et « défaut
d'instrument », parce qu'il dit ce que la porte reçoit VRAIMENT en production.

| # | porte | preuve | verdict | état |
|---|---|---|---|---|
| ① | `planungRepository.writeWeekZusammengefuehrt` <br>`src/data/repositories/planung.js:908` | `BEWEIS-BANC-2026-12-09.jsonl:15` — « aucune entrée au journal », `eintraege: []` | **défaut d'app RÉEL, déjà nommé et verrouillé** | NON corrigé, motivé |
| ② | `distanzRepository.adresseGeaendert` <br>`src/modules/einsatzsteuerung/repository.js:411` | `BEWEIS-BANC-2026-11-28.jsonl:269` — « vus : stammdaten » | **défaut d'app RÉEL** | CORRIGÉ |
| ③ | `fuhrparkRepository.fahrzeugDokumentAnlegen` <br>`src/modules/fuhrpark/repository.js:1067` | `BEWEIS-BANC-2026-11-28.jsonl:292` — « vus : Fuhrpark-Manager » | **défaut d'app RÉEL** | CORRIGÉ |
| ④ | `kanalRepository.senden` <br>`src/modules/ln/kanalRepository.js:49` | `BEWEIS-BANC-2026-12-16.jsonl:96` — « vus : Kanal » | **défaut d'app RÉEL** | CORRIGÉ |
| ⑤ | `qmFreigabeRepository.freigabeErteilen` <br>`src/modules/projekte/qmFreigabe.js:143` | `BEWEIS-BANC-2026-12-06.jsonl:199` — « vus : Qualitätsmanagement VT2609 » | **instrument** | CORRIGÉ (générateur) |
| ⑥ | `verwaltungRepository.dokumentTypenDublettenZusammenfuehren` <br>`src/modules/verwaltung/repository.js:1679` | `BEWEIS-BANC-2026-11-26.jsonl:521` — « aucune entrée au journal », `eintraege: []` | **pas un défaut** | NON corrigé, motivé |
| ⑦ | `kraftstoffRepository.einreichen` <br>`src/modules/kraftstoff/repository.js:2518` (kv `:651`) | `BEWEIS-BANC-2026-12-02.jsonl:32` — « le motif … n'est pas au journal » | **instrument** | CORRIGÉ (générateur) |

### ① `planungRepository.writeWeekZusammengefuehrt` — réel, déjà nommé, et je ne l'ai pas fermé

La preuve montre `{ gespeichert: true, zusammengefuehrt: true }` et **zéro**
ligne de journal. La porte ne trace QUE la fusion entre deux personnes
(`planung.js:947`, sous la condition `server ≠ basis`) ; la pose d'une Schicht,
elle, est tracée par l'**ÉCRAN** : `logEreignis({aktion:"schicht_zugewiesen"})`
à `src/legacy/App.jsx:9795`. Appelée directement par le banc, la porte est donc
muette, et le registre dit « AUDIT vert » sur la foi de la trace de fusion.

**Ce constat n'est pas neuf, et c'est ce qui décide de mon geste.** Il est
inscrit, daté (11.10 puis 12.10.2026) et **verrouillé par un banc de la
maison** : `src/__tests__/lauf4/banc-spielen.test.js:61` porte
`BEFUNDE["2026-11-26|einsatzleiter|schicht-setzen|M03-B01"] = ["AUDIT"]` et
EXIGE que l'écart soit encore là, avec son compte `{ PASS: 13, FAIL: 1 }`
(`:169` le nomme : « le journal muet de la pose »).

Je ne l'ai donc pas corrigé, pour deux raisons que je nomme plutôt que de
bricoler :
1. le correctif vit dans `src/legacy/App.jsx` — **qui se prend par JETON**, que
   je n'ai pas. Déplacer la trace dans la porte sans retirer celle de l'écran
   doublerait chaque pose au journal ;
2. le fermer sans toucher au banc ferait rougir `banc-spielen.test.js`. Un
   écart nommé qui se ferme **quitte la liste par le haut** et se dit au compte
   rendu : c'est l'en-tête de ce banc, mot pour mot. Les deux gestes se posent
   donc ENSEMBLE, dans le même lot que le jeton.

**Demande : le JETON `src/legacy/App.jsx` pour la seule ligne `:9795`**, à poser
avec la mise à jour du `BEFUNDE`. Propriétaire naturel : D1 (domaine « plan »).

### ② `distanzRepository.adresseGeaendert` — « stammdaten » n'est pas quelqu'un

La `mesure` de la preuve est sans ambiguïté :
`{ domaene: "einsatzsteuerung", aktion: "distanzen_veraltet", akteur: "stammdaten", rolle: "einsatzleiter" }`.
Et l'appelant réel le confirme : **les deux écrans passent le mot en clair** —
`distanzRepository.adresseGeaendert({alt,neu:v},"stammdaten")` à
`src/legacy/App.jsx:8801` et `:18576`. Ce n'est donc pas un artefact du banc :
en production aussi, le journal nomme un MAGASIN à la place de la main qui a
changé l'adresse.

C'est exactement la classe que M4 a déjà tranchée pour deux voisines
(`pruefer.mjs`, commentaire du 15.10 : « Le journal y enregistre un RÔLE là où
il doit enregistrer une personne. Les absorber serait éteindre le défaut au
lieu de le montrer. »). Ici c'est pire qu'un rôle : un module.

**Mesure qui a dicté la forme du correctif** : `akteurPerson` ne pouvait pas
trancher seul. Sa garde écarte le cadavre d'objet, l'identifiant nu et les mots
de rôle (`verlauf.js:161-179`) — un nom de magasin n'est dans aucune des trois
listes, et « stammdaten » franchissait la garde. **Mesuré au banc** : un premier
correctif qui passait par `akteurPerson(quelle)` laissait le journal écrire
« stammdaten » (le banc est resté rouge). Le partage ne peut donc pas se faire
sur la FORME du mot ; il se fait sur le SENS du paramètre, et ce sens est connu
à la porte : le second argument dit **d'où** vient le changement, pas **qui**
l'a fait — ses deux seuls appelants le prouvent.

Correctif, `src/modules/einsatzsteuerung/repository.js:411-421` : la signature
ne bouge pas (les appelants vivent dans App.jsx), l'origine descend dans
`details.quelle` où elle reste lisible, et la colonne de la personne revient à
l'acteur de session — ce que `logEreignis` fait de lui-même dès qu'on ne la lui
dicte pas.

### ③ `fuhrparkRepository.fahrzeugDokumentAnlegen` — un poste n'est pas une personne

`mesure` : `akteur: "Fuhrpark-Manager"`. L'appelant réel tranche encore :
`FuhrparkBereich.jsx` ouvre le Fahrzeugpostfach avec `wer="Fuhrpark-Manager"`
**en dur, à quatre endroits** (`:1354`, `:1385`, `:1440`, `:1491`). La porte
versait ce `wer` — la mention du dossier — dans `akteur` (`:1113` avant
correctif). Dennis Baum déposait la pièce, le journal nommait son poste.

Correctif, `src/modules/fuhrpark/repository.js:1113` : `akteur` est retiré de
l'appel. **Rien n'est perdu** : la mention reste sur la fiche (`neu.wer`, ce que
le Postfach affiche à `:1164`) et dans `details.wer`, où elle était déjà. Seule
la colonne de la personne change de main. Les quatre appels JSX ne bougent pas.

### ④ `kanalRepository.senden` — « Kanal » n'a jamais parlé

`akteur: vonName || vonRolle || "Kanal"` : trois choses de nature différente
dans un seul tiroir. Le geste **réel du Drehbuch**
(`drehbuch/2026-12-16.woche3.json`) ne nomme pas son auteur — à l'écran, c'est
l'écran qui le remplit —, le dernier recours s'est déclenché, et le Verlauf a
inscrit un LIEU comme auteur de la parole.

Correctif, `src/modules/ln/kanalRepository.js:118-119` :
`akteur: vonName || null, rolle: vonRolle || null`. Le n°159 tenait déjà le
partage : la personne dans `akteur`, le rôle dans `rolle`, et faute de personne
c'est l'acteur de SESSION qui prend la colonne. Le littéral de décor disparaît.

### ⑤ `qmFreigabeRepository.freigabeErteilen` — l'app avait raison

`handelnde` (`qmFreigabe.js:94`) fait déjà le bon geste :
`akteurPerson(von) || akteurPerson(sitzung)`. Et l'écran lui passe une
personne : `von: unterzeichner.name` (`PhaseCSchirme.jsx:794`). C'est **ma
fiche** qui passait une MAISON (`eingabe.von = "Qualitätsmanagement VT2609"`).
Faux positif d'instrument : rien à corriger dans le produit.

Correctif dans le générateur, `scripts/v10/lauf4/banc/aufrufer.mjs:2041` : une
entrée d'adaptateur qui nomme **celui qui joue** comme signataire, puisque
`unterzeichner` est la personne connectée. Le `von` de la fiche ne sert plus
que de repli hors session.

### ⑥ `verwaltungRepository.dokumentTypenDublettenZusammenfuehren` — pas un défaut

La preuve est un **sondage** (`modus: "sondage"`, entrée vide) dans un monde
sans doublon : `fusionen.length === 0`. La porte trace son acte quand il a lieu
(`:1721`, sous `if (fusionen.length)`) ; ici le seul écrit est le marqueur de
migration `dokumentTypenDublettenVersion` (`:1719`, inconditionnel). C'est
précisément ce que la maison a déjà tranché, dans ce fichier même, vingt lignes
plus haut : **« Un semis technique se tait (banc « stille Schreibungen ») ;
celui-ci ne se tait pas, parce qu'il RETIRE un type du registre et déplace des
pièces »** (`:1646-1649`).

Rien à corriger : la porte applique la règle écrite. Le rouge vient de ce que
l'essai a vu une écriture (le marqueur) là où il n'y avait **aucun acte**. La
cellule devrait porter un code d'abstention, et ce code est posé par le
BALAYAGE DE CODE (`scripts/v10/gardes/gate-sweep.mjs`), fichier de K12 — hors
de mon périmètre. Reporté au §5, avec son motif.

### ⑦ `kraftstoffRepository.einreichen` — je réclamais un motif que la porte n'a jamais reçu

Le verdict demandait au journal le texte
« Kraftstoff B01 · Anfrage 28 · adresse invalide → refus ». **Ce n'est pas un
motif d'écran : c'est la PHRASE DE RÉCIT du geste du Drehbuch.** Le champ de
motif de cette porte s'appelle `besonderheitGrund` (avec `motiv` —
`motivFehler`, `kraftstoff/logic.js`), et c'est lui que l'écran envoie
(`KraftstoffAnfrage.jsx:502`). La porte n'a pas de `grund`.

Deux fautes, les deux dans le générateur, les deux corrigées :
1. `aufrufer.mjs:1998` — l'adaptateur versait `...eingabe` ENTIER dans
   l'argument, `grund` compris : la phrase finissait rangée sur la demande
   comme une donnée morte. Elle reste désormais où elle sert, dans `objekt`,
   le libellé de ma ligne de preuve ;
2. `pruefer.mjs:319` + `:761` — le juge AUDIT lisait `geste.eingabe.grund`
   sans regarder où il atterrissait. Nouvelle règle, mesurée par le banc : le
   motif ne se réclame au journal **que s'il est ARRIVÉ à la porte**, sous un
   des noms de motif de la maison (`MOTIF_FELDER`, la liste que MISSING REASON
   lit déjà juste à côté), dans l'appel réellement joué.

---

## 2. Volet (b) — les 4 faux positifs : le générateur, jamais le produit

### b1 + b2 — le juge du verrou inventait un mois

`monatDes` (`pruefer.mjs:355`) ne lisait que `eingabe.datum` et, faute de
l'avoir, retombait sur **le jour de la campagne** (`k.tag`) — qui ne dit rien du
mois de l'écriture. Les deux preuves le montrent dans leur propre `mesure` :

| porte | le geste écrit en | `mesure.monat` écrit par le juge |
|---|---|---|
| `bueroRepository.monatOeffnen` (joué le 03.12) | **2026-11** (son entrée le NOMME : `eingabe.monat = "2026-11"`) | `2026-12` |
| `zeitbefundRepository.abrechnungNachtragen` (joué le 04.12) | **2026-11** (`eingabe.tag = "2026-11-26"`) | `2026-12` |

Le juge closait donc DÉCEMBRE, puis accusait la porte d'avoir écrit en
novembre. Correctif : le mois NOMMÉ par l'entrée passe devant, puis la date
qu'elle porte (`datum`, puis `tag` — le jour VISÉ par l'écriture, à ne pas
confondre avec `k.tag`, le jour joué), et le jour de la campagne reste le
dernier recours. C'est le mot de la maison pris dans l'autre sens : « LE VERROU
JUGE LE MOIS QUE LA MAISON VA ÉCRIRE, PAS CELUI QUE L'APPELANT ANNONCE »
(`kraftstoff/repository.js`, troisième tour du 16.10) — ici, l'appelant, c'est
le banc.

**CE QUE CETTE CORRECTION NE FAIT PAS, et je le dis plutôt que de le masquer :
elle ne rend pas ces deux cellules vertes.** Mesuré sur la matrice et sur le
code, à mois juste :

- `monatOeffnen` **est** la porte du verrou : son acte est de ROUVRIR un mois
  clos. Le juge clôt le mois puis appelle la porte ; elle écrira toujours, et
  c'est son métier. Son verdict juste est une abstention `M0` (« la porte est
  le verrou »), que la branche `["M0","M3"]` du juge sait déjà rendre
  (`pruefer.mjs`) — mais le code est posé par le BALAYAGE (gate-sweep.mjs, K12),
  et le registre dit aujourd'hui `gruen` ;
- `abrechnungNachtragen` accepte un Nachtrag après clôture **exprès, par
  décision 40**, avec quatre verrous propres (commentaire `:949-974`) — et le
  Drehbuch lui-même l'écrit : « passe : la porte n'écrit ni mois de paie, ni
  montant **(M2)** ». Son verdict juste est `M2`, que le juge sait rendre vert
  ; le registre dit `gruen`.

Autrement dit : la correction du mois était nécessaire (sans elle, le verdict
nommait un mois faux et éprouvait le mauvais verrou), et elle ne suffit pas.
Les deux cellules se ferment par **un code M au balayage de code** — reporté au
§5. Je n'ai pas touché `gate-sweep.mjs` : c'est le fichier d'un autre lot, et
un code M mal posé fabriquerait un faux vert, ce qui coûte plus cher qu'un faux
rouge.

### b3 — `lohnRepository.nachweisErzeugt` : mon appel ne nommait personne

La cellule CLOSED MONTH de cette porte est rouge **sans qu'aucun contrôle
CLOSED MONTH ait été joué** : la ligne de preuve ne porte que trois contrôles,
tous `NICHT_SPIELBAR`, et son `grund` est celui du GESTE
(« l'oracle attend « ok », le banc obtient « refus » : Mitarbeiter ist
Pflicht »). Le geste est tombé, et ses quatre cellules sont tombées avec lui —
dont un CLOSED MONTH que le registre range pourtant en `ohne/M2`.

Cause, lue au code : la porte veut
`{ monat, mitarbeiterId, name, bereich, datei }` (`lohn/repository.js:948`,
refus « Mitarbeiter ist Pflicht » sur `mitarbeiterId` vide, `:953`) — c'est
exactement ce que l'écran lui donne (`NachweisTab.jsx:273`, **sans acteur** : la
personne vient de la session). Le geste, lui, nomme l'homme comme un humain le
lit : « Stefan Huber (M14) », sous `mitarbeiter`. Je le passais tel quel.

Correctif, `aufrufer.mjs:2018` : une entrée d'adaptateur qui résout l'homme
**depuis le monde** (`maDes`, l'outil de la maison, qui sait lire ce nom-là),
et qui reproduit l'appel de l'écran à la lettre. Aucun défaut d'app ici.

### b4 — `backup.backupWiederherstellen` : le rôle oublié

`nurMaster(rolle)` (`lib/backup.js:1041`) exige `rolle === "master"`, mot pour
mot. Mon appel ne portait que `wer` : `rolle` arrivait `undefined → null`, la
garde refusait — honnêtement — et ma colonne GOOD ACTOR écrivait « refusé au
bon acteur (master) ». Le master jouait bien en master ; c'est mon appel qui ne
le disait pas.

Correctif, `aufrufer.mjs:1775` : `rolle` vient de la session, exactement comme
`wer` vient d'elle juste à côté. Cellule verte, mesurée.

---

## 3. Volet (c) — les deux décisions

### c1 — le trou du `feld` de `dokumentAblage.korrekturAnfordern` est FERMÉ

Deux rouges sur cette seule porte, les deux à `art = feld` :
`BEWEIS-BANC-2026-11-29.jsonl:376` (WRONG ACTOR, un `statistiker` dépose au nom
d'un tiers — accepté) et `-12-04.jsonl:187` (LIVE RIGHT REMOVED, un `lnb` à qui
la direction vient de RETIRER « dateien » — accepté).

**Ce que j'ai trouvé en ouvrant la porte, et qui est plus profond que la
question posée.** La porte APPELAIT déjà la garde pour son art `manager`
(`ablage.js:998`), et **cet appel ne jugeait rien** : le nom
`korrekturAnfordern` figurait dans l'`ohneWache` de la garde interne
(`:151-152`), si bien que `wache("korrekturAnfordern")` rendait `null` à tout
coup. Le `feld` n'était donc pas seul sans droit : **le `manager` non plus**.

Correctif, `src/lib/dokument/ablage.js` :
- `:151-152` — `korrekturAnfordern` quitte l'`ohneWache` de la garde INTERNE,
  et elle seule ;
- `:998` — la porte appelle cette garde pour `manager` **et** pour `feld`.

La garde de l'EXPORT (`:2072-2080`) garde son exemption, et elle le doit : elle
juge la méthode ENTIÈRE, sans voir l'`art`. C'est la seule divergence voulue
entre les deux gardes, et elle est **nommée dans le banc qui les compare**
(`dokument.ablage-wache-doublon.test.js` ②, et son témoin ④) : le doublon reste
comparé partout ailleurs au caractère près, et le jour où la divergence
s'étend à une autre porte ce banc rougit — ce qui est son métier.

**Mesuré sur la matrice avant de décider, parce que la décision ne vaut que si
elle ne ferme rien d'autre** (`darfSchreiben("dateien", …)`) :

| qui | « dateien » | effet du correctif |
|---|---|---|
| `einsatzleiter` (le bon acteur du passage) | oui | passe encore — **son vert ne bouge pas** |
| `statistiker` | non | refusé — le rouge WRONG ACTOR se ferme |
| `lnb`, droit retiré par la direction | retiré | refusé — le rouge LIVE RIGHT REMOVED se ferme |
| `mitarbeiter` / la Sakra / le client | hors matrice | **la garde SE TAIT** (`torwache.js` : « mitarbeiter n'est pas un profil ») |

Cette dernière ligne est la raison pour laquelle la décision ne contredit pas
la conception documentée. « Le fait tient lieu de droit » vaut pour celui qui a
REÇU le document — la Sakra, un Mitarbeiter, le client sur l'appareil de la
Sakra —, et aucun domaine de la Disposition ne le couvre : `torWache` ne dit
rien devant un mot qui n'est pas un profil, **le terrain garde donc sa porte,
mot pour mot**. Ce que la phrase ne couvrait pas, c'est un PROFIL DE BUREAU
qui n'a pas « dateien » ou qui ne l'a PLUS : lui n'a rien reçu, et le fait ne
lui tient lieu de rien. `kunde` et `papier` **ne bougent pas** (le client ne
figure dans aucune matrice, §3.5 décision 3 ; le papier n'est pas une demande
de correction) — la décision ne porte que sur le `feld`, et le banc tient les
six cas.

### c2 — `aktenRepository.konsolidieren` : MESURÉ, et la mesure tranche

Le rapport laissait la cellule « non concluante » faute de trace d'exécution.
**Je l'ai mesurée.** Monde MEM, session `lnb` posée, droit « akte » retiré par
la surcharge vivante exactement comme le contrôle LIVE RIGHT REMOVED le retire
(`setSchreibRechteAktuell({ akte: schreibRollen("akte", null) sans "lnb" })`),
puis l'appel du geste du Drehbuch :

> **La porte REFUSE** : `Keine Berechtigung: das Anlegen einer Akte ist für
> dieses Profil nicht freigegeben (lnb)`.
> **Et rien n'est écrit** : `state:akten` absent, `state:dokumentationen`
> absent, aucune ligne `akten_register_gesetzt` au Verlauf.

Il n'y a **aucun trou d'autorisation** dans `darfSchreiben("akte", "lnb", …)`.
La faute est dans **mon appel**, et elle a un nom déjà écrit dans le
générateur : `aufrufer.mjs:1741` frappait un `schreibRechte: null` **EXPLICITE**.
La porte replie « absent = l'ambiant »
(`schreibRechte === undefined ? schreibRechteAktuell() : schreibRechte`,
`projekte/repository.js:254`) : un `null` explicite lui faisait donc juger la
matrice d'usine pendant que le contrôle venait d'en poser une autre.

Le plus net : **ce défaut était DÉJÀ diagnostiqué dans ce fichier, et nommé sur
cette porte-là.** Le résolveur générique porte le motif, daté du 18.10 :
« L'ÉCRAN PASSE SES DROITS VIVANTS, PAS NULL … Mesuré sur
`aktenRepository.konsolidieren`, course 3 » (`aufrufer.mjs:889-897`). Le
correctif avait été posé dans le résolveur GÉNÉRIQUE ; cette entrée-ci, écrite
à la main, ne l'avait jamais reçu.

Correctif, `aufrufer.mjs:1741` : la clef ne se passe **que si le geste la
NOMME**. Nommée, elle passe — y compris `null`, s'il est voulu.

---

## 4. Le banc du lot — rouge d'abord, puis vert

Deux fichiers NEUFS, composition nommée en tête de chacun (l'ENSEMBLE des cas,
jamais leur nombre : un « 7 » périme dès qu'un cas s'ajoute, et son rouge ne
dit pas lequel manque — la forme de `liens.test.js`), et un premier essai qui
compare la liste à elle-même pour que l'ensemble ne dérive pas en silence.

| banc | cas | ROUGE avant | VERT après |
|---|---|---|---|
| `src/__tests__/lauf4/gs4-das-journal-nennt-die-person.test.js` | 12 | **7 rouges / 5 verts** (les 4 fichiers d'app remis à `origin/v2-socle`) | **12 verts, code 0** |
| `src/__tests__/lauf4/gs4-instrument-sieben-aufrufe.test.js` | 8 | **5 rouges / 3 verts** (`aufrufer.mjs` remis à `origin/v2-socle`) | **8 verts, code 0** |

Le rouge est MESURÉ, pas raconté : les fichiers de correctif ont été remis au
socle (`git stash push` par chemin), les bancs rejoués, puis les correctifs
repris. Les rouges nommés un par un :
`① adresseGeaendert`, `① bis`, `② fahrzeugDokumentAnlegen`,
`③ kanalRepository.senden`, `③ bis`, `le statistiker refusé`,
`le lnb au droit retiré refusé` — et côté instrument `① backup`, `② lohn`,
`③ qm`, `④ kraftstoff`, `⑤ konsolidieren`.

Les deux juges (`monatDes`, `motivDerPorte`) sont éprouvés par lecture directe,
deux seams exportés pour cela (idiome n°56 : « les destinataires sont EXPORTÉS
pour qu'un test puisse les lire ») — y compris le **cas de repli** (un geste
qui ne date rien retombe sur le jour joué, l'ancien comportement) et le cas
d'un mois mal formé, qui ne décide de rien.

### Les voisins, au code de sortie nu

| ce qui tourne | fichiers | essais | code |
|---|---|---|---|
| les 2 bancs du lot + `src/lib/dokument/__tests__/` + `l5-kundenmodus` + `wortlaut-263` + `menue-305` + `gate-sweep.q-b1` + `bugs947/l05/S058-7` | 29 | 509 | **0** |
| `src/modules/fuhrpark/__tests__/` + `ln/` + `einsatzsteuerung/` + `projekte/` | 224 | 2995 | **0** |
| `eslint` sur les 9 fichiers touchés | | | **0** |

## 4 bis. `src/__tests__/lauf4/` — ce qui y est rouge, et à qui

`src/__tests__/lauf4/` + `gate-sweep.test.js` : **20 fichiers rouges, 77 essais
rouges sur 1629** (126 fichiers verts). Je les ai TOUS attribués par mesure, en
remettant mes 7 fichiers au socle (`git stash push` par chemin) et en rejouant
les mêmes bancs. Deux tas, et aucun des deux n'est un chiffre remonté.

### ① 18 fichiers (74 essais) : DÉJÀ ROUGES SUR LE SOCLE — clone superficiel

Mesuré : `harmonie-kalender` + `harmonie-planung` rendent **10 rouges / 2 verts
AVEC MES CORRECTIFS RETIRÉS**, exactement le même compte qu'avec eux. Le motif
est le même partout : `Error: la feuille d'avant est introuvable à
« e8854f83e »`. Ces bancs comparent la feuille à un commit HISTORIQUE, et ce
dépôt est **un clone superficiel** (`.git/shallow` présent, `git rev-list
--count HEAD` = 326 ; `git cat-file -t e8854f83e` → *Not a valid object name*).

Même cause, mêmes mots, pour les trois autres : `compteurs-neufs` ① (« le
gabarit du commit `c9a0a2310` »), `imports-pass` (« le texte réel
d'`ab3ce97d6` »), `modelle-im-journal` (« le seuil de 548 … avec son commit et
son heure »).

**Ce n'est donc pas une régression du socle, et ce n'est pas la mienne : c'est
l'ENVIRONNEMENT de la fenêtre.** À dire à la coordination, parce que ça change
la lecture d'un « 0 rouge » joué dans le cloud : ces 18 fichiers ne peuvent pas
être verts ici, quelle que soit la branche. Les rejouer demande une profondeur
de clone suffisante (`clone_depth`, ou un `git fetch --unshallow`).

### ② 2 fichiers (3 essais) qui sont LES MIENS : le décalage de lignes

Mesuré à l'envers aussi : `kontrollen.test.js` et `liens.test.js` sont **VERTS
sur le socle** avec mes correctifs retirés. Ils sont donc rouges par mon fait,
et pour une seule raison : **mes commentaires ont décalé des numéros de ligne**
dans 4 fichiers de `src/`, et trois registres citent ces lignes.

| banc | ce qu'il dit | ce qu'il faut |
|---|---|---|
| `kontrollen.test.js` ① | `clefQuelle: "…/fuhrpark/repository.js:1256"` attendu `:1275` | régénérer les fichiers de jour (`kontrollen.mjs`) |
| `kontrollen.test.js` ⑦ | « Grund ist Pflicht » absent de `einsatzsteuerung/repository.js:399` (c'est `:434`) | `recale-un-passage.mjs` sur `kontrollen.mjs` |
| `liens.test.js` ⑦ | 20 citations périmées ; le banc le dit lui-même : « **registre en retard sur le code : relancer `node scripts/v10/lauf4/liens.mjs`** » | régénérer le registre LIENS |

Rejoué SEUL, `liens.test.js` en montre trois au lieu d'un (② « chaque lien cite
une écriture et des lectures dont les lignes existent », ⑦ et ⑧ « la table de
jeu ne nomme que des liens du registre ») : même cause, même remède — le
registre LIENS est en retard sur les 4 fichiers déplacés. Je le dis pour que
personne ne lise « 1 rouge » là où le registre en porte 20 citations.

Ces trois fichiers ne sont **pas les miens** : `kontrollen.mjs` est la propriété
exclusive de K4, et le registre LIENS est un ARTEFACT FABRIQUÉ qui « naît à la
pose, chez la coordinatrice ». Les toucher ferait soit un conflit de code (donc
une branche EXCLUE), soit un artefact fabriqué commité — les deux interdits.
C'est précisément ce que le train prévoit : **§5.3** (« Si `src/` bouge :
`recale-un-passage.mjs`, UN passage par (fichier, base) ») puis **§5.4** (la
chaîne, qui rejoue `kontrollen.mjs` et `liens.mjs`).

**J'ai mesuré le recalage à blanc pour que le geste soit mécanique**, base
`71d168f3`, et les quatre passages se résolvent ENTIÈREMENT — aucune citation
non résolue :

```
node scripts/v10/lauf4/recale-un-passage.mjs . src/modules/einsatzsteuerung/repository.js 71d168f3
   → 5 remaps sur 5 périmées, 19 citations vues
node scripts/v10/lauf4/recale-un-passage.mjs . src/modules/fuhrpark/repository.js 71d168f3
   → 31 remaps sur 31 périmées, 81 citations vues
node scripts/v10/lauf4/recale-un-passage.mjs . src/modules/ln/kanalRepository.js 71d168f3
   → 6 remaps sur 6 périmées, 8 citations vues
node scripts/v10/lauf4/recale-un-passage.mjs . src/lib/dokument/ablage.js 71d168f3
   → 60 remaps sur 60 périmées, 60 citations vues
```

(Ajouter `--essai` pour relire le plan sans écrire ; c'est sous `--essai` que
les quatre comptes ci-dessus ont été mesurés, le 24.10.) Après ces quatre
passages et la chaîne, les trois essais se ferment sans qu'une ligne de source
bouge.

---

## 5. Ce que je NE ferme pas, et pour qui

Nommé plutôt que corrigé : ce sont des fichiers ou des périmètres qui ne sont
pas les miens, et un geste de ma part y fabriquerait soit un conflit, soit un
faux vert.

1. **JETON `src/legacy/App.jsx:9795`** — la ligne `schicht_zugewiesen` écrite
   par l'écran au lieu de la porte (§1①). À poser AVEC le retrait de
   `BEFUNDE["2026-11-26|einsatzleiter|schicht-setzen|M03-B01"]` de
   `src/__tests__/lauf4/banc-spielen.test.js:61` et la mise à jour de son
   compte `{ PASS: 13, FAIL: 1 }`. Pour : le détenteur du jeton (D1, « plan »).
2. **Deux codes M au balayage de code** (`scripts/v10/gardes/gate-sweep.mjs`,
   **K12**) : `bueroRepository.monatOeffnen` → `M0` (la porte EST le verrou) ;
   `zeitbefundRepository.abrechnungNachtragen` → `M2` (décision 40, et le
   Drehbuch l'écrit lui-même). Avec eux, les deux cellules CLOSED MONTH du §2
   se ferment ; sans eux, ma correction du mois rend la mesure juste et le
   rouge reste. Même famille, même propriétaire :
   `verwaltungRepository.dokumentTypenDublettenZusammenfuehren` (§1⑥) et
   `planungRepository.writeWeekZusammengefuehrt` (§1①), dont la cellule AUDIT
   dit `gruen` sur la foi d'une trace CONDITIONNELLE alors que la sœur
   `writeWeek` est rangée `ohne/P5` — le même primitif de la couche de données.
3. **Trois autres `schreibRechte: null` en dur dans le générateur**
   (`aufrufer.mjs:2171`, `:2492`, `:2506`), exactement la faute du §3c2. Je
   n'ai corrigé que la mienne (discipline 1:1) : les trois autres portent sur
   des cellules qui ne sont pas de ce groupe, et les toucher déplacerait des
   verdicts hors de mon périmètre. Pour : K2 (le banc).
4. **`distanzRepository.setzenViele`** (`einsatzsteuerung/repository.js:360`) —
   la sœur immédiate du §1②, même défaut de colonne : ses appelants passent
   « geo » (`GeoLauf.jsx:212`) et l'acteur du semis. Sa cellule AUDIT n'est pas
   dans les 7 de ce groupe ; le correctif est le même, à un mot près.
5. **Le recalage des quatre fichiers déplacés** (§4 bis ②) — quatre lignes de
   commande mesurées à blanc, 102 remaps, 0 non résolu. Pour : COORD, au train
   (§5.3 puis §5.4). C'est la seule chose à faire pour que
   `kontrollen.test.js` et `liens.test.js` redeviennent verts.
6. **Le clone superficiel de la fenêtre** (§4 bis ①) — 18 fichiers de
   `src/__tests__/lauf4/` ne peuvent PAS être verts dans le cloud, sur AUCUNE
   branche, faute des commits historiques qu'ils comparent. Pour : COORD et A1
   (profondeur de clone de l'environnement). Tant que c'est ainsi, un « 0
   rouge » annoncé sur `src/__tests__/lauf4/` depuis une fenêtre cloud ne veut
   rien dire ; il faut l'exclure nommément ou approfondir le clone.

## 6. Discipline tenue

- **1:1** : un rouge → un correctif → un cas de banc nommé. Aucun correctif
  sans son cas, aucun cas sans son rouge mesuré.
- `src/lib/torwache.js:68-93` : **intouché** (la décision c1 réutilise la garde
  de la maison, elle ne la réécrit pas, et aucune troisième instance n'est
  construite — le banc du doublon l'exige et le vérifie).
- **digue Wortlaut 444** : `src/styles.js` n'est pas touché, aucune graisse 900
  ni couleur en dur n'est ajoutée.
- **aucun artefact fabriqué commité** : `src/diagnose/gate-sweep.json` remis
  après chaque lecture et après le passage de `gate-sweep.test.js` (`git status`
  propre sur `src/diagnose/` avant le commit).
- **aucun chiffre remonté** : les deux cellules qui restent rouges au §2 sont
  déclarées rouges, avec la raison et le propriétaire.

## 7. Fichiers touchés

**App (4)**
- `src/modules/einsatzsteuerung/repository.js:411` — §1②
- `src/modules/fuhrpark/repository.js:1113` — §1③
- `src/modules/ln/kanalRepository.js:118` — §1④
- `src/lib/dokument/ablage.js:151` et `:998` — §3c1

**Générateur de preuves (2)**
- `scripts/v10/lauf4/banc/aufrufer.mjs:1741`, `:1775`, `:1998`, `:2018`, `:2041`
- `scripts/v10/lauf4/banc/pruefer.mjs:319`, `:355`, `:761`

**Bancs (3)**
- `src/__tests__/lauf4/gs4-das-journal-nennt-die-person.test.js` (neuf)
- `src/__tests__/lauf4/gs4-instrument-sieben-aufrufe.test.js` (neuf)
- `src/lib/dokument/__tests__/dokument.ablage-wache-doublon.test.js` ② et ④ —
  la divergence voulue du §3c1, nommée

**États**
- `docs/AUTOPILOT/VT2609/LAUF-4/TABLEAU/GS4.md` (neuf)
- `RENDU.md` (ce fichier)
