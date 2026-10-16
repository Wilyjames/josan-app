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

**Cinq corrections sont completes dans mon perimetre mais attendent un dernier
pas HORS perimetre pour mordre en production** (S177-1, S177-2, S177-4, S176-8,
S178-2). Elles sont comptees CORRIGE
parce que la part qui m'appartient est faite, posee et prouvee ; le pas qui
reste est nomme en §4, un par un, avec le fichier et la ligne. Aucune n'est un
demi-travail silencieux.

**Tests :** 129 cas neufs dans `src/__tests__/bugs947/l06/` (8 fichiers), dont
**79 rouges sur le code d'avant** — chacun des huit fichiers echoue sur la base.
Verts sous `TZ=Europe/Berlin` **et** sous `TZ=UTC`.

**Bancs existants :** `src/modules/material` → **1091 verts / 1091**, sous
`TZ=Europe/Berlin` comme sous `TZ=UTC`. Plus les suites voisines qui touchent
mes portes : `src/lib/__tests__/s4-kompass-und-nicht-erhalten`,
`n304-die-geschaeftsfuehrung`, `szenario200.03-tag`, `szenario.27b-P09/P15`,
`szenario.08-material`, `demo.integritaet`, `n158-kein-akt-ohne-spur`,
`vt10f/g5`, `audit.workflows`, `audit.chat-checkin-material`,
`interaktion.material-empfaenger`, `agenten-szenario-s41`,
`verwaltung/agenten-szenario-s83` → **397 verts / 397**.

**Lint :** `npx eslint src/modules/material src/__tests__/bugs947` → **0**.

**Fichiers touches :** 14 sources sous `src/modules/material/**` + 8 fichiers
neufs sous `src/__tests__/bugs947/l06/` + 5 bancs existants du perimetre.
**Aucun fichier hors perimetre modifie.**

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
| S177-1 | CORRIGE (voir §4·A) | `84522f8ec` — verrou PAR HOMME via `traegerBestand`/`positionsTraeger`, plus le mois clos. **Le DROIT est route** | `RV` (3) |
| S177-2 | CORRIGE (voir §4·A) | `84522f8ec` + `587c671bf` — le plafond du Lager, et le mois clos. **Le DROIT est route** | `RV` (3) |
| S177-3 | CORRIGE | `84522f8ec` — abaisser une `rueckgabe` ne prend plus du stock a un Lager qui ne l'a pas | `RV` (2) |
| S177-4 | CORRIGE (voir §4·D) | `84522f8ec` + `587c671bf` — plafond du Lager sur `altRueck`, et refus si elle est storniert/fehlgeschlagen. **Le cas « menge deja corrigee » est route** (il demande une phrase neuve) | couvert par les bancs existants de `annahmeKorrigieren` |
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
| S176-8 | CORRIGE (voir §4·B) | `e94bbda32` — `monatSperrePruefen(alt.ts, "Storno")` pose. **Le DROIT est route** | `RV` (3) |
| S177-5 | CORRIGE | `ab15aea8e` — les deux `sSet` partent, puis sont attendues ensemble avant `invalidateQueries` ; un appelant qui n'attend pas voit `MEM` comme avant | les 83 bancs du semis restent verts |
| S177-7 | CORRIGE | `84522f8ec` — `const g = zahl(geplant); if (g != null && g !== menge)` : « nicht gemessen » n'est plus un ecart | `RV` (2) |
| S178-1 | CORRIGE | `84522f8ec` — l'ID tranche, puis la ligne VIVANTE, puis la derniere retiree | `RV` (2) |
| S178-2 | CORRIGE (voir §4·C) | `ab15aea8e` — la garde est posee et JOUE des qu'un role lui est donne ; la facade passe les options. **La rendre Pflicht est route** | couvert par les bancs existants |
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

## 4. A ROUTER — ce qui demande un fichier hors de mon perimetre

Quatre blocs, cinq defauts (A porte S177-1 et S177-2). Dans chacun, **la part
qui m'appartient est faite et prouvee** ; ce qui reste est un seul geste, nomme
ici avec son fichier. Le bloc E qui les suit n'est pas un defaut : c'est un
libelle a l'appreciation de L02.

### A · Le DROIT sur les deux portes de la Rueckgabe — S177-1, S177-2

- **Ce qui est fait :** le verrou par homme, le plafond du Lager et le verrou de
  mois sont poses et prouves.
- **Ce qui manque :** `materialRechtFehler(rolle, schreibRechte)` en tete de
  `rueckgabeEntscheiden` et de `rueckgabeNeuEntscheiden`
  (`src/modules/material/repository.js`).
- **Pourquoi je ne l'ai pas pose :** il refuserait **22 appels sans role** portes
  par **dix fichiers hors perimetre** :
  `src/__tests__/szenario.08-material` (5), `szenario.27b-P09-material` (4),
  `audit.chat-checkin-material` (3), `vt2609/welt/kalender.js` (2),
  `vt10f/g5/vt10f-g5-c4-material` (2), `szenario.15-grenzfaelle` (2),
  `vt10f/welt/kalender.js` (1), `vt10f/g5/vt10f-g5-material` (1),
  `szenario.14-dispo-untereinander` (1), `audit.workflows` (1).
  Deux fichiers portent le nom `rueckgabeEntscheiden` SANS l'appeler et ne sont
  donc pas de ce geste : `n158-kein-akt-ohne-spur` (un commentaire) et
  `agenten-spur-stille-schreibungen` (la liste de noms `BEKANNT_MATERIAL`).
  Un nom cite n'est pas un appel : compte verifie fichier par fichier.
- **Le geste :** ces dix passent un role (`{ rolle: "material" }` suffit —
  `roles.js#MATERIAL_SCHREIBT`), puis la ligne entre. Les deux portes prennent
  deja leur argument : rien d'autre a changer dans `material/`.

### B · Le DROIT sur `ausgabeStornieren` — S176-8

- **Ce qui est fait :** le verrou de mois est pose et prouve ; la porte prend
  `{ rolle, schreibRechte }` et l'ecran les lui donne desormais
  (`MaterialVerfolgung.jsx`, deux appels) ; la facade `kv.` les transmet.
- **Ce qui manque :** `materialRechtFehler` en tete de la porte.
- **Pourquoi :** **seize appels sans role** hors perimetre —
  `src/__tests__/szenario200.03-tag` (2), `szenario.27b-P15-grenzen` (3),
  `szenario.27b-P09-material` (6), `src/lib/__tests__/n304-die-geschaeftsfuehrung-hatte-keinen-vollen-zugriff` (5).
- **Le geste :** les seize recoivent un role, puis la ligne entre. Le marqueur
  `void rolle; void schreibRechte;` dans la porte marque l'endroit exact.

### C · Le DROIT Pflicht sur `inventarSpeichern` — S178-2

- **Ce qui est fait :** la garde est posee et **joue des qu'un role lui est
  donne** ; la facade passe les options.
- **Ce qui manque :** rendre `rolle` obligatoire (retirer le `if (rolle != null)`).
- **Pourquoi :** **65 appels sans role** dans **34 fichiers** hors perimetre,
  et surtout `src/legacy/App.jsx` — **lot L01**, et le seul appelant de
  production.
- **Le geste, dans l'ordre :** ① L01 fait passer `{ rolle, schreibRechte }` aux
  appels d'`App.jsx` ; ② les 33 autres bancs recoivent un role ; ③ la garde devient
  inconditionnelle. **Tant que ① n'est pas fait, la garde ne protege rien en
  production** — c'est la seule des quatre dont la part manquante est le
  chemin reel.

### D · La contre-ecriture dont la MENGE a ete corrigee — S177-4

- **Ce qui est fait :** le plafond du Lager, et le refus quand `altRueck` est
  `storniert`/`fehlgeschlagen` (avec une phrase **deja traduite**).
- **Ce qui manque :** refuser aussi quand sa `menge` a ete corrigee. Le stock
  est deja tenu par le plafond ; c'est la **trace** qui manque — on dement
  encore en silence la correction d'un autre.
- **Pourquoi :** cela demande une phrase neuve, donc cinq traductions dans
  `src/i18n.auto.js`, hors perimetre. Le banc
  `agenten-axe-r11-a8-die-sechs-sprachen-des-lagers` refuse — **a juste titre** —
  toute phrase visible neuve sans ses cinq traductions.
- **Le geste :** une phrase + ses cinq traductions, puis la condition
  `|| altRueck.mengeKorrigiertTs` dans `annahmeKorrigieren`.

### E · Une phrase plus claire pour le storno partiel — S173-1 / S173-2

Le toast dit aujourd'hui `◐ Nur teilweise … · erneut prüfen`, **compose de deux
libelles existants** pour ne pas ajouter de cle a `src/i18n.js` (interdit hors
L02). Une phrase propre — « Nur teilweise storniert — bitte die Position erneut
prüfen » — serait plus claire ; elle demande une cle neuve. Pas un defaut :
une amelioration de libelle, a l'appreciation de L02.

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

**Pour la coordination :** `periodenKey` appartient au module `kraftstoff`,
`isoDay` a `src/lib/dates.js` (lot L04). Les deux doivent lire le jour et le
mois **de Berlin** — `berlinTag` existe deja dans `src/lib/dates.js` et c'est
l'autorite du depot. Aucun des deux n'est dans la liste des 59 de mon lot.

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
  travail de la coordination. J'ai joue mon module, mes bancs neufs, et les 13
  suites voisines qui touchent mes portes (§1).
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
d'ecriture ou de remise a zero. Aucun plafond ni seuil de banc monte. Aucune
fusion dans `v2-socle`, aucun `push --force`, aucune reecriture d'historique,
aucune PR. Aucune cle neuve dans `src/i18n.js`. `src/legacy/App.jsx` ouvert en
LECTURE seule. Messages de commit en ASCII sans accents, termines par la ligne
`Co-Authored-By`.
