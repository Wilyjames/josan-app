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
