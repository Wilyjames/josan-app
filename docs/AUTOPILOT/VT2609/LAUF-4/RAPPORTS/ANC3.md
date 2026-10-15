# LAUF 4 · ANC3 — LES POSES, CHACUNE AVEC LA CITATION QUI LA CONSOMME

MODÈLE EXIGÉ : claude-opus-5

Forme K16 (décision ④ du 14.10) : `data-anker` littéral et STABLE, l'identité à côté
(`data-id={…}`), jamais cuite dans le nom. **Aucune ancre neuve ne porte un nom que rien
ne cite** : chaque ligne ci-dessous nomme le nom de lecteur consommé, son compte de
citations et les lots qui le lisent.

Une racine d'écran se pose au nom de l'ÉCRAN (`data-anker="fzkosten"` pour le lecteur
`hoch474-fzkosten`), comme `BilanzSchirm.jsx:39` et les 16 écrans P5 le font déjà.

## `src/modules/fuhrpark/components/FuhrparkBereich.jsx` — 8 endroits, 39 noms, 275 citations

| ancre posée | cit. | lots | où, et pourquoi là |
|---|---|---|---|
| `fuhrpark-kfzkosten-erfassen` | 46 | K7, KONTROLLE, V3 | le formulaire de saisie d'un coût et le bouton « ＋ Kfz-Kosten » qui l'ouvre. Les deux s'excluent (`{form && …}` / `{!form && …}`) : le document n'en porte **jamais deux à la fois**. Le geste consommé est `fuhrparkRepository.kfzKostenSpeichern` (`ANCRES-PAR-VUE`, vue `fzkosten`) — c'est la SAISIE, pas la ligne. |
| `fuhrpark-zuordnen-sofort` | 15 | KONTROLLE, V3 | le bloc « Aktueller Fahrer (sofort) » de `ZuordnungKarte`, avec `data-id={f.id}` : une carte par véhicule. |
| `fuhrpark-fahrten` | 14 | K7, V3 | la ligne d'un trajet (`<tr>` de `FahrtenTab`), `data-id={fa.id}`. |
| `fuhrpark-panne-leitung` | 12 | K7, KONTROLLE, V3 | le bouton « Rechnung an die Leitung senden », `data-id={e.id}`. |
| `fuhrpark-zuordnen-periode` | 12 | K7, KONTROLLE, V3 | la carte d'attribution d'un véhicule (plaque, conducteur, période), `data-id={f.id}`. L'historique a son propre nom ci-dessous. |
| `fuhrpark-ereignis-anlegen` | 11 | K7, KONTROLLE, V3 | le formulaire de création d'un évènement. |
| `fuhrpark-fuehrerschein-datenbank` | 11 | K7, KONTROLLE | la ligne d'un permis (`<tr>`), `data-id={m.id}` — échéance et état s'y lisent. |
| `fuhrpark-protokoll-unterschreiben` | 11 | KONTROLLE, V3 | le bouton « Protokoll unterschreiben », posé **aux deux endroits** où il est rendu (`ProtokollTab`, `ZuordnungTab`) : deux vues qui ne sont jamais à l'écran en même temps. `data-id={f.id}`. |
| `fuhrpark-postfach-oeffnen` | 10 | K7, V3 | la carte d'une pièce du Fahrzeugpostfach, `data-id={d.id}`. |
| `fuhrpark-anfrage-beantworten` | 9 | KONTROLLE, V3 | le bouton « Beantworten » d'une Fahrzeug-Anfrage, `data-id={a.id}`. |
| `fuhrpark-versicherung-anlegen` | 9 | KONTROLLE, V3 | le formulaire d'une Versicherung (numéro, Von, Bis, Beitrag). |
| `fuhrpark-fahrzeug-anlegen` | 8 | KONTROLLE, V3 | le bouton « ＋ Fahrzeug hinzufügen » ET `FahrzeugFormular`, qui s'excluent (`{!form && …}`) : un seul dans le document à tout instant. |
| `fuhrpark-fahrzeug-loeschen` | 8 | KONTROLLE, V3 | le bouton « 🗑 Löschen » de la carte, `data-id={f.id}` — son voisin « Bearbeiten » était déjà ancré, lui non. |
| `fuhrpark-kfzkosten-loeschen` | 8 | K7, KONTROLLE | le 🗑 d'une position de coût. **REPRISE** : ce bouton portait `fuhrpark.fuhrpark.kfz-kosten-loeschen`, un nom que ni le Drehbuch (`drehbuch/`, 0 occurrence) ni `src/` ne citent — une ancre que rien ne consomme. Elle prend le nom qui est lu, et gagne `data-id={p.id}`. |
| `fuhrpark-periode-bearbeiten` | 8 | K7, KONTROLLE | la ligne d'historique d'une période (`.fp-hist-z`), `data-id={z.id}`. |
| `fuhrpark-panne-schaetzen` | 7 | K7, V3 | le bouton « Kosten schätzen », `data-id={e.id}`. |
| `fuhrpark-periode-loeschen` | 7 | KONTROLLE | le « 🗑 löschen » d'une période, `data-id={z.id}`. |
| `fuhrpark-postfach-hochladen` | 7 | KONTROLLE | le bouton « Dokument hochladen », `data-id={f.id}`. |
| `fuhrpark-postfach-loeschen` | 7 | KONTROLLE | le 🗑 d'une pièce, `data-id={d.id}`. |
| `fuhrpark-verbrauch-einstellungen` | 7 | KONTROLLE | le bloc `.fp-einst` : les deux champs l/100 km ET leur « Verbrauch speichern », ensemble comme la fiche les nomme. |
| `fuhrpark-versicherung-loeschen` | 7 | KONTROLLE | le 🗑 d'une ligne d'assurance, `data-id={v.id}`. |
| `fuhrpark-panne-erledigt` | 6 | K7, V3 | la carte d'un évènement, où l'état (gemeldet / geschaetzt / erledigt / an_leitung) se lit, `data-id={e.id}`. |
| `fuhrpark-tuev-waechter` | 3 | V3 | la cellule « Erinnerung » du tableau des TÜV — la CLOCHE elle-même, que les deux sections ancrées ne nommaient pas. `data-id={f.id}`. |
| `fuhrpark-adac-postfach` | 2 | V3 | le bouton « 📮 ADAC-Ausweis hochladen », `data-id={f.id}`. |
| `fuhrpark-welches-fahrzeug` | 2 | V3 | la section « WELCHES FAHRZEUG » (la recommandation), que ses deux voisines ancrées encadraient sans la nommer. |
| `fuhrpark-adac-bearbeiten` | 1 | V3 | le « ✎ Bearbeiten » de l'ADAC, `data-id={f.id}`. |
| `fuhrpark-protokoll-papier-hochladen` | 1 | V3 | le dépôt du protocole papier, aux DEUX endroits où il est rendu. `data-id={f.id}`. |
| `fuhrpark-qr-drucken` | 1 | V3 | le « 🖨 Fahrzeug-QR », aux DEUX endroits où il est rendu. `data-id={f.id}`. |

### Les 11 racines d'écran du Fuhrpark

Noms de lecteur `hoch474-fz*` (V3), 4 + 4 + 4 + 4 + 3 + 1 + 1 + 1 + 1 + 1 + 1 = 25 citations.

| ancre posée | lecteur | où |
|---|---|---|
| `fzliste` | `hoch474-fzliste` | `FahrzeuglisteTab`, sur sa racine `.kf-lt` |
| `fzwartung` | `hoch474-fzwartung` | `WartungTab`, sur sa racine `.kf-lt` |
| `fzereignis` | `hoch474-fzereignis` | `EreignisseTab`, sur sa racine `<section className="sec">` |
| `fzfahrten` | `hoch474-fzfahrten` | `FahrtenTab`, sur sa racine `.kf-lt` |
| `fzkosten` | `hoch474-fzkosten` | `KfzKostenTab`, sur sa racine `<section className="sec">` |
| `fzversicherung` | `hoch474-fzversicherung` | `VersicherungTab`, sur sa racine `<section className="sec">` |
| `fzzuord` | `hoch474-fzzuord` | **au dispatch** (voir ci-dessous) |
| `fzprotokoll` | `hoch474-fzprotokoll` | au dispatch |
| `fzpostfach` | `hoch474-fzpostfach` | au dispatch |
| `fzadac` | `hoch474-fzadac` | au dispatch |
| `fzfuehrerschein` | `hoch474-fzfuehrerschein` | au dispatch |

**Pourquoi cinq racines se posent au dispatch et non dans leur onglet.** Quatre de ces
onglets (`ZuordnungTab`, `ProtokollTab`, `PostfachTab`, `AdacTab`) rendent un FRAGMENT
`<>` : il n'y a pas d'élément de document à nommer. Le cinquième, `fzfuehrerschein`, rend
`FuehrerscheinPanel` — que `ZuordnungTab` rend AUSSI : l'ancre y serait en double dès
qu'on regarde `fzzuord`, et une prise en double ne désigne plus rien. Le `switch` du
dispatch est le seul endroit qui sache quel écran est à l'écran. L'enveloppe porte
`style={SCHIRM_WURZEL}` = `display:contents`, une forme que la maison connaît déjà
(`.jt-tor`, `styles.js:20207`) : elle ne produit AUCUNE boîte, donc le document gagne un
nom et la mise en page ne bouge pas.

### Les bancs, au code de sortie nu

```
npx eslint src/modules/fuhrpark/components/FuhrparkBereich.jsx   EXIT=0
npx vitest run src/modules/fuhrpark                              EXIT=0   51 fichiers, 595 essais
```

Et les six bancs qui lisent le TEXTE de ce fichier (une ancre glissée au mauvais endroit
y casse une digue de forme — leçon de la fenêtre « Ancres d'app », `TABLEAU/ANCRES.md`) :

```
npx vitest run agenten-responsive-browser-defauts · agenten-11-09-rezepte-dokumentation
  · agenten-rollen-schreibrechte-ohne-schirm · n406-lecture-seule-nest-pas-cecite
  · wortlaut-442-scroll-ueberall · n416-die-datei-die-nicht-warten-kann
                                                                 EXIT=0   167 essais
```

## `src/modules/chat/components/MaChatSchichten.jsx` — 1 endroit, 2 noms, 120 citations

| ancre posée | cit. | lots | où, et pourquoi là |
|---|---|---|---|
| `mitarbeiter-chat-schicht` | 93 | K7, KONTROLLE, V3 | la racine du FIL (`.chatwrap` de la conversation) quand l'art est `gruppe` ou `direkt`, avec `data-id={aktiv.konvId}`. Gestes consommés : `chat-gruppe`, `chat-antwort`, `chat-privat`, `chat-bearbeiten`, et le passage `chatRepository.alsGelesen` (`ANCRES-PAR-VUE`, vue `ma:chat`). |
| `mitarbeiter-chat-dispo` | 27 | K7, V3 | la MÊME racine quand l'art est `abteilung` — le fil de la Dispo est une autre lecture du Drehbuch (`einsatzleiter-msgs-envoyer`, `team-mitteilung`, `chat-lesen`), donc un autre nom. |

**Pourquoi un ternaire et non deux ancres.** Les bulles portaient déjà
`data-anker={"ma-chat.nachricht." + m.id}` : une ancre CUITE, que le schéma K16 écarte et
que **rien ne cite** (0 occurrence dans `drehbuch/`, 0 ailleurs dans `src/`). L'extraction
dit que la forme cuite « n'est pas à défaire dans cette fenêtre » : elle reste donc où elle
est, intacte. Ce qui manquait est le nom du FIL. Un fil est de l'un des deux arts, jamais
des deux : deux littéraux dans l'expression — la forme de `TutorialStart.jsx`, jamais une
concaténation — et l'identité à côté en `data-id`.

## `src/modules/chat/components/DispoChatFaeden.jsx` — 1 endroit, 2 noms, 21 citations

| ancre posée | cit. | lots | où |
|---|---|---|---|
| `msgs` | 20 (KONTROLLE) + 1 (V3, `hoch474-msgs`) | KONTROLLE, V3 | la racine de l'écran, `<section className="sec chatwrap dispo-chat">`. Les deux lecteurs demandent la MÊME valeur (le nom de la vue, comme `BilanzSchirm.jsx:39`), donc une seule pose. Elle se répète aux DEUX retours du composant (la liste des fils et `DispoFaden`), qui ne sont jamais rendus en même temps : le document n'en porte qu'une. |

## `src/modules/antraege/components/MaSonstigeAntraege.jsx` — 1 endroit, 2 noms, 104 citations

| ancre posée | cit. | lots | où |
|---|---|---|---|
| `mitarbeiter-checkin` | 94 | K7, KONTROLLE, V3 | la carte d'une Schicht de la semaine, `data-id={s.ref}` : elle porte l'heure prévue, le bouton « 📍 Ich bin vor Ort » et, après le pointage, la ligne « Vor Ort gemeldet » avec son heure. Le bouton et la ligne s'excluent — c'est la carte qui les tient ensemble, comme la fiche le demande. |
| `mitarbeiter-tausch-antwort` | 10 | KONTROLLE, V3 | la carte d'une demande de Tausch d'un collègue, `data-id={a.id}`, avec ses deux réponses opposées. |

## `src/modules/fahrgemeinschaft/components/FgProbleme.jsx` — 1 endroit, 3 noms, 80 citations

Ce fichier ne portait **aucune** ancre.

| ancre posée | cit. | lots | où |
|---|---|---|---|
| `einsatzleiter-fg-fahrer-fehlt` | 61 | K7, KONTROLLE, V3 | la ligne d'un problème ouvert (`.drow`, `data-id={p.id}`) ET l'état vide `.empty.fg-empty`. La fiche nomme les deux ; ils s'excluent (`{offen.map…}` / `{!offen.length && …}`), donc un seul porte le nom à tout instant — l'état vide sans `data-id`, la ligne avec. |
| `fg-problem-klaeren` | 11 | KONTROLLE, V3 | le bouton « ✓ klären », `data-id={p.id}`. |
| `fg-problem-wieder-oeffnen` | 8 | KONTROLLE, V3 | le bouton « ↺ wieder öffnen » d'un cas classé, `data-id={p.id}`. |

### Les bancs, au code de sortie nu

```
npx eslint (les 4 fichiers)                                             EXIT=0
TZ=Europe/Berlin npx vitest run src/modules/chat src/modules/antraege
  src/modules/fahrgemeinschaft                     EXIT=0  102 fichiers, 1 262 essais
```

Et les bancs hors module qui lisent le TEXTE de ces quatre fichiers :

```
h3-telefon-474-reste · agenten-fix-a9-ronde8-dunkle-tinten-und-breite
  · n303-die-geliehene-ansicht · agenten-bauD-glocke-brett-chat-fragen
  · agenten-szenario-s28-mitarbeiter-ohne-akte · szenario.13-mitarbeiter-untereinander
  · n145-eine-zusage-nennt-ihre-tat · n124-keine-systemfenster       EXIT=0
TZ=Europe/Berlin npx vitest run src/__tests__/lauf4/banc-spielen.test.js
                                                                     EXIT=0  64 essais
```

⚠ `banc-spielen.test.js` EXIGE `TZ=Europe/Berlin` (il refuse un décalage de 0 min) :
sans la variable il sort 1 sans rien jouer. Ce n'est pas un rouge de pose.

## `src/modules/ln/components/LnManagementView.jsx` — 2 endroits, 18 noms, 141 citations

| ancre posée | cit. | lots | où |
|---|---|---|---|
| `lnb-ln-anfordern` | 11 | KONTROLLE, V3 | le bouton « Erneut erinnern / LN anfordern », posé aux DEUX panneaux de box où il est rendu (« aucun LN déposé » et « proposition de période ») — ils s'excluent sur `boxHatUpload(box)`. `data-id={box.key}`. |
| `lnb-box-akzeptieren` | 10 | KONTROLLE, V3 | « ✓ Vorschlag akzeptieren », `data-id={box.key}`. |
| `lnb-klaerung-reponse-cloture` | 10 | KONTROLLE, V3 | la rangée « Finale Entscheidung … » + « Abschließen », ET le bouton « ↩ Korrigieren » qui rouvre la décision. Pour un même fil `k`, un seul des deux est rendu (`beantwortet` / `abgeschlossen`), donc `data-id={k.id}` suffit à les distinguer. |
| `lnb-ablehnen` | 8 | KONTROLLE | le bouton « ✕ Ablehnen » de la carte de prüfung, `data-id={e.key}`. |
| `lnb-akzeptanz-zurueck` | 8 | KONTROLLE | « ↩ Entscheidung zurücknehmen », `data-id={e.key}`. |
| `lnb-box-manuell` | 8 | KONTROLLE, V3 | « 🗓 Manuell zuordnen », `data-id={box.key}`. |
| `lnb-box-zuordnung-aufheben` | 8 | KONTROLLE | « ↩ Zeitraum-Zuordnung aufheben », `data-id={box.key}`. |
| `lnb-klaerung-fragen` | 8 | KONTROLLE, V3 | « ❓ Einsatzleitung fragen », `data-id={e.key}`. |
| `lnb-ln-hochladen` | 8 | KONTROLLE, V3 | « 🗂 LN selbst hochladen », aux DEUX panneaux, `data-id={box.key}`. |
| `lnb-als-erhalten` | 7 | KONTROLLE | « 📱 per WhatsApp erhalten ✓ », `data-id={e.key}`. |
| `lnb-box-neu-zuordnen` | 7 | KONTROLLE | « ↔ Neu zuordnen » de la carte de prüfung (le panneau « Verschieben » qu'il ouvre est à la l.685, comme la fiche le dit), `data-id={e.key}`. |
| `lnb-zeitraum-multi` | 7 | KONTROLLE | « 🗓 Zeitraum auf alle Baustellen », `data-id={box.key}`. |
| `lnb-sakra-anschreiben` | 5 | KONTROLLE | « 📨 Team anschreiben / Sakra anschreiben » de la carte de prüfung, `data-id={e.key}`. |
| `ln` (racine) | 4 | V3 (`hoch474-ln`) | la racine de l'écran, `<div className="ln-mgmt">`. |
| `lnb-ouvrir-avant-decider` | 1 | V3 | le bouton d'ouverture d'un Nachweis — l'app connaissait la règle (« zuerst öffnen », dans l'infobulle du bouton voisin ancré) sans nommer le geste qui la satisfait. `data-id={d.fileId || e.key}`. |
| `lnb-sakra-qualitaet` | 1 | V3 | la ligne d'un Sakra dans « SAKRA-QUALITÄT — ABLEHNQUOTE », où le taux se lit. `data-id={s.name}`. |
| `teamleiter-sakra-kanal` / `lnb-sakra-kanal` | 18 + 12 | K7, KONTROLLE, V3 | **le même fil, sous le nom du rôle qui le regarde.** Un élément ne porte qu'un `data-anker`, et le Drehbuch donne deux noms à ce fil selon son lecteur ; c'est donc le rôle qui tranche : `drole === "teamleiter"` → `teamleiter-sakra-kanal`, sinon `lnb-sakra-kanal`. Deux littéraux dans l'expression (forme de `TutorialStart.jsx`), jamais une concaténation. L'enveloppe est en `display:contents` (`FIL_WURZEL`) : aucune boîte produite. |

### ⚠ Ce qui reste à trancher sur cet endroit

Les deux fiches du Sakra-Kanal nomment aussi « la ligne d'un message », « son état lu /
non lu » et « l'annonce épinglée ». Ces éléments ne sont PAS rendus par
`LnManagementView.jsx` : ils le sont par `src/modules/ln/components/SakraKanal.jsx`, un
fichier qu'AUCUN des trois paquets ne porte (il n'apparaît ni dans ANC1, ni dans ANC2, ni
dans ANC3 au §④). Je n'y écris donc pas. Depuis la racine du fil que je pose, le lecteur
atteint les lignes en descendant ; nommer la ligne elle-même demande une attribution.
**Question portée dans `TABLEAU/ANC3.md`.**

### Les bancs, au code de sortie nu

```
npx eslint src/modules/ln/components/LnManagementView.jsx            EXIT=0
TZ=Europe/Berlin npx vitest run src/modules/ln     EXIT=0  62 fichiers, 985 essais
```

Les 10 bancs hors module qui lisent le TEXTE de ce fichier (dont
`lauf4/deckung-rot-pforten` et les deux `zeitbefund` qui comptent ses portes) :

```
TZ=Europe/Berlin npx vitest run i2-das-kabel-in-app-jsx-e3-f1-w7
  · lauf4/deckung-rot-pforten · wortlaut-270-revue-entscheidungen
  · n286-der-dritte-schirm · wortlaut-516-ln-aus-echten-daten
  · agenten-responsive-planung · n337-das-woerterbuch
  · c5-die-kette-der-integration · z4-alte-federn · z311-die-tuer-sagt-wo
                                                   EXIT=0  196 essais
```

## UN BANC ROUGE A CORRIGÉ MA FORME DE POSE — et il avait raison deux fois

À la pose de `VerwaltungBereich.jsx`, **deux digues de la maison sont passées au rouge**.
Aucun chiffre n'a été remonté : c'est la POSE qui a changé.

### ① `n467-die-lohnschirme-trugen-keine-anker` ④ — « aucune ancre en double »

```
AssertionError: expected [ 'verwaltung-radare-dokumente', …(2) ] to deeply equal []
```

Le banc lit le SOURCE des écrans de la paie et de la Verwaltung et compte chaque
`data-anker` littéral : **deux porteurs du même nom, et ce que la recette lit dépend de
l'ordre du rendu.** Je posais le même nom à deux endroits chaque fois qu'une fiche nommait
deux choses (le bouton ET le formulaire, la ligne ET l'état vide), en me fiant à ce qu'ils
s'excluent au rendu. **Le banc ne peut pas le savoir, et il a raison de ne pas le
supposer** : rien dans le source ne garantit l'exclusion, et un remaniement la défait sans
bruit. Un `.map()` ne compte que pour UNE occurrence : N lignes à l'écran, un seul nom dans
le source, chacune désignée par son `data-id` — c'est exactement le schéma K16.

**Un nom, un porteur.** Les douze doubles que j'avais posés sont devenus simples :

| nom | ce que je posais | ce qui est posé |
|---|---|---|
| `verwaltung-radare-dokumente` | les deux `<section>` de radar | la grille `.vw-grid2` qui tient les DEUX, comme la fiche le dit (« le radar X **et** le radar Y ») |
| `verwaltung-funktionen` | le bouton + le panneau | une enveloppe `.jt-tor` autour des deux |
| `verwaltung-kosten-erfassen` | le bouton + le formulaire | le FORMULAIRE seul : c'est lui que la fiche décrit (Bezeichnung, Betrag, Datum, Verteilung) |
| `fuhrpark-fahrzeug-anlegen` | le bouton + le formulaire | le formulaire : la fiche énumère ses champs, « tous nus » |
| `fuhrpark-kfzkosten-erfassen` | le bouton + le formulaire | le formulaire : le geste consommé est `kfzKostenSpeichern`, la saisie |
| `fuhrpark-protokoll-unterschreiben` | les deux onglets | l.1237, celui que la fiche nomme en premier (« le même couple est rendu une seconde fois ») |
| `fuhrpark-protokoll-papier-hochladen` | les deux onglets | l.1238, idem |
| `fuhrpark-qr-drucken` | les deux onglets | l.1241, idem |
| `lnb-ln-anfordern` | les deux panneaux de box | le premier, celui que la fiche nomme (« rendu une seconde fois l.887 ») |
| `lnb-ln-hochladen` | les deux panneaux de box | le premier, idem |
| `lnb-klaerung-reponse-cloture` | le champ + « Korrigieren » | le champ « Finale Entscheidung … », nommé en premier par la fiche |
| `einsatzleiter-fg-fahrer-fehlt` | la ligne + l'état vide | la LIGNE. L'état vide se lit par l'ABSENCE de la ligne — c'est la même information, et elle ne coûte pas un second porteur |
| `msgs` | les deux retours du composant | une enveloppe `.jt-tor` AU-DESSUS des deux états (la liste des fils, le fil ouvert) : l'ancre est là dans les deux cas, écrite une seule fois |

### ② `agenten-format-baustellen-chat` — « aucun style en ligne dans la liste »

```
AssertionError: aucun style en ligne dans la liste:
  expected '<div data-anker="msgs" style="display…' not to contain 'style="'
```

Mes quatorze enveloppes portaient `style={{ display: "contents" }}`. La maison nomme ses
graphies en CSS, jamais dans le JSX — et elle a **déjà** la classe qu'il fallait :
`.jt-tor{display:contents}` (`styles.js:20207`), employée pour exactement cela, avec une
ancre, à `App.jsx:6174` :

```jsx
<div className="jt-tor" data-anker="josan-tiroir.tor">
```

Les quatorze enveloppes portent donc `className="jt-tor"`. **Aucune ligne de CSS n'a été
ajoutée** : la classe existait, et `src/styles.js` n'appartient à aucun paquet — je n'y
écris pas.

### Les deux bancs, après correction

```
TZ=Europe/Berlin npx vitest run n467-die-lohnschirme-trugen-keine-anker
  · src/modules/{chat,verwaltung,ln,fuhrpark,fahrgemeinschaft,antraege}
                                        EXIT=0   291 fichiers, 3 792 essais
```

## `src/modules/verwaltung/components/VerwaltungBereich.jsx` — 3 endroits, 17 noms, 130 citations

| ancre posée | cit. | lots | où |
|---|---|---|---|
| `verwaltung-schulung-anlegen` | 31 | K7, KONTROLLE, V3 | la ligne d'une Schulung (intitulé, dates, participant, statut), `data-id={s.id}`. **REPRISE** : cette ligne portait `verwaltung.schulung`, déjà au schéma K16 (`data-id` à côté) mais sous un nom que **rien ne cite** (0 occurrence dans `drehbuch/`, et les quatre autres fichiers où la chaîne apparaît sont des accès JS `verwaltung.schulungen`, pas des ancres). Elle prend le nom qui est lu. |
| `verwaltung-radare-dokumente` | 27 | K7, KONTROLLE, V3 | la grille `.vw-grid2` qui tient LES DEUX radars (« nicht planbar » et « läuft demnächst ab ») : la fiche les nomme ensemble, et chaque ligne de personne se lit en descendant. |
| `urlaubverw` (racine) | 13 (KONTROLLE) + 4 (V3, `hoch474-urlaubverw`) | KONTROLLE, V3 | au dispatch. |
| `verwaltung-funktionen` | 10 | KONTROLLE, V3 | l'enveloppe `.jt-tor` qui tient la ligne des Funktionen de l'Unterlagenkasten, son « ✎ bearbeiten » et le panneau avec son « Speichern » — la fiche nomme le bouton ET le Speichern. Le formulaire de TYPE avait déjà son ancre par fonction ; celui du KASTEN n'en avait aucune. |
| `verwaltung-kosten-erfassen` | 10 | KONTROLLE, V3 | le formulaire d'une Kostenposition (Bezeichnung, Betrag, Datum, Verteilung) et son « Speichern ». |
| `verwaltung-medizinisch-oeffnen` | 8 | KONTROLLE, V3 | le bouton « 🔓 Öffnen (protokolliert) », `data-id={d.id}`. |
| `verwaltung-psa-bestellung-anlegen` | 7 | KONTROLLE, V3 | le bouton « ＋ Bestellung » de PSA & Kleidung — toute la section était nue. |
| `dokumente` (racine) | 4 | V3 | au dispatch. |
| `medizinisch` (racine) | 4 | V3 | au dispatch. |
| `hoch474-schulungen` | 5 | K7, V3 | l'état vide de la liste des Schulungen. **Ce nom-là n'est PAS une racine d'écran** (la fiche ne dit pas « l'élément racine » mais « l'état vide … de la liste ») : il se pose donc tel qu'il est cité, préfixe compris, et non raccourci en `schulungen`. |
| `verwaltung-medizinisch-hochladen` | 2 | V3 | le bouton « ＋ Hochladen » des Unterlagen médicales. |
| `bestaetigungen` (racine) | 1 | V3 | au dispatch. |
| `kosten` (racine) | 1 | V3 | au dispatch. |
| `psakleidung` (racine) | 1 | V3 | au dispatch. |
| `master-personalakte-trennen` | 1 | V3 | la carte d'une pièce médicale, où se lit l'état après une séparation de Personalakte (« nicht mehr vorhanden » à côté du nom), `data-id={d.id}`. ⚠ **L'un des deux noms à DEUX VERDICTS** du § « À trancher d'abord » de l'extraction : KONTROLLE le dit `ohne-schirm` (7 cit.), V3 `ancre-a-poser` (1 cit.). Je pose pour la citation V3, qui a bien un écran — une pose ne tranche pas le verdict KONTROLLE, et ne lui nuit pas : le retrait des « sans écran » se fait PAR CITATION (décision ③ du 14.10), dans le lot `kontrolle`, chez K4. |

**Les six racines au dispatch, et pourquoi pas dans chaque onglet.** Quatre des six
onglets ont pour racine un `<section className="sec">`, la balise la plus banale du fichier
(35 occurrences) : une pose là-bas serait illisible et se déplacerait au premier
remaniement. Et `bestaetigungen` rend `BestaetigungenTab`, un fichier du paquet d'ANC1, où
je n'écris pas. Le `switch` est le seul endroit qui sache quel écran est à l'écran.

### ⚠ Un nom de mon paquet que je ne peux pas poser

`chefin-bestaetigung-stellvertretend` (1 cit., V3) — « la réponse *stellvertretend* (à la
place d'un autre) dans les Bestätigungen ». L'extraction range ce nom sous
`VerwaltungBereich.jsx` parce que l'écran s'y résout, mais l'élément est rendu par
`src/modules/verwaltung/components/BestaetigungenTab.jsx` — **le paquet d'ANC1**, où ANC1
pose justement `verwaltung-bestaetigungen` (94 cit.) sur « la ligne *wer hat für wen
bestätigt* : personne, nombre de Schichten, source, **procuration** », c'est-à-dire sur la
même rangée. Je n'écris pas dans son fichier. Recommandation : qu'ANC1 porte ce nom-là en
même temps que le sien, sur la procuration de cette rangée. Porté dans `TABLEAU/ANC3.md`.

### Les bancs, au code de sortie nu

```
npx eslint src/modules/verwaltung/components/VerwaltungBereich.jsx       EXIT=0
TZ=Europe/Berlin npx vitest run src/modules/verwaltung  EXIT=0  75 fichiers, 946 essais
```

Les 23 bancs hors module qui lisent le TEXTE de ce fichier, joués avec leurs modules
entiers (`bestaetigung`, `einsatzsteuerung`, `ketten`, `koordination`, `lohn`,
`pflichten`, `statistik`, `abwesenheit`, `material`, `notifications`, `datencenter`,
`zeitbefund`, `phasec`) :

```
TZ=Europe/Berlin npx vitest run (les 9 bancs + les 13 modules)
                                        EXIT=0   573 fichiers, 7 402 essais
```

## Les douze derniers fichiers — 12 endroits, 38 noms

| fichier | ancre posée | cit. | lots | où |
|---|---|---|---|---|
| `anschlaege/MaAnschlaege.jsx` | `mitarbeiter-schwarzes-brett` | 32 | K7, KONTROLLE, V3 | la carte d'un Anschlag (`.ma-an-item`, `data-id={a.id}`) : son titre, son texte, son état de lecture et son « gelesen & verstanden » sont dedans. Fichier sans aucune ancre avant. |
| `fahrgemeinschaft/FgNichtOptimiert.jsx` | `fg-nicht-optimiert` | 5 | K7, V3 | la section. Les quatre listes (conflit Kraftstoff, zusammenlegen?, fährt leer, doppelt) ont chacune leur `.map()` : porter le nom sur la ligne l'écrirait quatre fois (banc n°467 ④). Les lignes se visent par `[data-anker="fg-nicht-optimiert"] .drow`, leur jeton d'état dit laquelle. Fichier sans aucune ancre avant. |
| `datencenter/DatencenterView.jsx` | `datencenter` (racine) | 14 + 4 | KONTROLLE, V3 | `.kf-lt`. `datencenter` et `hoch474-datencenter` veulent la même valeur : une pose. |
| `dokumentation/DokumentationBereich.jsx` | `dokumentation` (racine) | 37 + 1 | KONTROLLE, V3 | enveloppe `.jt-tor` autour du `<Sec>` rendu — PAS dans `Sec`, qui sert aussi la seconde section du fichier. |
| `datencenter/DokumentPruefDialog.jsx` | `verwaltung-datencenter-anfordern` | 7 | KONTROLLE | le bouton « 📨 Dokument anfordern », seul bouton nu d'un dialogue dont les quatre autres commandes sont ancrées. Il portait un `data-testid` CUIT (`"pruef-anfordern-" + dok.id`) : il reste, l'ancre stable s'ajoute à côté avec `data-id`. |
| `material/MaterialVorschlaege.jsx` | `material-vorschlaege-radar` | 14 | KONTROLLE, V3 | la rangée des trois commandes d'un Vorschlag (Übernehmen / Ablehnen / Ablehnen & korrigieren), `data-id={v.key}` : la fiche nomme les trois, un seul porteur les tient. |
| `durchfuehrung/DurchfuehrungBoard.jsx` | `einsatzleiter-durch-klaerung-lohn` | 15 | K7, KONTROLLE, V3 | la carte d'une Klärung du Lohnbüro, `data-id={f.id}`. |
| | `einsatzleiter-durch-klaerung-ln` | 12 | K7, KONTROLLE, V3 | la carte d'une Klärung du LN-Managements, `data-id={k.id}`. |
| | `einsatzleiter-durch-zuruecknehmen` + `chefin-durchfuehrung` | 2 + 1 | V3 | **trois noms, un bouton, deux places.** Le bouton porte DÉJÀ `df.zuruecknehmen`, que le Drehbuch cite et que le Tutorial du Teamleiter vise : on ne la renomme pas. Le plus cité des deux noms neufs prend l'enveloppe `.jt-tor` en `data-anker` ; le second prend le `data-testid` du bouton, que `code-anker.mjs` relève aussi comme ancre du code. |
| `abwesenheit/AbwesenheitenView.jsx` | `einsatzleiter-freigabe-decider` | 14 | KONTROLLE, V3 | la feuille `.fgrid` qui tient LES DEUX décisions (Freigeben / Ablehnen) ET leur champ de motif, `data-id={f.antragId}` : la fiche nomme les trois. |
| | `einsatzleiter-freigabe-zuruecknehmen` + `chefin-einsatzfreigabe-zurueck` | 8 + 2 | KONTROLLE, V3 | « MÊME POSE » dit la fiche : le plus cité en `data-anker`, le second en `data-testid`, sur le même bouton. |
| | `abwesenheiten` (racine) | 1 | V3 | `.kf-lt.stk`. Fichier sans aucune ancre avant. |
| `notation/StellungnahmeBereich.jsx` | `notation` (racine) | 58 | KONTROLLE | `.kf-lt`. |
| | `chefin-schuldfrage` | 12 | KONTROLLE, V3 | le bouton « ⚖ Schuldfrage entscheiden » qui OUVRE la question — celui qui TRANCHE était ancré deux lignes plus bas, pas celui qui ouvre. |
| | `chefin-note-korrektur` | 9 | KONTROLLE, V3 | la ligne d'un point de note avec sa Begründung, `data-id={e.id}` — le bouton voisin qui efface était ancré, la correction non. |
| | `hoch474-notation` | 7 | K7, V3 | la ligne de note d'une personne, `data-id={m.id}`. **Pas une racine** : sa fiche dit « la ligne de note », pas « l'élément racine » — le nom se pose donc tel qu'il est cité, préfixe compris. |
| `projekte/ProjekteBereich.jsx` | `chefin-nachtrag` | 14 | V3 | la carte d'un Nachtrag, `data-id={n.id}`, ET `data-wert={s}` ajouté au bouton de transition (l'idiome de `notation.notation.schuld-entscheiden`) : la décision se vise exactement, `[data-anker="chefin-nachtrag"][data-id=…] [data-wert="genehmigt"]`. Le circuit était ancré de bout en bout sans que rien ne nomme la décision. |
| | `pm-projekt-bearbeiten` | 12 | KONTROLLE, V3 | le bandeau de correction avec son champ « Kunde wählen/tippen … ». |
| | `pm-projekt-anlegen` | 7 | KONTROLLE | la feuille du formulaire, qui tient les huit champs ET son « Anlegen ». |
| | `pm-projekt-loeschen` | 7 | KONTROLLE | le « 🗑 Löschen » du bandeau. |
| | `projekte` (racine) | 4 | V3 | `.kf-lt.stk`. |
| | `pm-baustellen-uebernehmen` | 1 | V3 | le bouton qui reprend une Baustelle, `data-id={c.baustelle}` — la section était ancrée, le geste non. |
| `statistik/WirtschaftCockpit.jsx` | `statistiker-entscheidung-vorschlagen` | 11 | KONTROLLE, V3 | le bouton « + Entscheidung vorschlagen ». |
| | `statistiker-wirtschaftsregeln-reset` | 8 | KONTROLLE | « ↺ Auf Standard zurücksetzen ». |
| | `statistiker-wirtschaftsregeln-aendern` | 7 | KONTROLLE | « ✏ Regeln ändern ». |
| | `statistiker-simulation` | 3 | V3 | la section SIMULATION (§L). |
| | `statistiker-alarme` | 2 | V3 | la ligne d'une alarme, `data-id={a.baustelle}` — c'est elle qui déclenche `alarmOeffnen`. |
| `lohn/LohnBereich.jsx` | `lohn-absenzen-lohn` | 15 | K7, V3 | la rangée d'une Vertragsart dans ABSENZEN & LOHN, `data-id={v.id}` : c'est là que se lit « payé / non payé ». |
| | `lohn-konfig-auto` | 7 | KONTROLLE | la racine de l'onglet Konditionen, qui tient les Zuschläge, la Lohnart et les paliers de pause — « tous nus » ; seule la règle VMA au milieu était ancrée. |
| | `lohnauto` (racine) | 7 + 4 | KONTROLLE, V3 | la racine du module. |
| | `lohn-zuschlag-saetze` | 1 | V3 | la section ZUSCHLAG-SÄTZE. |
| | `chefin-lohn-freigabe-zurueck` | 1 | V3 | en `data-testid` sur le bouton qui porte déjà `lohn-freigabe-zurueck` — une ancre que le banc n°467 ① exige à cet endroit, une seule fois, et qu'on ne renomme donc pas. |

### ⚠ Les noms de mon paquet que je ne pose PAS, et pourquoi

| nom | cit. | la raison, mesurée |
|---|---|---|
| `teamleiter-entscheidung-umsetzen` | 8 | **L'extraction le dit elle-même : « LE GESTE LUI-MÊME N'EXISTE PAS ENCORE DANS L'ÉCRAN : à confirmer avant de poser. »** Mesuré : `WirtschaftCockpit.jsx` ne porte aucune mise en œuvre d'une Entscheidung — ni bouton, ni appel de porte. Poser une ancre sur un geste qui n'existe pas serait un faux couvert : la recette passerait le juge et échouerait devant Chrome. Rien n'est posé ; c'est une question de Drehbuch ou un manque d'app, pas une pose. |
| `lohn-klaerung-geklaert`, `-anlegen`, `-freigeben`, `-fragen` | 14 + 11 + 9 + 8 | Les quatre gestes sont rendus par `src/modules/lohn/components/KlaerungTab.jsx` — **le paquet d'ANC1**, où ANC1 pose déjà `lohn-klaerung-verwerfen` et `lohn-klaerung-freigabe-zurueck`. `LohnBereich.jsx` n'en rend que le bandeau d'attente. Je n'écris pas le fichier d'un autre lot. |
| `einsatzleiter-lohn-suivi-lecture` | 13 | Le suivi de l'Einsatzleiter (`NUR_SUIVI_ROLLEN`) n'ouvre qu'un onglet, « Büro », rendu par `src/modules/lohn/components/BueroTab.jsx` — **le paquet d'ANC1** (1 endroit, 105 cit.). Idem. |
| `chefin-bestaetigung-stellvertretend` | 1 | Rendu par `BestaetigungenTab.jsx` — **le paquet d'ANC1**. |
| `teamleiter-sakra-kanal` / `lnb-sakra-kanal`, pour la LIGNE d'un message | 18 / 12 | La racine du fil est posée ; « la ligne d'un message » et « l'annonce épinglée » sont rendues par `src/modules/ln/components/SakraKanal.jsx` — **un fichier qu'aucun des trois paquets ne porte**. |
| `einsatzleiter-plan-stellungnahme-banner` | 2 | Le bandeau « Stellungnahme offen » du Kasten est rendu par `src/modules/notation/components/StellungnahmeBanner.jsx` — **lui non plus n'est dans aucun des trois paquets**. |
| `src/modules/material/components/MaterialVerfolgung.jsx` | 65 (2 endroits) | L'un des **7 composants partagés**, que mon brief donne tous à ANC1. Le glouton du §④ le met dans ANC3 : contradiction entre le brief et la table. Je m'abstiens plutôt que de risquer la double pose. |
| `docs/.../APP-STRUKTUR-LAUF-4.json` | 1 | Artefact fabriqué (`app-struktur-4.mjs`) : il naît à la pose, chez la coordinatrice. Il n'y a pas d'ancre à y poser. |

## CE QUE MA POSE REND ROUGE DANS LES BANCS DU LAUF 4 — mesuré, pas supposé

**Le socle est VERT sur les 96 bancs de `src/__tests__/lauf4/`** (mesure faite dans un
`git worktree` détaché sur `origin/v2-socle`, sans mes sources :
`TZ=Europe/Berlin npx vitest run src/__tests__/lauf4` → **EXIT 0**, 95 fichiers verts,
1 115 essais, 1 ignoré). **Avec mes sources : EXIT 1, 7 fichiers rouges, 11 essais.**
Ces rouges sont donc les miens, et je ne les porte pas au compte de quelqu'un d'autre.

### Ce qu'ils disent, mot pour mot

Soixante-huit fois, l'instrument de K7 écrit la même phrase :

```
décision « ancre à poser » que L'APP POSE DÉSORMAIS
  (src/modules/ln/components/LnManagementView.jsx:872) : la passer à « resolu »
  — lnb-ln-anfordern
```

**Ce n'est pas un défaut : c'est l'accusé de réception de la pose.** La table du lecteur
porte une DÉCISION par nom (`ancre-a-poser` / `resolu` / `ohne-schirm`) ; l'app vient de
poser l'ancre, la décision doit donc être portée à `resolu`. C'est exactement la mission
de K7 — son banc s'appelle « K7 · le transport vers un autre lot » — et le §4 de la
doctrine le dit dans l'autre sens : **les artefacts naissent à la pose**, pas avant.

### Lequel la chaîne du train efface, lequel attend K7 — mesuré

J'ai rejoué l'étape 4 de la chaîne du train (§5) dans le worktree, **avec mes sources**,
puis les sept bancs :

| banc | essai | après `kontrollen.mjs`, `liens.mjs` ×4, `leser-anker --tabelle` ×3, `leser-anker-poser.mjs` |
|---|---|---|
| `kontrollen` | ① les fichiers de jour | **VERT** |
| `liens` | ⑦ le registre écrit · ⑨ la table écrite | **VERT** (le banc nommait lui-même le remède : « relancer `liens.mjs` ») |
| `leser-anker-poser` | ⑬ l'artefact au niveau de son générateur | **VERT** |
| `leser-anker` | ① couvre le tas · ③ un glissement | **ROUGE** — attend la décision |
| `leser-anker-uebertragen` | ⑤ · ⑨ · ⑫ | **ROUGE** — attend la décision |
| `code-anker-register` | ⑮ la frontière tient | **ROUGE** — sentinelle gelée |
| `woche3` | ⑭ une ancre posée en prop | **ROUGE** — même nom |

**Trois des sept s'effacent à la chaîne du train**, sans que personne décide quoi que ce
soit : ce sont des artefacts en retard sur la source, et l'étape 4 les refait.
(`liens.mjs` sort 1, mais c'est le rouge connu du §2 — la sentinelle 502/513 de K1 — et
il écrit son registre quand même.)

**Quatre attendent K7**, et pour deux raisons distinctes :

1. `leser-anker` ① / ③ et `leser-anker-uebertragen` ⑤ / ⑨ / ⑫ : les 68 décisions
   `ancre-a-poser` à porter à `resolu`. Rejouer `--tabelle` ne suffit PAS, et c'est
   voulu — l'outil l'écrit : « **0 décision(s) PORTÉE(S) et sortie(s) du tas** ». La
   décision vit dans `ANKER-LECTEUR-*.json`, la source de K7 ; la table n'en est que la
   mesure. **Propriétaire : K7.** Chaque ligne porte déjà son `fichier:ligne` de pose.
2. `code-anker-register` ⑮ et `woche3` ⑭ : deux sentinelles GELÉES qui nomment
   `verwaltung-kosten-erfassen` comme exemple d'« ancre d'une table que PERSONNE ne
   rend ». Ma pose la rend — et c'est précisément ce que l'extraction réclame (« Les noms
   que l'app fixait et ne rendait pas : POSÉS »), avec 10 citations du Drehbuch derrière.
   **Mesure pour K7** : des neuf ancres de `REF_TABELLEN` (`aufgabe.js:102-120`),
   **`teamleiter-ln-anfordern` est désormais la SEULE que rien ne rend** —

   ```
   chefin-bericht-lesen 1 · verwaltung-dokument-pruefen 1 · verwaltung-unterkunft-vertrag 1
   material-engpass-avant-einsatz 1 · teamleiter-ln-anfordern 0 · lnb-rechnung-abgleich 1
   mitarbeiter-kraftstoff-beleg 1 · einsatzleiter-unbest-board-lecture 1
   verwaltung-kosten-erfassen 1  ← ma pose
   ```

   Le remède est d'une ligne : retirer `verwaltung-kosten-erfassen` des deux listes
   d'exemples, garder `teamleiter-ln-anfordern`, avec un motif daté. La RÈGLE que ces
   bancs gardent ne bouge pas — et l'essai ⑯ la prouve déjà sur un arbre fabriqué, donc
   la garde reste entière. **Je n'écris pas le banc d'un autre lot ; la correction est à
   K7.**

### Ce que la régénération donne comme chiffre

`leser-anker-poser.mjs` rejoué sur le socle AVEC mes sources :

```
793 lignes → 633 noms distincts → 282 poses, 3282 citations,
sur 45 fichiers et 88 endroits
```

contre **378 poses sur 53 fichiers et 108 endroits** avant. **Vingt endroits fermés**,
96 poses sorties du tas. C'est la mesure de ce que cette fenêtre a posé.

## LA COUVERTURE DU PAQUET, RECOMPTÉE NOM PAR NOM SUR LE CODE POSÉ

Le premier compte que j'avais écrit dans `TABLEAU/ANC3.md` (129 posés / 10 non posés,
33 endroits posés) était **faux** : il comptait les lignes du tableau des motifs ci-dessus
au lieu des noms — une de ces lignes porte à elle seule les 11 noms de
`MaterialVerfolgung.jsx` —, et il appelait « posé » un endroit dont il manquait un nom.
Recompté sur le code, nom par nom :

```
noms du paquet : 139  posés : 119  non posés : 20
endroits : total 36 | entièrement posés 28 | partiels 3 | aucun 5
--- endroits sans aucune pose :
   material/components/MaterialVerfolgung.jsx # MaterialVerfolgung
   lohn/components/LohnBereich.jsx # onglet Lohn automatisch / bloc Klaerung
   lohn/components/LohnBereich.jsx # onglet Lohn automatisch / table Baustelle
   material/components/MaterialVerfolgung.jsx # MaterialVerfolgung / Pruefung
   docs/AUTOPILOT/VT2609/LAUF-4/APP-STRUKTUR-LAUF-4.json # null
--- endroits partiels :
   notation/components/StellungnahmeBereich.jsx # StellungnahmeBereich  (4 posés, 1 non)
   verwaltung/components/VerwaltungBereich.jsx # VerwaltungBereich  (13 posés, 1 non)
   statistik/components/WirtschaftCockpit.jsx # WirtschaftCockpit  (5 posés, 1 non)
```

**Comment un nom est déclaré posé.** Le compteur lit les mêmes formes d'ancre de code que
`scripts/v10/lauf4/code-anker.mjs` : l'attribut littéral `data-anker="…"` / `data-testid="…"`,
le littéral DANS une expression (`data-anker={art === "abteilung" ? "a" : "b"}`), et le
`anker="…"` qu'un composant rend. Un nom de **recette d'écran P5** (`hoch474-<ecran>`) n'est
PAS cherché sous son propre nom : sa décision écrit « l'ÉLÉMENT RACINE de l'écran, avec le
nom de la vue lui-même (`data-anker="<ecran>"`), comme `BilanzSchirm.jsx:39` », et c'est cette
ancre-là que le compteur exige — mon premier compteur, qui cherchait le nom du lecteur, s'était
trompé dans les deux sens.

**Les cinq endroits sans pose et les trois partiels sont tous dans le tableau des motifs
ci-dessus**, aucun n'est un oubli :

| endroit | le nom qui manque | motif |
|---|---|---|
| `MaterialVerfolgung.jsx` (2 endroits, 11 noms) | les 10 `material-*` + `chefin-material-admin` | l'un des 7 composants partagés — ANC1. |
| `LohnBereich.jsx # bloc Klaerung` | les 4 `lohn-klaerung-*` | rendus par `KlaerungTab.jsx` — ANC1. |
| `LohnBereich.jsx # table Baustelle` | `einsatzleiter-lohn-suivi-lecture` | rendu par `BueroTab.jsx` — ANC1. |
| `APP-STRUKTUR-LAUF-4.json` | `jg-root` | artefact fabriqué, il naît à la pose. |
| `VerwaltungBereich.jsx` (13 / 14) | `chefin-bestaetigung-stellvertretend` | rendu par `BestaetigungenTab.jsx` — ANC1. |
| `StellungnahmeBereich.jsx` (4 / 5) | `einsatzleiter-plan-stellungnahme-banner` | rendu par `StellungnahmeBanner.jsx` — aucun paquet. |
| `WirtschaftCockpit.jsx` (5 / 6) | `teamleiter-entscheidung-umsetzen` | le geste n'existe pas encore dans l'écran, l'extraction le dit. |

## CE QU'ANC1 M'A SIGNALÉ, ET CE QUE LA MESURE EN DIT CHEZ MOI

ANC1 m'a écrit quatre points (14.10, 23:35). Trois sont vrais, un ne s'applique pas à ma
branche. Je n'ai rien défait : voici les mesures.

### ① « Ton `VerwaltungBereich.jsx` pose 15 `anker="…"` en prop, et aucun n'entre au relevé » — FAUX pour ma branche

Le défaut d'instrument qu'ANC1 décrit **existe** : `scripts/v10/lauf4/code-anker.mjs:327`
porte bien `if (prop === "anker") continue;` — l'extracteur suit `ankerName`, `ankerX`, tout
prop qui commence par « anker », et saute celui qui s'appelle exactement `anker`.

Mais il ne touche **aucune** de mes poses, parce que je n'en ai posé aucune sous cette forme :

```
git diff origin/v2-socle...HEAD -- src/ | grep '^+' | grep -c '[^-a-zA-Z]anker="'   →  0
```

Mes 15 poses de `VerwaltungBereich.jsx` sont des **attributs littéraux `data-anker="…"` dans
le fichier même** (`urlaubverw`, `dokumente`, `medizinisch`, `verwaltung-funktionen`, …), et
l'instrument les voit : c'est précisément parce qu'il voit `verwaltung-kosten-erfassen` que
la sentinelle gelée `code-anker-register` ⑮ est passée au rouge sur ma branche. Les 8
`anker="…"` en prop de ce fichier sont ceux qu'ANC1 y a posés (`RueckwegKnopf`), sur sa
branche `l4c-anc1` — le défaut est réel, et il est sur ses poses, pas sur les miennes.

### ② « Les `hoch474-*` ne résolvent pas, même posés comme K7 le demande » — VRAI, et ça coupe mon compte en deux

Mesuré sur ma branche, verdict nu :

```
node scripts/v10/lauf4/leser-anker.mjs --lots v3 --pruefen
→ 68 faute(s), 0 dérive(s) ; {"resolu":309,"ancre-a-poser":225}
   toutes de la forme : décision « ancre à poser » que L'APP POSE DÉSORMAIS … la passer à « resolu »
```

**Les 68 fautes sont TOUTES des noms de mon paquet** (0 d'un autre lot) — l'instrument
constate donc bien mes poses. Mais parmi ces 68, deux seuls `hoch474-*` apparaissent :
`hoch474-notation` et `hoch474-schulungen`, les deux que j'ai posés **sous leur propre nom**
parce que leurs fiches ne sont pas des recettes d'écran. **Les 24 recettes d'écran P5 de mon
paquet n'y sont pas.** Mon compte se lit donc ainsi :

| | |
|---|---|
| posés sous leur propre nom, et l'instrument les constate | **95** |
| recettes d'écran `hoch474-<ecran>`, posées par l'ancre de racine que leur décision EXIGE (`data-anker="<ecran>"`), que **aucun instrument ne crédite aujourd'hui** | **24** |
| non posés, chacun avec son motif | **20** |

La pose, elle, est la bonne : la décision de `hoch474-fzkosten` écrit mot pour mot
« l'ÉLÉMENT RACINE de l'écran « fzkosten », avec le nom de la vue lui-même
(`data-anker="fzkosten"`), comme `BilanzSchirm.jsx:39` et les 16 écrans P5 le font déjà », et
son `poserFuerSchirm` nomme l'écran visé. Ce qui manque n'est pas une ancre, c'est le
chaînon de LECTURE : `hoch474-X` est un ID DE RECETTE, pas un nom d'ancre (sa propre décision
le dit : « CE NOM N'EST PAS UNE ANCRE »), donc il ne résoudra jamais sous son nom. **Question
⑤ ci-dessous**, et elle n'est pas à ma main.

### ③ « 48 fautes en `--lots kontrolle`, c'est la table qui périme, pas tes poses » — VRAI, et déjà mesuré ici

C'est le même fait que ma section « ce que ma pose rend rouge » : poser un nom périme la
décision qui le disait « à poser », et `--tabelle` régénère la table dérivée mais **ne porte
pas** les décisions signées (« 0 décision(s) PORTÉE(S) »). Sur v3 le compte nu est 68, tous
de mon paquet. Le remède est dans les trois `ANKER-LECTEUR-*.json`, chez K7.

### ④ « Deux lots ont écrit ton `VerwaltungBereich.jsx` — fusionne tôt » — VRAI, et la fusion est PROPRE

Mesuré sans écrire sur aucune branche, à ma tête et à `origin/l4c-anc1` `024dcc906` :

```
git merge-tree --write-tree --name-only HEAD origin/l4c-anc1
→ code 0, un arbre (fb1db6566…), AUCUN conflit
```

Et le fichier fusionné ne déclenche pas le banc `n467` ④ (« aucune ancre en double ») :

```
VerwaltungBereich.jsx fusionné : 62 ancres, 62 noms distincts — aucun doublon
```

Les 8 noms d'ANC1 (`verwaltung-*-retour`, `verwaltung-psa-artikel`, `verwaltung-psa-livraison`,
`verwaltung-verfall-aufheben`) et mes 15 ne se croisent pas : ils ne portent ni le même nom,
ni le même élément. Je ne fusionne pas moi-même — je n'écris que `l4c-anc3` —, mais la
coordinatrice peut fusionner les deux dans l'ordre qu'elle veut : à ces deux têtes, il n'y a
rien à arbitrer.

### ① de nouveau, tranché par l'instrument qu'ANC1 nomme lui-même

ANC1 est revenu (23:45) en maintenant son ① : « tes poses passent par un prop nommé `anker`
vers un composant d'un AUTRE fichier… `urlaubverw` et les autres sont posés et rendus par
l'app, mais le compteur ne les voit pas encore ». Il propose la vérification en trois lignes ;
je l'ai faite, avec son instrument, sur ma branche :

```
node -e 'ankerPruefen(n, { code: codeAnker(), register: ankerRegister() })'
urlaubverw      {"anker":["urlaubverw"],     "quelle":"…/VerwaltungBereich.jsx:2904"}
kosten          {"anker":["kosten"],         "quelle":"…/VerwaltungBereich.jsx:2905"}
psakleidung     {"anker":["psakleidung"],    "quelle":"…/VerwaltungBereich.jsx:2906"}
medizinisch     {"anker":["medizinisch"],    "quelle":"…/VerwaltungBereich.jsx:2907"}
bestaetigungen  {"anker":["bestaetigungen"], "quelle":"…/VerwaltungBereich.jsx:2911"}
dokumente       {"anker":["dokumente"],      "quelle":"…/VerwaltungBereich.jsx:2913"}
verwaltung-kosten-erfassen {"anker":[…],     "quelle":"…/VerwaltungBereich.jsx:2140"}
hoch474-urlaubverw  {"vorschlag":[…],"grund":"« hoch474-urlaubverw » n'est dans aucun des relevés du code…"}
```

**Les six sont RÉSOLUS, avec leur ligne.** La raison tient en une ligne de mon code :

```jsx
case "urlaubverw": return <div className="jt-tor" data-anker="urlaubverw"><UrlaubTab … /></div>;
```

C'est un **attribut littéral sur un `<div>` du fichier même** — l'enveloppe `.jt-tor` que le
banc du format m'a fait adopter au push 4 —, pas un prop passé à `UrlaubTab`. Le défaut
`code-anker.mjs:327` est réel et je ne le conteste pas ; il ne peut tout simplement pas
m'atteindre, puisque mon diff n'ajoute aucun prop `anker=`. **Rien à défaire, et rien à
attendre d'une règle chez K7 pour mes poses** : elles sont déjà au relevé.

En revanche la dernière ligne confirme ma question ⑤ par l'autre bout : `hoch474-urlaubverw`
n'est dans **aucun** relevé, et n'y sera jamais sous ce nom.

### ② corrigé par ANC1 — et ce que ça change pour ma question ⑤

ANC1 retire son « ne les compte pas comme servis » : `hoch474-*` est un id de recette (3
occurrences dans `src/` hors diagnose et bancs, les trois en commentaire ; 77 sous la clef
`"id"` des JSON de `src/diagnose/`), donc **aucune entrée de registre n'est à ajouter**, et
poser le nom de la vue sur la racine est exactement la bonne forme. Nos deux mesures
s'accordent, et ma question ⑤ se resserre : il n'y a rien à POSER de plus — reste à décider
qui LIT la recette, le verdict (par le `poserFuerSchirm` qu'il a déjà) ou la table re-signée.
ANC1 ajoute que COORD a tranché une **re-signature des décisions par K7 dans la chaîne du
train** : c'est précisément le remède que mes 4 bancs rouges attendent, et il n'est pas chez
moi.

### La leçon d'ANC1 sur les rangées, vérifiée sur mes poses

Il a cassé `agenten-material-verlauf-storniert-sichtbar:36` en glissant un attribut **entre**
`key={b.id}` et `className={[…]}`, que ce banc exige d'un seul tenant. Mesuré sur mon diff :

```
lignes ajoutées où data-anker se glisse entre key= et className=  →  0
```

Mes 8 lignes de rangée sont ou des `<tr key={…} data-anker="…">` **sans `className`**, ou des
`<div key={…} className={…} … data-anker="…">` où l'ancre est **après** la classe — la « fin de
balise » qu'il recommande. Et les 46 bancs hors module qui lisent le texte de mes fichiers
sont au vert (seules restent les deux sentinelles gelées déjà analysées), ce qui est la preuve
plus forte que la relecture.

## UNE REPRISE DE MA POSE AVAIT CASSÉ UN GABARIT DE CET — mesuré, et réparé

CET m'a écrit (23:48) pour les 24 portes du groupe IV qui quittent mon paquet et pour
l'idiome de la maison : **une clef par rangée (`data-<module>-key={x.id}`) et une ancre FIXE
par geste à l'intérieur**, que ses gabarits visent par un sélecteur CSS déjà écrit. Ce détail
m'a fait vérifier une chose que je ne mesurais pas : **mes reprises de nom ont-elles retiré
une ancre que quelqu'un consomme ?** Mon diff en supprime cinq :

| nom retiré | encore dans `src/` ? | un gabarit le vise ? |
|---|---|---|
| `fuhrpark.fuhrpark.kfz-kosten-loeschen` | **non** | **OUI — `tor-fuhrparkRepository-kfzKostenLoeschen.json`** |
| `verwaltung.schulung` | non | non (le gabarit `…-schulungLoeschen.json` vise `verwaltung.schulung-loeschen`, qui est intact, `VerwaltungBereich.jsx:1531` ; le nom retiré n'apparaît que dans sa remarque) |
| `df.zuruecknehmen` | oui (2) | — |
| `lohn-freigabe-zurueck` | oui (1) | — |
| `projekte.nachtrag-status` | oui (1) | — |

**Une seule casse, et elle était réelle.** Son gabarit clique :

```
[data-fuhrpark-key="${eingabe.id}"] [data-anker="fuhrpark.fuhrpark.kfz-kosten-loeschen"]
```

Ma reprise du push 1 avait renommé cette ancre en `fuhrpark-kfzkosten-loeschen` au motif que
« rien ne la consomme » — vrai dans `drehbuch/` et dans `src/`, **faux depuis qu'un gabarit de
porte la vise**. Un gabarit est un consommateur ; je n'avais pas cherché là.

Réparé avec mon propre précédent (`DurchfuehrungBoard.jsx`, trois noms pour un bouton) :
l'ancre de la maison **revient dans `data-anker`**, parce que c'est elle que le sélecteur CSS
vise, et mon nom de lecteur passe en `data-testid`, que `code-anker.mjs` lit comme une ancre
de code au même titre. `FuhrparkBereich.jsx:2002` :

```jsx
<button className="linkbtn" data-anker="fuhrpark.fuhrpark.kfz-kosten-loeschen"
        data-testid="fuhrpark-kfzkosten-loeschen" data-id={p.id} onClick={() => loeschen(p)}>🗑</button>
```

Les deux noms sont au relevé, sur la même ligne, et la rangée garde sa clef (`:1996`) :

```
ankerPruefen("fuhrpark.fuhrpark.kfz-kosten-loeschen") → {"anker":[…],"quelle":"…/FuhrparkBereich.jsx:2002"}
ankerPruefen("fuhrpark-kfzkosten-loeschen")           → {"anker":[…],"quelle":"…/FuhrparkBereich.jsx:2002"}
```

Bancs après réparation : eslint 0 sur le fichier ; `src/modules/fuhrpark` + les 5 bancs qui
lisent son texte + `n467` ④ (aucune ancre en double) + le banc du format : **57 fichiers, 763
essais, EXIT=0**.

### Et la même question posée en grand, puisque je ne la mesurais pas

J'ai confronté **les 92 noms que visent les sélecteurs des 146 gabarits** de `l4c-cet` à ce
que mon code porte. 13 ne s'y résolvent pas ; **aucun n'est de mon fait** : 3 sont des
sélecteurs interpolés (`antrag.${eingabe.id}`, `${eingabe.zelle}`, `projekte.preiskatalog.…`),
et les 10 autres (`k2-abgerechnet`, `mat.inventar`, les 4 `nk.*`, `unterkunft-parameter-editor
.feld.kandidatAbKm`, les 2 `ze-abr-eingabe-*`) vivent dans `App.jsx`, `NkRegister.jsx`,
`Zeiterfassung.jsx`, le tutoriel ou les JSON de `diagnose/` — **aucun dans mes 19 fichiers**,
et ils sont dans le même état sur le socle (posés par un prop ou une table gelée que mon
compteur d'attributs ne lit pas, ou encore à poser par leur propriétaire).

### Son test « un nom de vue est un id de recette » : vrai, sauf pour mes deux `hoch474-*` posés tels quels

CET conclut qu'une ancre d'app nomme un ÉLÉMENT, jamais un écran. D'accord, et c'est pourquoi
mes 24 recettes sont posées sous le nom de la VUE. Mais deux noms `hoch474-*` sont posés chez
moi **tels quels**, et ce n'est pas une entorse : leurs décisions ne sont pas des recettes.

```
hoch474-notation    vocabulaire = fiche   poser.quoi = « la ligne de note d'une personne … et le bloc Stellungnahme »
hoch474-schulungen  vocabulaire = fiche   poser.quoi = « l'etat vide "keine Unterweisung" de la liste »
```

Les deux nomment un ÉLÉMENT, et le verdict les confirme : ce sont les **seuls** `hoch474-*`
qui apparaissent dans ses 68 fautes « l'app pose désormais … la passer à `resolu` ».

### La garde qui manquait, passée sur ma branche — et les 24 nommées une par une

CET a poussé l'outil dont l'absence avait causé ma casse :
`docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/ancres-du-catalogue.mjs`. Je l'ai
lancé **sur mes sources** (son catalogue à `l4c-cet`, mon `src/` — un montage en lecture
seule, je n'écris rien chez elle) :

```
144 gabarits au catalogue · 92 noms d'ancre visés par leurs sélecteurs · 5 qui ne se résolvent pas
  ABSENT    nk.filter.geschlossen                           (NkRegister.jsx : composé, `data-anker={`nk.filter.${f.code}`}`)
  ABSENT    unterkunft-parameter-editor.feld.kandidatAbKm    (concaténé, UnterkunftParameterEditor.jsx)
  INTERPOLÉ ${eingabe.zelle} · projekte.preiskatalog.${…} · antrag.${eingabe.id}
```

**Aucun des cinq n'est de mon fait**, et aucun n'est dans mes 19 fichiers : le catalogue est
intact contre ma branche. Mes « 13 » du tour précédent étaient un artefact de mon compteur,
qui ne lit que les attributs et ne voit donc pas un nom posé par un prop ni composé à
l'exécution ; son outil lit le texte des composants et en trouve 5, qu'elle a ouverts un par
un. **Cet outil remplace mon compteur avant tout renommage** — c'est la règle que je laisse
pour la suite du lot : *un nom que rien ne consomme dans `drehbuch/` peut être visé par un
gabarit ; on le vérifie avant de le toucher, pas après.*

CET ajoute un critère que je retiens : **un accord de chiffres n'est pas une vérification ;
seule tranche la mesure qui nomme ses éléments un par un.** J'ai donc repris ma question ⑤ à
ce standard, non sur un échantillon mais sur les 24 :

```
recettes mesurées une par une : 24
  ancre de racine AU RELEVÉ : 24          (ankerPruefen("fzkosten"), ("urlaubverw"), … : 24/24 avec leur ligne)
  nom du lecteur ABSENT de tout relevé : 24
  surprises : aucune
```

La question ⑤ ne repose donc pas sur mon accord avec ANC1 : elle repose sur 48 sondes nommées.

### Les deux « 7 » désignent le même ensemble — mesuré, et sa dernière correction est de trop

CET pense pour finir que son 7 (colonne 2 de la ligne `:240` : `urlaubverw` nu **+ 6**
recettes) et le mien (« 7 recettes dont `hoch474-schulungen` ») sont deux ensembles
différents. Mesuré sur l'extraction, l'endroit `VerwaltungBereich.jsx # VerwaltungBereich`
porte exactement :

```
urlaubverw · hoch474-dokumente · hoch474-medizinisch · hoch474-urlaubverw
hoch474-bestaetigungen · hoch474-kosten · hoch474-psakleidung
```

`urlaubverw` nu **+ 6** recettes — **sa lecture, à l'identique**. Et `hoch474-schulungen`
n'est pas dans cet endroit : il appartient à l'autre endroit du même fichier (sa fiche est
« l'état vide "keine Unterweisung" de la liste »), il n'a donc jamais fait partie des 7. Sa
reproduction n'était pas une coïncidence : c'est le même ensemble. Mes pages ne portent aucun
« 7 » à rectifier.

## TRAIN 81 : LE REBASE, LA CHAÎNE ENTIÈRE, ET DEUX POSES QUE LE BANC ⑲ DE K7 INTERDIT

### La ligne de base d'abord, dans un worktree du socle nu

« La chaîne est à zéro » est une affirmation sur LE SOCLE, pas sur ma branche. Mesuré sur
`origin/v2-socle` = `c925412a2` (train 81), worktree détaché, rien écrit nulle part :

```
--lots v3 --pruefen         EXIT=0   0 faute(s), 0 dérive(s)
--lots kontrolle --pruefen  EXIT=0   0 faute(s), 3 dérive(s)
--lots k7 --pruefen         EXIT=1   77 faute(s), 0 dérive(s)   ← LE SOCLE, pas moi
npx vitest run src/__tests__/lauf4   EXIT=0   102 fichiers, 1259 essais, 1 ignoré
```

**Le socle est vert sur ses 102 bancs et rend quand même 77 fautes en `--lots k7 --pruefen`**,
toutes de la forme « décision *ancre à poser* dont le nom a quitté le tas sans être résolu ».
Aucun banc ne couvre ce verdict-là : c'est une question pour K7, et elle n'est pas de ma pose.

### Ma branche, après la chaîne entière (dont les trois `--resigner`)

Rebase sur `c925412a2` sans un conflit — le fichier de mesure de K3 qu'un `git add -A` avait
emporté au push 4 a été rendu au socle au rebase précédent. Puis la chaîne du train, dans
l'ordre, chaque commande au code de sortie nu : `kontrollen`, `liens` (+`--plan`,
`--tabellen`, `--ancres`), `profil-tage`, `joubar`, `ecran/leseplan`, les trois `--resigner`
(**24 + 66 + 67 décisions** passées de « ancre à poser » à « resolu »), les trois `--tabelle`,
`leser-anker-poser` — **tous à 0**.

```
            socle nu (c925412a2)      ma branche après la chaîne
v3          0 faute,  0 dérive        0 faute,  0 dérive
kontrolle   0 faute,  3 dérives       0 faute,  2 dérives   (ma pose en efface une)
k7          77 fautes                 53 fautes             (ma pose en efface 24)
```

Les **48 fautes** que la coordination me signalait sont donc absorbées : `--resigner` les
porte, et je n'ai rien corrigé chez moi pour cela. Les artefacts que la chaîne refabrique ont
été REVERTÉS : ma branche ne livre que des sources (`git status` propre hors mes 19 fichiers
et mes 2 pages).

### LE BANC ⑲ DE K7 INTERDIT MES DEUX POSES `hoch474-*` — JE LES RETIRE

`src/__tests__/lauf4/leser-anker-poser.test.js` ⑲ (K7, 15.10) affirme, sur tout l'arbre des
sources : `expect(texte).not.toMatch(/data-(?:anker|testid)=\{?["`][^"'`]*hoch474/)`. Mes deux
poses sous leur propre nom le violaient — et elles étaient les SEULES de tout `src/` :

| retiré | où | ce que sa décision demandait |
|---|---|---|
| `data-anker="hoch474-notation"` | `StellungnahmeBereich.jsx:848` | « la ligne de note d'une personne (nom, points, motif) et le bloc Stellungnahme » |
| `data-anker="hoch474-schulungen"` | `VerwaltungBereich.jsx:1496` | « l'état vide « keine Unterweisung » de la liste » |

**Je ne remonte pas le banc, je retire la pose** : un `hoch474-*` est l'id d'une RECETTE
d'écran, et le banc de K7 est la loi écrite la plus récente. Les deux éléments gardent ce qui
les atteint déjà — la ligne de note garde `data-notation-key={m.id}` et son `data-id`, l'état
vide garde sa classe —, et un commentaire à chaque endroit dit ce qui se lit là, pourquoi rien
n'y est posé, et renvoie à la question ⑥. `leser-anker-poser` ⑲ passe au vert.

**Et la mesure qui a fait sortir un défaut chez K7** : la décision de `hoch474-schulungen`
nomme `poser.datei = VerwaltungBereich.jsx`, `komponente = « onglet Schulungen »` — vérifié
dans les tables K7 ET V3 — et `SchulungenTab` est bien une fonction de MON fichier (`:1371`,
pas un fichier séparé : la piste d'un « troisième fichier mal rangé » n'existe pas). Mais le
libellé que sa décision cite, « keine Unterweisung », **n'est pas dans mon fichier** :
`grep -c` rend 0, et il vit à `App.jsx:21665` (`data-uw-stand="keine"`), une autre liste sur un
autre écran — mon onglet dit « Noch keine Schulungen erfasst. », et `VerwaltungBereich.jsx:927`
écrit noir sur blanc que les Unterweisungen **ne sont pas chargées dans cet écran**. Le
`poser.quoi` désigne donc un élément d'un autre écran que la racine qu'il nomme.

### Les quatre rouges qui restent sont UN SEUL cas, et il a un propriétaire

3 fichiers, 4 essais, et les quatre sont des bancs de K7 **dont le témoin est un nom que ma
pose rend désormais**. Mesuré, avec le remède pour chacun :

| banc | témoin devenu invalide | remède mesuré |
|---|---|---|
| `code-anker-register` ⑮ et `woche3` ⑭ | la paire `["teamleiter-ln-anfordern", "verwaltung-kosten-erfassen"]` | Des **9** ancres de `REF_TABELLEN` (`aufgabe.js:102+`), **8 sont maintenant rendues** ; le seul témoin encore valide est **`teamleiter-ln-anfordern`**. Retirer `verwaltung-kosten-erfassen` de la paire est un changement d'une ligne, dans leur banc. |
| `leser-anker` ⑯ | `verwaltung-radare-dokumente`, choisi parce qu'« entièrement sans écran » | Deux témoins encore non posés : **`material-mitarbeiter-entfernt`** (8 cit., 8 sans écran) — mais il tombera quand ANC1 posera `MaterialVerfolgung` — et **`jg-root`** (1 cit.), le nom d'un ARTEFACT, qu'aucune pose DOM ne pourra jamais prendre. |
| `leser-anker` ⑰ | `urlaubverw` : ma pose le résout, il quitte le tas, et `r.zeilen.find(...)` rend `undefined` | Mesuré sur les trois tables régénérées : **ZÉRO** nom encore au tas ne satisfait le motif de ⑰ (« sans bouton » dans tous ses `ort`, sur écran réel). Le remède n'est donc pas un autre témoin vivant : **le banc gagnerait à se bâtir sur une rangée FABRIQUÉE**, comme son voisin `leser-anker-poser` ⑳ le fait déjà. |

La leçon commune, et c'est la seule chose à retenir des quatre : **un banc qui prend pour
témoin un nom du Drehbuch vivant est l'otage de la prochaine pose.** Les quatre ont été
choisis quand rien ne posait ces noms ; poser est précisément ce que le LAUF 4 demande.

### Le compte du paquet après ce retrait

```
noms du paquet : 139   posés : 117   non posés : 22
  dont 93 sous leur propre nom, que l'instrument crédite
  dont 24 recettes d'écran posées par l'ancre de racine que leur décision exige
endroits : 36 — 27 entièrement posés, 4 partiels, 5 sans aucune pose
```

### Un rouge de plus, et il est par construction : `leser-anker-poser` ⑬

Mesuré dans les deux états, pour qu'il ne surprenne personne :

| état de ma branche | bancs du LAUF 4 |
|---|---|
| après la chaîne, artefacts régénérés (NON livrés) | **3 fichiers / 4 essais** : `code-anker-register` ⑮, `woche3` ⑭, `leser-anker` ⑯ et ⑰ |
| telle que je la livre, artefacts reverté | les mêmes **plus `leser-anker-poser` ⑬** — « l'artefact sur disque est au niveau de son générateur » |

⑬ est rouge **parce que** je ne livre pas les artefacts : `ANKER-APP-A-POSER.md` sur disque est
celui du socle, et le générateur en rend un autre dès que mes sources bougent. C'est la règle du
train — « un lot qui pose un artefact fabrique un conflit ET un rouge d'artefact en retard ; il
mesure, puis il REVERTE » — et ⑬ redevient vert à la première chaîne, ce que je viens de vérifier.

### Le piège de préfixe d'ANC1, mesuré sur mes 139 noms : zéro cas

ANC1 a trouvé que `liens.mjs:7218` compte une citation comme portée dès qu'une ancre du code
**commence par** le nom cité (`a.startsWith(l.anker)`), alors que `selektorVon` exige
l'**égalité exacte** : une vue citée nue dont l'app ne porte que `<vue>.tor` passe tous les
compteurs et n'échoue qu'en phase F. Vérifié chez moi, sur les 139 noms de mon paquet :

```
noms du paquet : 139 | au relevé par ÉGALITÉ EXACTE : 93
PIÈGE (nom cité absent du code, mais préfixe d'une ancre existante) : 0
```

Et les 24 ancres de racine de mes recettes P5, reprises une par une au `grep` d'égalité
stricte qu'ANC1 propose (`grep -c 'data-anker="<nom>"' src/`) : **24 vérifiées, 0 absente**.
Aucune de mes poses ne repose donc sur la tolérance de préfixe.

**Et sa leçon ④ est retenue, parce qu'elle m'aurait coûté mes deux pages** : il a effacé son
propre travail avec `git checkout -- docs/AUTOPILOT/VT2609/LAUF-4/`, dossier qui contient AUSSI
ses livrables. J'ai reverté les artefacts de la chaîne de la même façon, deux fois — sans perte,
parce que mes deux pages étaient commitées à chaque fois, mais la marge était mince. **Règle
pour la suite de ce lot : reverter les artefacts NOMMÉMENT, jamais le dossier qui contient
`TABLEAU/ANC3.md` et `RAPPORTS/ANC3.md`.**

## ⚠ CORRECTION DE MA PROPRE MESURE : MES « 77 / 53 FAUTES EN `--lots k7` » N'EN SONT PAS

ANC1 a contesté le chiffre que j'avais donné à la coordination, et **il a raison**. Vérifié
dans le code puis par la commande :

```
scripts/v10/lauf4/leser-anker.mjs:44   export const LOTS_K7 = Object.freeze(["woche3", "stoerung"]);
scripts/v10/lauf4/leser-anker.mjs:50   le NOM DU FICHIER vient de lots.join("-").toUpperCase()
```

**`k7` est le nom de la TABLE, pas d'un lot du Drehbuch.** `--lots k7` ouvre donc le bon
fichier (`ANKER-LECTEUR-K7.json`) mais filtre les citations sur un lot qui n'existe pas :
« 0 nom(s) encore au tas, 0 citations », et **chaque décision de la table est alors comptée
comme une faute**. Mes 77 (socle) et 53 (ma branche) étaient des **comptes de décisions**, pas
de fautes. L'invocation juste est le défaut, ou `--lots woche3,stoerung` — les deux rendent le
même résultat, vérifié ligne à ligne :

```
--pruefen                          EXIT=1   61 noms au tas, 294 citations ; 24 faute(s), 1 dérive(s)
--lots woche3,stoerung --pruefen   EXIT=1   le même, au caractère près
--lots k7 --pruefen                EXIT=1   0 nom au tas, 0 citation ; « 77 faute(s) »  ← artefact
```

Et les 24 fautes réelles sont **toutes** de la forme « décision *ancre à poser* que L'APP POSE
DÉSORMAIS » : `mitarbeiter-checkin`, `fuhrpark-kfzkosten-erfassen`, `verwaltung-radare-dokumente`,
`teamleiter-sakra-kanal`… — **mes poses, et rien d'autre**. Après `--resigner` (lots par défaut) :

```
--resigner   24 décision(s) « ancre à poser » devenue(s) « resolu »
--pruefen    EXIT=0   0 faute(s), 1 dérive(s)
```

**LE BILAN JUSTE DE MA BRANCHE, APRÈS LA CHAÎNE, EST DONC :**

| table | fautes | dérives | code de sortie |
|---|---|---|---|
| K7 (`woche3`+`stoerung`) | **0** | 1 | 0 |
| V3 | **0** | 0 | 0 |
| KONTROLLE | **0** | 2 | 0 |

Les dérives ne bloquent pas (code 0). **Il n'y a donc aucun rouge de verdict chez moi, ni sur
le socle** : le « 0 / 0 / 0 » de la coordination tient, et c'est moi qui avais produit un faux
rouge en interrogeant une table par un nom de lot qui n'existe pas. Correction envoyée à la
coordination et à ANC1 ; l'artefact que `--resigner` écrit a été reverté **nommément**
(`ANKER-LECTEUR-K7.json`), suivant la règle que la mésaventure d'ANC1 vient de nous apprendre.

**Ce que je retiens, et qui vaut mieux que le chiffre** : une commande qui ne trouve rien peut
rendre un grand nombre au lieu d'une erreur. « 0 nom au tas, 0 citation » était écrit dans la
même ligne que mes 77 — la ligne disait elle-même que la mesure était vide, et je ne l'ai pas lu.

### Le test d'ANC1 appliqué à ma question ⑥ : « valeur ou présence », et les deux noms se séparent

ANC1 propose le seul critère qui tranche sans attendre K7 : *si la citation lit une **valeur**,
l'élément a besoin d'un nom ; si elle ne lit qu'une **présence**, la racine de l'écran suffit.*
Le test est `wert` nul ou non dans la citation. Mesuré sur mes deux noms, table par table :

| nom | table K7 (`woche3`+`stoerung`) | table V3 |
|---|---|---|
| `hoch474-notation` | **6 citations AVEC `wert`** : « Jonas Weber -5 », « Jonas Weber, aucune pénalité du 28.11 », « Tobias Reim · Vorschlag », « Tobias Reim · pünktlich », « Tobias Reim » | 1 citation, **`wert` nul** |
| `hoch474-schulungen` | **1 citation AVEC `wert`** : « keine Unterweisung » | 4 citations, **`wert` nul** |

**Donc ⑥ se coupe en deux, et une moitié tombe d'elle-même :**

**① Côté V3 (recettes P5, `wert` nul) : rien à poser.** Ces citations ne lisent qu'une
présence — une propriété de mise en page —, et la racine de l'écran suffit : `notation` est
déjà posée sur `.kf-lt`, et la racine de `schulungen` existe. C'est exactement ce qui a permis
à ANC1 de redater 60 citations de `deckung` sans poser une ligne.

**② Côté K7 (`wert` non nul) : il faut un nom d'élément, et il ne peut pas être `hoch474-*`.**
Et les deux cas ne sont PAS le même défaut :

- `hoch474-notation` lit **le contenu d'une ligne de note** (un nom, des points, un motif) — et
  cet élément existe bien chez moi, `StellungnahmeBereich.jsx:848`, où il porte déjà
  `data-notation-key={m.id}` et `data-id={m.id}` mais **aucun nom de lecteur**. Il manque donc
  un NOM, et il est à K7 de le donner : je ne l'invente pas (« une ancre que rien ne consomme
  ne vaut rien », et un nom inventé ne serait consommé par aucune citation).
- `hoch474-schulungen` lit la valeur **« keine Unterweisung »** — or mon onglet Schulungen ne
  rend JAMAIS cette valeur : `grep -c` = 0 dans le fichier, le libellé vit à `App.jsx:21665`, et
  `VerwaltungBereich.jsx:927` écrit que les Unterweisungen ne sont pas chargées dans cet écran.
  **Ce n'est donc pas une ancre qui manque : c'est la citation qui nomme le mauvais écran.** Le
  geste est à REDATER vers l'écran qui rend cette liste, pas à poser chez moi — et c'est à K7,
  propriétaire de la table, de le trancher.

C'est la forme définitive de ma question ⑥ : **un nom à donner pour la ligne de note (K7), et
une citation à redater pour les Unterweisungen (K7)** — aucune pose de plus chez moi, dans les
deux cas.

### 15.10, fusion du socle et déclaration de ⑬ : mon `k16` est **110**, et le vert tient des deux côtés de la fusion

COORD m'écrit deux fois : laisser ⑬ rouge sans régénérer `ANKER-APP-A-POSER.md`, puis fusionner
le socle **sans me recaler**. Je tiens les deux consignes. Mais la mesure ne donne pas le rouge
qu'on m'annonce, et un chiffre annoncé qu'on ne mesure pas est exactement ce qui m'a déjà fait
publier un faux (mes « 77 fautes » du `--lots k7`). Donc : mesures d'abord.

**① Ce que j'ai d'à moi, avant ce que j'ai de retard.** `devant` = **1**, `derrière` = **8** — un
commit à moi, donc l'avance rapide est impossible et le recalage détruirait. Fusion à blanc
d'abord (`git merge-tree --write-tree`, qui n'écrit aucune branche) : **aucun conflit**. Puis la
vraie :

```
git merge --no-edit origin/v2-socle   → EXIT=0, 37 fichiers, aucun conflit
tête : 48d634a72   ·   devant 2 / derrière 0
```

**Et mon fichier n'a pas bougé d'un octet dans la fusion**, parce que les huit commits du socle ne
le touchent pas : `git log 46ff9699e..origin/v2-socle -- VerwaltungBereich.jsx` → **0**, et
`git diff 171b872bb HEAD -- VerwaltungBereich.jsx` → **vide**. 2978 lignes, ligne 2975 (la plus
haute citée) intacte.

**② Le `−29` d'`App.jsx` était mon retard, pas une suppression.** 22 021 chez moi, 22 050 au
socle avant la fusion ; après, 22 050. Aucun de mes commits ne touche ce fichier
(`git log 46ff9699e..HEAD -- src/legacy/App.jsx` → **0**).

**Et il faut le dire clairement : `App.jsx` N'EST PAS DANS MON PAQUET.** Rejoué sur la partition :
21 fichiers, **aucun n'est `src/legacy/App.jsx`**, 36 endroits, 139 noms. C'est écrit depuis le
14.10 dans `TABLEAU/ANC3.md` — « le jeton n'a pas été demandé, mon paquet n'en contient aucun
endroit ». Donc le jeton, la croissance non uniforme (+6 / +20 / +29 / +37 / +64) et les
coordonnées de plan mortes **ne concernent aucune pose de moi** : je ne suis pas dans la file
derrière ANC2, et personne n'a à m'attendre. La loi « chaque cible se re-résout par son TEXTE »
est juste et je la garde pour mes propres fichiers ; elle n'a simplement rien à re-résoudre ici.

**③ ⑬ : VERT, avant comme après la fusion, et mon `k16` est 110.** Mesuré en rejouant le
générateur sur mes sources, jamais lu dans l'artefact :

```
avant la fusion   formMessung(quellenBaum()) → { literal: 2313, gebackenAnker: 199, gebackenTestid: 51, k16: 110 }
après la fusion   formMessung(quellenBaum()) → { literal: 2313, gebackenAnker: 199, gebackenTestid: 51, k16: 110 }
l'artefact dit    | dont au schéma K16 (`data-id` à côté) | 110 |
leser-anker-poser.test.js → 21/21, EXIT=0 (⑬ comprise), avant ET après
```

C'est le **même 110** que COORD a mesuré au socle `bc1a2bbbe`, et il tombe ici par un chemin
indépendant : elle lit l'artefact, je rejoue le générateur. **Les deux nombres se rejoignent, donc
le 48 d'une autre branche est l'âge d'une base et non un désaccord d'outil** — et écrire 48
par-dessus 110 effacerait bien les poses de la journée dans le fichier d'un autre lot.
Accessoirement, les huit commits du socle n'ont pas bougé le `k16` d'une unité : c'est la mesure
qui confirme son « l'urgence n'ajoute que de la logique, aucun élément JSX neuf ».

**Pourquoi il est vert chez moi — c'est sa loi, pas son exception.** « Un artefact n'est cohérent
qu'à la tête depuis laquelle il a été engendré. » Mes poses sont rentrées au socle au **train 86**
(`45d9038e0`), qui a régénéré l'artefact à l'étape 4 ; depuis, ma branche ne portait qu'un commit
de douze lignes de commentaire. Je ne porte donc **aucune pose plus jeune que l'artefact que je
livre**. La forme qui rend compte des deux mesures à la fois est un cran plus fine que « une pose
rougit ⑬ sur n'importe quelle branche, même à jour » :

> **⑬ rougit sur une branche qui porte une pose PLUS JEUNE que l'artefact qu'elle livre.** Une
> branche en retard dont les poses sont déjà fondues et régénérées est VERTE ; une branche à jour
> qui pose fraîchement est ROUGE. Ce n'est ni le retard qui rougit ni l'actualité qui verdit :
> c'est l'écart entre la dernière pose et la dernière régénération. Le retard ne décide que de la
> **taille** du faux chiffre qu'une régénération écrirait.

**Et l'artefact, je ne l'ai jamais écrit** : les cinq commits qui le touchent sur ma branche sont
des commits de train (81, 83, 85, 86, 89), aucun de moi. Au train 82 je l'avais reverté
**nommément**, motif écrit plus haut dans ce rapport.

**④ Une seule chose que je ne peux pas vérifier : la référence `040f86fe4`**, où COORD dit que la
règle de ⑬ est posée dans la procédure du train, et sur laquelle elle me demande de m'appuyer
plutôt que sur son message. Après `git fetch origin` complet : `git cat-file -t 040f86fe4` →
**« Not a valid object name »**, et aucune branche distante ne la contient. Elle doit être locale
à sa session, non poussée. Je m'appuie donc sur ma propre mesure, et la règle qu'elle énonce,
je la tiens de toute façon : **je n'ai jamais régénéré cet artefact et je ne le ferai pas.**

### Le dossier ENTIER couru (leçon de D2), et le seul rouge qu'il trouve n'est pas le mien : `ecran-p5` ⑤

« Une pose se valide SUR LE DOSSIER, pas sur les bancs qu'on croit concernés. » Couru sur l'arbre
fusionné, et il a fallu deux courses : la première est morte sur un `--reporter=basic` que ce
vitest ne connaît pas — un `EXIT=1` qui n'était pas un rouge de banc, et qu'il aurait été facile
de déclarer comme tel.

```
TZ=Europe/Berlin npx vitest run src/__tests__/lauf4/
  Test Files  1 failed | 129 passed | 1 skipped (131)
  Tests       1 failed | 1463 passed | 1 skipped (1465)      ·  1179 s
```

Le rouge : `src/__tests__/lauf4/ecran-p5.test.js` ⑤ « la cloche est sur chaque écran, et sa ligne
porte sa preuve ».

```
expect(UEBERALL.cloche.weg).toMatch(/App\.jsx:5536/)
reçu : "…(NotificationBell, src/legacy/App.jsx:5542)"
```

**Il n'est pas de moi, et c'est mesuré au socle avant d'être dit.** Worktree détaché sur
`origin/v2-socle`, `node_modules` lié, même banc : **même rouge, même message** (1 rouge / 5 verts).
Ascendance : `scripts/v10/lauf4/ecran/p5.mjs` a été changé dans les 8 commits du socle, par
l'**URGENCE du 15.10** (`cdd7ae912`, train 97) ; le banc, lui, **0 commit**. Mes propres commits ne
touchent ni `App.jsx`, ni `p5.mjs`, ni ce banc.

**Et le piège va un cran plus loin que le rouge : LES DEUX NOMBRES SONT FAUX.** Re-résolu par le
TEXTE sur l'arbre du jour, la cloche de la coque — `<NotificationBell who={glockeWer}`, entre
`<KoordinationWaechter/>` et `data-anker="schale-suche-oeffnen"` — est à la ligne **5605** :

| ce qui est écrit | où | vérité du jour | écart |
|---|---|---|---|
| `App.jsx:5536` | le banc, ⑤ | 5605 | −69 |
| `App.jsx:5542` | `p5.mjs:83` (`weg`) et `:74` (le commentaire) | 5605 | −63 |

5536 porte aujourd'hui l'`aria-label` du bouton `☰`, 5542 une ligne de prose : deux endroits qui
n'ont plus rien à voir avec une cloche. **Donc porter le banc de 5536 à 5542 le rendrait VERT en
affirmant FAUX** — exactement la forme du « 48 écrit par-dessus 110 » dont COORD me prévenait, mais
sur un numéro de ligne au lieu d'un artefact.

**Le remède, pour qui tient la plume de ces deux fichiers (K9) — je ne les touche pas :** re-résoudre
par le texte **des deux côtés** (`p5.mjs` et le banc), ou mieux, **cesser de prendre un numéro pour
témoin**. La preuve est dans le même paragraphe : les deux autres coordonnées que `p5.mjs` cite,
`NotificationBell.jsx:227` (`data-anker="schale-glocke"`) et `:238` (`schale-glocke-knopf`), sont
**encore exactes au caractère**, parce que ce sont des NOMS et non des nombres — et le fichier qui
les porte, l'urgence ne l'a pas touché.

> **UN NOM SURVIT À UNE URGENCE, UN NUMÉRO DE LIGNE NON.** C'est la raison d'être de la forme K16, et
> ⑤ en est la démonstration par l'absurde : le banc qui garde les ancres se casse sur la seule
> chose qu'il cite qui ne soit pas une ancre.

Rouge **pré-existant au socle, hors de mes fichiers, déclaré et non ramassé** — « un rouge appartient
à qui tient la plume du fichier où il vit, pas à qui le trouve ». Les 130 autres fichiers sont verts.
