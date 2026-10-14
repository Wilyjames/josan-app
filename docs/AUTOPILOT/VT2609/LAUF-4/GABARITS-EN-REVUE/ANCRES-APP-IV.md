# LE BRIEF DES ANCRES D'APP — groupe IV, 146 portes

Écrit par CET le 14.10.2026, tête `271759dd9` (train 62). **CE FICHIER EST UN BRIEF, PAS UNE POSE :
je ne touche pas `src/`.** Il s'adresse à la fenêtre « Ancres d'app » (`lauf4-ancres-app`), qui le lit
par fetch, et il lui donne les trois choses dont elle a besoin pour ne pas refaire mon relevé :
LE FICHIER, L'ÉLÉMENT, LE NOM.

**146 portes, 839 fautes, 60 fichiers source** — dont **35 portes (182 fautes) n'ont QUE (iv) pour
obstacle** : ce sont elles qui s'écrivent le jour même où leur ancre est posée.

## D'ABORD : LA FENÊTRE D'ANCRES A CORRIGÉ MON REGISTRE, ET J'AI VÉRIFIÉ SA PREUVE

Son relevé `ANCRES-APP/00-LE-RELEVE-EST-PLUS-AVEUGLE-QUE-LE-JOUEUR.md` montre que ma cause (iv) était
bâtie sur un instrument plus aveugle que le joueur : `scripts/v10/lauf4/code-anker.mjs` ne lit pas
`data-testid={…}` interpolé (52 occurrences dans `src/`) ni `data-geste` (10), alors que `selektorVon`
les vise. **J'ai rouvert la source sur chacune de ses sept preuves, et elles tiennent toutes.**
Conséquences, déjà portées au registre :

- **`projekteRepository.katalogSetzen` EST ÉCRITE depuis aujourd'hui** (+6 gestes jouables, 0 devenu
  fautif). Son ancre existait : `data-anker={"projekte.preiskatalog." + katalogKunde.trim() + "." + c}`
  (`ProjekteBereich.jsx:627`), visable par `${eingabe.kunde}` et `${eingabe.code}`, qui sont des valeurs
  réelles. J'écrivais « cellule de code sans ancre ». C'était faux.
- **Quatre portes changent de cause, (iv) → (ii), et SORTENT de ce brief** : `dateienRepository.fotoVerschieben`,
  `fotoWiederherstellen`, `statusEntfernen`, `datencenterRepository.unterlageAnfordern`. Leur ancre existe
  bel et bien — mais j'ai mesuré avant de les déclarer libres, et **elles restent bloquées par une valeur
  de remplacement** (`« foto-{fileId du fichier téléversé} »`, `« md:<id du Dokument Typ 0 de m06> »`).
  L'ancre n'était pas le vrai obstacle ; ce n'est plus du travail d'app, c'est du travail de K4.
  `entscheidungRepository.statusSetzen` suit le même chemin.
- **Une porte était déjà connue** : `rechte.schreibrechtSetzen`, ancrée par K14 le 13.10, écrite depuis.

**La leçon que j'en tire pour ce brief, et qui vaut pour ses 146 lignes :** une porte classée (iv) doit
être REDATÉE sur le code du jour avant qu'on y touche. Cinq des sept qu'elle a vérifiées étaient
fausses. Je n'ai pas redaté les 146 une par une — c'est un travail que je n'ai pas fait et je ne le
présente pas comme fait.

## RÉSERVE EN TÊTE : JE NE PEUX PAS CERTIFIER CES 146 (iv), ET JE NE LE PRÉTENDS PAS

K7 a nommé trois façons dont une lecture de l'app déclare « sans ancre » un écran qui EN PORTE une :
un baril de ré-exports qui arrête l'arbre de rendu ; les onglets du salarié (`ma/plan`, `ma/antr`,
`ma/material`) rabattus sur les vues de la Disposition ; et `const X = faul(() => import(…))` pris
pour une définition locale, qui rend aveugle à TOUT écran chargé en paresseux (67 noms, 36 fichiers).
La fenêtre « Ancres d'app » en a nommé une quatrième et l'a prouvée cinq fois : le relevé ne lit ni
`data-testid={…}` interpolé ni `data-geste`.

**J'ai essayé d'en faire une mesure sur ces 146 portes, et j'ai échoué deux fois** — le détail est
dans `ANCRES-APP-REPONSE.md`. Mon premier outil comptait les ancres de sections voisines dans
`App.jsx` et manquait les appelants qui sont des HOOKS, c'est-à-dire qu'il reproduisait l'angle mort
(a) de K7 dans l'instrument censé le mesurer ; publié, il aurait fait SAUTER des trous réels. Le
second, plus étroit (`_outils/ancre-existe.mjs`), rend 10 portes à re-mesurer, et les deux que j'ai
vérifiées sont des faux positifs.

**Donc, pour quiconque pose à partir de ce brief :** vérifie le composant RÉELLEMENT RENDU avant de
poser une ancre sur une porte de ce tableau. Cinq des sept portes que la fenêtre d'ancres a vérifiées
avec sa méthode étaient de fausses (iv). Je n'ai pas redaté les 146 une par une, et une seconde ancre
posée à côté d'une ancre existante dirait faussement que la première manquait.

## QUATRE DE MES NOMS NE SERONT PAS POSÉS, ET C'EST JUSTE (14.10)

La coordination a tranché : pour `chatRepository.bloeckeVerschieben`, `bestaetigungRepository.zeileEntfernt`,
`verwaltungRepository.dokumentRegelSetzen` et `distanzRepository.adresseGeaendert`, **l'ancre existante
l'emporte sur le nom que je proposais**. La maison porte déjà une prise sur ces éléments
(`kasten.person-loeschen` avec `data-kasten` / `data-zeile` ; `ankerName="kasten-adresse"`), et un second
nom serait exactement le DOUBLON que ma propre règle interdit. **Mes gabarits s'écriront sur les ancres
existantes**, et le schéma K16 ne vaut que pour les poses NEUVES.

Cela découvre une **SIXIÈME écriture** que le relevé ne voit pas, après les deux que la fenêtre d'ancres
avait nommées : `ankerName="…"`, un PROP rendu en `data-anker` par le composant qui le reçoit. Elle est
transmise à K7 avec les autres. Mon outil `_outils/ancre-existe.mjs` la connaît déjà (il lit `prop anker`
et `prop ankerName`), ce qui ne le rend pas pour autant fiable — voir la réserve ci-dessous.

## LES 109 CITATIONS VIVANTES, REDATÉES SUR LE SOCLE DU TRAIN 65 (14.10)

J'avais écrit en tête de ce brief : « je n'ai pas redaté les 146 une par une, et je ne le présente pas comme fait ».
C'est fait pour les **109 citations qui montraient encore un élément** — pas sur parole, et pas avec un troisième
instrument bricolé : `_outils/demande-fausse.mjs` **compare DEUX ARBRES à la même ligne** (`271759dd9`, la tête où ce
brief est daté, contre `201fc8557`, le socle du train 65) et ne rend un verdict que si c'est RECONNAISSABLEMENT le même
élément — même balise, même squelette d'attributs une fois les prises retirées. Sinon il dit « à retrouver par son nom »
et se tait.

| Verdict | Citations |
|---|---|
| la demande tient | 98 |
| **SERVIE DEPUIS** (l'ancre a été posée entre les deux arbres) | **2** |
| **FAUSSE DÈS L'ORIGINE** (l'élément portait déjà une prise au `271759dd9`) | **1** |
| à retrouver par son nom (l'élément a bougé) | 8 |

**LES TROIS, VÉRIFIÉES À LA MAIN AVANT D'ÊTRE ÉCRITES** — parce que deux instruments à moi se sont déjà trompés sur
cette question exacte :

- `lohnRepository.vmaRegelSetzen` (`LohnBereich.jsx:2089`) : **SERVIE, ET LA PORTE EST ÉCRITE DEPUIS** (+5 gestes,
  0 devenu fautif). Les cinq prises de la section VMA sont posées.
- `lohnRepository.konfigSetzen` (`LohnBereich.jsx:1929`) : **SERVIE, ET LA PORTE RESTE FERMÉE.** L'ancre est là ; la
  case INVERSE l'état et l'eingabe ne donne pas l'état de départ. Elle passe en (ii) — le registre dit la levée.
- `dokumentAblage.korrigieren` (`LnwBearbeiten.jsx:186`) : **MA DEMANDE ÉTAIT FAUSSE.** L'élément portait déjà
  `data-anker="lnw-bearbeiten.feld"` AVANT le train 62 — à la ligne 188, pas à la 186 que je citais, ce qui est
  précisément pourquoi mon filtre des « 48 écartées » ne l'a pas vue : **il ne lisait que la ligne citée, jamais la
  balise ouvrante entière.** Poser le nom que je proposais aurait fait le doublon que ma propre règle interdit. Ce
  qu'il faut ici n'est PAS une ancre mais l'IDENTITÉ À CÔTÉ (`data-feld`), au schéma K16.

**CE QUE CET INSTRUMENT NE DIT PAS, ET IL FAUT LE LIRE AVANT DE S'EN SERVIR.** Il répond à une question ÉTROITE —
« cet élément-ci porte-t-il une prise ? » — et non à la question large « cette porte a-t-elle une ancre », qui est
celle qui a fait échouer mes deux premiers outils. Il ne sait pas davantage distinguer une demande d'ANCRE d'une
demande d'IDENTITÉ : c'est moi qui ai dû trancher les trois à la main, et pour `dokumentAblage.korrigieren` son verdict
« fausse » était trop fort — la demande n'est pas annulée, elle change d'objet. **Et le résultat d'ensemble confirme la
leçon que ce brief porte déjà : des trois portes dont l'ancre existe, UNE SEULE était écrivable.** « L'ancre existe »
ne veut pas dire « la porte est libre ».

## UNE PORTE SUR TROIS EST CITÉE SOUS PLUSIEURS FICHIERS — ET UN SEUL PORTE SON GESTE (14.10)

La coordination m'a signalé qu'une citation ⚠ peut se tromper de **FICHIER**, pas seulement de ligne
(`berichtLoeschen` est dans `GfCockpit.jsx:934`, pas `TeamleiterBereich.jsx:180`) et que c'était le
troisième cas. **Je l'ai vérifié, c'est juste — puis je l'ai COMPTÉ, parce qu'un troisième cas nommé à
la main ne dit pas l'étendue du défaut.** `_outils/porte-multi-fichier.mjs` :

    portes citées : 133 · citées dans PLUSIEURS fichiers : 42
    couples (porte, fichier) où le nom de la méthode n'est PAS écrit dans le fichier : 48

**42 portes sur 133 — près d'UNE SUR TROIS.** Mon tableau étant rangé PAR FICHIER SOURCE, la même porte y
réapparaît sous chaque fichier où mon relevé a cru la voir ; `koordinationRepository.berichtStatusSetzen`
y figure sous CINQ fichiers, `berichtLoeschen` sous quatre. Un seul porte le geste. **Poser à partir des
autres ferait exactement les doublons que la règle ④ interdit** — et le compteur ne le dirait pas, puisque
poser une ancre ne rend aucun geste jouable.

**CE QUE CE CHIFFRE N'EST PAS.** « Le nom de la méthode n'est pas écrit dans ce fichier » ne veut PAS dire
« mauvais fichier » : K7 a prouvé que l'appelant peut être un **HOOK**, et le fichier du composant ne nomme
alors pas la méthode — c'est son angle mort (a), celui-là même qui a fait échouer mon deuxième instrument,
qui avait conclu « aucun appelant » pour `chatRepository.nachrichtZuruecknehmen` alors que l'appelant est
`src/modules/chat/hooks.js:62`. Les 48 couples « muets » sont donc **À VÉRIFIER, pas à retirer**, et je n'en
ai retiré aucun sur cette seule foi : les quatre lignes corrigées aujourd'hui l'ont été en ouvrant la source.

**ET UN SECOND ARTEFACT DU MÊME INSTRUMENT, MESURÉ LE MÊME JOUR.** La fenêtre d'ancres m'a signalé que mes
CINQ citations de `BueroTab.jsx` pointent toutes la ligne 478 — le champ `<input type="month">` du sélecteur
de mois, qui n'est aucun des cinq gestes. C'est vrai, et ce n'est pas un cas isolé : compté sur tout le
tableau, **20 couples (fichier, ligne) portent PLUSIEURS portes, pour 38 portes au total** — jusqu'à CINQ
portes rabattues sur une seule ligne (`LohnBereich.jsx:2303`, `BueroTab.jsx:478`, `FgVorschlaege.jsx:406`,
`FahrgemeinschaftBereich.jsx:282`). Quand mon relevé ne trouvait pas l'élément propre à une porte, il
retombait sur la même ligne pour toutes les portes du fichier. **Ce ne sont donc pas cinq observations, c'est
une seule ligne répétée cinq fois** — et la colonne « ce que la ligne porte » le dit mot pour mot, ce qui rend
l'artefact lisible pour qui regarde deux lignes voisines.

**LA CONSÉQUENCE POUR QUI POSE, ET ELLE EST SIMPLE :** la colonne « fichier » de ce tableau **se vérifie,
elle ne se suit pas**. Avant de poser, ouvrir le fichier et s'assurer que c'est bien LUI qui rend le geste —
le relevé qui a produit cette colonne est le même qui s'est trompé trois fois de fichier et une fois de rôle
de ligne (`urlaubSpeichern`, un `<td>` d'affichage).

## LA RÈGLE DU NOM N'EST PAS LA MIENNE, C'EST CELLE DE K16

`K16-ANKER-SCHEMA.md`, en une phrase : **L'ANCRE EST STABLE, L'IDENTITÉ EST À CÔTÉ.** L'ancre nomme un
CHAMP ou un GESTE ; jamais un indice, un chiffre, une date, un nom propre ni un mot traduit. Ce qui
désigne l'OBJET vit dans un attribut de donnée voisin, et le joueur vise les deux ensemble :

    [data-anker="<geste>"][data-<objet>-key="<identité>"]

La colonne « Identité à côté » ne propose donc PAS un `data-…-id` au hasard quand le code donne déjà sa
clef : React exige une `key` sur toute liste, et `key={box.key}` dit noir sur blanc par quoi la maison
distingue ses cartes. C'est aussi l'idiome que la fenêtre d'ancres a retenu pour les sept portes dont
l'ancre est la même sur chaque rangée : **un `data-id` à côté de l'ancre existante**, qui ne bouge pas.

## LES NUMÉROS DE LIGNE SONT DATÉS, ET JE LE DIS AU LIEU DE LES RECOPIER

PLAN_TAG a eu raison contre K16 : **un numéro appartient à un arbre et se périme à chaque train.**
J'ai REDATÉ chaque citation de mon registre en rouvrant le fichier à la ligne :

- **109 citations montrent encore un élément** : la colonne le cite mot pour mot.
- **122 ne montrent plus rien** (⚠) : le FICHIER et la PORTE restent justes, l'élément se retrouve par
  son NOM. C'est 53 % de mes citations, périmées en un jour.
- **48 écartées** : elles ne sont pas des demandes — la boîte de question partagée (`Bestaetigen.jsx`,
  `.frage-box`/`.frage-voll`, que les recettes visent déjà par sa classe) ou une ligne qui porte DÉJÀ un
  `data-anker`. Les laisser aurait envoyé la fenêtre poser ce qui est là.
- **4 portes sans aucune citation** : hors de ce tableau, leur ligne au registre dit ce qu'on sait d'elles.

## CE QU'IL FAUT SAVOIR AVANT DE POSER

1. **Poser une ancre ne rend AUCUN geste jouable.** Le juge d'écran ne sait pas si une ancre existe dans
   l'app — il le dit lui-même. C'est le GABARIT qui fait monter le thermomètre, et il est à moi. La
   fenêtre d'ancres verra donc zéro au compteur le jour de sa pose ; le gain tombe au coup d'après.
   **Qu'on ne mesure pas ce travail au thermomètre.** La preuve que la chaîne marche existe :
   `rechte.schreibrechtSetzen`, 82 fautes, tombée parce que l'app a posé une ancre et que le gabarit a suivi.
2. **Ne pas dupliquer un attribut qui existe** : cela dirait faussement que la porte manquait d'ancre.
   C'est la règle que la fenêtre d'ancres s'est donnée, et elle est juste.
3. **Trois endroits où K16 dit de NE RIEN poser** : les panneaux du Wochenplan (`plan.import-vorschau`,
   `plan.schicht-detail`, les bogen) n'ont ni croix ni Échap ; `KontrolleVorbereiten` écrit au montage ;
   `aufgabe-panel-starten` et `aufgabe-panel-pruefen` écrivent au clic sans champ.
4. **L'ordre du tableau est celui du POIDS** (somme des fautes des portes que le fichier tient) : un
   fichier ouvert une fois coûte moins que dix fichiers ouverts une fois chacun.
5. **Le levier le moins cher du groupe** : un SÉLECTEUR DE MOIS À SAUT DIRECT. Le Lohn-Monat ne se règle
   aujourd'hui que par un pager `‹`/`›` (`LohnBereich.jsx`). Il tient `lohnRepository.freigeben`,
   `befundRepository.befundAnlegen` et — mesuré — `lohnExportRepository.hinterlegen`.

## LE TABLEAU, PAR FICHIER SOURCE

### `src/legacy/App.jsx` — 14 porte(s), 132 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 2340 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `planungRepository.writeWeekZusammengefuehrt` (7) | `app.planung.write-week-zusammengefuehrt` | `data-planung-id` |
| 5790 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `sonstigeAntraegeRepository.checkinKorrigieren` (7) | `app.sonstige-antraege.checkin-korrigieren` | `data-sonstige-antraege-id` |
| 5888 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `lnManagementRepository.dateiLoeschen` (7) | `app.ln-management.datei-loeschen` | `data-ln-management-id` |
| 8024 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `unterkunftRepository.tagSetzen` (6) | `app.unterkunft.tag-setzen` | `data-unterkunft-id` |
| 8405 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `chatRepository.bloeckeVerschieben` (6) | `app.chat.bloecke-verschieben` | `data-chat-id` |
| 8622 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `distanzRepository.adresseGeaendert` (5) | `app.distanz.adresse-geaendert` | `data-distanz-id` |
| 9240 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `bestaetigungRepository.zeileEntfernt` (3) | `app.bestaetigung.zeile-entfernt` | `data-bestaetigung-id` |
| 10524 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `unterkunftRepository.tagSetzen` (6) | `app.unterkunft.tag-setzen` | `data-unterkunft-id` |
| 10628 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `unterkunftRepository.tagSetzen` (6) | `app.unterkunft.tag-setzen` | `data-unterkunft-id` |
| 10628 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `unterkunftRepository.tagSetzen` (6) | `app.unterkunft.tag-setzen` | `data-unterkunft-id` |
| 11825 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `planungRepository.writeWeekZusammengefuehrt` (7) | `app.planung.write-week-zusammengefuehrt` | `data-planung-id` |
| 12880 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `verwaltungRepository.urlaubVerbuchen` (5) | `app.verwaltung.urlaub-verbuchen` | `data-verwaltung-id` |
| 13104 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `verwaltungRepository.urlaubStornieren` (8) | `app.verwaltung.urlaub-stornieren` | `data-verwaltung-id` |
| 13200 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `verwaltungRepository.urlaubStornieren` (8) | `app.verwaltung.urlaub-stornieren` | `data-verwaltung-id` |
| 13286 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `verwaltungRepository.urlaubStornieren` (8) | `app.verwaltung.urlaub-stornieren` | `data-verwaltung-id` |
| 14152 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `lnManagementRepository.akzeptanzZuruecknehmen` (8) | `app.ln-management.akzeptanz-zuruecknehmen` | `data-ln-management-id` |
| 15233 | `{(st==null)&&<button className="linkbtn" onClick={pruefen}>🌍 {tt("prüfen")}</button>}` | `materialRepository.inventarLoeschen` (6) | `app.material.inventar-loeschen` | `data-material-id` |
| 15526 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `materialRepository.inventarLoeschen` (6) | `app.material.inventar-loeschen` | `data-material-id` |
| 18870 | `<span className="pause-lbl">{tt("ab")}</span>` | `verwaltung.dokumentRegelSetzen` (6) | `app.verwaltung.dokument-regel-setzen` | `data-verwaltung-id` |
| 21066 | `<input ref={lnFileRef} type="file" accept="image/*,application/pdf" style={{display:"none"}} onChange={upLn}/>` | `lnRepository.einreichen` (5) | `app.ln.einreichen` | `data-ln-id` |
| 21163 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `sonstigeAntraegeRepository.checkinBuchen` (6) | `app.sonstige-antraege.checkin-buchen` | `data-sonstige-antraege-id` |

### `src/modules/ln/components/LnManagementView.jsx` — 10 porte(s), 104 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 502 | `<div key={e.key} className="ln-card" ref={fokus ? fokusRef : null}` | `lnManagementRepository.akzeptanzZuruecknehmen` (8) | `ln.ln-management.akzeptanz-zuruecknehmen` | `data-ln-management-key={e.key} (la clef React de la ligne)` |
| 502 | `<div key={e.key} className="ln-card" ref={fokus ? fokusRef : null}` | `lnManagementRepository.akzeptieren` (5) | `ln.ln-management.akzeptieren` | `data-ln-management-key={e.key} (la clef React de la ligne)` |
| 571 | `<button className="linkbtn del" onClick={() => dateiLoeschenFragen(e)}>🗑 {tt("Datei löschen")}</button>` | `lnManagementRepository.dateiLoeschen` (7) | `ln.ln-management.datei-loeschen` | `data-ln-management-id` |
| 795 | `<div key={box.key} className="ln-card">` | `lnManagementRepository.boxZuordnungAufheben` (9) | `ln.ln-management.box-zuordnung-aufheben` | `data-ln-management-key={box.key} (la clef React de la ligne)` |
| 1128 | `<button className={seg === "tankbelege" ? "on" : ""} onClick={() => setSeg("tankbelege")}>{tt("Tankbelege")}` | `lnManagementRepository.tankbelegAufheben` (8) | `ln.ln-management.tankbeleg-aufheben` | `data-ln-management-id` |
| 1303 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `lnManagementRepository.tankbelegDateiLoeschen` (7) | `ln.ln-management.tankbeleg-datei-loeschen` | `data-ln-management-id` |
| 1344 | `<div key={e.key} className="drow">` | `lnManagementRepository.dateiLoeschen` (7) | `ln.ln-management.datei-loeschen` | `data-ln-management-key={e.key} (la clef React de la ligne)` |
| 1385 | `<button className="linkbtn" onClick={async () => {` | `lnManagementRepository.dateiLoeschen` (7) | `ln.ln-management.datei-loeschen` | `data-ln-management-id` |
| 1551 | `<button className={"btn-mini" + (modus === "zeitraum" ? " green" : "")} onClick={() => setModus("zeitraum")}>🗓 {tt("Leistungszeitraum")}</button>` | `lnManagementRepository.tankbelegMehrfachZuordnen` (6) | `ln.ln-management.tankbeleg-mehrfach-zuordnen` | `data-ln-management-id` |
| 1614 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `lnManagementRepository.tankbelegZuordnen` (6) | `ln.ln-management.tankbeleg-zuordnen` | `data-ln-management-id` |
| 1633 | `<button className="btn-mini" onClick={() => start(b)}>{b.zugeordnet ? "✎ " + tt("Zuordnung ändern") : "🛠 " + tt("Baustellenkasten zuordnen")}</button` | `lnManagementRepository.tankbelegMehrfachZuordnen` (6) | `ln.ln-management.tankbeleg-mehrfach-zuordnen` | `data-ln-management-id` |
| 1667 | `<div key={b.belegId} className="drow">` | `lnManagementRepository.tankbelegAufheben` (8) | `ln.ln-management.tankbeleg-aufheben` | `data-ln-management-key={b.belegId} (la clef React de la ligne)` |
| 1667 | `<div key={b.belegId} className="drow">` | `lnManagementRepository.tankbelegZuordnungVerwerfen` (7) | `ln.ln-management.tankbeleg-zuordnung-verwerfen` | `data-ln-management-key={b.belegId} (la clef React de la ligne)` |
| 1667 | `<div key={b.belegId} className="drow">` | `lnManagementRepository.tankbelegZuordnungFreigeben` (5) | `ln.ln-management.tankbeleg-zuordnung-freigeben` | `data-ln-management-key={b.belegId} (la clef React de la ligne)` |
| 1682 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `lnManagementRepository.tankbelegAufheben` (8) | `ln.ln-management.tankbeleg-aufheben` | `data-ln-management-id` |

### `src/modules/fuhrpark/components/FuhrparkBereich.jsx` — 10 porte(s), 85 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 784 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `fuhrparkRepository.zuordnungPeriodeLoeschen` (6) | `fuhrpark.fuhrpark.zuordnung-periode-loeschen` | `data-fuhrpark-id` |
| 802 | `<div className="kf-item">` | `fuhrparkRepository.zuordnungPeriodeSpeichern` (6) | `fuhrpark.fuhrpark.zuordnung-periode-speichern` | `data-fuhrpark-id` |
| 813 | `<button className="linkbtn no-print" onClick={() => setHistorie((x) => !x)}>🕓 {tt("Historie")} ({eintraege.length})</button>}` | `fuhrparkRepository.zuordnungPeriodeBearbeiten` (6) | `fuhrpark.fuhrpark.zuordnung-periode-bearbeiten` | `data-fuhrpark-id` |
| 813 | `<button className="linkbtn no-print" onClick={() => setHistorie((x) => !x)}>🕓 {tt("Historie")} ({eintraege.length})</button>}` | `fuhrparkRepository.zuordnungPeriodeLoeschen` (6) | `fuhrpark.fuhrpark.zuordnung-periode-loeschen` | `data-fuhrpark-id` |
| 817 | `<div className="kf-lt-form no-print">` | `fuhrparkRepository.zuordnen` (6) | `fuhrpark.fuhrpark.zuordnen` | `data-fuhrpark-id` |
| 828 | `? <button className="linkbtn" onClick={() => { setPeriodeOffen(true); setPMa(f.mitarbeiterId \|\| ""); }}>➕ {tt("Neue Periode (von–bis)")}</button>` | `fuhrparkRepository.zuordnungPeriodeSpeichern` (6) | `fuhrpark.fuhrpark.zuordnung-periode-speichern` | `data-fuhrpark-id` |
| 851 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `fuhrparkRepository.zuordnungPeriodeBearbeiten` (6) | `fuhrpark.fuhrpark.zuordnung-periode-bearbeiten` | `data-fuhrpark-id` |
| 908 | `<input className="inp search" style={{ margin: "8px 0" }} placeholder={tt("Mitarbeiter suchen …")} value={q} onChange={(e) => setQ(e.target.value)} />` | `fuhrparkRepository.fuehrerscheinSetzen` (6) | `fuhrpark.fuhrpark.fuehrerschein-setzen` | `data-fuhrpark-id` |
| 1116 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `fuhrparkRepository.protokollWiderrufen` (7) | `fuhrpark.fuhrpark.protokoll-widerrufen` | `data-fuhrpark-id` |
| 1139 | `<tbody>{liste.map((p) => (<tr key={p.id}>` | `fuhrparkRepository.protokollWiderrufen` (7) | `fuhrpark.fuhrpark.protokoll-widerrufen` | `data-fuhrpark-key={p.id} (la clef React de la ligne)` |
| 1373 | `<button className="btn-ghost sm" onClick={() => setProtFz(f)}>📝 {tt("Übergabe / Rückgabe-Protokoll (unterschreiben)")}</button>` | `fuhrparkRepository.protokollAnlegen` (5) | `fuhrpark.fuhrpark.protokoll-anlegen` | `data-fuhrpark-id` |
| 1691 | `<div key={e.id} className={"kf-item " + info.farbe}>` | `fuhrparkRepository.ereignisLoeschen` (6) | `fuhrpark.fuhrpark.ereignis-loeschen` | `data-fuhrpark-key={e.id} (la clef React de la ligne)` |
| 1896 | `{rows.map((v)=>{const f=byId.get(v.fahrzeugId);return <tr key={v.id}><td className="b" data-l={tt("Fahrzeug")}>🚗 {f?.kennzeichen\|\|v.kennzeichen\|\|"—"}` | `fuhrparkRepository.versicherungLoeschen` (6) | `fuhrpark.fuhrpark.versicherung-loeschen` | `data-fuhrpark-key={v.id} (la clef React de la ligne)` |
| 1995 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `fuhrparkRepository.kfzKostenLoeschen` (6) | `fuhrpark.fuhrpark.kfz-kosten-loeschen` | `data-fuhrpark-id` |

### `src/modules/lohn/components/LohnBereich.jsx` — 12 porte(s), 78 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 688 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `lohnRepository.freigabeZuruecknehmen` (1) | `lohn.lohn.freigabe-zuruecknehmen` | `data-lohn-id` |
| 1929 | `<label className="chk"><input type="checkbox" checked={!!konfig.ausfallBezahltZuschlaege}` | `lohnRepository.konfigSetzen` (6) | `lohn.lohn.konfig-setzen` | `data-lohn-id` |
| 2089 | `<JosanWahl className="inp" value={vmaFeld("modus")}` | `lohnRepository.vmaRegelSetzen` (6) | `lohn.lohn.vma-regel-setzen` | `data-lohn-id` |
| 2303 | `<div className="plan-toolbar no-print lohn-bar">` | `bueroRepository.pruefungAufheben` (8) | `lohn.buero.pruefung-aufheben` | `data-buero-id` |
| 2303 | `<div className="plan-toolbar no-print lohn-bar">` | `bueroRepository.bearbeiten` (7) | `lohn.buero.bearbeiten` | `data-buero-id` |
| 2303 | `<div className="plan-toolbar no-print lohn-bar">` | `bueroRepository.loeschen` (6) | `lohn.buero.loeschen` | `data-buero-id` |
| 2303 | `<div className="plan-toolbar no-print lohn-bar">` | `bueroRepository.pruefen` (5) | `lohn.buero.pruefen` | `data-buero-id` |
| 2303 | `<div className="plan-toolbar no-print lohn-bar">` | `bueroRepository.wiederherstellen` (5) | `lohn.buero.wiederherstellen` | `data-buero-id` |
| 2312 | `<button className={seg === "abzuege" ? "on" : ""} onClick={() => setSeg("abzuege")}>{tt("Abzüge")}</button>` | `kraftstoffRepository.lohnabzugStornieren` (7) | `lohn.kraftstoff.lohnabzug-stornieren` | `data-kraftstoff-id` |
| 2312 | `<button className={seg === "abzuege" ? "on" : ""} onClick={() => setSeg("abzuege")}>{tt("Abzüge")}</button>` | `sonstigeAntraegeRepository.abzugStornieren` (6) | `lohn.sonstige-antraege.abzug-stornieren` | `data-sonstige-antraege-id` |
| 2312 | `<button className={seg === "abzuege" ? "on" : ""} onClick={() => setSeg("abzuege")}>{tt("Abzüge")}</button>` | `kraftstoffRepository.lohnabzugBestaetigen` (5) | `lohn.kraftstoff.lohnabzug-bestaetigen` | `data-kraftstoff-id` |
| 2317 | `<input className="inp search w-text" value={suche}` | `sonstigeAntraegeRepository.abzugStornieren` (6) | `lohn.sonstige-antraege.abzug-stornieren` | `data-sonstige-antraege-id` |
| 2317 | `<input className="inp search w-text" value={suche}` | `kraftstoffRepository.lohnabzugBestaetigen` (5) | `lohn.kraftstoff.lohnabzug-bestaetigen` | `data-kraftstoff-id` |
| 2317 | `<input className="inp search w-text" value={suche}` | `sonstigeAntraegeRepository.vorschussAbziehen` (5) | `lohn.sonstige-antraege.vorschuss-abziehen` | `data-sonstige-antraege-id` |

### `src/modules/material/components/MaterialVerfolgung.jsx` — 8 porte(s), 76 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 636 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `materialRepository.bewegungMengeKorrigieren` (6) | `material.material.bewegung-menge-korrigieren` | `data-material-id` |
| 658 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `materialRepository.annahmeKorrigieren` (1) | `material.material.annahme-korrigieren` | `data-material-id` |
| 691 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `materialRepository.stornoAufheben` (6) | `material.material.storno-aufheben` | `data-material-id` |
| 755 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `materialRepository.rueckgabeNeuEntscheiden` (8) | `material.material.rueckgabe-neu-entscheiden` | `data-material-id` |
| 755 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `materialRepository.bewegungLoeschen` (7) | `material.material.bewegung-loeschen` | `data-material-id` |
| 1334 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `materialRepository.fehlschlagVerbuchen` (6) | `material.material.fehlschlag-verbuchen` | `data-material-id` |
| 1373 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `materialRepository.fehlschlagVerbuchen` (6) | `material.material.fehlschlag-verbuchen` | `data-material-id` |
| 1398 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `materialRepository.fehlschlagAufheben` (6) | `material.material.fehlschlag-aufheben` | `data-material-id` |
| 1409 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `materialRepository.fehlschlagAufheben` (6) | `material.material.fehlschlag-aufheben` | `data-material-id` |
| 1420 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `materialRepository.ausgabeStornieren` (6) | `material.material.ausgabe-stornieren` | `data-material-id` |
| 1469 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `materialRepository.ausgabeStornieren` (6) | `material.material.ausgabe-stornieren` | `data-material-id` |
| 1483 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `materialRepository.bewegungMengeKorrigieren` (6) | `material.material.bewegung-menge-korrigieren` | `data-material-id` |
| 1486 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `materialRepository.stornoAufheben` (6) | `material.material.storno-aufheben` | `data-material-id` |

### `src/modules/verwaltung/components/VerwaltungBereich.jsx` — 10 porte(s), 65 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 134 ⚠ | **RIEN À POSER — L'ANCRE EXISTE (CET, 14.10)** : `verwaltung.dokument-anfordern`, `VerwaltungBereich.jsx:127`. Mon nom `verwaltung.verwaltung.dokument-anfordern` est RETIRÉ : l'existante l'emporte (décision ④), et un second nom serait le doublon que ma règle interdit. **MAIS LA PORTE N'EST PAS LIBRE POUR AUTANT** : ce bouton est répété une fois par motif et par pièce (l.296, 331, 1285) sans attribut désignant l'homme ni le type — ce qui manque est l'IDENTITÉ À CÔTÉ, pas l'ancre ; et `typId`/`dokumentId` restent des phrases de remplacement (K4). | `verwaltungRepository.dokumentAnfordern` (4) | — *(ancre existante : `verwaltung.dokument-anfordern`)* | `data-ma-id` + `data-typ-id` à côté de l'ancre |
| 662 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `verwaltungRepository.dokumentTypLoeschen` (6) | `verwaltung.verwaltung.dokument-typ-loeschen` | `data-verwaltung-id` |
| 767 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `verwaltungRepository.dokumentTypLoeschen` (6) | `verwaltung.verwaltung.dokument-typ-loeschen` | `data-verwaltung-id` |
| 768 | `<tr key={t.id}>` | `verwaltungRepository.dokumentTypPflichtUmschalten` (6) | `verwaltung.verwaltung.dokument-typ-pflicht-umschalten` | `data-verwaltung-key={t.id} (la clef React de la ligne)` |
| 1059 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `verwaltungRepository.dokumentLoeschen` (6) | `verwaltung.verwaltung.dokument-loeschen` | `data-verwaltung-id` |
| 1504 | **SERVIE — ET LA PORTE EST ÉCRITE DEPUIS (CET, 14.10, +7 gestes, 0 devenu fautif)** : la rangée porte `data-anker="verwaltung.schulung" data-id={s.id}` et le 🗑 `data-anker="verwaltung.schulung-loeschen" data-id={s.id}` (l.1520). Mes DEUX manques relevés étaient comblés. Rien à poser. | `verwaltungRepository.schulungLoeschen` (7) | — *(ancre existante : `verwaltung.schulung-loeschen`)* | `data-id` *(déjà posé)* |
| 1924 ⚠ | **MA CITATION EST FAUSSE, ET JE LA RETIRE (CET, 14.10)** : la ligne 1924 est un `<td className="b">🏖 {m.name}</td>` — une cellule d'AFFICHAGE, pas un geste. Poser une ancre de geste dessus l'aurait mise sur du texte. L'appel réel est `vw.urlaubSpeichern(maId, …)` à `VerwaltungBereich.jsx:1733` : **l'élément est à retrouver par son nom**, dans le formulaire qui appelle cette fonction. | `verwaltungRepository.urlaubSpeichern` (4) | `app.verwaltung.urlaub-speichern` | `data-verwaltung-id` |
| 2198 | `<tr key={p.id}>` | `verwaltungRepository.kostenLoeschen` (6) | `verwaltung.verwaltung.kosten-loeschen` | `data-verwaltung-key={p.id} (la clef React de la ligne)` |
| 2612 | `<tr key={a.id}>` | `verwaltungRepository.psaArtikelLoeschen` (7) | `verwaltung.verwaltung.psa-artikel-loeschen` | `data-verwaltung-key={a.id} (la clef React de la ligne)` |
| 2692 | `<tr key={b.id}>` | `verwaltungRepository.psaBestellungLoeschen` (8) | `verwaltung.verwaltung.psa-bestellung-loeschen` | `data-verwaltung-key={b.id} (la clef React de la ligne)` |
| 2692 | `<tr key={b.id}>` | `verwaltungRepository.psaBestellungLiefern` (5) | `verwaltung.verwaltung.psa-bestellung-liefern` | `data-verwaltung-key={b.id} (la clef React de la ligne)` |

### `src/modules/koordination/components/TeamleiterBereich.jsx` — 8 porte(s), 64 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 180 ⚠ | **MAUVAIS FICHIER, PAS SEULEMENT MAUVAISE LIGNE (CET, 14.10)** : `berichtLoeschen` n'est pas dans `TeamleiterBereich.jsx` du tout — le 🗑 qui l'appelle est `GfCockpit.jsx:934`, et il a DÉJÀ sa ligne dans ce brief. Cette ligne-ci est donc un DOUBLON à ne pas poser. | `koordinationRepository.berichtLoeschen` (6) | — *(voir `GfCockpit.jsx:934`)* | — |
| 286 | `<button className="btn-ghost sm no-print" onClick={() => setAlle((o) => !o)}>` | `koordinationRepository.berichtStatusSetzen` (6) | `koordination.koordination.bericht-status-setzen` | `data-koordination-id` |
| 306 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `koordinationRepository.berichtAnlageNachreichen` (3) | `koordination.koordination.bericht-anlage-nachreichen` | `data-koordination-id` |
| 307 | `<div key={b.id} className="kf-item klickbar" {...klickbar(() => lesen(b))}>` | `koordinationRepository.berichtStatusSetzen` (6) | `koordination.koordination.bericht-status-setzen` | `data-koordination-key={b.id} (la clef React de la ligne)` |
| 309 | `<b className="kf-item-t">📄 {b.titel}</b>` | `koordinationRepository.berichtAlsGelesen` (3) | `koordination.koordination.bericht-als-gelesen` | `data-koordination-id` |
| 320 | `<button className="linkbtn" onClick={(e) => { e.stopPropagation(); lesen(b); }}>📖 {tt("Lesen")}</button>` | `koordinationRepository.berichtAlsGelesen` (3) | `koordination.koordination.bericht-als-gelesen` | `data-koordination-id` |
| 321 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `koordinationRepository.berichtStatusSetzen` (6) | `koordination.koordination.bericht-status-setzen` | `data-koordination-id` |
| 711 | `<div className={"taa-zeile kf-item " + st.farbe}>` | `koordinationRepository.todoNachricht` (6) | `koordination.koordination.todo-nachricht` | `data-koordination-id` |
| 824 | `: <button className="btn-ghost sm" onClick={() => setPruefungOffen(true)}>` | `koordinationRepository.todoPruefungAufheben` (6) | `koordination.koordination.todo-pruefung-aufheben` | `data-koordination-id` |
| 832 | `<button className="btn-ghost sm" onClick={() => setMsgOpen((o) => !o)}>` | `koordinationRepository.todoNachricht` (6) | `koordination.koordination.todo-nachricht` | `data-koordination-id` |
| 851 | `<button className="linkbtn" onClick={async () => {` | `koordinationRepository.todoLoeschen` (6) | `koordination.koordination.todo-loeschen` | `data-koordination-id` |
| 1191 | `<button className="btn-ghost sm" onClick={() => abschliessen(z)}>✓ {tt("Abschließen")}</button>` | `koordinationRepository.zielStatus` (7) | `koordination.koordination.ziel-status` | `data-koordination-id` |

### `src/modules/lohn/components/BueroTab.jsx` — 5 porte(s), 62 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 478 ⚠ | **MA CITATION EST FAUSSE — ET LES CINQ POINTENT LA MÊME LIGNE (CET, 14.10)** : la ligne 478 est le champ `<input type="month">` du sélecteur de mois, qui n'est AUCUN des cinq gestes. Mon relevé a rabattu les cinq portes de ce fichier sur une seule ligne — c'est un artefact de l'instrument, pas cinq observations. **La fenêtre d'ancres a posé les cinq (`817854fc6`), qui n'est PAS encore au socle** : à redater par le NOM du geste au socle du train 67. | `bueroRepository.pruefungAufheben` (8) | `lohn.buero.pruefung-aufheben` | `data-buero-id` |
| 478 ⚠ | **MA CITATION EST FAUSSE — ET LES CINQ POINTENT LA MÊME LIGNE (CET, 14.10)** : la ligne 478 est le champ `<input type="month">` du sélecteur de mois, qui n'est AUCUN des cinq gestes. Mon relevé a rabattu les cinq portes de ce fichier sur une seule ligne — c'est un artefact de l'instrument, pas cinq observations. **La fenêtre d'ancres a posé les cinq (`817854fc6`), qui n'est PAS encore au socle** : à redater par le NOM du geste au socle du train 67. | `bueroRepository.bearbeiten` (7) | `lohn.buero.bearbeiten` | `data-buero-id` |
| 478 ⚠ | **MA CITATION EST FAUSSE — ET LES CINQ POINTENT LA MÊME LIGNE (CET, 14.10)** : la ligne 478 est le champ `<input type="month">` du sélecteur de mois, qui n'est AUCUN des cinq gestes. Mon relevé a rabattu les cinq portes de ce fichier sur une seule ligne — c'est un artefact de l'instrument, pas cinq observations. **La fenêtre d'ancres a posé les cinq (`817854fc6`), qui n'est PAS encore au socle** : à redater par le NOM du geste au socle du train 67. | `bueroRepository.loeschen` (6) | `lohn.buero.loeschen` | `data-buero-id` |
| 478 ⚠ | **MA CITATION EST FAUSSE — ET LES CINQ POINTENT LA MÊME LIGNE (CET, 14.10)** : la ligne 478 est le champ `<input type="month">` du sélecteur de mois, qui n'est AUCUN des cinq gestes. Mon relevé a rabattu les cinq portes de ce fichier sur une seule ligne — c'est un artefact de l'instrument, pas cinq observations. **La fenêtre d'ancres a posé les cinq (`817854fc6`), qui n'est PAS encore au socle** : à redater par le NOM du geste au socle du train 67. | `bueroRepository.pruefen` (5) | `lohn.buero.pruefen` | `data-buero-id` |
| 478 ⚠ | **MA CITATION EST FAUSSE — ET LES CINQ POINTENT LA MÊME LIGNE (CET, 14.10)** : la ligne 478 est le champ `<input type="month">` du sélecteur de mois, qui n'est AUCUN des cinq gestes. Mon relevé a rabattu les cinq portes de ce fichier sur une seule ligne — c'est un artefact de l'instrument, pas cinq observations. **La fenêtre d'ancres a posé les cinq (`817854fc6`), qui n'est PAS encore au socle** : à redater par le NOM du geste au socle du train 67. | `bueroRepository.wiederherstellen` (5) | `lohn.buero.wiederherstellen` | `data-buero-id` |
| 601 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `bueroRepository.pruefungAufheben` (8) | `lohn.buero.pruefung-aufheben` | `data-buero-id` |
| 601 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `bueroRepository.bearbeiten` (7) | `lohn.buero.bearbeiten` | `data-buero-id` |
| 601 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `bueroRepository.loeschen` (6) | `lohn.buero.loeschen` | `data-buero-id` |
| 601 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `bueroRepository.pruefen` (5) | `lohn.buero.pruefen` | `data-buero-id` |
| 746 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `bueroRepository.wiederherstellen` (5) | `lohn.buero.wiederherstellen` | `data-buero-id` |

### `src/modules/abschluss/logic.js` — 7 porte(s), 43 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 536 ⚠ | **la ligne 536 n'existe plus (526 lignes)** | `kraftstoffRepository.ablehnen` (7) | `abschluss.kraftstoff.ablehnen` | `data-kraftstoff-id` |
| 536 ⚠ | **la ligne 536 n'existe plus (526 lignes)** | `kraftstoffRepository.annehmen` (6) | `abschluss.kraftstoff.annehmen` | `data-kraftstoff-id` |
| 941 ⚠ | **la ligne 941 n'existe plus (526 lignes)** | `koordinationRepository.berichtLoeschen` (6) | `abschluss.koordination.bericht-loeschen` | `data-koordination-id` |
| 941 ⚠ | **la ligne 941 n'existe plus (526 lignes)** | `koordinationRepository.berichtStatusSetzen` (6) | `abschluss.koordination.bericht-status-setzen` | `data-koordination-id` |
| 941 ⚠ | **la ligne 941 n'existe plus (526 lignes)** | `koordinationRepository.berichtArchivieren` (5) | `abschluss.koordination.bericht-archivieren` | `data-koordination-id` |
| 983 ⚠ | **la ligne 983 n'existe plus (526 lignes)** | `statistikRepository.eigeneKostenLoeschen` (6) | `abschluss.statistik.eigene-kosten-loeschen` | `data-statistik-id` |
| 2652 ⚠ | **la ligne 2652 n'existe plus (526 lignes)** | `distanzRepository.setzen` (7) | `abschluss.distanz.setzen` | `data-distanz-id` |

### `src/modules/notation/components/StellungnahmeBereich.jsx` — 7 porte(s), 42 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 452 | `<div key={e.id} className="noten-posten-z">` | `notationRepository.bewertungLoeschen` (6) | `notation.notation.bewertung-loeschen` | `data-notation-key={e.id} (la clef React de la ligne)` |
| 750 | `<div key={s.id} className="kf-item rot">` | `notationRepository.schuldEntscheiden` (6) | `notation.notation.schuld-entscheiden` | `data-notation-key={s.id} (la clef React de la ligne)` |
| 750 | `<div key={s.id} className="kf-item rot">` | `notationRepository.stellungnahmeAntworten` (6) | `notation.notation.stellungnahme-antworten` | `data-notation-key={s.id} (la clef React de la ligne)` |
| 750 | `<div key={s.id} className="kf-item rot">` | `notationRepository.stellungnahmeLoeschen` (6) | `notation.notation.stellungnahme-loeschen` | `data-notation-key={s.id} (la clef React de la ligne)` |
| 750 | `<div key={s.id} className="kf-item rot">` | `notationRepository.stellungnahmeStatus` (6) | `notation.notation.stellungnahme-status` | `data-notation-key={s.id} (la clef React de la ligne)` |
| 805 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `notationRepository.ereignisEntscheiden` (6) | `notation.notation.ereignis-entscheiden` | `data-notation-key={v.id} (la clef React de la ligne)` |
| 831 | `<div key={m.id} className={"kf-item " + (NOTE_FARBE[noteStufe100(n.gesamt, regeln)] \|\| "grau")}>` | `notationRepository.bewertungHinzufuegen` (6) | `notation.notation.bewertung-hinzufuegen` | `data-notation-key={m.id} (la clef React de la ligne)` |

### `src/modules/todo/components/TodoEcke.jsx` — 3 porte(s), 36 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 396 | `<div className="td-msg-in no-print">` | `koordinationRepository.todoNachricht` (6) | `todo.koordination.todo-nachricht` | `data-koordination-id` |
| 427 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `koordinationRepository.todoLoeschen` (6) | `todo.koordination.todo-loeschen` | `data-koordination-id` |
| 546 | `<div className={"kf-item " + st.farbe}>` | `koordinationRepository.todoNachricht` (6) | `todo.koordination.todo-nachricht` | `data-koordination-id` |
| 588 | `<div className="td-org no-print">` | `koordinationRepository.todoOrganisation` (6) | `todo.koordination.todo-organisation` | `data-koordination-id` |
| 588 | `<div className="td-org no-print">` | `koordinationRepository.todoOrganisation` (6) | `todo.koordination.todo-organisation` | `data-koordination-id` |
| 617 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `koordinationRepository.todoLoeschen` (6) | `todo.koordination.todo-loeschen` | `data-koordination-id` |

### `src/modules/kraftstoff/components/LeitstandBelege.jsx` — 4 porte(s), 33 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 239 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `kraftstoffRepository.bewegungStornieren` (7) | `kraftstoff.kraftstoff.bewegung-stornieren` | `data-kraftstoff-id` |
| 239 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `kraftstoffRepository.belegverlustErfassen` (6) | `kraftstoff.kraftstoff.belegverlust-erfassen` | `data-kraftstoff-id` |
| 321 | `<button className="btn-ghost sm" disabled={busy} onClick={() => setVerlustAn(true)}` | `kraftstoffRepository.belegverlustErfassen` (6) | `kraftstoff.kraftstoff.belegverlust-erfassen` | `data-kraftstoff-id` |
| 339 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `kraftstoffRepository.pruefungWiederOeffnen` (7) | `kraftstoff.kraftstoff.pruefung-wieder-oeffnen` | `data-kraftstoff-id` |
| 414 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `kraftstoffRepository.tankbelegWiederherstellen` (7) | `kraftstoff.kraftstoff.tankbeleg-wiederherstellen` | `data-kraftstoff-id` |

### `src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx` — 5 porte(s), 31 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 406 | `<div key={f.id} className="uk-karte">` | `fahrgemeinschaftenRepository.statusSetzen` (7) | `fahrgemeinschaft.fahrgemeinschaften.status-setzen` | `data-fahrgemeinschaften-key={f.id} (la clef React de la ligne)` |
| 406 | `<div key={f.id} className="uk-karte">` | `fahrgemeinschaftenRepository.ablehnungAufheben` (6) | `fahrgemeinschaft.fahrgemeinschaften.ablehnung-aufheben` | `data-fahrgemeinschaften-key={f.id} (la clef React de la ligne)` |
| 406 | `<div key={f.id} className="uk-karte">` | `fahrgemeinschaftenRepository.aendern` (6) | `fahrgemeinschaft.fahrgemeinschaften.aendern` | `data-fahrgemeinschaften-key={f.id} (la clef React de la ligne)` |
| 406 | `<div key={f.id} className="uk-karte">` | `fahrgemeinschaftenRepository.bestaetigungAufheben` (6) | `fahrgemeinschaft.fahrgemeinschaften.bestaetigung-aufheben` | `data-fahrgemeinschaften-key={f.id} (la clef React de la ligne)` |
| 406 | `<div key={f.id} className="uk-karte">` | `fahrgemeinschaftenRepository.durchgefuehrtSetzen` (6) | `fahrgemeinschaft.fahrgemeinschaften.durchgefuehrt-setzen` | `data-fahrgemeinschaften-key={f.id} (la clef React de la ligne)` |

### `src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx` — 5 porte(s), 31 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 282 | `<div className="kf-lt-akt no-print">` | `fahrgemeinschaftenRepository.statusSetzen` (7) | `fahrgemeinschaft.fahrgemeinschaften.status-setzen` | `data-fahrgemeinschaften-id` |
| 282 | `<div className="kf-lt-akt no-print">` | `fahrgemeinschaftenRepository.ablehnungAufheben` (6) | `fahrgemeinschaft.fahrgemeinschaften.ablehnung-aufheben` | `data-fahrgemeinschaften-id` |
| 282 | `<div className="kf-lt-akt no-print">` | `fahrgemeinschaftenRepository.aendern` (6) | `fahrgemeinschaft.fahrgemeinschaften.aendern` | `data-fahrgemeinschaften-id` |
| 282 | `<div className="kf-lt-akt no-print">` | `fahrgemeinschaftenRepository.bestaetigungAufheben` (6) | `fahrgemeinschaft.fahrgemeinschaften.bestaetigung-aufheben` | `data-fahrgemeinschaften-id` |
| 282 | `<div className="kf-lt-akt no-print">` | `fahrgemeinschaftenRepository.durchgefuehrtSetzen` (6) | `fahrgemeinschaft.fahrgemeinschaften.durchgefuehrt-setzen` | `data-fahrgemeinschaften-id` |

### `src/modules/koordination/components/GfCockpit.jsx` — 3 porte(s), 28 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 898 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `koordinationRepository.berichtArchivieren` (5) | `koordination.koordination.bericht-archivieren` | `data-koordination-id` |
| 908 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `koordinationRepository.berichtArchivieren` (5) | `koordination.koordination.bericht-archivieren` | `data-koordination-id` |
| 909 | `<div key={b.id} className="kf-item klickbar" {...klickbar(() => lesen(b))}>` | `koordinationRepository.berichtLoeschen` (6) | `koordination.koordination.bericht-loeschen` | `data-koordination-key={b.id} (la clef React de la ligne)` |
| 929 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `koordinationRepository.berichtStatusSetzen` (6) | `koordination.koordination.bericht-status-setzen` | `data-koordination-id` |
| 934 | `<button className="linkbtn" onClick={(e) => { e.stopPropagation(); loeschenFragen(b); }}>🗑</button>` | `koordinationRepository.berichtLoeschen` (6) | `koordination.koordination.bericht-loeschen` | `data-koordination-id` |

### `src/modules/statistik/components/StatistikBereich.jsx` — 4 porte(s), 24 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 396 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `statistikRepository.zuordnungSetzen` (6) | `statistik.statistik.zuordnung-setzen` | `data-statistik-id` |
| 1576 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `statistikRepository.eigeneKostenWiederherstellen` (6) | `statistik.statistik.eigene-kosten-wiederherstellen` | `data-statistik-id` |
| 1889 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `statistikRepository.kostenmodellZuruecksetzen` (6) | `statistik.statistik.kostenmodell-zuruecksetzen` | `data-statistik-id` |
| 1901 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `statistikRepository.eigeneKostenLoeschen` (6) | `statistik.statistik.eigene-kosten-loeschen` | `data-statistik-id` |

### `src/modules/lohn/components/LohnabzuegeTab.jsx` — 4 porte(s), 23 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 127 | `<div className="kf-saldozeile">` | `kraftstoffRepository.lohnabzugStornieren` (7) | `lohn.kraftstoff.lohnabzug-stornieren` | `data-kraftstoff-id` |
| 127 | `<div className="kf-saldozeile">` | `kraftstoffRepository.lohnabzugBestaetigen` (5) | `lohn.kraftstoff.lohnabzug-bestaetigen` | `data-kraftstoff-id` |
| 460 | `<tr key={a.id}>` | `sonstigeAntraegeRepository.abzugStornieren` (6) | `lohn.sonstige-antraege.abzug-stornieren` | `data-sonstige-antraege-key={a.id} (la clef React de la ligne)` |
| 460 | `<tr key={a.id}>` | `sonstigeAntraegeRepository.vorschussAbziehen` (5) | `lohn.sonstige-antraege.vorschuss-abziehen` | `data-sonstige-antraege-key={a.id} (la clef React de la ligne)` |

### `src/modules/bestaetigung/components/UnbestaetigtBoard.jsx` — 4 porte(s), 23 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 662 | `return (<div key={r.id} className={"ub-hist-i " + r.st}>` | `rueckRepository.zuruecknehmen` (5) | `bestaetigung.rueck.zuruecknehmen` | `data-rueck-key={r.id} (la clef React de la ligne)` |
| 690 | `return (<div key={r.id} className="ub-rk">` | `rueckRepository.verwerfen` (7) | `bestaetigung.rueck.verwerfen` | `data-rueck-key={r.id} (la clef React de la ligne)` |
| 690 | `return (<div key={r.id} className="ub-rk">` | `rueckRepository.validieren` (5) | `bestaetigung.rueck.validieren` | `data-rueck-key={r.id} (la clef React de la ligne)` |
| 714 | `{ub.offeneFaelle.length ? ub.offeneFaelle.map((f) => (<div key={f.id} className="ub-fall">` | `rueckRepository.fallErledigt` (6) | `bestaetigung.rueck.fall-erledigt` | `data-rueck-key={f.id} (la clef React de la ligne)` |

### `src/modules/anschlaege/hooks.js` — 3 porte(s), 21 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 863 ⚠ | **la ligne 863 n'existe plus (228 lignes)** | `lnManagementRepository.tankbelegAufheben` (8) | `anschlaege.ln-management.tankbeleg-aufheben` | `data-ln-management-id` |
| 902 ⚠ | **la ligne 902 n'existe plus (228 lignes)** | `lnManagementRepository.tankbelegZuordnungVerwerfen` (7) | `anschlaege.ln-management.tankbeleg-zuordnung-verwerfen` | `data-ln-management-id` |
| 919 ⚠ | **la ligne 919 n'existe plus (228 lignes)** | `lnManagementRepository.tankbelegMehrfachZuordnen` (6) | `anschlaege.ln-management.tankbeleg-mehrfach-zuordnen` | `data-ln-management-id` |

### `src/modules/antraege/components/SonstigeAntraegeBereich.jsx` — 3 porte(s), 20 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 328 | `<div className="kf-item grau">` | `sonstigeAntraegeRepository.antragWiederherstellen` (6) | `antraege.sonstige-antraege.antrag-wiederherstellen` | `data-sonstige-antraege-id` |
| 364 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `notationRepository.puenktlichkeitStornieren` (0) | `antraege.notation.puenktlichkeit-stornieren` | `data-notation-id` |
| 395 | `<input className="inp" type="datetime-local" value={am}` | `sonstigeAntraegeRepository.checkinKorrigieren` (7) | `antraege.sonstige-antraege.checkin-korrigieren` | `data-sonstige-antraege-id` |
| 501 | `<div key={c.id} className={"kf-item " + pi.farbe}>` | `sonstigeAntraegeRepository.checkinKorrigieren` (7) | `antraege.sonstige-antraege.checkin-korrigieren` | `data-sonstige-antraege-key={c.id} (la clef React de la ligne)` |

### `src/modules/unterkunft/components/UnterkunftHaeuser.jsx` — 2 porte(s), 20 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 558 | `<div className="uk-zahlungen">` | `unterkunftRepository.zahlungLoeschen` (7) | `unterkunft.unterkunft.zahlung-loeschen` | `data-unterkunft-id` |
| 560 | `<span key={z.id} className="wchip slate">` | `unterkunftRepository.zahlungLoeschen` (7) | `unterkunft.unterkunft.zahlung-loeschen` | `data-unterkunft-key={z.id} (la clef React de la ligne)` |
| 651 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `unterkunftRepository.loeschen` (6) | `unterkunft.unterkunft.loeschen` | `data-unterkunft-id` |

### `src/modules/kraftstoff/components/LeitstandAnfragen.jsx` — 2 porte(s), 19 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 112 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `kraftstoffRepository.annehmen` (6) | `kraftstoff.kraftstoff.annehmen` | `data-kraftstoff-id` |
| 220 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `kraftstoffRepository.ablehnen` (7) | `kraftstoff.kraftstoff.ablehnen` | `data-kraftstoff-id` |
| 220 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `kraftstoffRepository.annehmen` (6) | `kraftstoff.kraftstoff.annehmen` | `data-kraftstoff-id` |

### `src/modules/abwesenheit/components/AbwesenheitenView.jsx` — 2 porte(s), 19 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 159 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `verwaltungRepository.einsatzFreigabeZurueckziehen` (6) | `abwesenheit.verwaltung.einsatz-freigabe-zurueckziehen` | `data-verwaltung-id` |
| 190 | `<div key={f.antragId} className="kf-item orange" style={{ marginTop: 8 }}>` | `verwaltungRepository.einsatzFreigabeEntscheiden` (7) | `abwesenheit.verwaltung.einsatz-freigabe-entscheiden` | `data-verwaltung-key={f.antragId} (la clef React de la ligne)` |
| 261 | `<div key={f.antragId} className="abw-fg-entschieden">` | `verwaltungRepository.einsatzFreigabeZurueckziehen` (6) | `abwesenheit.verwaltung.einsatz-freigabe-zurueckziehen` | `data-verwaltung-key={f.antragId} (la clef React de la ligne)` |

### `src/modules/chat/components/MaChatSchichten.jsx` — 3 porte(s), 18 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 327 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `chatRepository.alsGelesen` (5) | `chat.chat.als-gelesen` | `data-chat-id` |
| 338 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `chatRepository.nachrichtZuruecknehmen` (7) | `chat.chat.nachricht-zuruecknehmen` | `data-chat-id` |
| 341 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `chatRepository.nachrichtBearbeiten` (6) | `chat.chat.nachricht-bearbeiten` | `data-chat-id` |

### `src/modules/durchfuehrung/repository.js` — 3 porte(s), 18 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 99 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `fahrgemeinschaftRepository.fahrerAusgefallen` (6) | `durchfuehrung.fahrgemeinschaft.fahrer-ausgefallen` | `data-fahrgemeinschaft-id` |
| 105 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `fahrgemeinschaftRepository.fahrerZurueck` (6) | `durchfuehrung.fahrgemeinschaft.fahrer-zurueck` | `data-fahrgemeinschaft-id` |
| 413 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `fahrgemeinschaftenRepository.fahrerAusgefallen` (6) | `durchfuehrung.fahrgemeinschaften.fahrer-ausgefallen` | `data-fahrgemeinschaften-id` |

### `src/modules/koordination/components/BerichtEingang.jsx` — 2 porte(s), 17 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 108 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `koordinationRepository.berichtStatusSetzen` (6) | `koordination.koordination.bericht-status-setzen` | `data-koordination-id` |
| 111 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `koordinationRepository.berichtStatusSetzen` (6) | `koordination.koordination.bericht-status-setzen` | `data-koordination-id` |
| 140 | `{onEntfernen && <button className="linkbtn no-print"` | `koordinationRepository.berichtAnlageEntfernen` (5) | `koordination.koordination.bericht-anlage-entfernen` | `data-koordination-id` |

### `src/modules/chat/components/DispoPosteingang.jsx` — 2 porte(s), 12 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 80 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `chatRepository.archivieren` (6) | `chat.chat.archivieren` | `data-chat-id` |
| 87 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `chatRepository.reaktivieren` (6) | `chat.chat.reaktivieren` | `data-chat-id` |

### `src/modules/antraege/components/MaSonstigeAntraege.jsx` — 1 porte(s), 12 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 50 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `sonstigeAntraegeRepository.checkinBuchen` (6) | `antraege.sonstige-antraege.checkin-buchen` | `data-sonstige-antraege-id` |
| 56 | `<div key={s.ref} className="kf-item">` | `sonstigeAntraegeRepository.checkinBuchen` (6) | `antraege.sonstige-antraege.checkin-buchen` | `data-sonstige-antraege-key={s.ref} (la clef React de la ligne)` |

### `src/modules/statistik/components/KostenInventar.jsx` — 1 porte(s), 12 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 117 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `statistikRepository.kostenmodellZuruecksetzen` (6) | `statistik.statistik.kostenmodell-zuruecksetzen` | `data-statistik-id` |
| 138 | `<div className="ki-zeile">` | `statistikRepository.kostenmodellZuruecksetzen` (6) | `statistik.statistik.kostenmodell-zuruecksetzen` | `data-statistik-id` |

### `src/modules/dateien/components/BaustellenPostfach.jsx` — 2 porte(s), 11 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 381 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `dateienRepository.fotoHinzufuegen` (5) | `dateien.dateien.foto-hinzufuegen` | `data-dateien-id` |
| 811 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `dateienRepository.fotoLoeschen` (6) | `dateien.dateien.foto-loeschen` | `data-dateien-id` |

### `src/lib/befehle.metier.js` — 2 porte(s), 11 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 165 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `unterkunftRepository.belegen` (5) | `lib.unterkunft.belegen` | `data-unterkunft-id` |
| 306 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `statistikRepository.zuordnungSetzen` (6) | `lib.statistik.zuordnung-setzen` | `data-statistik-id` |

### `src/modules/fuhrpark/components/FahrzeugProtokollSheet.jsx` — 1 porte(s), 10 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 98 | `<div className="seg2" style={{ margin: "8px 0" }}>` | `fuhrparkRepository.protokollAnlegen` (5) | `fuhrpark.fuhrpark.protokoll-anlegen` | `data-fuhrpark-id` |
| 170 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `fuhrparkRepository.protokollAnlegen` (5) | `fuhrpark.fuhrpark.protokoll-anlegen` | `data-fuhrpark-id` |

### `src/modules/kraftstoff/components/MeineAnfragen.jsx` — 2 porte(s), 10 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 120 | `<input ref={ref} type="file" accept="image/*,application/pdf" multiple style={{ display: "none" }} onChange={fotoWaehlen} />` | `kraftstoffRepository.belegEinreichen` (5) | `kraftstoff.kraftstoff.beleg-einreichen` | `data-kraftstoff-id` |
| 277 | `<input ref={ref} type="file" accept="image/*,application/pdf" multiple style={{ display: "none" }} onChange={fotoWaehlen} />` | `kraftstoffRepository.belegErgaenzen` (5) | `kraftstoff.kraftstoff.beleg-ergaenzen` | `data-kraftstoff-id` |

### `src/modules/einsatzsteuerung/components/DistanzKorrektur.jsx` — 1 porte(s), 7 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 86 | `<div key={z.schluessel} className="dist-korr-z">` | `distanzRepository.setzen` (7) | `einsatzsteuerung.distanz.setzen` | `data-distanz-key={z.schluessel} (la clef React de la ligne)` |

### `src/modules/kraftstoff/components/RevisionKnopf.jsx` — 1 porte(s), 7 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 43 | `<button className="btn-ghost sm" title={titel} onClick={() => setOffen(true)}>` | `kraftstoffRepository.bewegungStornieren` (7) | `kraftstoff.kraftstoff.bewegung-stornieren` | `data-kraftstoff-id` |

### `src/modules/kraftstoff/components/LeitstandRueckzahlungen.jsx` — 1 porte(s), 7 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 205 | `{erledigt.length > 0 && <section className="sec">` | `kraftstoffRepository.rueckzahlungWiederOeffnen` (7) | `kraftstoff.kraftstoff.rueckzahlung-wieder-oeffnen` | `data-kraftstoff-id` |

### `src/modules/fahrgemeinschaft/repository.js` — 1 porte(s), 6 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 1369 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `fahrgemeinschaftenRepository.fahrerAusgefallen` (6) | `fahrgemeinschaft.fahrgemeinschaften.fahrer-ausgefallen` | `data-fahrgemeinschaften-id` |

### `src/lib/erfahrung/repository.js` — 1 porte(s), 6 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 474 ⚠ | **la ligne 474 n'existe plus (226 lignes)** | `fahrgemeinschaftenRepository.fahrerZurueck` (6) | `lib.fahrgemeinschaften.fahrer-zurueck` | `data-fahrgemeinschaften-id` |

### `src/components/DatumFeld.jsx` — 1 porte(s), 6 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 80 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `fuhrparkRepository.zuordnungPeriodeBearbeiten` (6) | `lib.fuhrpark.zuordnung-periode-bearbeiten` | `data-fuhrpark-id` |

### `src/lib/roles.js` — 1 porte(s), 6 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 269 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `koordinationRepository.berichtLoeschen` (6) | `lib.koordination.bericht-loeschen` | `data-koordination-id` |

### `src/modules/koordination/components/BerichtLeser.jsx` — 1 porte(s), 6 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 535 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `koordinationRepository.berichtStatusSetzen` (6) | `koordination.koordination.bericht-status-setzen` | `data-koordination-id` |

### `src/modules/todo/logic.js` — 1 porte(s), 6 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 48 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `koordinationRepository.todoOrganisation` (6) | `todo.koordination.todo-organisation` | `data-koordination-id` |

### `src/modules/material/components/MaterialMaBereich.jsx` — 1 porte(s), 6 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 204 | `const draussen=uebergabeUnterwegsMenge(b, bewegungen);return <article className="ma-mat-card" key={b.id}>` | `materialRepository.uebergabeBestaetigen` (6) | `material.material.uebergabe-bestaetigen` | `data-material-key={b.id} (la clef React de la ligne)` |

### `src/modules/notation/components/MaStellungnahme.jsx` — 1 porte(s), 6 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 89 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `notationRepository.stellungnahmeAntworten` (6) | `notation.notation.stellungnahme-antworten` | `data-notation-id` |

### `src/modules/notation/logic.js` — 1 porte(s), 6 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 316 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `notationRepository.stellungnahmeLoeschen` (6) | `notation.notation.stellungnahme-loeschen` | `data-notation-id` |

### `src/modules/einsatzsteuerung/components/NamensWahl.jsx` — 1 porte(s), 6 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 199 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `unterkunftRepository.tagSetzen` (6) | `einsatzsteuerung.unterkunft.tag-setzen` | `data-unterkunft-id` |

### `src/modules/ln/components/LnwTab.jsx` — 1 porte(s), 6 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 376 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `lehrenRepository.lehreSchreiben` (3) | `ln.lehren.lehre-schreiben` | `data-lehren-id` |
| 501 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `lehrenRepository.lehreSchreiben` (3) | `ln.lehren.lehre-schreiben` | `data-lehren-id` |

### `src/modules/ln/components/LnPostfach.jsx` — 2 porte(s), 6 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 1040 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `lnPostfachRepository.ausnahmeSetzen` (3) | `ln.ln-postfach.ausnahme-setzen` | `data-ln-postfach-id` |
| 1045 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `lnPostfachRepository.ausnahmeZuruecknehmen` (3) | `ln.ln-postfach.ausnahme-zuruecknehmen` | `data-ln-postfach-id` |

### `src/modules/lohn/buero.js` — 1 porte(s), 5 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 374 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `bueroRepository.pruefen` (5) | `lohn.buero.pruefen` | `data-buero-id` |

### `src/modules/chat/hooks.js` — 1 porte(s), 5 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 68 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `chatRepository.lesungZuruecknehmen` (5) | `chat.chat.lesung-zuruecknehmen` | `data-chat-id` |

### `src/modules/ln/components/LnwBearbeiten.jsx` — 1 porte(s), 5 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 186 | `<input className="inp" type="text" value={feldWert(f)} disabled={laeuft}` | `dokumentAblage.korrigieren` (5) | `ln.dokument-ablage.korrigieren` | `data-dokument-ablage-id` |

### `src/modules/statistik/components/WirtschaftCockpit.jsx` — 1 porte(s), 5 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 759 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `entscheidungRepository.wirkungErfassen` (5) | `statistik.entscheidung.wirkung-erfassen` | `data-entscheidung-id` |

### `src/components/SignaturPad.jsx` — 1 porte(s), 5 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 11 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `fuhrparkRepository.protokollAnlegen` (5) | `lib.fuhrpark.protokoll-anlegen` | `data-fuhrpark-id` |

### `src/modules/koordination/components/MeineZiele.jsx` — 1 porte(s), 5 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 174 | `<div key={z.id} className="kf-item klickbar" {...klickbar(() => zielLesen(z))}>` | `koordinationRepository.zielRueckmelden` (5) | `koordination.koordination.ziel-rueckmelden` | `data-koordination-key={z.id} (la clef React de la ligne)` |

### `src/modules/kraftstoff/components/KraftstoffAnfrage.jsx` — 1 porte(s), 5 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 322 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `kraftstoffRepository.einreichen` (5) | `kraftstoff.kraftstoff.einreichen` | `data-kraftstoff-id` |

### `src/modules/notifications/components/NotificationBell.jsx` — 2 porte(s), 5 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 166 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `notificationsRepository.erinnern` (2) | `notifications.notifications.erinnern` | `data-notifications-id` |
| 199 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `notificationsRepository.ablehnungGrundKorrigieren` (3) | `notifications.notifications.ablehnung-grund-korrigieren` | `data-notifications-id` |

### `src/modules/datencenter/nachweisPaketVorbereiten.js` — 1 porte(s), 3 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 120 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `dokumentkatalogRepository.katalogBeobachten` (3) | `datencenter.dokumentkatalog.katalog-beobachten` | `data-dokumentkatalog-id` |

### `src/modules/erfahrung/components/ErfahrungAbschnitt.jsx` — 1 porte(s), 3 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 213 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `lehrenRepository.lehreSchreiben` (3) | `erfahrung.lehren.lehre-schreiben` | `data-lehren-id` |

### `src/modules/antraege/repository.js` — 1 porte(s), 0 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 1558 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `notationRepository.puenktlichkeitStornieren` (0) | `antraege.notation.puenktlichkeit-stornieren` | `data-notation-id` |

### `src/modules/notation/hooks.js` — 1 porte(s), 0 fautes

| Ligne (au 14.10) | Ce que la ligne porte aujourd'hui | Porte | Ancre proposée | Identité à côté |
|---|---|---|---|---|
| 55 ⚠ | **ne montre plus d'élément — à retrouver par son nom** | `notationRepository.puenktlichkeitStornieren` (0) | `notation.notation.puenktlichkeit-stornieren` | `data-notation-id` |

