# RENDU — LOT GS② · NOTIFICATIONS MANQUANTES (gate sweep SIM5, groupe ②)

Branche `t10-gs-notifications`, depuis `origin/v2-socle` (`71d168f3`).
Banc de lot : `src/__tests__/lauf4/t10-gs-notifications-die-vierzehn-glocken.test.js`
(fichier NEUF, 14 compositions nommées, une par porte).

## Tête

**Les 14 portes sont tracées une par une. Ce n'était pas un idiome unique, et ce
n'était pas non plus quatorze défauts : SIX portes se taisaient à tort, SIX se
taisent à bon droit sur une décision datée de la maison, UNE est une entrée
malformée du geste de preuve, UNE est une question produit que je ne tranche pas.**

Les six défauts sont corrigés, chacun par le canal qui existait déjà
(`melde(...)` / `notificationsRepository.sende`), chacun avec une Kennung
déterministe (Gate Sweep I1). Les huit autres portent désormais un TÉMOIN au
banc : ils étaient verts avant comme après, et ils clouent la décision pour
qu'un lot suivant ne la « corrige » pas à l'aveugle.

### Chiffres déclarés

| Mesure | Code de sortie nu | Chiffres |
|---|---|---|
| Banc de lot, AVANT correction | `EXIT=1` | **10 rouges / 16 verts** (26) |
| Banc de lot, APRÈS correction | `EXIT=0` | **26 verts / 0 rouge** (26) |
| Digue `wortlaut-444` (les deux fichiers) | `EXIT=0` | 20 verts (2 fichiers) |
| Voisins de mes 5 fichiers : `chat/__tests__`, `datencenter/__tests__`, `lib/audit/__tests__` | `EXIT=0` | 819 verts (64 fichiers) |
| Voisins : `unterkunft/__tests__` + banc de lot | `EXIT=0` | 1 303 verts (105 fichiers) |
| Voisins : `notifications/__tests__` | `EXIT=0` | 439 verts (37 fichiers) |
| `npx eslint` sur mes 6 fichiers | `EXIT=0` | 0 |
| `node scripts/v10/gardes/gate-sweep.mjs` (colonne CODE, recalcul frais) | `EXIT=0` | 684 portes, **0 rot**, 4 277 gruen, 3 247 ohne |
| **Passage final, tout d'un coup** (banc de lot + digue 444 + les 4 dossiers voisins) | `EXIT=0` | **208 fichiers, 2 581 verts, 0 rouge** |

Un seul écart n'est pas à moi : `src/modules/unterkunft/repository.js:134`
(`no-useless-assignment` sur `bekannt`) est **déjà sur le socle** — vérifié sur
`origin/v2-socle`. Je ne l'ai pas touché : ce n'est pas mon lot.

### Ce que j'ai DÛ toucher chez un voisin, et pourquoi je le dis fort

`src/modules/unterkunft/__tests__/n315-die-warnung-blieb-nach-dem-problem.test.js`,
compositions ⑫ et ⑬. **Mon avis neuf de `beenden` les a prises, et leur LECTURE
était plus large que leur propre titre** — exactement le cas de la doctrine
ANC1 du 15.10 :

* ⑫ s'intitule « le COMPTEUR redescend d'EXACTEMENT ce qui a été RETIRÉ » et
  mesurait le badge NET, qui additionne aussi ce que le même geste POSE ;
* ⑬ s'intitule « le retrait ne fait PAS le ménage des voisines » et interdisait
  aussi d'en voir ARRIVER une, ce que son titre ne demande pas.

**L'invariant ne change pas d'un mot** : ⑫ reprend UN avis, pas deux ; ⑬ ne
perd aucune voisine. Ce qui change, c'est qu'on met de côté l'avis de clôture
NOMMÉMENT, par son type, jamais en gros. Les trois conditions sont tenues :

1. commentaire daté dans le banc, avec le pourquoi et les chiffres (3 au lieu de 2) ;
2. **TÉMOIN QUE LA DIGUE MORD ENCORE, mesuré deux fois** :
   * retrait `zieheKapazitaetZurueck` neutralisé → `EXIT=1`, **10 rouges / 5
     verts**, dont ⑫ ;
   * `beenden` forcé à faire le « ménage des voisines » → `EXIT=1`, et c'est ⑬
     qui tombe, sur son mot : « aucune voisine n'a disparu » ;
   * les deux témoins retirés, fichier rendu à l'identique → `EXIT=0`, 15 verts.
3. rien n'a été retiré au banc : 15 compositions avant, 15 après.

---

## L'AVERTISSEMENT DE GS①, VÉRIFIÉ SUR MON GROUPE : il ne porte pas

GS① a mesuré que le gate sweep a tourné sur `train-8-fonte`, pas sur `v2-socle`,
et que 6 de ses 12 portes étaient **déjà gardées** sur le socle. Vérifié pour mes
14, et la réponse est nette :

* **les NEUF fichiers qui portent mes 14 portes sont identiques, à l'octet, entre
  `31b1c260d`** (la tête que le sweep a mesurée, « SIM5 TRAIN-8 · suite entière
  sur la fonte 09aa18e9f ») **et `origin/v2-socle`** :
  `git diff --numstat 31b1c260d origin/v2-socle --` rend VIDE pour
  `chat/repository.js`, `datencenter/registerRepository.js`,
  `lib/audit/nichtkonformitaeten.js`, `unterkunft/repository.js`,
  `durchfuehrung/repository.js`, `fahrgemeinschaft/repository.js`,
  `ln/dossierRepository.js`, `projekte/repository.js`,
  `kraftstoff/repository.js`.
* **et je n'ai de toute façon cru le registre sur aucune porte** : le banc de lot
  a été écrit et JOUÉ sur le socle AVANT la moindre correction, et il y est sorti
  `EXIT=1` avec **10 rouges / 16 verts**. Les 10 rouges sont mes 6 portes ; les 16
  verts sont les 8 témoins et les préparations. Aucune de mes six cloches
  n'existait sur le socle — `git grep` sur `origin/v2-socle` rend **0** pour
  `istPrivatFaden`, `const frage = z.bestaetigt`, `nk-sofort:`, `nk-ursache:`,
  `nk-massnahme:` et `uk-zuordnung-beendet:`.

Le rouge mesuré sur le socle est donc la preuve, et l'écart de tête de GS① ne
change rien au groupe ②.

### La note D1 sur `notificationsRepository.erinnern` n'est pas de mon groupe

Relevé : `src/modules/notifications/repository.js:226` — le backend DÉMO
d'`erinnern` ne laisse aucune ligne au journal là où `kv` (`:765`) et `tables`
(`:1248`) tracent. Lu dans le registre : **le seul rouge de cette porte est sous
`RÜCKWEG`**, pas sous `NOTIFICATION` (« aucune ne porte
`notification_erinnerung` »). Elle appartient au groupe ③, sous-cause
« relecture de preuve » — la mesure du 24.10 l'y range déjà
(`notifications/repository.js:1494`). Je n'y touche pas.

## PREMIÈRE FAMILLE — la cloche qui manquait (6 portes corrigées)

### ① `chatRepository.senden` — un fil PRIVÉ ne prévenait AUCUN destinataire

* **Preuve** : `BEWEIS-BANC-2026-12-02.jsonl:40` — M03 → M05 sur
  `d_s__b2_t2_camille-perrin__lukas-brandt`, `avis: []`.
* **Qui doit être prévenu** : **l'autre collègue du fil**, sous son compte
  (`ma:<maId>`) — jamais le bureau.
* **Pourquoi la source avait l'air d'avoir raison** : `src/modules/chat/repository.js:1008`
  sortait du chemin de la cloche avec « un fil privé ne sonne pas au bureau »
  (règle ③ du 04.09, `:874`). C'est vrai, et ce n'est pas la question : le
  destinataire d'un mot entre deux collègues n'est pas le bureau. **La règle
  écartait le mauvais destinataire et oubliait le bon.** La mesure du 24.10
  avait prévenu : « pas un idiome unique partagé — à confirmer porte par porte ».
* **Canal existant** : `laeuteAlle(chatNachrichtNotifs({ … empfaengerMaIds }))`,
  qui sait déjà servir `ma:<id>` (`notifications/ereignisse.js:1799-1805`). Aucun
  payload neuf : la fabrique reste unique (n°268/269).
* **Kennung** : `${chatNotifBasis(konvId, msgId)}:ma:<id>` — l'id du message
  posé, à défaut la `sendeSchluessel`. Rejoué, l'avis ne double pas (mesuré).
* **Correction** : `src/modules/chat/repository.js:985-1007` (le bloc),
  `src/modules/chat/privatEmpfaenger.js` (**fichier NEUF** : la lecture « qui est
  en face », PURE, testable sans magasin — doctrine S-072).
* **Le piège, mesuré sur la preuve** : le fil du banc porte `d_s__b2_t2_…`, son
  `weekTag` est VIDE, et la base contient donc elle-même un `__`. Un découpage
  naïf sur `__` rendait trois morceaux et le mauvais nom. Les deux formes —
  celle du cahier et celle du banc — tombent juste.
* **Et ce qu'il ne devine pas** : `slug()` perd la casse et les accents, donc on
  ne remonte pas d'un slug à un nom ; on confronte le slug de chaque Mitarbeiter
  du registre. Un nom du fil qu'aucun compte ne porte sort dans `unbekannt` et se
  DIT au journal (doctrine n°102 : « le silence ne doit pas passer pour un envoi »).

### ② `dokumentregisterZeigerRepository.zeigerWiederOeffnen` — la question retirée ne revenait jamais

* **Preuve** : `BEWEIS-BANC-2026-12-04.jsonl:540`, `avis: []`.
* **Qui doit être prévenu** : **`dispo:verwaltung`** (`DATEIEN_GLOCKE_AN`), ceux
  qui rangent les pièces et qui seuls peuvent confirmer une proposition.
* **Ce que personne n'avait vu** : le Zeiger joué naît d'une PROPOSITION
  (`herkunft: "vorschlag"` → `bestaetigt: false`, `registerRepository.js:356`), et
  `zeigerGlocke` ne sonne — à juste titre — que pour un lien CONFIRMÉ (`:162` :
  « un lien jamais confirmé ne sonne pas : personne ne s'appuyait dessus »). Mais
  **la clôture, elle, retire la question de la proposition sans condition**
  (`vorschlagGlockeZurueck`, `:407`). Une proposition close puis ROUVERTE
  redevenait donc « en attente de confirmation » pendant que sa question avait
  disparu de la boîte : plus personne ne pouvait la confirmer, parce que plus
  personne ne la voyait. **Le retrait avait son pendant, la pose non.**
* **Canal existant** : `vorschlagGlocke(z)`, la fabrique de la clôture, rejouée.
* **Kennung** : `dokumentregister_vorschlag:<id du Zeiger>` (`:117`) — reposer
  deux fois ne sonne qu'une fois (règle 19).
* **Correction** : `src/modules/datencenter/registerRepository.js:461`.
* Ni la table des contrôles ni le balayage ne nommaient ce trou : tous deux ne
  regardaient que la cloche `dokumentregister_zeiger`, qui est juste.

### ③④⑤ `nichtkonformitaetenRepository.{sofortmassnahme, ursacheFesthalten, massnahmeHinzufuegen}`

* **Preuves** : `BEWEIS-BANC-2026-12-02.jsonl:162`, `…-12-03.jsonl:187`,
  `…-12-04.jsonl:148` — `avis: []` pour les trois.
* **Qui doit être prévenu** : **`NK_MELDEN_AN` moins celui qui agit** —
  `dispo:teamleiter`, `dispo:chefin`, `dispo:einsatzleiter` (le `qm` joue le
  geste). La maison a tranché cette liste deux fois : QM2 (01.10) pour le
  `qm`, Q4 (07.10) pour l'`einsatzleiter`, « celle qui TRAITE ».
* **La cause est UNE pour les trois, et c'est la seule du lot qui l'est** :
  `aendern` sonne quand la fermeture pose `meldung`
  (`src/lib/audit/nichtkonformitaeten.js:1015`), et ces trois fermetures n'en
  posaient aucune. Le registre prévenait à la saisie (`erfassen`) et à
  l'efficacité, et **se taisait pendant toute l'instruction du dossier**.
* **Canal existant** : la clé `meldung` de la fermeture → `melde(n, rolle)` (`:474`).
* **Kennung** : `nk-sofort:<nk>`, `nk-ursache:<nk>`, `nk-massnahme:<nk>:<mesure>`
  — `melde` y ajoute le destinataire (`<id>:<profil>`), donc une cloche par
  lecteur, et aucune qui s'empile.
* **Correction** : `src/lib/audit/nichtkonformitaeten.js:589`, `:619`, `:671`.
* **Deux choix que je déclare** :
  * l'identifiant de ⑤ porte la MESURE, pas le dossier : deux mesures VOULUES
    sur un même écart sont deux promesses, avec chacune son responsable et son
    délai. Le double départ d'un SEUL clic est déjà arrêté plus haut par
    `clientRequestId` (`unveraendert`), qui ne trace ni ne sonne deux fois —
    mesuré au banc (3 avis pour deux départs, pas 6).
  * je **n'écris pas** au `verantwortlich` nommé par la mesure : c'est un texte
    libre (« Tim Reuter »), sans lien vers un compte, et la clause 436 interdit
    de viser par le nom. Son retard est déjà porté par la file unique
    (`nkOffeneSchritte` → `fristUeberschritten`, `:284-313`). **Lier
    `verantwortlich` à un `maId` serait un lot à soi, pas une cloche.**

### ⑥ `unterkunftZuordnungRepository.beenden` — la clôture déplaçait le loyer sans prévenir personne

* **Preuve** : `BEWEIS-BANC-2026-11-28.jsonl:472`, `avis: []`.
* **Qui doit être prévenu** : **`UNTERKUNFT_ZUORDNUNG_EMPFAENGER`** —
  `dispo:unterkunft` et `dispo:einsatzleiter` (`repository.js:2216`).
* **C'est la DOCTRINE DE CE BLOC qui réclamait la correction** : la porte de
  retour (`wiederOeffnen`, `:1358`) prévient cette liste, et sa propre doctrine
  du 04.09 pose en condition ④ « la cloche aux **mêmes profils que la clôture
  avait prévenus** » — une clôture qui ne prévenait personne. **Le retour
  sonnait, l'aller non.** Et c'est l'aller qui coûte : dans les mots du fichier,
  « une Zuordnung bornée sort des actives : sa part du loyer cesse d'être
  imputée au chantier, la maison bascule en Leerstand, et le coût retombe sur
  le compte général ». Le seul avis qui partait d'ici était un RETRAIT :
  `pruefeKapazitaet` ne peut, sur ce chemin, que retirer l'alerte de
  débordement (n°315) — **aucun lecteur n'était atteint par le fait lui-même.**
* **Canal existant** : `melde(...)`, le même que son retour.
* **Kennung** : `uk-zuordnung-beendet:<profil>:<id de la Zuordnung>` — le
  destinataire est DANS l'id, sinon le second avis écraserait le premier et un
  seul profil recevrait quoi que ce soit (la leçon de `uk-kap:`, n°60).
* **Correction** : `src/modules/unterkunft/repository.js:1298-1303`.

---

## SECONDE FAMILLE — les témoins (8 portes qui se taisent à bon droit)

Aucune ligne de code produit changée. Chacune est jouée au banc, avec sa
contre-épreuve quand elle existe.

### ⑦ `durchfuehrungRepository.alleDurchgefuehrt` — le geste de MASSE ne sonne pas, et c'est écrit

`BEWEIS-BANC-2026-11-29.jsonl:312`. La source le DÉCIDE, daté du 05.09 (S63),
`src/modules/durchfuehrung/repository.js:458-462` : « le geste de MASSE
(`alleDurchgefuehrt`) ne passe pas par ici et ne sonne donc pas : confirmer
trente Schichten d'un clic enverrait trente cloches que personne n'a demandées.
La cloche suit le geste NOMMÉ, ligne à ligne. »
**Contre-épreuve au banc** : le MÊME constat posé ligne à ligne par `setzen`
écrit bien `ma:m03`. La décision S63 est donc la seule cause du silence, pas un
oubli. **Changer cela serait défaire une décision, pas corriger un défaut.**

### ⑧ `fahrgemeinschaftenRepository.empfangBestaetigen` — le conducteur ne s'écrit pas à lui-même

`BEWEIS-BANC-2026-12-09.jsonl:44` : M14 confirme « ich komme » sur la FG B06 —
**dont M14 EST le conducteur** (`kontrollen.mjs` : « B06 … (m14 + m07 + m15) »,
cloche déclarée `ma:{fahrer.maId}` = compte `p-vt2609-m14`). La garde
`fg.fahrer.maId !== maId` (`repository.js:1228`) est exacte : l'unique lecteur
de cet avis est celui qui vient de l'écrire.
**Contre-épreuve au banc** : un PASSAGER (m07) qui confirme écrit bien `ma:m14`.
Et le registre le confirme en grand : sur les gestes `fg-antworten` du 05.12,
les rouges sont M01, M03, M09, M11, M14 — les conducteurs — et M02, M05, M06,
M07, M08 sont VERTS. **Le motif du rouge, c'est le rôle du joueur.**

### ⑨ `nichtkonformitaetenRepository.erklaerungZurueckziehen` — la réponse arrive par la DISPARITION (§11.1)

`BEWEIS-BANC-2026-12-03.jsonl:459`. La porte RETIRE la cloche posée chez la
personne interrogée (`nichtkonformitaeten.js:907`), avec l'identifiant que sa
sœur avait écrit. **Et personne d'autre ne savait que la question existait** :
`erklaerungAnfordern` ne sonne QUE `ma:<maId>`, jamais le cercle. Il n'y a donc
aucun lecteur à qui le retrait soit dû.
**Mesuré au banc** : la question est bien posée à `ma:m03` et à elle seule ; le
retrait n'écrit AUCUN avis neuf et la boîte en compte un de moins.

### ⑩ `lnDossierRepository.phaseZuruecknehmen` — même §11.1, et le lecteur EST l'acteur

`BEWEIS-BANC-2026-11-26.jsonl:699`. La porte retire la cloche `ln-phase:<key>`
de `dispo:lnb` (`dossierRepository.js:213`) — et `lnb` est le profil qui joue le
geste (Carla Ihde). Le lecteur de l'avis est celui qui le reprend.
**Mesuré au banc** : poser la phase sonne `dispo:lnb` ; la reprendre laisse la
boîte vide.

### ⑪ `projekteRepository.anlegen` — AUCUN lecteur n'est déclaré : question produit, NON TRANCHÉE

`BEWEIS-BANC-2026-11-27.jsonl:292`. La porte n'envoie aucune cloche
(`projekte/repository.js:356` : ligne de Verlauf, puis `invalidiere()`), et **la
table des contrôles le dit elle-même** : `glocke: [{ an: null, typ: null }]`,
« renseignée à null pour la forme ». La colonne CODE est un faux vert : le
balayage cite `:532`, une ligne d'une AUTRE porte (`machbarkeit_angenommen`).
Ce que je mesure, et que je ne tranche pas : **la maison sonne quand un fait est
ATTRIBUÉ à quelqu'un** (« Neue Schicht zugewiesen », « Neue Aufgabe zugewiesen »,
l'Aushang) ; un Projekt neuf n'attribue encore rien — ni Einsatz, ni Nachtrag, ni
échéance. Nommer un lecteur ici serait l'INVENTER.
**Le témoin cloue l'état du jour** pour que la décision se prenne sur une mesure.

### ⑫⑬ `unterkunftRepository.freigeben` / `belegungWiederOeffnen` — la cloche suit le COMPTE de l'homme

`BEWEIS-BANC-2026-11-28.jsonl:459` et `:651`. **Les deux portes écrivent bien à
l'homme** — `ma:<b.maId>`, `repository.js:699` et `:746` — sous la garde
`if (b.maId)`. Mesuré au banc, et c'est le point : AVEC un compte, les deux
portes sonnent (`ma:m11`, sous le même id `uk-belegt:m11:<belegung>` à l'aller
comme au retour). **Le rouge du registre est donc du côté du monde semé, pas de
la porte** : une Belegung qui ne porte qu'un NOM écrit à la main n'a aucune boîte
aux lettres (n°102 / S55, `:2189-2216`), et son silence est DÉJÀ dit par la
cloche permanente « Belegung ohne Mitarbeiter-Konto », posée à l'entrée aux trois
profils et que la fin de séjour ne retire **pas** (doctrine `:980` : « une
occupation vivante sans compte sonne pour toujours, c'est le but »).
**Mesuré au banc, les deux cas** : avec compte → `ma:m11` ; sans compte → les
trois `dispo:*` du namenlos à l'entrée, et **rien de neuf** ni à la sortie ni à
la réouverture, la veilleuse toujours en place.

### ⑭ `kraftstoffRepository.einreichen` — le cas inverse : le geste ne nomme pas ce que la porte lit

`BEWEIS-BANC-2026-12-03.jsonl:33` — oracle « refus », obtenu « ok », et l'avis
`dispo:kraftstoff` est parti (« un refus a fait partir un avis »).
**Lu sur la pièce** : le geste nomme le véhicule par son **KENNZEICHEN**
(`"SB-VT 2604"`) et **ne porte aucun `fahrzeugId`**. La serrure TÜV de la porte
lit `fahrzeugId` (`tuevSperreVon`, `kraftstoff/repository.js:466`), et l'écran
n'envoie jamais autre chose (`KraftstoffAnfrage.jsx:506`). Sans véhicule nommé,
la règle écrite de la maison s'applique, mot pour mot : **« LE DOUTE NE REFUSE
JAMAIS »** (`:458-461`) — « pas de véhicule nommé … → on laisse passer. Bloquer
sur une panne de lecture retiendrait le remboursement de frais réels. » La
demande passe comme une `besonderheit`, et son avis à `dispo:kraftstoff` est
JUSTE.
**Contre-épreuve au banc, les deux entrées** :
* avec `fahrzeugId` → la porte **refuse** (motif daté), et c'est **`dispo:fuhrpark`**
  qui est prévenu, sous `fz-tuev-anfrage:<fahrzeug>` (décision n°11 ②, K029) ;
* avec le seul `kennzeichen` → la demande passe, `dispo:kraftstoff`.

**La serrure est donc entière ; c'est l'entrée du geste de preuve qui est en
cause** — même famille que `lohnRepository.nachweisErzeugt` dans la mesure du
24.10 (« l'entrée du geste est en cause, pas le rôle »). À corriger côté
générateur de preuve : le geste doit nommer `fahrzeugId: "vt2609-fz-01"`.

---

## Ce que j'ai mesuré de l'INSTRUMENT, et que je n'ai pas touché

Le moteur de balayage et les tables de contrôle ne sont pas de mon lot (ils
naissent chez la coordinatrice). Je nomme ce que j'ai mesuré, sans y écrire :

1. **La colonne CODE est verte sur les 14 portes, et au moins quatre de ces
   verts sont faux** : `node scripts/v10/gardes/gate-sweep.mjs --tor <porte>`
   cite, comme preuve de la cloche, une ligne qui n'appartient pas à la porte
   (`projekteRepository.anlegen` → `:532`, ligne de `machbarkeit_angenommen`) ou
   un `zurueckziehen` au lieu d'un `sende` (`alleDurchgefuehrt` → `:65`,
   `phaseZuruecknehmen` → `:213`). Les quatre portes
   `nichtkonformitaeten.*` sont vertes sur la MÊME ligne partagée
   (`if (r.meldung) await melde(...)`) sans que le moteur vérifie que la
   fermeture y pose un `meldung` — ce que la table des contrôles avait déjà
   écrit dans son champ `zweifel`, et qui s'est vérifié exact sur les trois.
2. **La colonne BANC ne compte que les avis POSÉS, jamais les avis RETIRÉS**,
   alors que le §11.1 de la maison fait du retrait la façon dont le lecteur
   apprend, et que le moteur de code porte DÉJÀ cette règle (code `N4`,
   « la porte qui répond à une cloche »). Deux de mes quatorze rouges
   (⑨ `erklaerungZurueckziehen`, ⑩ `phaseZuruecknehmen`) ne sont que cela.
3. **Deux gestes de preuve sont malformés** : ⑭ nomme le véhicule par son
   `kennzeichen` au lieu de son `fahrzeugId` ; ⑫⑬ sèment une Belegung sans
   `maId` là où la table déclare le compte `p-vt2609-m11`.

**Compte des 14, et il tombe juste** : 6 défauts d'app corrigés (①②③④⑤⑥)
\+ 8 témoins = 14. Les 8 témoins se répartissent ainsi :
2 décisions datées de la maison (⑦ S63, ⑧ la garde du conducteur),
2 rouges d'instrument où le retrait §11.1 n'est pas compté (⑨, ⑩),
2 mondes semés sans compte alors que la porte, elle, sonne (⑫, ⑬),
1 entrée de geste malformée (⑭ `kennzeichen` au lieu de `fahrzeugId`),
et 1 question produit que je ne tranche pas (⑪ `projekteRepository.anlegen`).

## Fichiers

| Fichier | Nature |
|---|---|
| `src/modules/chat/privatEmpfaenger.js` | **NEUF** — lecture pure « qui est en face » |
| `src/__tests__/lauf4/t10-gs-notifications-die-vierzehn-glocken.test.js` | **NEUF** — banc de lot, 26 compositions nommées |
| `src/modules/chat/repository.js` | la cloche du fil privé (+1 bloc, +1 import, +1 lecture) |
| `src/modules/datencenter/registerRepository.js` | la question reposée à la réouverture (+1 ligne) |
| `src/lib/audit/nichtkonformitaeten.js` | trois clés `meldung` (+3 blocs) |
| `src/modules/unterkunft/repository.js` | la cloche de clôture de Zuordnung (+1 boucle) |
| `src/modules/unterkunft/__tests__/n315-…test.js` | lecture de digue narrowed, invariant intact, témoins mesurés |

`src/legacy/App.jsx` et `src/styles.js` : **non touchés** (aucun jeton demandé,
aucun besoin). `src/lib/torwache.js:68-93` : **non touché**. Aucun artefact
fabriqué n'est commis — `src/diagnose/gate-sweep.json` est resté intact, et
`docs/AUTOPILOT/REPRISE-2026-10-01/mesures/k3-datencenter-messung.json`, réécrit
par un banc voisin pendant mes essais, a été remis d'aplomb avant le commit.
