# RÜCKWEG R1 · lohnSammelRepository.sammelFreigeben — Befund und Inhaber-Frage

Los K3-RUECKWEG · Zug `ext/train-r363.4s` · Zugkopf `3c4947cf1008a9e12476c8cf276a7623269e3c95`
Auftrag: FEHLER 66, zweite rote Zeile von `gate-sweep --rot` (#43, #36).

**Ergebnis in einem Satz: ich habe NICHTS am Code geändert. Der Rückweg, den die
Prüfung verlangt, würde Lohn-Freigaben im Bestand schreiben — das ist eine
Inhaber-Entscheidung, kein Los.**

---

## 1 · Die Zeile, gemessen

```
RÜCKWEG  R1  lohnSammelRepository.sammelFreigeben   src/modules/lohn/sammelfreigabe.js:145
```

### Erster Stand, auf dem sie erscheint

`gate-sweep --rot` auf jedem Stand einzeln gefahren, nicht abgeleitet:

| Stand | SHA | rote Zeilen | `sammelFreigeben` dabei |
|---|---|---|---|
| Prod-Basis `ext/train-r363` | `ad11ace5f` | 1 | nein |
| erster Eltern des Merges | `dffb0deed` | 1 | nein |
| **Train r363.3: merge `3f3ad1a77` (`fix/k3-lohn-sammelfreigabe`)** | **`e5bfca764`** | **2** | **ja — erster Stand** |
| Zugbasis `ext/train-r363.3m` | `0f1b13f0c` | 2 | ja |
| Zugkopf `ext/train-r363.4s` | `3c4947cf1` | 2 | ja |

**Nicht geerbt, kein Bestand.** Die Zeile kommt mit dem Zug-Merge `e5bfca764`
(Los 15-H1, `fix/k3-lohn-sammelfreigabe`). Auf der Prod-Basis `ad11ace5f` trägt
`gate-sweep --rot` nur eine Zeile, die bekannte `abwesenheitTor.erfassen`.

Die Datei wurde von `03b207f8a` eingeführt („15-H1 Sammel-Freigabe des
Lohn-Monats mit einer Rückfrage"), später von `55f70fa99` ergänzt.

### Kein Artefakt des Registers

Register (`src/diagnose/gate-sweep.json`, Tor 445) und Motor stimmen überein:

- `datei: "src/modules/lohn/sammelfreigabe.js"`, `zeile: 145` — korrekt, die
  Signatur steht wirklich auf 145.
- `kontrollen.RÜCKWEG = { stand: "rot", grund: "R1" }` — dasselbe, was der
  Motor live aus der Quelle liest.

Die Zeilennummer ist nicht verschoben. `ERZEUGEN=1 gate-sweep` würde das
Register unverändert neu stempeln und die Zeile nicht entfernen. Der Weg
„Register nachziehen" fällt damit weg.

---

## 2 · Was die Prüfung „RÜCKWEG R1" verlangt

Code: `scripts/v10/gardes/gate-sweep.mjs:1962–2089` (Kontrolle ⑪).
Vier Fragen in dieser Reihenfolge, nur die letzte beschuldigt:

- `scripts/v10/gardes/gate-sweep.mjs:1971` — das Tor schreibt nicht → `ohne`
- `:1972` — das Tor IST selbst ein Rückweg → `ohne("R0")`
- `:1976` — das Tor stellt nur fest → `ohne("R3")`
- `:2004–2006` — `@rueckweg <Schwester>` von Hand erklärt **und geprüft**
- `:2013` — das Tor setzt einen Wert, macht sich also selbst rückgängig → `ohne("R2")`
- `:2018` — Archiv gibt nichts zurück → `ohne("R4")`
- `:2046–2056` — eine **Schwester desselben Repository**, deren Name zur Wurzel
  passt und die **mindestens ein gemeinsames geschriebenes Feld** berührt
- `:2088` — sonst: `rot("R1")`

Der Urteilstext des Motors nennt die Grenze selbst:

> `RÜCKWEG  rot  Kein symmetrisches Tor in diesem Repository: was das Tor setzt, lässt sich nicht zurücknehmen`

Entscheidend ist **„in diesem Repository"**. Die Schwestersuche läuft über
`tor.geschwister` (`:2046`), und `tor.geschwister` wird aus den Methoden
**eines** Repository-Objekts gebaut (`:2625–2653`).

---

## 3 · Die Ursache, mit Datei:Zeile

### a) `lohnSammelRepository` hat nur zwei Tore

`src/modules/lohn/sammelfreigabe.js:193–196`:

```js
export const lohnSammelRepository = seriellesRepository(LOHN_KONFIG_KEY, _roh, {
  nurLesen: ["sammelPruefen"],
  wache: torWache("lohn"),
});
```

`_roh` trägt genau zwei Methoden: `sammelPruefen` (`:136`, nur lesend) und
`sammelFreigeben` (`:145`, schreibend). Eine Schwester, die zurücknimmt, gibt
es in diesem Objekt nicht — die Suche auf `:2046` kann also nichts finden.

### b) Der Rückweg EXISTIERT — nur in einem anderen Repository

`src/modules/lohn/repository.js:620` — `lohnRepository.freigabeZuruecknehmen`.
Er ist die genaue Umkehrung, gemessen Feld für Feld:

| | `sammelFreigeben` | `freigabeZuruecknehmen` |
|---|---|---|
| Karte | `LOHN_FREIGABE_KEY` (`sammelfreigabe.js:179`) | `LOHN_FREIGABE_KEY` (`repository.js:630`) |
| Schlüssel | `freigabeSchluessel(monat, mitarbeiterId)` (`:164`) | `freigabeSchluessel(monat, mitarbeiterId)` (`:625`) |
| Status | `FREIGEGEBEN` (`:169`) | `ZURUECKGENOMMEN` (`:630`) |
| Rücknahme-Felder | hält sie durch (`:172–174`) | setzt sie (`:631–633`) |
| Recht | `lohnRolleFehler("lohn", …)` (`:147`) | `lohnRolleFehler("lohn", …)` (`:621`) |

`sammelFreigeben` bewahrt auf `:172–174` ausgerechnet die drei Felder
(`freigabeZurueckVon`, `freigabeZurueckTs`, `freigabeZurueckGrund`), die
`freigabeZuruecknehmen` schreibt. Die Sammel-Freigabe ist also bewusst auf
denselben Rückweg gebaut — n Sammel-Freigaben lassen sich heute Person für
Person mit `lohnRepository.freigabeZuruecknehmen` zurücknehmen.

**Das Rot ist eine Grenze der Messung, kein fehlender Rückweg im Geschäft.**
Die Prüfung sieht nur ein Repository-Objekt auf einmal; der Rückweg liegt im
Nachbarobjekt derselben Domäne.

### c) Die Marke `@rueckweg` kann es nicht heilen

`@rueckweg freigabeZuruecknehmen` über `:145` zu schreiben, wäre der
naheliegende Griff. Er wird abgewiesen: `:2004–2005` prüft die erklärte
Schwester gegen `tor.geschwister`, und `freigabeZuruecknehmen` steht nicht in
`lohnSammelRepository`. Der Motor sagt dazu ausdrücklich (`:1968–1970`): „eine
Deklaration, die eine nicht vorhandene Schwester nennt, wird abgewiesen, das
Tor bleibt rot". Eine Marke fabriziert hier also kein Grün.

---

## 4 · Warum ich NICHT baue — die Inhaber-Frage

Grün ist nur auf zwei Wegen erreichbar, und beide liegen außerhalb des Loses.

### Weg A — ein Sammel-Rückweg in `lohnSammelRepository`

Ein neues Tor (`sammelFreigabeZuruecknehmen`) in `lohnSammelRepository` würde
`:2046` erfüllen. Es würde aber `state:lohnfreigabe` schreiben, also
**Lohn-Freigaben im Bestand**: Status von `FREIGEGEBEN` auf
`ZURUECKGENOMMEN` setzen, für viele Personen in einem Lauf.

Damit greift die dritte Klausel meines Auftrags unmittelbar: berührt der
Rückweg Lohndaten oder Freigaben im Bestand, baue ich nicht, sondern melde
eine Inhaber-Frage — bei Daten gibt es keinen Import und kein Löschen ohne
Inhaber-Entscheid. Ein Sammel-Storno von Lohn-Freigaben ist genau so ein
Daten-Eingriff, und zwar ein breiter: ein Griff, viele Monate-Personen-Sätze.

Auch die weiche Variante hilft nicht. Ein bloß delegierender Zwilling von
`freigabeZuruecknehmen` in `lohnSammelRepository` wäre zwar additiv, wäre aber
ein **zweiter Schreibweg auf die Lohn-Freigaben**, der nur existiert, um eine
Messung zu bedienen. Das ist der „faux vert", vor dem der Kopf des
Gate-Sweep selbst warnt: ein Grün, das nicht aus einer Messung kommt, sondern
aus einem Formzufall.

### Weg B — die Schwestersuche über Repository-Grenzen hinweg öffnen

`:2046` auf die ganze Domäne statt auf ein Objekt zu erweitern, würde das Rot
ebenfalls tilgen. Das ändert aber die Messung für **alle** Tore des Hauses
(das Register führt 445+), kippt bestehende Rote und Grüne in beide
Richtungen und ist weder additiv noch risikolos. Eine Regeländerung am
Instrument ist keine Los-Entscheidung.

### Die Frage an den Inhaber

1. Soll die Sammel-Freigabe einen **Sammel-Rückweg** bekommen, der
   Lohn-Freigaben für viele Personen in einem Griff zurücknimmt — mit welchem
   Recht, mit welcher Pflicht-Begründung, und hinter welchem Schalter?
2. Oder gilt die Person-für-Person-Rücknahme über
   `lohnRepository.freigabeZuruecknehmen` als der Rückweg, und die rote Zeile
   wird als **bekannte Grenze der Messung** auf dem Zug getragen (so wie
   `abwesenheitTor.erfassen`)?

Bis zu dieser Entscheidung bleibt `src/modules/lohn/sammelfreigabe.js`
unberührt. Kein Recht gelockert, kein Schalter umgelegt, nichts gelöscht.

---

## 4b · Die Ursache bewiesen, nicht behauptet — zwei Messungen

Beide Versuche liefen im Arbeitsbaum und wurden danach zurückgenommen. Die
Quelldatei ist hinterher Byte für Byte die alte (`git diff` auf
`src/modules/lohn/sammelfreigabe.js` ist leer), und `gate-sweep --rot` trägt
die Zeile wieder.

**Versuch 1 — die Marke über die Repository-Grenze.** `@rueckweg
freigabeZuruecknehmen` über `sammelfreigabe.js:145` geschrieben:

```
RÜCKWEG  rot  Kein symmetrisches Tor in diesem Repository: was das Tor setzt, lässt sich nicht zurücknehmen
```

Unverändert rot. Die Marke wird abgewiesen, weil die genannte Schwester nicht
in `lohnSammelRepository` steht — wie `gate-sweep.mjs:2004–2005` es verlangt.
Der billige Griff trägt also nicht.

**Versuch 2 — eine Schwester IM Objekt.** Ein nur delegierendes
`sammelFreigabeZuruecknehmen` in `_roh`, das nichts selbst entscheidet und
`lohnRepository.freigabeZuruecknehmen` ruft:

```
RÜCKWEG  gruen  Symmetrisches Tor: sammelFreigabeZuruecknehmen
```

Grün. **Damit ist die Ursache gemessen und nicht geraten:** R1 hängt an der
Repository-Grenze der Schwestersuche, nicht an einem fehlenden Rückweg im
Geschäft. Der Rückweg ist da; die Prüfung sieht ihn nur nicht.

Versuch 2 zeigt auch, wie klein der Eingriff wäre, wenn der Inhaber ihn will —
und genau darum ist er eine Inhaber-Frage und keine Los-Entscheidung: ein
Dutzend Zeilen genügt, um einen zweiten Schreibweg auf die Lohn-Freigaben zu
öffnen. Die Größe des Diffs sagt nichts über die Größe der Folge.

---

## 5 · Nebenbefund: ein Rot auf dem Zugkopf, das nicht meine Zeile ist

Beim Fahren der Bank auf dem **Zugkopf `3c4947cf1`** (vor jeder Änderung von
mir) fällt eine Wanderung auf, die zehn Bank-Dateien und zwei Skripte rot
macht, alle mit derselben Meldung:

```
20261031124000_k3_dokumente_vorversionen_archiv.sql : DOK-SCHLANK : il reste des tables sans classe
```

Betroffen: `db-manifest vergleich` (Code 2), `rollen-inventar --neu` (Code 2),
`src/__tests__/rechte/rollen-inventar-wache.test.js` und die neun
`*-pglite.test.js` in `src/__tests__/lauf4/`.

Das ist **nicht** meine Zeile und nicht mein Los; die Wanderung liegt
außerhalb meines Blocks (`20261031123970`–`20261031123999`). Gemeldet, damit
der Leitstand sie zuordnet.

