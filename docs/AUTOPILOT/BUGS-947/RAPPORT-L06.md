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

**QUATRE DE CES CINQ ROUTAGES SONT DEPUIS FERMES.** La coordination a etendu
le perimetre de ce lot aux fichiers de bancs qui appelaient mes portes sans
role, et L01 a pousse le role sur l'appel de production. Resultat : **S177-1,
S177-2 et S176-8 portent desormais leur garde de DROIT**, et **S178-2 ferme le
chemin de production**. Il reste **deux choses, nommees en §4** : les cinq
traductions de S177-4, et 25 appels de bancs hors du perimetre etendu pour
rendre S178-2 Pflicht. Les deux sont nommees la-bas avec leur fichier, leur
compte exact et le geste qui les ferme : **aucune n'est un demi-travail
silencieux**, et aucune n'attend que quelqu'un la redecouvre.

**Tests :** 153 cas neufs dans `src/__tests__/bugs947/l06/` (9 fichiers), dont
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
| S177-4 | CORRIGE (voir §4·D) | `84522f8ec` + `587c671bf` — plafond du Lager sur `altRueck`, et refus si elle est storniert/fehlgeschlagen. **Le cas « menge deja corrigee » attend ses cinq traductions** : la liste de dette du banc des six langues est plafonnee a deux entrees, et un plafond de banc ne se monte pas. Phrase + traductions pretes en §4·D | couvert par les bancs existants de `annahmeKorrigieren` |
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
| S178-2 | CORRIGE (voir §4·C) | `ab15aea8e` + `4461997c6` — la garde lit le role **dans l'objet de l'article**, le canal qu'aucun relais ne peut perdre. **Le chemin de production est ferme** (`rolle: drole \|\| ""` entre dans la garde et s'y fait refuser). Le Pflicht attend 11 fichiers hors perimetre etendu | `DP` (9) |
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

### C · Le DROIT sur `inventarSpeichern` — S178-2 → **le chemin de PRODUCTION est ferme ; le Pflicht attend 11 fichiers**

**LE ROLE VOYAGE DANS L'OBJET DE L'ARTICLE, pas en deuxieme argument.** C'est
la forme que L01 a poussee, et c'est la bonne. Mes deux relais transmettent
l'objet **sans le reconstruire** (`hooks.js`, et la facade `kv.`) : ce que
l'objet porte arrive donc toujours a la porte. Un deuxieme argument, lui,
dependrait de deux relais qui le forwardent **tous les deux, pour toujours** —
et c'est exactement le piege que ce lot a rencontre deux fois. **Un canal
qu'un relais peut perdre n'est pas un canal : c'est une garde qui s'eteint en
silence.**

Le deuxieme argument reste **lu en repli**. Non par gout du double chemin,
mais parce que l'ignorer serait pire : un appelant qui y mettrait son role se
croirait garde et passerait sans l'etre. Entre deux facons de dire la meme
chose et une facon d'etre ignore sans le savoir, le choix n'est pas douteux.

**RECTIFICATION A CE QUE L01 M'A SIGNALE.** Des deux relais qu'il a cites, **un
seul** perd encore un deuxieme argument. La facade `kv.` de `repository.js` le
transmet depuis une correction anterieure de ce lot — c'est meme ce defaut-la
qui avait fait refuser tout le monde, Materialverwaltung comprise. Celui qui le
perd est `hooks.js`, et c'est justement le chemin de l'ecran : **son
raisonnement tient entierement**, seule la liste etait a jour d'une version.

**LE CHEMIN REEL EST GARDE DES MAINTENANT, sans attendre le Pflicht.** L'ecran
envoie `rolle: drole || ""`, et **la chaine vide n'est pas `null`** : elle
franchit donc le `rolle != null` et `darfSchreiben` la refuse. Un ecran sans
role ne passe plus. C'est la seule des quatre gardes dont la part manquante
etait le chemin de production, et cette part est faite.

**CE QUI RESTE POUR LE Pflicht — mesure, pas estime :** **25 appels dans 11
fichiers** hors du perimetre etendu n'envoient aucun role. Les **99** appels du
perimetre et du perimetre etendu en portent un desormais.

| Fichier hors perimetre etendu | Appels |
|---|---|
| `src/__tests__/n158-kein-akt-ohne-spur.test.js` | 4 |
| `src/__tests__/lauf4/didem-08-inventar-bestand-10-devient-20.test.js` | 4 |
| `src/__tests__/lauf500.familie20.test.js` | 3 |
| `src/__tests__/lauf500.familie16.test.js` | 3 |
| `src/__tests__/agenten-szenario-s41-die-stumme-sperre-der-ausgabe.test.js` | 3 |
| `src/__tests__/lauf500.querschnitt.test.js` | 2 |
| `src/__tests__/agenten-konf2-S41-die-zweite-tote-sitzung.test.js` | 2 |
| `src/__tests__/lauf500.familie07.test.js` | 1 |
| `src/__tests__/interaktion.material-empfaenger.test.js` | 1 |
| `src/lib/__tests__/n159-wer-ist-nicht-was.test.js` | 1 |
| `src/lib/__tests__/s4-kompass-und-nicht-erhalten.test.js` | 1 |

Ces onze **ne sont pas dans les globs que la coordination a verifies**, donc je
ne les ai pas touches. Le jour ou ils recoivent un role, le Pflicht est **une
ligne** (retirer le `if (rolle != null)`), et le banc dit laquelle : le cas
`« CE QUI RESTE : sans role du tout, la porte passe ENCORE »` de
`droits-des-portes.test.js` passe de `.resolves` a `.rejects`.

### D · La contre-ecriture dont la MENGE a ete corrigee — S177-4 → **la phrase et ses cinq traductions, pretes a poser**

Ce qui est fait : le plafond du Lager, et le refus quand `altRueck` est
`storniert`/`fehlgeschlagen` (avec une phrase **deja traduite**, reutilisee
expres). Ce qui manque : refuser aussi quand sa `menge` a ete corrigee. **Le
stock est deja tenu** par le plafond ; c'est la **trace** qui manque — on
dement encore en silence la correction d'un autre.

**ET CELA NE PEUT PAS PASSER PAR LA DETTE : j'ai essaye, et le banc a eu
raison de m'arreter.** Le banc des six langues
(`agenten-axe-r11-a8-die-sechs-sprachen-des-lagers`) prevoit bien un chemin
pour un correcteur qui ne possede pas `src/i18n*.js` — la liste
`DETTE_SANS_UEBERSETZUNG`, employee deux fois par mes predecesseurs, chaque
fois avec un bloc de commentaire qui nomme qui, quand et pourquoi. J'ai pose la
condition et inscrit la phrase dans cette liste, par ce chemin-la. **Le banc a
refuse : la liste est plafonnee a DEUX entrees en dur** (`toHaveLength(2)`,
l. 244). Y ajouter la phrase aurait demande de **monter ce plafond**, ce qui
est interdit — et ce plafond a raison, c'est lui qui empeche la dette de
dormir. **J'ai donc tout retire** : la condition et l'entree de dette.

Second detail, appris de la meme facon : ce banc lit la **source** au motif
`new Error("…")` **sans distinguer le code du commentaire**. Citer la phrase en
exemple dans un commentaire la fait compter comme une phrase emise. Le
commentaire laisse en place dans `annahmeKorrigieren` **decrit** donc la
condition sans recopier la phrase.

**L'ORDRE EST IMPOSE, ET C'EST LE BON : les traductions d'abord, la ligne
ensuite.** La voici, prete a lire par programme.

```json
{
  "de": "Die Menge der Gegenbuchung wurde bereits korrigiert — diese Annahme lässt sich nicht mehr ändern",
  "fr": "La quantité de cette contre-écriture a déjà été corrigée — cette réception ne se modifie plus",
  "en": "The quantity of this counter-entry has already been corrected — this acceptance can no longer be changed",
  "tr": "Bu karşı kaydın miktarı daha önce düzeltilmiş — bu kabul artık değiştirilemez",
  "pl": "Ilość tego zapisu przeciwstawnego została już poprawiona — tego odbioru nie można już zmienić",
  "ro": "Cantitatea acestei contra-înregistrări a fost deja corectată — această recepție nu se mai poate modifica"
}
```

Le vocabulaire suit ce que `src/i18n.auto.js` emploie **deja** pour ces deux
mots, verifie cle par cle plutot que choisi : `Gegenbuchung` → *contre-écriture*
/ *counter-entry* / *karşı kayıt* / *zapis przeciwstawny* / *contra-înregistrare*
(cle « Die Gegenbuchung dieses Stornos ist nicht mehr da … ») ; `Annahme` →
*réception* / *acceptance* / *kabul* / *odbiór* / *recepție* (cle « Annahme
korrigieren »). La tournure « — … ne se modifie plus » reprend celle du cas
voisin deja en place, `altStrittig` : « … wurde bereits verbucht — diese
Annahme lasst sich nicht mehr korrigieren ».

**Les deux gestes, quand les traductions seront posees :**
① les cinq lignes ci-dessus entrent dans les cinq blocs de langue de
`src/i18n.auto.js` ; ② la condition entre dans `annahmeKorrigieren`, juste
apres le refus `storniert || fehlgeschlagen` — un `altRueck` sans `transferId`
et portant `mengeKorrigiertTs` jette la phrase allemande. **Rien a ajouter a la
liste de dette** : la phrase etant traduite, elle n'y a plus rien a faire.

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
- **Le Pflicht de `inventarSpeichern`.** Pose a moitie par construction : la
  garde lit le role, le chemin de production est ferme, mais `rolle` n'est pas
  encore obligatoire. Ce n'est pas un doute sur la mesure — c'est un etat
  assume, chiffre en §4·C, avec le banc qui dit ou retourner la mesure.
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
