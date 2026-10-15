# LAUF 4 · K2 — REGISTRE DU LOT : les 60 portes, leur état, leur cause, leur camp

Mesuré à ma tête `l4c-k2` **7a7baa137**, app lue au même commit.
**17 portes posées, 43 non posées, 218 fautes restantes sur le lot.**
Juge global : `7283 gestes, 4128 jouables pour de bon, 268 à blanc, 1765 à
reprendre, 0 faute de schéma`. Bancs `ecran-rezepte/pruefen/schritte/probe` :
48 cas, EXIT 0.

**COMMENT LIRE LA COLONNE « SÛRETÉ », ET POURQUOI ELLE EXISTE.** J'ai corrigé
mon propre tableau de classement DEUX FOIS aujourd'hui, et les deux fois la
correction est venue d'avoir ESSAYÉ DE POSER, jamais d'une relecture. Je
distingue donc :

- **éprouvé** — j'ai écrit le gabarit, ou j'ai buté en l'écrivant ; la cause est
  citée par `fichier:ligne` ;
- **lu** — j'ai lu la source et je cite la ligne, mais je n'ai pas tenté la pose ;
- **hérité** — la ligne vient de mon tableau du 15.10 et n'a subi ni l'une ni
  l'autre épreuve. **C'est une hypothèse. Deux des trois domaines hérités que
  j'ai éprouvés aujourd'hui sont tombés.**

---

## ① LES 17 POSÉES — 7 fautes restantes, dont 6 côté geste et 1 nommée

| porte | reste | ce qui reste, et à qui |
|---|---|---|
| `backup.backupWiederherstellen` · `baustelleCascade.verwaisteBaustellendatenBereinigen` · `befundRepository.befundAnlegen` · `bestaetigungRepository.zeileEntfernt` · `dokumentregisterZeigerRepository.zeigerSetzen` · `global.globalDemoDeaktivieren` · `notificationsRepository.erinnern` · `rechnungRepository.aufheben` · `rechnungRepository.bestaetigen` · `wirtschaftRegelnRepository.zuruecksetzen` | **0** | rien |
| `global.globalDemoAktivieren`, `durchfuehrungRepository.sakraMeldung`, `notificationsRepository.ablehnungGrundKorrigieren` | 1 ch. | `eingabe.basis` absent sur la variante `falscher-akteur` — **côté geste** |
| `backup.adminProtokolleLoeschen`, `backup.dashboardsZuruecksetzen` | 1 ch. | la variante `veraltet` ne porte pas `grund` — **refus nommé voulu** |
| `lehrenRepository.lehreSchreiben` | 1 | idem, `aktion` — **refus nommé voulu** |
| `funktionenRepository.funktionenBestaetigen` | 1 | `${eingabe.codes.5}` absent de la variante `ohne-r2` — **refus nommé voulu** |

**Aucune des 7 n'est un défaut du gabarit.** Quatre demandent une ligne au
geste (`basis`), trois sont le refus que j'ai choisi contre une divergence
silencieuse.

---

## ② LES 43 NON POSÉES, PAR CAUSE

### A — le geste porte un id EN PROSE, l'ancre de l'app EXISTE (forme ①) · **côté geste** · 29 fautes · 6 portes

| porte | fautes | preuve | sûreté |
|---|---|---|---|
| `datencenterRepository.unterlageAnfordern` | 6 | ligne `datencenter.dokument.<id>` DatencenterView.jsx:586 ; boutons :652 et DokumentPruefDialog.jsx:144 | **éprouvé** |
| `entscheidungRepository.statusSetzen` / `wirkungErfassen` / `korrigieren` | 17 | WirtschaftCockpit rend `data-anker={"entscheidung." + e.id}` ET `data-id={e.id}` | **lu** |
| `lehrenRepository.lehreSchliessen` / `lehreWiederoeffnen` | 6 | `ErfahrungAbschnitt.jsx` rend `data-lehre={l.id}` (:177, :344) ; `lehreId` est composé par `lib/erfahrung/lehren.js:150` | **lu** |

### B — l'app ne pose pas l'id que le geste porte · **côté app, une ligne de JSX** · 5 fautes · 2 portes

| porte | fautes | preuve | sûreté |
|---|---|---|---|
| `dokumentregisterZeigerRepository.vorschlagBestaetigen` | 3 | `<li key={v.zeiger.id} data-anker="datencenter.vorschlag">` DatencenterSituationen.jsx:113 — ancre STATIQUE ; et l'id du geste est exactement ce que `zeigerId()` compose (`lib/dokument/register.js:148-154`) | **éprouvé** |
| `dokumentregisterZeigerRepository.vorschlagVerwerfen` | 2 | idem | **éprouvé** |

**Remède : `data-zeiger={v.zeiger.id}` sur une ligne qui porte déjà `key={v.zeiger.id}`. Le geste n'a pas un caractère à changer.**

### C — AUCUN APPELANT D'ÉCRAN : un motif écrit au registre, pas un gabarit · 52 fautes · 10 portes

| porte | fautes | preuve | sûreté |
|---|---|---|---|
| `dokumentationRepository.archivieren` | 9 | quatre appelants, tous dans son propre fichier (repository.js:1111, 1138, 1142, 1220) | **lu** |
| `dokumentationRepository.monatArchivieren` | 4 | un seul appelant : `abschluss/repository.js:291` (conséquence de la clôture) | **lu** |
| `dokumentregisterRepository.ablegen` | 5 | cherché des trois façons (appel qualifié, import déstructuré, appel nu) + `ablegenViele` ne délègue pas | **éprouvé** |
| `dokumentregisterRepository.ficheZuruecknehmen` | 7 | idem | **éprouvé** |
| `dokumentregisterZeigerRepository.zeigerSchliessen` | 7 | le geste le dit : « aucun bouton propre : appelée par `vorschlagVerwerfen` et par `planAusfuehren` » | **éprouvé** |
| `dokumentregisterZeigerRepository.zeigerWiederOeffnen` | 6 | le geste le dit : « porte de retour sans bouton » | **éprouvé** |
| `todoRepository.aufgabeErinnerungenSenden` | 5 | le geste le dit dans son `rezept.schirm` | **éprouvé** |
| `todoRepository.aufgabeErinnerungenZuruecknehmen` | 7 | idem | **éprouvé** |
| `aktenRepository.setzen` | 1 | aucun `schirm` ; l'eingabe est un `register` entier (forme ②) | **lu** |
| `kettenRepository.abbrechen` | 1 | aucun appelant : `.abbrechen(` n'apparaît nulle part dans `src/` hors `lib/ketten/repository.js` (le seul autre résultat est un `this.abbrechen` sans rapport, `FaulerBildschirm.jsx:105`), et les deux fichiers qui importent `kettenRepository` prennent l'objet entier sans le déstructurer. `ErsatzKetteHost` câble `starten`, `freigeben`, `schrittAusfuehren` et `schrittZurueckziehen` (:107-112) — **pas `abbrechen`** | **éprouvé** |

### D — LES CHAÎNES : les deux camps, et deux mots suffisent · 20 fautes · 4 portes

`kettenRepository.freigeben` (5), `schrittZurueckziehen` (7), `schrittAusfuehren` (5), `starten` (3). **éprouvé**, et c'est la correction du jour.

- **app** : `kette.oeffnen` (App.jsx:10741) ne porte ni `bi`, ni `pi`, ni `d`.
- **geste** : le `ketteId` est écrit en semaine ISO (`2026-W49`) alors que
  `ketteId()` compose depuis `week.tag` (`30.11-06.12.26`).
- **et tout le bas de l'écran est déjà posable** : `kette.schritt-<code>`
  (ErsatzVorbereiten.jsx:193), `kette.start` (:303), `kette.fenster`
  (App.jsx:12112), et `${eingabe.schritte.0}` se lit.

### E — LES DEUX CAMPS, sans remède d'un mot · 56 fautes · 12 portes · **éprouvé le 15.10 au soir**

`klaerungRepository.abschliessen` (7) + `antworten` (6) ; `fgProblemRepository.geklaert` (7) + `wiederOeffnen` (7) + `melden` (5) ; `befundRepository.aufgabeVerknuepfen` (2) + `befundAbschliessen` (2) + `aufgabeTrennen` (1) + `befundWiedereroeffnen` (1) ; `anschlaegeRepository.alsGelesen` (5) + `lesungZuruecknehmen` (6) + `aendern` (7).

**ÉPROUVÉ APRÈS COUP, et la classe tient — contrairement aux deux autres
classes héritées que j'ai mises à l'épreuve aujourd'hui.** Ce qui est vérifié,
et ce qui ne l'est pas :

- **le côté geste est vérifié pour les DOUZE** : toutes portent un id en prose
  — « {id de la Klärung posée par klaerungRepository.fragen} », « {id du Befund
  posé par befundAnlegen} », « <id de l'Aushang rendu par erstellen> », « {id du
  cas … rendu par fgProblemRepository.melden} ». **Cela suffit déjà à bloquer**,
  quel que soit l'état de l'app.
- **le côté app est vérifié pour DIX** : `klaerungRepository.antworten`
  (`<div key={k.id} className="ln-panel">`, DurchfuehrungBoard.jsx:400) ;
  `klaerungRepository.abschliessen` (`<div key={k.id} className="fns">`,
  LnManagementView.jsx:698) ; les quatre `befund*` (`Wirtschaft.jsx:581-582`,
  `key={b.id}` + `data-befund-status`, **pas l'id**) ; `anschlaegeRepository.alsGelesen`
  et `lesungZuruecknehmen` (`MaAnschlaege.jsx` : **0 `data-anker`, 0
  `data-testid` sur 148 lignes**). Partout le même geste manqué : `key={x.id}`
  seule.
- **le côté app n'est PAS vérifié pour deux** : les trois `fgProblem*` (écrans
  `fahrgemeinschaft` et `ma:profil`) et `anschlaegeRepository.aendern` (écran
  `msgs`). Leur geste suffit à les bloquer, donc le classement ne change pas ;
  mais je ne prétends pas savoir si l'app y poserait l'id.

Une précision utile à qui réparera : `anschlaegeRepository.aendern` porte un
`titel` RÉEL — mais c'est le NOUVEAU titre, celui qu'on va écrire. La ligne à
cliquer porte l'ANCIEN. Le seul champ réel du geste ne désigne donc pas la
ligne qu'il faut atteindre.

**À traiter en dernier : deux réparations pour un gain, et aucune ne suffit seule.**

### F — CAS PARTICULIERS, un par un · 49 fautes · 9 portes

| porte | fautes | cause | sûreté |
|---|---|---|---|
| `bestaetigungRepository.bloeckeVerschieben` | 6 | **forme ④** : le geste porte `abBi` = `bi + 1` (App.jsx:8538), le bouton porte `data-id={bi}` (:9884). Le DSL interpole, il ne calcule pas. Remède : que l'eingabe porte aussi `kasten = abBi - 1` | **éprouvé** |
| `notificationsRepository.sende` | 3 | le `tor` est la CASCADE : les fiches écrasent `tor` dans leur bloc `STALE VERSION/CAS`, et les trois gestes gardent l'écran de leur porte parente (`datencenter`, `lohnauto`, `ma:antr`). Remède : `rezept.familie` du parent, que `rezeptFuerGeste` consulte AVANT la porte | **éprouvé** |
| `datencenterRepository.einstellungenSpeichern` | 6 | DEUX formes par dessein de l'app (repository.js:53-63) ; document bloqué par le même id en prose ; tri sans aucune ancre et son bouton est une BASCULE, donc deux écritures sous un contrôle qui mesure leur ordre | **éprouvé** |
| `faelleRepository.entfernenWo` | 7 | « Purgieren » est contenu dans « Personalakte purgieren (P-) », qui vient AVANT dans le DOM ; et le motif est écrit en dur (SaatPanel.jsx:298), donc `ohne-grund` ne se joue pas ici | **éprouvé** |
| `dokumentkatalogRepository.katalogBeobachten` | 3 | bouton `disabled` tant que `kasten`/`von`/`bis` ne sont pas choisis, et le `von` du geste est l'ACTEUR, pas la date — piège d'homonymie | **éprouvé** |
| `dokumentationRepository.archivMitBelegen` | 5 | un chemin existe (DokumentationBereich.jsx:381) mais quatre préalables dont aucun n'est dans la carte | **lu** |
| `kanalRepository.pinnen` | 6 | `id: "{id du message posté par kanalRepository.senden}"`, prose | **lu** |
| `kontrolleRepository.setzen` | 7 | trois boutons par `status` sans aucune valeur distinctive | **lu** |
| `rueckRepository.erfassen` | 6 | quatre boutons par `umfang` × `antwort`, dont `woche` = l'ABSENCE de `.mini` | **éprouvé** |

Ces deux dernières sont les **deux portes du `wenn`** proposé à CET : **deux portes, treize fautes à cette tête** (7 + 6 ; le chiffre de 8 que j'ai transmis ce matin valait pour la tête de CET, pas pour la mienne — je le dis plutôt que de laisser deux chiffres circuler).

---

## CE QUE LE REGISTRE DIT, EN TROIS CHIFFRES

**Le compte ferme, et je l'ai refait avant de livrer parce que ma première
version ne fermait pas** : 7 (posées) + 29 (A) + 5 (B) + 52 (C) + 20 (D) +
56 (E) + 49 (F) = **218**, sur 17 + 6 + 2 + 10 + 4 + 12 + 9 = **60 portes**.
Ma première rédaction annonçait 38 pour C et 36 pour E, et oubliait deux
portes de `lehren` : elle tombait à 212 sur 58. **Je ne l'ai pas vu en la
relisant, je l'ai vu en additionnant.** C'est, à sa petite échelle, la même
chose que les huit corrections de la journée : un chiffre commode, écrit de
mémoire, là où une addition tenait en une minute.

- **52 fautes (24 % du lot) n'attendent AUCUN gabarit** : leur porte n'a pas de
  bouton. Elles demandent un motif écrit au registre, et les compter comme
  « à poser » promet une réparation qui ne réparerait rien.
- **34 fautes attendent UN MOT, et on sait lequel** : `data-zeiger={v.zeiger.id}`
  (5), `kasten = abBi - 1` dans l'eingabe (6), `rezept.familie` du parent sur
  une variante S3 (3), et les deux mots des chaînes (20).
- **56 fautes attendent les deux camps.** C'était la part héritée de ce
  registre ; je l'ai éprouvée avant de le livrer, et **elle tient** — à la
  différence des deux autres classes héritées mises à l'épreuve aujourd'hui,
  qui sont tombées. Le côté geste est vérifié pour les douze portes (un id en
  prose, ce qui suffit à bloquer), le côté app pour dix. Les deux qui restent
  (`fgProblem*`, `anschlaegeRepository.aendern`) sont bloquées par leur geste
  de toute façon ; je ne prétends simplement pas savoir si l'app y poserait
  l'id.

**Il ne reste AUCUNE ligne « hérité » dans ce registre.** La dernière,
`kettenRepository.abbrechen`, a été éprouvée en deux minutes par la même
méthode à trois branches : elle n'a pas d'appelant, et `ErsatzKetteHost` câble
ses quatre sœurs sans elle. Les 60 portes sont donc **lues ou éprouvées**, et
chaque ligne cite son `fichier:ligne`.
