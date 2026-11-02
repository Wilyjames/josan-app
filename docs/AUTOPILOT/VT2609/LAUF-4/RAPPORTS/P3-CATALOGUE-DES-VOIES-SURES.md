# Le catalogue des voies sûres

**La règle que ce catalogue sert : la preuve d'une ancre n'a jamais à ÉCRIRE
dans le monde.** Il est donc interdit de cliquer un bouton qui exécute,
envoie, confirme, supprime, enregistre ou libère quoi que ce soit, dans le
seul but de prouver que ce bouton existe. La coordination l'a rendu opposable
le 13.10 : une livraison qui montre un bouton d'exécution cliqué est
divergente.

Ce relevé dit, geste par geste, **par quelle voie prouver sans écrire** — et,
quand il n'y en a pas, il l'écrit noir sur blanc. Un « pas de voie sûre
trouvée » est une réponse utile : c'est elle qui empêche une autre fenêtre de
cliquer un bouton d'exécution pour prouver qu'il existe.

Arbre relevé : `602e377f9` (socle `1f287c523` fondu), en lecture seule.
Les repères sont des noms d'ancre, de fonction et de champ — jamais un numéro
de ligne seul.

---

## 1. Le recensement mécanique : ce qu'EST chaque ancre

Avant toute question de voie, une question plus simple, que M3 a posée en
mesurant `plan.import-vorschau` : **qu'est cette ancre ?** Une ancre qui n'est
ni bouton, ni lien, ni champ **est le panneau et non le geste**, et sa seule
présence vaut constat.

J'ai donc recensé mécaniquement les 2 160 ancres du dépôt en remontant, pour
chacune, à la balise qui la porte :

| genre | nombre | ce que ça veut dire |
|---|---|---|
| **constat** (`div`, `section`, `ul`, `tr`, `p`…) | **1 444** | sa présence suffit. Rien à cliquer. |
| geste (`button`, `a`, `input`, `select`, `label`) | 651 | peut se cliquer — reste à savoir si ça écrit |
| composant React (majuscule) | 65 | il faut l'ouvrir pour savoir |
| dont le nom tombe dans la famille des verbes d'exécution | **79** | à ne pas cliquer sans voie sûre |

**Deux ancres sur trois se prouvent donc par leur seule présence.** C'est la
voie sûre la plus large, et elle est gratuite.

## 2. La règle de la maison, écrite dans son propre code

« Ouvrir » et « écrire » sont deux gestes séparés presque partout. Le code le
dit lui-même, dans `DossierSchirm.jsx` :

> « Un clic ouvre la question ; seul « Ja » écrit »

et dans `AufgabePanel.jsx` :

> « Une commande qui DEMANDE quelque chose n'est jamais grisée par ce qu'elle
> demande : elle ouvre son champ, et c'est « Bestätigen » qui porte le refus. »

D'où la voie sûre standard, qui marche pour la grande majorité des panneaux :
**un geste d'ouverture neutre fait naître le panneau, et son bouton
d'exécution naît `disabled` parce que le formulaire est vide** — souvent avec
le motif du refus dans son `title`, ce qui se lit sans cliquer.

Les quatre catégories employées ci-dessous :

- **A — arrivée seule.** Le panneau est monté sans condition, ou dès la
  navigation. Il suffit d'arriver.
- **B — état incomplet.** Un état volontairement vide ou invalide fait naître
  l'ancre du panneau sans faire naître le bouton d'exécution, ou le rend
  `disabled`.
- **C — ouverture neutre.** Un geste qui n'écrit rien ouvre le panneau.
- **D — pas de voie sûre trouvée.** Le panneau ne naît qu'après une écriture.

## 3. Le modèle, et ses jumeaux

Le modèle est la ligne 41 de la porte 3 : pour prouver `assistent.befehl`, on
tape une phrase dont le verbe est au catalogue. Mesuré le 13.10 : l'ordre
« Prüfe den Monat » rend bien `assistent.befehl` — **mais complet**, donc avec
son bouton `assistent.befehl.ja` né et actif. La voie **sûre** est l'ordre
volontairement **incomplet** : `verfuegbarkeit-fragen` exige une `person`
(`braucht: ["person"]`), `auftragAusSatz` rend alors `auftrag: null`, et la
carte prend la branche `assistent.befehl.fehlt` — **ni l'aperçu ni le bouton
d'exécution ne naissent.**

Ce modèle a un **jumeau** dans la planification, et il est plus propre encore :
écrire une phrase incomplète dans `planung.satz-feld` puis lire l'ébauche par
`planung.satz-lesen` (lecture pure) fait naître `planung.satz-fehlt`, et
`planung.kasten-anlegen` **ne naît pas du tout** — la branche ternaire ne le
rend même pas.

Troisième jumeau, l'import : `import-vorschau` **ouvre l'écran avant de lire**
le classeur (le code le dit). Un fichier illisible fait naître
`import-vorschau.fehler` et laisse `import-vorschau.fuss.bestaetigen`
`disabled`, motif dans le `title`.

---

# 4. LES DEUX TABLES DE FAUX AMIS

C'est la partie la plus utile du relevé, et la plus dangereuse à ignorer : **le
nom d'une ancre ne dit pas ce qu'elle fait.**

## 4.1 Faux amis « écrivants » — le nom dit écrire, le geste n'écrit rien

Ces gestes sont **sûrs**, et ils sont souvent la clé de la voie sûre.

| ancre | ce que le gestionnaire fait vraiment |
|---|---|
| `ln-postfach.papier-anlegen` | `setNeuOffen(!neuOffen)` — pur basculement |
| `fg.vorschlag-bestaetigen` | `setBestForm({...})` — ouvre le formulaire |
| `kraftstoff.anfrage.annehmen` / `.ablehnen` | `setModus(...)` — ouvrent le formulaire |
| `planung.zwilling-starten` | `setSim(...)` — un `useState` local |
| `machbarkeit.pruefen` | `setLauf({...})` — simulation en mémoire |
| `akte.audit-probe-starten` | `setProbe(auditProbe({...}))` — calcul pur |
| les onze `nk.geste.*` | tous `setPanel({ geste })` — ouvrent le panneau |
| `assistent.befehl.nein` | `fadenSetzen(x.id, {stand:"nein"})` — l'état du fil seul |
| `datencenter.fiche.oeffnen`, `ln-postfach.oeffnen`, `akte.checkliste-oeffnen`, `akte.kontrolle-vorbereiten` | `phaseCOeffnen` / `details(...)` — une file en mémoire |
| `aufgabe-panel-zuweisen`, `-blockieren`, `-erledigen`, `-zurueckgeben` | ouvrent le champ (leur `braucht` est non nul) |
| `dokument.bearbeiten`, `ma.abweichung.oeffnen`, `dossier.geste` | basculements / ouvertures |
| `kundenmodus.unterschreiben` / `.korrektur` / `.papier` | `setSchritt(...)` — changent d'étape |

## 4.2 Faux amis « inoffensifs » — le nom paraît neutre, et ça ÉCRIT

**À ne jamais cliquer.** J'ai revérifié moi-même les quatre marquées ✔.

| ancre | ce qu'elle fait réellement |
|---|---|
| ✔ `datencenter.vorschlaege.suchen` (« Vorschläge suchen ») | `vorschlaegeErzeugen({weeks, von: akteur})` — **pose des Zeiger** dans le registre, et le toast compte ce qui a été posé (`r.gesetzt`) |
| ✔ `unterkunft.haeuser.karte.status` | c'est un **`<select>`** dont l'`onChange` fait `await unterkunftRepository.aendern(u.id, {status}, akteur)` — **il ne faut pas même le parcourir au clavier** |
| `unterkunft.haeuser.karte.km` (« km berechnen ») | `await unterkunftRepository.aendern(u.id, {entfernungKm}, akteur)` |
| `fg.analyse` (« Analyse aktualisieren ») | `analysieren()` — pose des « Adresse prüfen » nominatifs et **persistants**, notifiés à la Verwaltung |
| `stammdaten.kombinationen.hinzufuegen` | `schreibListe([...])` — écrit immédiatement |
| `wochenplan.material.hinzufuegen` (« + Material ») | `mutMat(...)` — pousse la position dans le plan |
| `ln-postfach.papier-datei` (`input type=file`) | l'`onChange` appelle `papierAnlegen(...)` |
| `datencenter.nachweis-paket.vorbereiten`, `akte.audit-paket-vorbereiten` | fabriquent le paquet **et le font descendre sur le disque** |
| ✔ **`aufgabe-panel-starten` et `aufgabe-panel-pruefen`** | voir juste en dessous — le pire des faux amis |

### Le pire : deux commandes sur six écrivent au clic

Dans `AufgabePanel`, six commandes sont rendues côte à côte, d'apparence
identique. Le code fait `const offenbar = !!b.braucht;` puis, au clic,
`if (offenbar) { setOffen(...); setEingabe(""); return; }`. Quand `braucht` est
nul, **on tombe directement dans `onBefehl(b, "")`** : pas de champ, pas de
confirmation, l'écriture.

Vérifié dans `src/modules/todo/aufgabe.js` :

```
{ id: "zuweisen",     anker: "aufgabe-panel-zuweisen",     braucht: "rolle" }
{ id: "starten",      anker: "aufgabe-panel-starten",      braucht: null }   ← écrit
{ id: "blockieren",   anker: "aufgabe-panel-blockieren",   braucht: "blockGrund" }
{ id: "erledigen",    anker: "aufgabe-panel-erledigen",    braucht: "nachweis" }
{ id: "zurueckgeben", anker: "aufgabe-panel-zurueckgeben", braucht: "nachbesserung" }
{ id: "pruefen",      anker: "aufgabe-panel-pruefen",      braucht: null }   ← écrit
```

Quatre ouvrent un champ, deux exécutent. Rien à l'écran ne les distingue.

## 4.3 Et une écriture SANS AUCUN CLIC

`KontrolleVorbereiten` porte un `useEffect` qui appelle la porte d'écriture
**au montage** : `Promise.resolve(onVorbereiten({...}, {..., nachfuehrung: true}))`.
Vérifié ; ses gardes de sortie précoce sont `darfSchreiben`, `onVorbereiten`,
`freigabeGelesen`, `entwurf`, **`vorbereitung.refus`**, l'existence du document
courant, et `u.art !== NACHFUEHRUNG.NACHZIEHEN`.

> **La garde qui tient à coup sûr est `vorbereitung.refus`.** Ouvrir la
> Kontrolle **sans jour visé** fait rendre `kontrolleVorbereiten` le refus
> `kein_tag`, et l'effet sort immédiatement. Ne jamais ouvrir ce panneau depuis
> une Schicht (`schicht-detail.phasec.kontrolle`, qui passe un `tag`) sur une
> AKTE qui porte déjà un Kontrollbogen.

---

# 5. Les voies sûres par module — l'essentiel

Le détail complet est dans le relevé ; voici ce qui sert à une passe.

| module | panneau · ancre propre | cat. | la voie |
|---|---|---|---|
| assistent | `assistent.befehl` | **B** | ordre **incomplet** (`verfuegbarkeit-fragen` sans personne) → `.fehlt`, pas de `.ja` |
| assistent | `assistent.auftraege` | **A** | menu SMART → « Lage » : la liste y est montée sans condition |
| assistent | `assistent.heute`, `.relais`, `.rueckmeldung`, `.zustimmung` | A/C | onglets et blocs nés de la seule lecture |
| datencenter | `datencenter.nachweis-paket` | **A+B** | arrivée seule ; ne rien choisir → `vorbereiten` grisé, motif « Zuerst einen Kasten wählen. » |
| datencenter | `datencenter.situationen`, `.dossiers`, `.fiche` | A/C | onglets `datencenter.blick.*` (purs) et `datencenter.fiche.oeffnen` (pur) |
| datencenter | `datencenter.vorschlag` | **A** | naît avec la ligne — **aucun clic n'est requis** pour que `.bestaetigen` / `.verwerfen` existent |
| audit | `nk.schirm`, `nk.kopf`, `nk.filter` | **A** | menu QUALITÄT → « Abweichungen & Maßnahmen » |
| audit | les douze `nk.panel.*` | **C+B** | `nk.geste.*` ouvre (pur), puis le formulaire vide rend `nk.panel.senden` grisé avec son motif |
| audit | `auditmappe.schirm`, `.anlegen`, `.zurueckziehen` | A+B | arrivée ; titre/motif vide → bouton grisé |
| audit | `ma.abweichung.panel`, `ma.nk-erklaerungen` | C+B / A+B | ouverture pure puis champs vides |
| ln | `ln-postfach` et ses sous-ancres, `lnw.schirm`, `lnd-schirm` | **A** | onglets du volet LN, tous montés sans condition |
| ln | `ln-postfach.prio-form`, `.zuordnen-form`, `lnw-bearbeiten` | C+B | ouvreurs purs, puis champs vides → `disabled` avec motif |
| ln | `lnw-bearbeiten.gesperrt` | **B** | un document dont `korrekturPlan` rend un refus : **aucun** bouton d'écriture ne naît |
| material | `mlv`, `mlv-neu` | A+B | arrivée ; article non choisi et quantité vide → grisé (« une quantité vide n'est pas un zéro ») |
| material | `mlv-gesperrt` | **B** | même écran en profil sans droit ou mois clos : la zone de saisie **disparaît** |
| projekte | `akte.schirm`, `checkliste.schirm`, `machbarkeit.*` | A/C | `phaseCOeffnen` (file en mémoire), `machbarkeit.pruefen` (simulation locale) |
| projekte | `kontrolle.schirm` | **C + précaution** | ouvrir **sans jour choisi** : le refus `kein_tag` neutralise l'écriture au montage *et* grise le bouton |
| einsatzsteuerung | `planung.panel`, `planung.satz` | A puis **B** | phrase incomplète → `planung.satz-fehlt`, `kasten-anlegen` absent |
| einsatzsteuerung | `schicht-detail` et ses sous-ancres | **A** | ouvrir le détail d'une case |
| einsatzsteuerung | `import-vorschau` | **B** | fichier illisible : l'écran s'ouvre avant de lire |
| smart | `dossier.bestaetigung` | C+B | `dossier.geste` (vide les champs), puis texte vide → `dossier.ja` grisé |
| zeitbefund | `ze-schirm`, `ze-ist-von`/`-bis` | A+B | arrivée ; **ne rien changer** → « Nichts geändert » |
| lohn, kraftstoff, statistik, unterkunft, verwaltung | voir le relevé | A+B surtout | arrivée, puis champ vide avec motif dans le `title` |

**Un cas remarquable à connaître** : `kraftstoff.anfrage.annehmen` et
`.ablehnen` sont `disabled` **tant que le justificatif n'a pas été ouvert**
(« Bitte zuerst den hochgeladenen Beleg öffnen »). L'écran se prouve donc tout
seul, grisé, sans rien toucher.

---

# 6. LES CAS D — PAS DE VOIE SÛRE TROUVÉE

**Ces ancres ne doivent pas être prouvées au navigateur dans cette campagne.**
Elles ne naissent qu'après une écriture. Qu'aucune fenêtre ne clique un bouton
d'exécution pour les faire apparaître.

| # | ancres | pourquoi |
|---|---|---|
| D1 | `verwaltung-urlaub-jahreswechsel-fehler`, `…-wieder` | ne naissent que quand l'écriture `urlaubJahrUebernehmen` **a été tentée et a échoué**. Un banc les prouve déjà par lecture de la source — **garder cette preuve-là.** |
| D2 | `assistent.befehl.bericht`, `.zurueck-vorschau`, `.zurueck`, `.zurueck-bericht` | `lauf` n'existe qu'après `befehlJa`. **Ce sont exactement les zones que le modèle ne couvre pas.** |
| D3 | `planung.vorschlag-*`, `planung.alternativen`, `planung.zuruecknehmen` | leur contenu vient de `vorschlagen(...)`, qui inscrit les propositions. L'ancre `planung.vorschlag` naît vide (C) ; **les filles restent en D.** |
| D4 | `auditmappe.zurueckgezogen`, `.wiederherstellen` | exigent une Mappe créée **puis** retirée : deux écritures |
| D5 | `auditmappe.umfang.stand`, `.kette`, `.baustelle`, `.glied`, `.luecken`, `.gleis*`, `.version`, `.wahl` | sans Mappe enregistrée l'écran rend `auditmappe.leer` |
| D6 | `kette.start`, `kette.stand` | `kette.id` n'existe qu'après `kettenRepository.vorbereiten` |
| D7 | `nk.dossier` et les onze `nk.panel.<geste>` autres que `erfassen` | **sur une base vide** l'écran rend `nk.leer`. Si la base de recette porte au moins un dossier visible, ils redeviennent C+B (§5). **À trancher sur la base réelle.** |
| D8 | `nk.refus` | né seulement quand une porte d'écriture a rendu un refus |
| D9 | `machbarkeit.varianten`, `.annehmen-<i>`, `.verwerfen-<i>` | les variantes viennent de `variante.speichern` |
| D10 | `dossier.quittung` | posée par `ja()`, après `onGeste(...)` |
| D11 | `dokument.unterschrieben`, `.abgelehnt`, `.neue-version`, `.unterschrift-speichern`, `dokument.pdf-ansicht.*` | exigent un document déjà libéré / envoyé / signé. Le reste de l'écran Dokument reste en A/C. |
| D12 | `kraftstoff.anfrage-in-arbeit` | né **pendant** qu'une écriture est en vol |
| D13 | `ln-postfach.uebergang`, `.nachpruefung`, `.entfallen`, `.ueberschneidung` | décrivent l'après d'un geste ; **peuvent** naître sur une base qui porte déjà ces états |
| D14 | `dokument.system-erzeugt`, `datencenter.dossiers.system` | exigent qu'une pièce ait été **engendrée** par le système |

**Quatre de ces cas (D7, D11, D13, et en partie D9) ne sont D que sur une base
vide.** Sur une base de recette qui porte déjà les états voulus, ils
redeviennent prouvables sans écrire. C'est la question à trancher avant les
passes : **ce qui manque n'est pas une voie, c'est une base.** Et la bonne
réponse, si la base ne les porte pas, est D1 : les prouver **par lecture de la
source**, au banc, comme le dépôt le fait déjà.

---

# 7. SIX PANNEAUX DONT LE BOUTON D'ÉCRITURE NAÎT ACTIF

Ici l'ancre du panneau se prouve, mais **le bouton d'exécution n'a aucune
garde** : il naît armé, à un clic de l'écriture. Prudence maximale au survol
comme au clavier.

1. **`nk.panel.korrektur` et `nk.panel.schliessen`** — vérifié : `PanelRahmen`
   déclare `kannSenden = true` **par défaut**, et ces deux panneaux l'appellent
   sans le passer. `nk.panel.senden` y naît actif, alors que les dix autres
   panneaux du même écran le grisent.
2. `checkliste.entwurf-speichern` et `checkliste.akte-anlegen` — aucun `disabled`.
3. `woerterbuch-annehmen` — aucun `disabled`, contrairement à `woerterbuch-ablehnen`.
4. `unterkunft.haeuser.neu.anlegen`, `unterkunft-entscheidung.kandidat-neu.anlegen`,
   `unterkunft.haeuser.aendern.speichern`, `.belegen.speichern`, `.zahlung.speichern`.
5. `fg.bestaetigen`.
6. `kunden.neu-anlegen` et `verwaltung.dokument-speichern` — leur refus vit dans
   le gestionnaire, donc **après** le clic.

# 8. La liste noire

Les ancres à ne cliquer sous aucun prétexte sont rassemblées par module dans le
relevé long. En tête, celles dont le nom ne prévient pas : **`fg.analyse`**,
**`datencenter.vorschlaege.suchen`**, **`unterkunft.haeuser.karte.km`** et
**`.status`**, **`wochenplan.material.hinzufuegen`**,
**`stammdaten.kombinationen.hinzufuegen`**, **`aufgabe-panel-starten`**,
**`aufgabe-panel-pruefen`**, **`ln-postfach.papier-datei`**,
**`datencenter.nachweis-paket.vorbereiten`**.

Et la famille des verbes, telle que la coordination l'a arrêtée, qui dispense
de juger au cas par cas : `ja`, `nein`, `ausfuehren`, `senden`, `speichern`,
`anlegen`, `loeschen`, `bestaetigen`, `abrechnen`, `melden`, `freigeben`,
`buchen`, `absenden`, `starten`, `uebertragen`, `zuordnen`, `erfassen`,
`abschliessen`. Le recensement du §1 trouve **79 ancres** dont le nom tombe
dans cette famille — mais la table 4.1 rappelle que le nom se trompe dans les
deux sens, et la 4.2 que neuf écritures n'y tombent pas du tout.
