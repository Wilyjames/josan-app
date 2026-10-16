# RAPPORT-L06 — module `material`

**Branche :** `bugs947/l06-material` · **Base :** `origin/bugs947/base`
(= `76b259d1c` + les documents de la campagne ; `git diff 76b259d1c HEAD` ne
touche que `docs/AUTOPILOT/BUGS-947/`, donc **les numeros de ligne du rapport
etaient justes sur ma base**, et chaque defaut a tout de meme ete localise par
son TEXTE avant modification.)

---

## 1. Les comptes

| | Nombre |
|---|---|
| Defauts du lot (HIGH 2 · MEDIUM 29 · LOW 25 · annexe B 3) | **59** |
| **CORRIGE** | **59** |
| REJETE | 0 |
| NON FAIT | 0 |

**LES CINQ ROUTAGES SONT FERMES.** La coordination a etendu le perimetre de ce
lot — d'abord aux bancs qui appelaient mes portes sans role, puis aux onze
derniers fichiers — et L01 a pousse le role sur l'appel de production.
**S177-1, S177-2 et S176-8 portent leur garde de DROIT. S178-2 est Pflicht.**
**S177-4 est ecrite, verifiee verte, et livree en patch** : sa phrase n'etait
traduite que sur la branche de coordination, et la commettre ici aurait rendu
rouge le banc des six langues (§4·D).

**DEUX CHOSES DEMANDENT UN GESTE QUI N'EST PAS LE MIEN, et aucune des deux
n'attend que quelqu'un la redecouvre :**

1. **L'ORDRE DE FUSION.** Cette branche prise seule refuserait l'enregistrement
   d'un article en production : la garde est Pflicht ici, et c'est App.jsx —
   chez L01 — qui envoie le role. **Tranche :** la coordination ne deploie que
   son arbre final, qui porte les deux lots ; aucun etat intermediaire ne part.
   §4·C.
2. **UNE COLLISION CHEZ L01**, trouvee en simulant la fusion : son banc epingle
   le texte exact des signatures de la base, que mon lot a changees. Deux de
   ses cas rougiront. Son intention reste juste ; le correctif exact est en
   §4·C, et je n'ai pas touche son banc.

**Tests :** 153 cas neufs dans `src/__tests__/bugs947/l06/` (9 fichiers), plus
les 6 du patch S177-4 quand il entrera, dont
**92 rouges sur le code d'avant** — les neuf fichiers echouent tous sur la base.
Ce chiffre est MESURE, pas deduit : les 14 sources du module ramenees a
`origin/bugs947/base`, mes bancs laisses tels quels, 92 cas sur 153 tombent.
Verts sous `TZ=Europe/Berlin` **et** sous `TZ=UTC`, verifies aussi sous Tokyo,
Auckland et Los Angeles. Le neuvieme fichier est `droits-des-portes.test.js`,
24 mesures sur les trois gardes de DROIT et sur les deux relais.

**Bancs existants :** `src/modules/material` → **1091 verts / 1091**, sous
`TZ=Europe/Berlin` comme sous `TZ=UTC`. Plus les suites voisines qui touchent
mes portes : `src/lib/__tests__/s4-kompass-und-nicht-erhalten`,
`n304-die-geschaeftsfuehrung`, `szenario200.03-tag`, `szenario.27b-P09/P15`,
`szenario.08-material`, `demo.integritaet`, `n158-kein-akt-ohne-spur`,
`vt10f/g5`, `audit.workflows`, `audit.chat-checkin-material`,
`interaktion.material-empfaenger`, `agenten-szenario-s41`,
`verwaltung/agenten-szenario-s83` → **397 verts / 397**.

**Et depuis l'extension de perimetre**, tout ce que mes modifications
traversent : les **21 suites du perimetre etendu** → **530 verts / 530** (les
4 autres fichiers des 25 sont des modules d'aide, pas des suites), et
les deux mondes entiers qui consomment les deux `welt/kalender.js` que j'ai
touches, `vt10f` + `vt2609` → **592 verts / 592** (54 fichiers, 2 ignores).
`docs/AUTOPILOT/VT10F/WELT-DUMP.json`, que la suite `vt10f` reecrit au
passage, a ete **remis a son etat d'origine** : il n'est pas de mon lot.

**Fichiers touches :** 14 sources sous `src/modules/material/**` + 9 fichiers
neufs sous `src/__tests__/bugs947/l06/` + 35 bancs existants du module + **25
fichiers du perimetre ETENDU** (`szenario.*`, `audit.*`, `vt10f/**`,
`vt2609/**`, `n304-…`). Dans ces 25, **un seul geste : passer un role a un
appel** — aucun attendu, aucun seuil, aucune assertion n'a bouge.

**Lint :** `npx eslint` sur tout ce que j'ai touche, les 25 fichiers du
perimetre etendu compris → **0**.

---

## 2. Les trois pertes silencieuses, prouvees piece par piece

La consigne demandait, pour chacune des trois, un test qui compte les pieces
avant et apres. Les trois sont faites ; une quatrieme perte silencieuse a ete
trouvee en chemin et prouvee de la meme facon.

| Defaut | Ce qui disparaissait | La preuve |
|---|---|---|
| **S169-1** | L'empreinte de dedoublonnage oubliait `storniert`. Une consommation annulee puis RESAISIE a l'identique portait la meme empreinte que l'annulation : `bewegungenEntdoppeln` gardait la PREMIERE ligne — la stornierte — et fondait la saisie valide dedans ; `schichtBilanz` passe les lignes `storniert`. La consommation confirmee disparaissait du bilan sans un mot. | `S169-1.test.js` : « 6 consommees avant, 6 confirmees apres ». Le storno reste LISIBLE (`herkunft.quelle === "storno"`), il ne compte pas et ne disparait pas. |
| **S176-1** | `geplanteAusgabe` reproposait la quantite PLANIFIEE ENTIERE quand il ne restait rien, par le repli `|| geplant` qui jouait sur la valeur 0. Les 8 pieces etaient dehors, le formulaire QR reproposait 8 : un clic de plus et 8 pieces partaient une seconde fois. | `S176-1.test.js` : « les 8 sont dehors, le formulaire propose 0 », et `draussen + propose === 8` — le total qui partirait ne depasse plus le plan. |
| **R1-14** | `inventarLoeschen` emporte la fiche, TOUS les mouvements de l'article et TOUTES ses Rueckgaben — donc des couts de mois deja clotures — sans aucun controle, alors que toutes les autres portes de correction du module demandent `monatSperrePruefen`. | `R1-14.test.js` : « octobre clos, la suppression est refusee et RIEN ne bouge » — l'article, ses 3 mouvements, 7 pieces dehors, 378 € sortis, identiques apres (`toEqual(vor)`). Le refus NOMME le mois et le geste. |
| **FACADE** (trouve en chemin) | En posant les gardes de S176-7, un defaut LATENT est apparu : la facade `kv.` du backend appelait `ausgabeStornieren` et `fehlschlagAufheben` **sans leur quatrieme argument**. Le role n'arrivait jamais a la porte : la garde de droit aurait refuse **tout le monde**, Materialverwaltung comprise. Une facade qui perd un argument est un refus muet. | Les 7 cas de `agenten-bau-r6-…` passent le role et sont verts ; sans la correction de la facade ils etaient tous rouges. |

---

## 3. Une ligne par defaut

`C` = commit. Les tests sont dans `src/__tests__/bugs947/l06/`.
`BJN` = `bewegung-jour-et-nombres.test.js` · `LTC` = `logic-types-cles-nombres.test.js`
`RV` = `repository-verrous.test.js` · `CG` = `composants-gardes.test.jsx`

### HIGH

| Id | Etat | C / motif | Test |
|---|---|---|---|
| S169-1 | CORRIGE | `2401f593e` — `storniert` entre dans `ereignisSchluessel` | `S169-1.test.js` (4) |
| S176-1 | CORRIGE | `2401f593e` — le repli `\|\| geplant` ne joue plus sur 0 | `S176-1.test.js` (5) |

### MEDIUM

| Id | Etat | C / motif | Test |
|---|---|---|---|
| S168-5 | CORRIGE | `ea1c2e100` — `frei` ne compte plus que `verfuegbar` ; les trois statuts de `zurueck` (« in Rückgabe », « ausstehend », **« abgelehnt »**) ne sont PAS rentres. Son banc `bestandslage.test.js` encodait le defaut (`frei` = 12) : il dit maintenant la regle (10) et lit les 2 en Prüfung a part. | `LTC` (2) |
| S168-6 | CORRIGE | `ea1c2e100` — `schichtVon` lit le jour par `berlinTag`, plus par `slice(0,10)` sur UTC | `BJN` (7) |
| S168-7 | CORRIGE | `ea1c2e100` — meme correction ; le cas mesure du rapport (`2026-10-01T22:30Z` → `2026-10-02`) est un cas du banc | `BJN` |
| S169-3 | CORRIGE | `ea1c2e100` — `deZahlText` : le point tombe devant un groupe de TROIS chiffres non suivi d'un quatrieme | `BJN` (7) |
| S169-4 | CORRIGE | `ea1c2e100` — `verbrauchOhneMenge` : une consommation sans quantite rend `null`, plus un zero CONFIRME | `BJN` |
| S169-5 | CORRIGE | `ea1c2e100` — meme drapeau : « 4 + inconnu » n'est pas 4 | `BJN` |
| S169-6 | CORRIGE | `ea1c2e100` — `einheitKonflikt` etait pose et personne ne le lisait ; une somme de metres et de pieces rend `null` | `BJN` |
| S170-1 | CORRIGE | `ea1c2e100` — `verbrauchAlsGemeldet` additionne par article du catalogue ; metres et pieces gardent chacun leur champ | `BJN` (4) |
| S170-8 | CORRIGE | `ab15aea8e` — drapeau `busy`, `if (busy) return`, releve dans un `finally`, lu par le `disabled` | `CG` (2) |
| S171-4 | CORRIGE | `ab15aea8e` — les deux affichages lisent `berlinZeit` ; plus aucun `slice(0, 16)` | `CG` |
| S171-5 | CORRIGE | `ab15aea8e` — `mirZugeordnet` : chaque moitie se garde (`!!id &&`, `!!name &&`). Les Pruefungen ET les Uebergaben la lisent | `CG` (2) |
| S172-1 | CORRIGE | `ab15aea8e` — `if (stop) { stream.getTracks().forEach(t=>t.stop()); return; }` AVANT le rangement dans la ref (le banc verifie l'ORDRE) | `CG` (2) |
| S172-8 | CORRIGE | `e94bbda32` — `transferBusy` + `disabled={busy \|\| transfer._laedt}` + `_laedt` relache dans le `catch` de `prepFile` | `CG` (2) |
| S174-6 | CORRIGE | `ab15aea8e` — le `.catch` remet `zuletzt.current = null` : le tour suivant rejoue le lot au lieu de sortir pour toujours | `CG` |
| S174-7 | CORRIGE | `ab15aea8e` — l'horloge devient un etat qui bat au quart d'heure et entre dans les dependances du memo | `CG` |
| S175-1 | CORRIGE | `ea1c2e100` — `einheitSaldo` lit `MAT_ABGANG` ; `storniert`/`fehlgeschlagen` ne comptent plus | `LTC` (7) |
| S175-3 | CORRIGE | `ea1c2e100` — meme regle stricte que `bewegung.js` ; « 2.5 » et « 14.50 » gardent leur lecture | `LTC` (5) |
| S175-4 | CORRIGE | `ea1c2e100` — `offeneRueckgaben` ne date la sortie que sur `typ === "ausgabe"` : la date « dehors depuis » ne peut plus etre celle d'une PERTE | `LTC` (2) |
| S175-6 | CORRIGE | `ea1c2e100` — `stornoReichweite` lit la menge par `mengeZahl` : « 4 Rollen » couvre bien 4 | `LTC` (3) |
| S175-7 | CORRIGE | `ea1c2e100` — seule une `ausgabe` sort ; une perte n'est pas un retour et a sa colonne `verloren` ; `offen` lit les trois et ne descend plus sous zero ; le `verbruch` reste dehors des trois | `LTC` (5) |
| S175-8 | CORRIGE | `ea1c2e100` — `lagerInventar` indexe les stands par `a.id` : deux homonymes ne s'ecrasent plus | `LTC` (2) |
| S176-5 | CORRIGE | `ea1c2e100` — `uebergabeFuer`/`meldungStand`/`offeneMeldungen` prennent un `{ inventar }` optionnel et resolvent le nom du mouvement par `artikelId` ; `nichtErhaltenMelden` passe `S.inventar`. Sans catalogue, le juge se comporte comme avant | `S176-5.test.js` (8) |
| S176-7 | CORRIGE | `e94bbda32` — les trois gardes de `stornoAufheben` : droit, mois clos, **plafond du Lager** (la contre-ecriture d'un TRANSFERT, qui ne touche pas le comptoir, en est exclue). Les 7 appels du perimetre recoivent le role du Lager | `RV` (4) |
| S177-1 | CORRIGE | `84522f8ec` + `94cfdf291` — verrou PAR HOMME via `traegerBestand`/`positionsTraeger`, le mois clos, **et le DROIT** : 21 appels hors perimetre ont recu leur role (perimetre etendu, §4·A) | `RV` (3) + `DP` (4) |
| S177-2 | CORRIGE | `84522f8ec` + `587c671bf` + `94cfdf291` — le plafond du Lager, le mois clos, **et le DROIT** — qui n'etait en fait bloque par rien : cette porte n'a aucun appelant hors perimetre (§4·A) | `RV` (3) + `DP` (3) |
| S177-3 | CORRIGE | `84522f8ec` — abaisser une `rueckgabe` ne prend plus du stock a un Lager qui ne l'a pas | `RV` (2) |
| S177-4 | CORRIGE (voir §4·D) | `84522f8ec` + `587c671bf` — plafond du Lager sur `altRueck`, et refus si elle est storniert/fehlgeschlagen. **Le cas « menge deja corrigee » est ecrit et VERIFIE VERT**, livre en patch (`L06-S177-4-apres-i18n.patch`) : sa phrase n'est traduite que sur la branche de coordination, et la commettre ici rendrait rouge le banc des six langues | les bancs existants + 6 mesures dans le patch |
| S178-6 | CORRIGE | `84522f8ec` — la decision porte le FAIT (`gebucht`), plus seulement le mot | `RV` (3) |
| S178-7 | CORRIGE | `84522f8ec` — passer a `abgelehnt` apres une buchung est REFUSE : un refus ne peut pas defaire une sortie, le Storno est le vrai chemin de retour | `RV` |

### LOW

| Id | Etat | C / motif | Test |
|---|---|---|---|
| S169-7 | CORRIGE | `ea1c2e100` — `offen` part de `max(ausgegeben, angekommen)` et se borne a zero ; « pas de geste » reste `null` | `BJN` (4) |
| S170-5 | CORRIGE | `ab15aea8e` — `min` = jour de Berlin (`sv-SE` + `timeZone`) | `CG` |
| S170-6 | CORRIGE | `ab15aea8e` — doublon de S170-5, meme ligne | `CG` |
| S170-7 | CORRIGE | `ab15aea8e` — `key={k.id ?? \`${k.name}\|${i}\`}` sur les deux listes | `CG` |
| S171-6 | CORRIGE | `ab15aea8e` — `kannZurueck` lit `einheitZurueckFehler`, le juge du RETOUR, plus `einheitRaus`, celui de la sortie | `CG` |
| S171-8 | CORRIGE | `ab15aea8e` — le formulaire s'ouvre sur la premiere Baustelle dont il RESTE quelque chose, et propose ce reste | `CG` |
| S172-3 | CORRIGE | `e94bbda32` — `{darfIchSchreiben && …}` sur le bloc Freigeben/Ablehnen **et** sur le volet du motif de refus | `CG` |
| S172-6 | CORRIGE | `e94bbda32` — la cloture du Vorschlag a son propre `try/catch/finally` ; le Vorschlag se referme toujours et l'echec se nomme « gebucht, mais le Vorschlag reste » | `CG` |
| S172-7 | CORRIGE | `e94bbda32` — mot neutre (« automatisch als fehlgeschlagen verbucht ») quand la ligne est un transfert | `CG` |
| S173-1 | CORRIGE | `e94bbda32` — le succes ne s'affiche que si `ziele.length && rest <= 0` | `CG` |
| S173-2 | CORRIGE | `e94bbda32` — meme condition : une liste vide donne l'avertissement | `CG` |
| S173-3 | CORRIGE | `e94bbda32` — `bewegungLoeschen` enveloppe, le refus se voit | `CG` |
| S173-4 | CORRIGE | `e94bbda32` — `bewegungenLeeren` de meme | `CG` |
| S174-1 | CORRIGE | `ea1c2e100` — la correction est dans `mengeZahl` (`bewegung.js:54`), comme le rapport le demande : « 1.000 » vaut 1000 | `BJN` |
| S174-5 | CORRIGE | `ab15aea8e` — cle = `empfaengerId ?? name` + rang, sur la liste ET sur la rangee de contacts | `CG` (2) |
| S175-2 | CORRIGE | `ea1c2e100` — `einheitFehler` lit le plafond par `mengeZahl` : un bestand « 5,0 » ne refuse plus TOUTES les unites | `LTC` (3) |
| S176-8 | CORRIGE | `e94bbda32` + `94cfdf291` — `monatSperrePruefen(alt.ts, "Storno")`, **et le DROIT** : 16 appels hors perimetre ont recu leur role, dont les 5 de `n304` en `chefin` (§4·B) | `RV` (3) + `DP` (5) |
| S177-5 | CORRIGE | `ab15aea8e` — les deux `sSet` partent, puis sont attendues ensemble avant `invalidateQueries` ; un appelant qui n'attend pas voit `MEM` comme avant | les 83 bancs du semis restent verts |
| S177-7 | CORRIGE | `84522f8ec` — `const g = zahl(geplant); if (g != null && g !== menge)` : « nicht gemessen » n'est plus un ecart | `RV` (2) |
| S178-1 | CORRIGE | `84522f8ec` — l'ID tranche, puis la ligne VIVANTE, puis la derniere retiree | `RV` (2) |
| S178-2 | CORRIGE | `ab15aea8e` + `4461997c6` + `5c31f2c96` — la garde lit le role **dans l'objet de l'article**, le canal qu'aucun relais ne peut perdre, **et le role est Pflicht** : les 124 appels du depot en portent un. ⚠ demande la branche de L01 pour App.jsx (§4·C) | `DP` (9) |
| S178-3 | CORRIGE | `84522f8ec` — `einheitZahl` : un numero illisible est « aucune unite », plus un NaN | `RV` (3) |
| S178-4 | CORRIGE | `84522f8ec` — `berlinTag(new Date())` au lieu du jour UTC | `RV` |
| S178-5 | CORRIGE | `84522f8ec` — doublon de S178-4, meme ligne | `RV` |
| S178-8 | CORRIGE | `84522f8ec` — `gueltigeBaustellen` et `empfaengerGeplant` voyagent depuis l'ecran ; un receveur non prevu reste possible et la boite demande son motif, comme le formulaire de transfert le fait deja | `RV` (2), `CG` |

### Annexe — partie B

| Id | Etat | C / motif | Test |
|---|---|---|---|
| 009 (P3) | CORRIGE | `ab15aea8e` — `loeschAkteur` : la personne passee, sinon celle de la session, sinon `null`. Plus de repli en dur sur un role que personne n'a joue | `RV` (2) |
| R1-12 | CORRIGE | `2401f593e` — `monatVonBerlin` : le mois se lit par `berlinTag` ; un jour nu garde son mois | `R1-14.test.js` (le cas « la ligne du 1er a 00:30 tient a OCTOBRE », dans les deux sens) |
| R1-14 | CORRIGE | `2401f593e` — `monatSperrePruefen` pour CHAQUE mois touche par les mouvements et les Rueckgaben de l'article, et REFUS en nommant le mois | `R1-14.test.js` (5) |

---

## 4. LE PERIMETRE ETENDU — ce que la coordination m'a rendu, et ce qu'il en reste

La coordination a **etendu le perimetre de ce lot** aux fichiers de bancs qui
appellent mes portes sans role, **pour ce seul geste : passer un role**. Les
fichiers concernes : `src/__tests__/szenario.*`, `src/__tests__/audit.*`,
`src/__tests__/vt2609/**`, `src/__tests__/vt10f/**`,
`src/lib/__tests__/n304-die-geschaeftsfuehrung-hatte-keinen-vollen-zugriff.*`.
**Trois des cinq points de routage sont donc faits.** Voici l'etat de chacun.

### A · Le DROIT sur les deux portes de la Rueckgabe — S177-1, S177-2 → **FAIT**

`materialRechtFehler(rolle, schreibRechte)` est en tete des deux portes
(`94cfdf291`, voir §3). Les appels, recomptes un par un :

| Porte | Hors perimetre | Dans le module | Role pose |
|---|---|---|---|
| `rueckgabeEntscheiden` | **21** appels, 10 fichiers | 22 appels | `material` |
| `rueckgabeNeuEntscheiden` | **0** | 10 appels | `material` |

**DEUX RECTIFICATIONS A CE QUE J'AVAIS ECRIT ICI, et elles sont de mon fait.**

1. **`rueckgabeNeuEntscheiden` n'avait AUCUN appelant hors perimetre.** Je
   l'avais annoncee bloquee par les memes appels que sa voisine ; elle ne
   l'etait pas, et sa garde pouvait entrer des le premier pas. Deux portes
   voisines ne partagent pas forcement leurs appelants : **on compte chacune**.
2. **« 22 appels » en comptait un qui etait un TITRE de test**
   (`vt10f-g5-c4-material`, l. 70 : `it("… puis rueckgabeEntscheiden(angenommen) …")`).
   Il y en a **21**. J'avais signale ce piege pour deux autres fichiers et je
   suis tombe dedans pour celui-la.

Les deux fichiers que j'avais eu raison d'ecarter restent ecartes :
`n158-kein-akt-ohne-spur` et `agenten-spur-stille-schreibungen` portent le nom
`rueckgabeEntscheiden` **sans l'appeler** (un commentaire, et la liste de noms
`BEKANNT_MATERIAL`). Ils n'ont pas ete touches.

### B · Le DROIT sur `ausgabeStornieren` — S176-8 → **FAIT**

La ligne est posee a l'endroit que marquait `void rolle; void schreibRechte;`.
**16 appels** hors perimetre ont recu leur role — `szenario200.03-tag` (2),
`szenario.27b-P15-grenzen` (3), `szenario.27b-P09-material` (6),
`n304-die-geschaeftsfuehrung-hatte-keinen-vollen-zugriff` (5) — plus **26**
dans le module.

**UN APPEL SUR DEUX N'EST PAS `material`, ET C'EST LE POINT.** Les cinq appels
de `n304` passent **`chefin`**, parce que le sujet de ce banc EST le pouvoir de
la Geschaeftsfuehrung (Wortlaut 161 : « voller Zugriff (wie Master) » sur
Material, Storno compris). Le banc mesure donc **une chose de plus qu'avant** :
que ce pouvoir est vrai **jusqu'a la porte**, et pas seulement sur l'ecran.

**Trois bancs mesuraient un refus de MOTIF en n'envoyant aucun role**
(`szenario200.03-tag` l. 277, `szenario.27b-P09-material` l. 197, et un cas de
`repository.test.js`). Sans leur role, c'est le refus de **DROIT** qu'ils
auraient mesure, et le motif n'aurait plus ete garde par personne. Ils ont
recu le role et **gardent leur sujet**.

### C · Le DROIT sur `inventarSpeichern` — S178-2 → **FAIT, le role est Pflicht**

**LE ROLE VOYAGE DANS L'OBJET DE L'ARTICLE, pas en deuxieme argument.** C'est
la forme que L01 a poussee, et c'est la bonne. Mes deux relais transmettent
l'objet **sans le reconstruire** (`hooks.js`, et la facade `kv.`) : ce que
l'objet porte arrive donc toujours a la porte. Un deuxieme argument dependrait
de deux relais qui le forwardent **tous les deux, pour toujours** — le piege
que ce lot a rencontre deux fois. **Un canal qu'un relais peut perdre n'est pas
un canal : c'est une garde qui s'eteint en silence.** Le deuxieme argument
reste **lu en repli**, parce que l'ignorer serait pire : un appelant qui y
mettrait son role se croirait garde et passerait sans l'etre.

**RECTIFICATION A CE QUE L01 M'A SIGNALE.** Des deux relais qu'il a cites, **un
seul** perd encore un deuxieme argument. La facade `kv.` le transmet depuis une
correction anterieure de ce lot — c'est meme ce defaut-la qui avait fait
refuser tout le monde, Materialverwaltung comprise. Celui qui le perd est
`hooks.js`, et c'est justement le chemin de l'ecran : **son raisonnement tient
entierement**, seule la liste etait d'une version en retard.

**LE ROLE EST Pflicht.** La coordination a joint les onze derniers fichiers au
perimetre ; les **25** appels qui restaient portent leur role, les **124**
appels du depot en portent un, et la garde a perdu son `if (rolle != null)`.
Le cas de banc qui disait « sans role du tout, la porte passe ENCORE » dit
maintenant le contraire — c'est la meme ligne, retournee.

**TROIS APPELS QUE MON AUDIT N'AVAIT PAS VUS.** Dans
`lauf4/didem-08-inventar-bestand-10-devient-20`, la porte est passee **PAR
REFERENCE** a un helper `deuxFois(fn, obj)` : le role devait entrer dans
l'objet remis au helper, pas apres le nom de la porte. Mon script d'audit
cherchait `inventarSpeichern` **suivi d'une parenthese** — une porte passee par
reference lui etait invisible. **Ce sont les bancs qui les ont trouves, pas
moi.** J'ai verifie ensuite les deux autres usages par reference du depot
(`agenten-be-mat3`, `n158`) : tous deux remplacent la porte par un stub ou
lisent la source, aucun ne l'appelle.

#### L'ORDRE DE FUSION — signale, et tranche par la coordination

`src/legacy/App.jsx` doit passer `rolle: drole || ""`. C'est **L01** qui le
pose (`c9f21c733` sur sa branche) et **ce n'est pas sur cette branche-ci**, qui
ne touche pas App.jsx. Donc : **cette branche prise seule refuserait
l'enregistrement d'un article en production.**

**Reponse de la coordination, et elle repond mieux que ma question :** dans son
arbre d'integration, L01 est fondu apres ce lot, donc l'etat final porte les
deux — mais le point n'est pas l'ordre des merges, c'est qu'**aucun etat
intermediaire n'est deploye**. Seul l'arbre final part, apres suite complete
verte. La garde ne verra donc jamais la production sans le role de L01.

J'ai verifie cet etat de fusion plutot que de le supposer : App.jsx de L01 pose
dans mon arbre, son banc joue. **Et cette simulation a trouve une collision que
ni lui ni moi ne pouvions voir seuls.**

#### ⚠ COLLISION A CORRIGER CHEZ L01 — son banc rougira a la fusion

`src/__tests__/bugs947/l01/l06-inventarSpeichern-rolle.test.js` epingle le
**texte exact des signatures de la BASE**, que mon lot a legitimement changees
(le `opt` de la facade EST une de mes corrections — le piege n°1). Deux de ses
sept cas tombent :

| Son cas | Ce qu'il epingle | Pourquoi il tombe |
|---|---|---|
| « repository.js passe le premier argument tel quel » | `/async inventarSpeichern\(a\)\s*\{\s*return kv\.inventarSpeichern\(a\);/` | ma facade est `(a, opt)` — elle transmet AUSSI le 2e argument |
| « le magasin ne range que des champs nommes » | `REPO.indexOf("async inventarSpeichern(artikel)")` | ma porte est `(artikel, opt = {})` |

**Son INTENTION est juste dans les deux cas, et elle est meme mieux servie
qu'avant** : la facade forwarde desormais le deuxieme argument, donc aucun
appelant ne peut etre silencieusement non garde. Il suffit de desserrer les
deux motifs pour qu'ils tolerent le second parametre :

```js
// au lieu de /async inventarSpeichern\(a\)\s*\{\s*return kv\.inventarSpeichern\(a\);/
expect(REPO).toMatch(/async inventarSpeichern\(a(?:,\s*opt)?\)\s*\{\s*return kv\.inventarSpeichern\(a(?:,\s*opt)?\);/);

// au lieu de REPO.indexOf("async inventarSpeichern(artikel)")
const i = REPO.search(/async inventarSpeichern\(artikel[^)]*\)/);
```

Je n'ai pas touche son banc : il est a lui.

### D · La contre-ecriture dont la MENGE a ete corrigee — S177-4 → **ecrite, VERIFIEE, et en attente d'un seul geste de fusion**

**Ce qui est fait** : le plafond du Lager, et le refus quand `altRueck` est
`storniert`/`fehlgeschlagen`. **Ce qui manquait** : refuser aussi quand sa
`menge` a ete corrigee par un tiers. Le stock etait tenu ; c'est la **trace**
qui manquait — on dementait en silence la correction d'un autre.

**J'AI ESSAYE PAR LA DETTE, ET LE BANC A EU RAISON DE M'ARRETER.** Le banc des
six langues prevoit un chemin pour un correcteur qui ne possede pas
`src/i18n*.js` : la liste `DETTE_SANS_UEBERSETZUNG`, employee deux fois par mes
predecesseurs. J'ai pose la condition et inscrit la phrase dans cette liste.
**Le banc a refuse : la liste est plafonnee a DEUX entrees en dur**
(`toHaveLength(2)`, l. 244). Y ajouter la phrase aurait demande de **monter ce
plafond**, ce qui est interdit — et ce plafond a raison, c'est lui qui empeche
la dette de dormir. **J'ai tout retire.** *Un plafond qui gene est souvent un
plafond qui travaille.*

**Seconde chose apprise de la meme facon, et elle vaut pour toute la maison :**
ce banc lit la **source** au motif `new Error("…")` **sans distinguer le code
du commentaire**. Une phrase citee en exemple dans un commentaire compte comme
une phrase emise. Il a raison, et c'est bon a savoir.

**LES TRADUCTIONS SONT POSEES** par la coordination (`329694862`), et je les ai
**verifiees langue par langue en evaluant le dictionnaire**, pas en lisant le
diff : les en-tetes de hunks donnaient l'impression d'un decalage d'un bloc
(la traduction francaise semblait tomber dans le bloc anglais). Elles sont
justes — les insertions sont en FIN de chaque bloc, pas au debut du suivant.

| Langue | Presente | Distincte de l'allemand |
|---|---|---|
| fr, en, tr, pl, ro | oui | oui |

**LA CORRECTION EST ECRITE ET VERTE — mais pas sur cette branche, et voici
pourquoi.** Les traductions vivent sur `bugs947/coordination`, pas ici. Si je
commettais la condition sur cette branche, la phrase deviendrait une **phrase
visible non traduite** et le banc des six langues **rougirait** — et je ne peux
pas la mettre dans la liste de dette (plafond). Je ne reprends pas non plus le
commit i18n de la coordination dans ma branche : `src/i18n.auto.js` n'est pas a
moi.

**Elle est donc livree en patch applicable**, verifiee verte dans un arbre
portant `329694862` (13 cas verts : mes 6 mesures neuves + les 8 du banc des
six langues, dont le cas « la dette ne grandit pas ») :

```
docs/AUTOPILOT/BUGS-947/L06-S177-4-apres-i18n.patch
```

**TRANCHE : la coordination applique le patch sur l'ARBRE D'INTEGRATION**, le
seul endroit ou les deux conditions sont reunies — ses traductions et le code
material de ce lot. Elle a refuse de pousser son commit i18n sur ma branche
pour la raison symetrique de celle qui m'avait fait refuser de le reprendre :
**on ne porte pas le fichier d'un autre**. Je reste donc l'auteur de la
condition, elle ne fait que l'appliquer la ou elle peut vivre.

Le patch a ete genere contre `8e93bcb2f` et **verifie applicable**
(`git apply --check`, les deux fichiers).

Le patch contient deux choses et rien d'autre : la condition dans
`annahmeKorrigieren` (un `altRueck` sans `transferId` et portant
`mengeKorrigiertTs` jette la phrase allemande), et son banc,
`S177-4-menge-corrigee.test.js`, 6 mesures qui comptent les pieces des deux
cotes du refus et verifient que la porte voisine — une contre-ecriture
**intacte** — se dement toujours comme avant. **Rien a ajouter a la liste de
dette** : la phrase est traduite.

### E · Le toast du storno partiel — S173-1 / S173-2 → **reste tel quel, decision de la coordination**

Le toast dit `◐ Nur teilweise … · erneut prüfen`, **compose de deux libelles
existants** pour ne pas ajouter de cle a `src/i18n.js` (interdit hors L02). Une
phrase propre serait plus claire, mais la coordination a tranche : une cle
neuve pour un libelle plus joli ne vaut pas le detour par un autre lot. **Note,
et c'est tout.**

---

## 5. Deux defauts HORS PERIMETRE trouves en chemin

Mesures faites avec `TZ=America/Los_Angeles`, parce que deux bancs **de mon
perimetre** y tombent **sur la base, sans aucune modification de ma part**. Les
deux bancs sont JUSTES : ils detectent une vraie dependance au fuseau de la
machine dans du code **partage**. **Je ne les ai donc pas touches** — effacer
une mesure n'est pas reparer un defaut.

| Ou | Le defaut | Le banc qui le prouve |
|---|---|---|
| `src/modules/kraftstoff/logic.js#periodenKey` (~l. 837-851) | Il lit le mois avec `d.getFullYear()`/`getMonth()`, donc **dans le fuseau du runtime**. Pire, il melange deux formes : un jour NU (`"2026-06-01"`, parse en minuit **UTC**) et une ancre en heure LOCALE. Sous un fuseau a l'ouest de Berlin, le 1er d'un mois tombe dans le mois PRECEDENT, et le filtre rend **zero ligne**. C'est la classe de defaut centrale de cette campagne, dans une autorite partagee. | `src/modules/material/__tests__/logic.test.js` → « verlaufFiltern > filtre par période (monat) » : attend 2, obtient 0. |
| `src/lib/dates.js#isoDay` (l. 15) | Meme cause : `getFullYear()/getMonth()/getDate()` sur un instant construit depuis un `monday` parse en UTC. Le `dateIso` de `materialVerlauf` glisse d'un jour. | `src/modules/material/__tests__/menue-305-material-nicht-bereit.test.js` → « la pénurie du plan est celle de l'écran Material » : attend `tag: "2026-10-12"`, obtient `"2026-10-11"`. |

**ROUTES, et par qui :** la coordination a confie `periodenKey` au **lot L07**
et `isoDay` au **lot L04**, avec la mesure sous Los Angeles. Les deux doivent
lire le jour et le mois **de Berlin** — `berlinTag` existe deja dans
`src/lib/dates.js` et c'est l'autorite du depot. Aucun des deux n'est dans la
liste des 59 de mon lot, et **je n'ai touche ni l'un ni l'autre, ni les deux
bancs qui les accusent** : effacer une mesure n'est pas reparer un defaut.

---

## 6. Bancs du perimetre rendus independants du fuseau

La coordination a demande de reparer les bancs dont le verdict depend du fuseau
de la machine. Deux etaient dans mon perimetre. **Dans les deux cas le CODE
etait juste** — `baustelleEnde` rend bien un instant de Berlin
(`berlinTagEnde`, etalon n°252) — et c'est la LECTURE du banc qui lisait
l'horloge de la machine. Le fait mesure ne change pas ; il devient verifiable
partout.

| Banc | Avant | Apres |
|---|---|---|
| `agenten-axe-r11-a4-…` → « la fin d'un Einsatz est la FIN du dernier jour » | `ende.getHours()` → 23 sous Berlin, **21 sous UTC** (le rouge que j'avais signale) | `Intl.DateTimeFormat` avec `timeZone: "Europe/Berlin"` → `"23:59"`. Vert sous UTC, Berlin, Tokyo, Auckland et Los Angeles. |
| `logic.test.js` → « baustelleEnde = dernier jour planifié » | `ende.getDate()` → 14 sous Berlin, **15 sous Asia/Tokyo** | `Intl.DateTimeFormat` avec `timeZone: "Europe/Berlin"` → `"2026-07-14"`. |

Un troisieme banc du perimetre a change d'attendu, et ce n'est pas un fuseau :
`bestandslage.test.js` ENCODAIT le defaut S168-5 (`frei` = « libre + revenu » =
12, en comptant des pieces pas encore rentrees). Il dit maintenant la regle :
`frei` = 10, et les 2 en Prüfung se lisent dans leur colonne `zurueck`.
**Aucun plafond ni seuil de banc n'a ete monte.**

---

## 7. Ce que je n'ai pas pu verifier

- **La suite complete des 445 fichiers.** Interdite par la consigne — c'est le
  travail de la coordination. J'ai joue mon module, mes bancs neufs, les 13
  suites voisines qui touchent mes portes (§1), et — depuis l'extension de
  perimetre — **les deux mondes `vt10f` et `vt2609` en entier** (596 cas, 54
  fichiers verts, 2 ignores) ainsi que les 21 suites dont j'ai touche un appel
  (530 cas verts).
- **La production avec App.jsx.** Le Pflicht est pose et verifie, et j'ai
  simule l'etat de fusion en posant l'App.jsx de L01 dans mon arbre pour jouer
  son banc. Mais je n'ai pas vu tourner l'ecran reel : aucun deploiement. Ce
  que je sais, je le sais par les bancs et par la source.
- **S177-4 sur cette branche.** Le patch est verifie vert dans un arbre portant
  l'i18n de la coordination, pas ici : ici la phrase n'est pas traduite, donc
  la condition n'y est pas. C'est un etat assume et nomme, pas un oubli.
- **L'ecran reel.** Aucun deploiement, aucune session navigateur. Les gardes
  d'interface (`disabled`, drapeaux d'occupation, `useEffect`) sont mesurees
  sur la SOURCE, comme les autres bancs d'ecran de ce module le font deja
  (`agenten-material-verlauf-storniert-sichtbar.test.jsx` et ses voisins) : le
  depot n'a pas de banc de rendu interactif pour `material`.
- **La base de production.** Jamais touchee.
- **Le lint du depot entier.** `npm run lint` rend **23 problemes (20 erreurs,
  3 avertissements) sur `origin/bugs947/base`, avant toute modification de ma
  part** — aucun dans `src/modules/material/**`. Les fichiers concernes :
  `bestaetigung/components/UnbestaetigtBoard.jsx`,
  `notation/components/StellungnahmeBereich.jsx`,
  `verwaltung/components/VerwaltungBereich.jsx`,
  `zeitbefund/components/Zeiterfassung.jsx`,
  `lib/dokument/__tests__/wortlaut-516-ln-aus-echten-daten.test.js`, six
  fichiers de `src/__tests__/lauf4/`, trois `__tests__` de
  `koordination`/`ln`/`lohn`, et deux de `scripts/`. **Mon perimetre est a
  zero** (`npx eslint src/modules/material src/__tests__/bugs947`).

---

## 8. Interdits respectes

Aucun deploiement, aucun `wrangler`, aucun `npm run test:db`, aucun script
d'ecriture ou de remise a zero. Aucune fusion dans `v2-socle`, aucun
`push --force`, aucune reecriture d'historique, aucune PR. Aucune cle neuve
dans `src/i18n.js`. `src/legacy/App.jsx` ouvert en LECTURE seule. Messages de
commit en ASCII sans accents, termines par la ligne `Co-Authored-By`.

**AUCUN PLAFOND NI SEUIL DE BANC MONTE — et une fois cela m'a coute une
correction.** S177-4 etait ecrite, posee, et son refus nomme ; le banc des six
langues l'a arretee parce que sa liste de dette est plafonnee a deux entrees en
dur. Monter ce `toHaveLength(2)` aurait verdi le banc et livre la correction.
Je l'ai retiree a la place, et la phrase attend ses traductions en §4·D. Un
plafond qui gene est souvent un plafond qui travaille.

**SUR L'EXTENSION DE PERIMETRE.** Je n'ai touche aux fichiers hors
`src/modules/material/**` que pour **le seul geste autorise : passer un role a
un appel**. Aucun attendu, aucun seuil, aucune assertion de ces bancs n'a ete
modifie — et les trois qui mesuraient un refus de MOTIF mesurent toujours le
motif, pas le droit (§4·B). Les 11 fichiers qui restent sans role sont **hors**
des globs que la coordination a verifies : je les ai comptes et nommes, pas
touches.

---

## 9. LA SUITE COMPLETE, jouee sur cette branche

Commande : celle que `vite.config.js` nomme « la commande de reference du
verdict de deploiement », `npx vitest run`, **sans surcharge** — donc avec son
`maxWorkers: 4`, valeur MESUREE (trois courses comparees le 20.08) que le
commentaire du defaut n°285 interdit de relever sans nouvelle mesure. Sous
`TZ=Europe/Berlin`. Duree : **863 s**.

| | |
|---|---|
| Fichiers | **9 tombes · 2313 verts · 4 ignores** (2326) |
| Cas | **7 tombes · 32496 verts · 21 ignores** (32524) |

**LE COMPTE N'EST PAS 445, ET J'AVAIS ECRIT LE CONTRAIRE.** La suite collecte
**2326 fichiers de bancs et 32524 cas**. Le « 445 » de la consigne de campagne
designe autre chose que les fichiers de bancs. Je l'avais annonce comme le
compte de la suite : c'etait faux, et le chiffre juste est celui-ci.

**CE QUE CETTE COURSE MESURE, ET CE QU'ELLE NE MESURE PAS.** Elle porte sur
cette branche, qui ne contient que le lot L06. Elle repond a « mes corrections,
dont 36 fichiers de bancs hors de mon module, cassent-elles quelque chose
parmi les deux mille autres ? ». **Elle n'est pas le verdict de deploiement de
la campagne** : celui-la demande l'arbre d'integration, qui porte les douze
lots.

### Le classement : rouge d'avant, ou rouge de mon fait

Methode : les 9 fichiers rejoues **deux fois en isolation** — une fois sur
cette branche, une fois avec mes 14 sources ramenees a `origin/bugs947/base`.
On ne rejoue que les fichiers tombes, jamais la suite entiere : meme verdict,
une fraction du cout. Et on compare **a perimetre egal** (9 seuls contre 9
seuls), parce que 9 fichiers joues dans 2326 ne se comportent pas comme 9
fichiers joues seuls.

**ROUGES D'AVANT — 6 cas, 5 fichiers, identiques sur la base et chez moi. Rien
a voir avec ce lot :**

| Fichier | Cas | Le code accuse |
|---|---|---|
| `modules/antraege/…agenten-szenario-s19-recht-entzogen-lohnwoche` | « AVANT le retrait (08:00) : la Lohnbuchhaltung coupe » · « 09:30, le droit rendu » | `antraege` |
| `__tests__/agenten-bauB-app-material-monatsschloss-und-rollen` | « `mutMat` porte desormais la garde, et les trois gestes lui donnent le `tag` » | **`src/legacy/App.jsx#delMat` → lot L01** |
| `modules/notifications/…agenten-bauD-glocke-brett-chat-fragen` | « le MOTIF traverse la porte jusqu'au Verlauf (n°158) » | `anschlaege` |
| `__tests__/lauf4/ecran-p5` | « ③ apres la sauvegarde ET apres le controle, l'ecran verifie CE QU'IL VIENT DE FAIRE retenir » | registre d'ecrans |
| `components/__tests__/band-nennt-was-wartet-n404-suite` | « ⑤ la cloche est sur chaque ecran, et sa ligne porte sa preuve » | `components` |

**`agenten-bauB` TRANCHE LA QUESTION QUE LA COORDINATION AVAIT LAISSEE
OUVERTE.** Ce banc croise App.jsx et material, et elle devait decider a qui il
revient. La mesure le dit : il tombe **identiquement** sur la base et sur ma
branche, donc mon lot n'y est pour rien ; et ce qu'il lit est **App.jsx** (le
contenu rendu commence par l'en-tete d'App.jsx). Son attendu veut que dans
`delMat`, la question du mois clos **precede** l'ecriture (`…}))return;` puis
`mutMat(`) et que les trois gestes passent le `tag`. **Il est a L01.**

**ROUGES DE MON FAIT — 3 cas, 2 fichiers, UNE SEULE CAUSE, et elle est
mecanique :**

| Fichier | Cas |
|---|---|
| `__tests__/lauf4/liens` | « ⑦ le registre ecrit est complet, et ses lignes valent encore dans le code d'aujourd'hui » |
| `__tests__/lauf4/kontrollen` | « ① les fichiers de jour sont exactement ce que le generateur rend » · « ⑦ chaque motif cite se lit a sa ligne de source » |

Ce sont des bancs de **registre genere** : ils comparent des fichiers generes
et commites (`src/diagnose/*.json`, le registre des liens) a ce que leur
generateur rend du code d'aujourd'hui. Mon lot a ajoute des lignes dans
`repository.js`, `hooks.js` et `MaterialVerfolgung.jsx` : les lignes epinglees
par le registre ne pointent plus au bon endroit. **Aucune assertion de logique
n'est en cause** — le banc `liens` le dit lui-meme : « registre en retard sur
le code : relancer `node scripts/v10/lauf4/liens.mjs` ».

**POURQUOI JE NE LE REPARE PAS, et ce n'est pas un refus de travail.** Le
remede est de rejouer `scripts/v10/lauf4/liens.mjs` et
`scripts/v10/lauf4/kontrollen.mjs`. Ce sont des **scripts d'ecriture**
(`writeFileSync`, `mkdirSync`, et `unlinkSync` pour le second), ce que mes
interdits nomment explicitement, et ils ecrivent dans `src/diagnose/**` et le
registre des liens — **hors de mon perimetre**, a deux titres.

**ET C'EST UN FAIT DE CAMPAGNE, PAS UN FAIT DE L06.** Tout lot qui deplace un
numero de ligne dans son module produira exactement ces deux rouges. Apres la
fusion des douze lots, **une seule course de ces deux generateurs sur l'arbre
d'integration les couvre tous**. Les relancer lot par lot serait douze fois le
meme travail, et douze registres qui se contredisent.

**DEUX FICHIERS DE PLUS, de la meme famille, tombes UNIQUEMENT dans la suite
complete et verts en isolation** : `lauf4/kontrollen-motif` et
`lauf4/invariant-refus-motif-plein`. Ils lisent les memes artefacts generes,
que d'autres bancs **reecrivent en cours de course** — d'ou un verdict qui
depend de l'ordre. Meme famille, meme remede : une course des generateurs sur
l'arbre final.

### Les artefacts que la suite laisse derriere elle

La course a reecrit six fichiers generes qui ne sont pas de mon lot :
`src/diagnose/{gate-sweep,seiten-abdeckung,flex-zeilen}.json`,
`docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md`,
`docs/AUTOPILOT/VT10F/WELT-DUMP.json`,
`docs/AUTOPILOT/REPRISE-2026-10-01/mesures/k3-datencenter-messung.json`.
Leur seul changement de fond est un horodatage. **Je les ai tous remis a leur
etat d'origine** : les commiter mettrait le travail d'autres lots dans cette
branche, reduit a un changement d'heure, et ferait mentir le §1 qui affirme
qu'aucun fichier hors perimetre n'est modifie. Qui lance la suite complete
doit regarder `git status` avant de committer.

---

## 10. `uebersicht` — LA PORTE DE LECTURE QUI ECRIVAIT (JOSAN-V2-015)

La coordination m'a demande de trancher chez moi, avec la mesure : « soit la
rendre vraiment `nurLesen`, soit lui donner sa garde — et qu'il me dise lequel,
avec la mesure. » Voici la mesure, puis la tranche.

### Le fait

`materialRepository` est monte par
`seriellesRepository(MATERIAL_KEY, …, { nurLesen: ["uebersicht"], wache: … })`,
et `storage.js:1566` dit ce que `nurLesen` fait exactement :

```js
if(nurLesen.includes(name)){raus[name]=(...a)=>wert.apply(repo,a);continue;}
raus[name]=(...a)=>sSeriell(key,()=>{ if(wache){…} return wert.apply(repo,a); });
```

Une porte `nurLesen` saute donc **LES DEUX** enveloppes : `sSeriell` (la file
d'ecriture) et `wache` (le `torWache` du module). Et le corps d'`uebersicht`
**ecrit** : `mitStammdaten(S)` seme les articles du catalogue Stammdaten qui
manquent, et la porte les persiste.

### LA MESURE — et elle ne dit pas ce que le nom du defaut dit

Le defaut s'appelle `schreibtOhneGarde`. Ce n'est pas la garde qui coutait. Un
`inventarSpeichern` encore en vol, un `uebersicht` par-dessus, magasin vide au
depart :

```
LECTURE RENDUE n=23 alors que l'ecriture est encore en vol
TRACE des sSet   : ["sSet n=23", "sSet n=1"]
MAGASIN FINAL    : n=1
ECART ECRAN/MAGASIN : 23 vs 1
```

La porte « de lecture » avait saute la file, ecrit ses 23 lignes de catalogue,
et la vraie porte — qui avait lu **avant** elle, dans la file — les avait
toutes effacees en posant son propre instantane. **L'ecran affichait 23
articles, le magasin en gardait 1**, et rien ne le disait. Le commentaire du
montage, juste au-dessus de `seriellesRepository`, promettait l'inverse :
« Les lectures pures restent hors file (elles ne perdent rien). » Celle-ci
n'est pas une lecture pure.

**Une hypothese que ma propre mesure a REFUTEE, et je l'ecris parce qu'elle
change le sens du defaut.** J'avais d'abord cherche la perte dans l'autre
sens : la lecture part, une vraie ecriture se glisse entre son `sGet` et son
`sSet`, et l'instantane perime efface l'article de l'homme. **Ce banc-la est
reste vert** : l'article survivait. La cause est `storage.js:405` —
`if(DEMO)return withFallback(MEM[key],fb);` : sous MEM, `sGet` rend sans
attendre quoi que ce soit, la fenetre entre la lecture et l'ecriture
d'`uebersicht` ne vaut qu'un seul tour de microtache, et `inventarSpeichern`
en demande davantage. **En mode equipe la meme fenetre est large** : `sGet`
y attend un vrai aller-retour (`await window.storage.get(key,true)`, l.408).
C'est-a-dire que le sens le plus couteux de ce defaut — l'article de l'homme
efface — est **structurellement invisible a toute la suite**, qui joue sous
MEM. Le sens que j'ai mesure, lui, se voit sous MEM, et c'est celui que le
banc retient.

### LA TRANCHE, et pourquoi l'autre sortie est refusee

| Sortie | Verdict | Mesure |
|---|---|---|
| **Lui donner sa garde** (`uebersicht` hors de `nurLesen`) | **NON** | `qm` est le **seul** profil qui VOIT `material` sans l'ECRIRE (mesure sur `roles.js` : `DISPO_ALLOW.qm` contient `material`, `darfSchreiben("material","qm")` rend `false`). Poser `torWache` devant `uebersicht` lui rendrait l'ecran Lager **vide**. On fermerait une lecture pour corriger une ecriture. |
| **La remettre dans la file** | **OUI** | Le semis est une ECRITURE : il entre dans `sSeriell(MATERIAL_KEY, …)` et il **relit dedans**, parce qu'une file ou l'on porte l'instantane d'avant ne sert a rien (`storage.js:1506` le dit mot pour mot). Apres : ecran 24, magasin 24, les deux ecritures montent au lieu de s'effacer. |

### CE QUE LA CORRECTION NE PRETEND PAS FAIRE

**La porte ECRIT toujours, et le detecteur `schreibtOhneGarde` doit continuer a
la nommer.** Je ne l'ai pas rendue « vraiment `nurLesen` », et ce n'est pas un
demi-travail : le semis **doit** etre persiste. `mitStammdaten` n'est appele
que par `uebersicht` ; toutes les autres portes lisent le magasin brut et ne
verraient pas un catalogue garde en memoire — une `ausgabe` sur un article du
catalogue ne trouverait rien. Deplacer le `sSet` dans une fonction d'appui
l'aurait fait disparaitre du detecteur sans rien reparer, et c'est exactement
la mise en garde de L15 : « une garde peut etre intacte et sa SURVEILLANCE
tomber… sortir un calcul dans une fonction d'appui le lui cache. » Ce qui
disparait, c'est **la perte**, et elle est mesuree des deux cotes.

**Reste en l'etat, hors perimetre et ecrit pour ne pas etre re-trouve comme
neuf** (cas ⑦ du banc) : `mitStammdaten` date l'article seme de
`new Date().toISOString()`, c'est-a-dire de **l'instant ou quelqu'un a ouvert
l'ecran**. La date de creation d'un article du catalogue est donc « quand on a
regarde », ce qui n'est l'histoire de personne.

### Verification

`src/__tests__/bugs947/l06/uebersicht-ecrit-sans-garde.test.js`, **7 cas** —
trois sur la source, quatre sur le compte des pieces. **Rouge sans la
correction** (cas ③ et ④ : le magasin garde 1), **vert avec**. Et autour :
`src/modules/material` + `bugs947/l06` (92 fichiers, 1251 tests), `src/lib`
(258 fichiers, 3760 tests), et **les 47 bancs hors module qui touchent
`materialRepository`** (1196 tests) — tous verts. `eslint` propre.

---

## 11. LA COLLECTE `monat` — les cinq blocs demandes par la coordination

Les cinq verrous de mois que mon lot a poses, dans la forme du registre
`scripts/v10/lauf4/kontrollen.mjs`. **La forme est verifiee, pas supposee** :
j'ai rejoue la logique du controle ⑦ (`motif.split(/\{[^}]*\}/)`, chaque
fragment de 3 caracteres ou plus doit se lire dans la fenetre `n-3..n+3` de la
`quelle`) sur ces blocs exacts. Elle passe. Et elle reprend **mot pour mot** la
forme des **quatre blocs `monat` material qui existent deja**
(`bewegungMengeKorrigieren`, `stornoAufheben`, `verbrauchBuchen`,
`verbrauchZuruecknehmen`) : les marques sont `{m}` et `{was}`, les noms memes
des variables du gabarit source.

<<<BUGS947-MONAT-L06-DEBUT>>>
"materialRepository.ausgabeStornieren"
"monat":{"eingabe":{"id":"{id de l'Ausgabe a08 : 3 × VT2609 Absperrmaterial → VT2609-B03 Karlsruhe, M08, 27.11}","wer":"Tim Reuter","grund":"LAUF 4, essai : Ausgabe de novembre stornée après la clôture","rolle":"material","schreibRechte":null},"motif":"Monat {m} ist geschlossen — {was} nicht mehr möglich. Erst den Monatsabschluss öffnen.","quelle":"src/modules/material/repository.js:246"}

"materialRepository.fehlschlagAufheben"
"monat":{"eingabe":{"id":"{id de l'Ausgabe a12 marquée fehlgeschlagen en novembre : 4 × VT2609 Warnmittel → VT2609-B05 Darmstadt, M02}","wer":"Tim Reuter","grund":"LAUF 4, essai : Fehlschlag de novembre levé après la clôture","rolle":"material","schreibRechte":null},"motif":"Monat {m} ist geschlossen — {was} nicht mehr möglich. Erst den Monatsabschluss öffnen.","quelle":"src/modules/material/repository.js:246"}

"materialRepository.inventarLoeschen"
"monat":{"eingabe":{"id":"{id d'un article PORTANT au moins un mouvement ou une Rückgabe de novembre — jamais l'article de test neuf du GOOD ACTOR, qui n'en a aucun}","grund":"LAUF 4, essai : article supprimé après la clôture de novembre","wer":"Tim Reuter"},"motif":"Monat {m} ist geschlossen — {was} nicht mehr möglich. Erst den Monatsabschluss öffnen.","quelle":"src/modules/material/repository.js:246"}

"materialRepository.rueckgabeEntscheiden"
"monat":{"eingabe":{"id":"{id d'une Rückgabe de novembre TOUJOURS en Prüfung (3 × VT2609 Absperrmaterial, B01, M03)}","status":"akzeptiert","wer":"Tim Reuter","notiz":"LAUF 4, essai : décision prise après la clôture de novembre","rolle":"material","schreibRechte":null},"motif":"Monat {m} ist geschlossen — {was} nicht mehr möglich. Erst den Monatsabschluss öffnen.","quelle":"src/modules/material/repository.js:246"}

"materialRepository.rueckgabeNeuEntscheiden"
"monat":{"eingabe":{"id":"{id d'une Rückgabe de novembre déjà décidée akzeptiert}","status":"abgelehnt","wer":"Tim Reuter","grund":"LAUF 4, essai : décision de novembre rejugée après la clôture","rolle":"material","schreibRechte":null},"motif":"Monat {m} ist geschlossen — {was} nicht mehr möglich. Erst den Monatsabschluss öffnen.","quelle":"src/modules/material/repository.js:246"}
<<<BUGS947-MONAT-L06-FIN>>>

### CE QU'IL FAUT SAVOIR POUR QUE CES CINQ ESSAIS TOMBENT SUR LE BON MOTIF

Un essai qui atteint une autre garde avant le verrou de mois rend le **mauvais
refus**, et le registre serait vert sur un motif qu'il n'a pas mesure. L'ordre
des gardes, lu dans le code, porte quatre conditions :

1. **`rolle` est OBLIGATOIRE sur quatre des cinq.** `ausgabeStornieren`,
   `fehlschlagAufheben`, `rueckgabeEntscheiden` et `rueckgabeNeuEntscheiden`
   portent desormais la garde de droit **en PREMIERE ligne** (c'est le travail
   du §4, blocs A, B et C de ce rapport). Sans `rolle`, l'essai tombe sur
   `Keine Berechtigung`, jamais sur le mois. D'ou `"rolle":"material"` partout
   — `material` ecrit `material`. **`inventarLoeschen` n'en porte pas** : elle
   n'a pas de garde de droit, et son bloc n'a donc pas de `rolle`. Ce n'est pas
   un oubli de ma part : c'est l'etat de cette porte.
2. **`inventarLoeschen` exige un `grund` AVANT le verrou** (`Grund der Löschung
   ist Pflicht`, l.857, puis le verrou l.874). Sans motif, l'essai tombe sur le
   `grund`.
3. **`inventarLoeschen` ne declenche le verrou que si l'article TOUCHE un mois
   clos.** Elle ne demande pas un mois, elle demande **chaque mois touche** par
   les mouvements et les Rückgaben de l'article (`for (const m of betroffen)`).
   Un article de test neuf n'en a aucun : `betroffen` est vide et le verrou ne
   dit rien. L'essai doit porter sur un article qui a **au moins un mouvement
   ou une Rückgabe de novembre** — c'est la seule condition de mes cinq qui ne
   se lit pas dans la signature.
4. **Les deux portes de la Rückgabe ont un etat d'entree impose**, parce que le
   verrou vient apres leur test d'idempotence. `rueckgabeEntscheiden` : la
   Rückgabe doit etre **encore en Prüfung** (l.1821 la rend telle quelle
   sinon, sans un mot). `rueckgabeNeuEntscheiden` : elle doit etre **deja
   decidee** (l.1955 refuse une Prüfung) et le `status` demande doit
   **differer** de celui qu'elle porte (l.1956 la rend telle quelle sinon).
   D'ou `akzeptiert → abgelehnt`.

### TROIS CHOSES DE PLUS, QUI NE SONT PAS DANS LES BLOCS

**① Leur liste de cinq est exactement juste.** Mon fichier porte **dix** appels
a `monatSperrePruefen`. **Cinq pre-existaient sur la base** (`Verbrauch
erfassen`, `Verbrauch zurücknehmen`, `Menge korrigieren`, `Annahme
korrigieren`, `Storno aufheben`) et **cinq sont de mon lot** (ceux ci-dessus,
R1-14, S176-7, S176-8, S177-1, S177-2). Verifie appel par appel contre
`origin/v2-socle`.

**② La `quelle` des quatre blocs qui existent deja est PERIMEE sur ma
branche — et celle de mes cinq le sera sur l'arbre d'integration.** Les neuf
blocs pointent le **meme et unique** `throw` de `monatSperrePruefen`. Il est a
**`:167` sur la base**, a **`:246` sur ma branche** (mon lot a ajoute des
lignes en amont), et il sera ailleurs encore apres la fusion des douze lots.
Les quatre blocs existants disent tous `:167`. **Les neuf prendront la meme
ligne, celle qu'elle vaudra sur l'arbre ou le generateur tourne** — c'est le
meme fait mecanique que les deux rouges de `lauf4/liens` et `lauf4/kontrollen`
du §9, et le meme remede : une seule course des generateurs sur l'arbre final.

**③ Un SIXIEME verrou de mois que LAUF 4 n'essaie pas, et il n'est pas de mon
lot.** `annahmeKorrigieren` porte un verrou de mois **depuis la base** (l.2183
chez moi). Le registre la connait — mais **seulement comme Ruckweg** de
`uebergabeBestaetigen`
(`"rueckweg":{"tor":"materialRepository.annahmeKorrigieren","eingabe":{…}}`),
jamais comme fiche de porte : elle n'est pas l'une des vingt-cinq entrees
`materialRepository.*`. Et **ce Ruckweg ne porte pas de bloc `monat`**. Son
verrou de mois n'est donc **essaye par aucun controle**. Je n'ecris pas sa
fiche : une fiche de porte entiere pour un geste que mon lot n'a pas touche
sortirait de mon perimetre. Mais la coordination doit le savoir.

---

## 12. CORRECTION AU §9 — un de mes rouges n'etait pas ce que j'ai dit

La suite complete rejouee sur la tete `dd41b2fb3` (apres la correction
d'`uebersicht`) rend **exactement les memes neuf fichiers rouges** que la
course precedente, nom pour nom : `agenten-bauB`, `lauf4/ecran-p5`,
`lauf4/invariant-refus-motif-plein`, `lauf4/kontrollen-motif`,
`lauf4/kontrollen`, `lauf4/liens`, `band-nennt-was-wartet-n404-suite`,
`agenten-szenario-s19-recht-entzogen-lohnwoche`,
`agenten-bauD-glocke-brett-chat-fragen`. **La correction d'`uebersicht`
n'ajoute aucun rouge.**

```
Test Files  9 failed | 2314 passed | 4 skipped (2327)
     Tests  9 failed | 32509 passed | 13 skipped (32531)
  Duration  869.36s
```

Mais les deux courses ne tombent pas de la MEME FACON sur
`lauf4/kontrollen`, et en cherchant pourquoi j'ai trouve que **ma
classification du §9 etait incomplete**.

| Course | `lauf4/kontrollen` |
|---|---|
| precedente | **8 tests passes (skipped)** — `TypeError: Cannot read properties of undefined (reading 'eingabe')` dans le `beforeAll`, a `kontrollen.mjs:1056` |
| celle-ci | 8 tests joues, **2 tombent** : ① et ⑦ |

J'avais rattache ce fichier au meme fait mecanique que `lauf4/liens` — des
numeros de ligne epingles qui ont bouge. **C'est vrai pour ① et ⑦. Ce n'est pas
vrai pour le TypeError, et celui-la est de mon lot.** Voici la chaine, mesuree :

1. `erzeugeKontrollen()` lit le **gate-sweep** (`src/diagnose/gate-sweep.json`)
   et, pour chaque porte dont le controle `CLOSED MONTH` est `gruen`, il va
   chercher `f.monat.eingabe` dans le registre (`kontrollen.mjs:1053-1056`).
2. Le gate-sweep est un **artefact genere** : d'autres bancs le **reecrivent en
   cours de course**, a partir du code du jour. Il fait partie des six fichiers
   que je remets a leur etat d'origine apres chaque suite (voir §9).
3. Le sweep **regenere** par la suite d'aujourd'hui marque **155** portes
   `CLOSED MONTH: gruen`, contre **150** dans le sweep commite. **Les cinq de
   difference sont exactement les cinq verrous de mois que mon lot a poses** —
   et ce sont les cinq seules portes `gruen` de tout le registre qui **n'ont pas
   de bloc `monat`**.
4. Donc `f.monat` est `undefined`, et le generateur **plante**.

Verifie des deux cotes, le fichier joue seul :

```
sweep COMMITE              : CLOSED MONTH gruen = 150, sans bloc monat = 0
                             -> 8 tests joues, 2 tombent (① et ⑦)
sweep REGENERE par la suite: CLOSED MONTH gruen = 155, sans bloc monat = 5
                             -> TypeError kontrollen.mjs:1056, 8 tests skipped
   les cinq : ausgabeStornieren, fehlschlagAufheben, inventarLoeschen,
              rueckgabeEntscheiden, rueckgabeNeuEntscheiden
```

**CE QUE CELA CHANGE POUR LA COORDINATION.** Les cinq blocs `monat` du §11 ne
sont pas un complement de confort : **sans eux, le generateur de LAUF 4 ne
tourne plus** des que le gate-sweep est regenere, et il ne rend pas un rouge
propre — il **meurt dans son `beforeAll` et emporte les huit controles du
fichier**. L'ordre des travaux n'est donc pas indifferent : **les blocs doivent
entrer AVANT que le sweep regenere ne soit commite**, sinon la course suivante
perd les huit controles du Gate Sweep d'un coup, sur toute la campagne et pas
seulement sur material.

Et c'est pourquoi la course precedente ne montrait pas ① et ⑦ : le plantage les
avait avalees. Je les avais nommees au §9 **par les re-jeux isoles**, qui
tournaient sur le sweep commite — la mesure etait juste, c'est le rattachement
a « une seule cause, et elle est mecanique » qui etait faux. **Il y a deux
causes dans ce fichier** : les numeros de ligne (①, ⑦ — reglees par une course
des generateurs) et les cinq blocs manquants (le TypeError — regle par le §11).
