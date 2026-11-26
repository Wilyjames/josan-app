# Art. 13 · Textfassung 3 — Vorschlag (M9, nur Vorschlag ; die Eigentümerin entscheidet)

`src/modules/tagesbericht/konstanten.js` bleibt unberührt. Grundlage ist `HINWEIS_TEXT` in Textfassung 2, wie auf `m9/tb-integration`.

**Anlass.** Mit `tagesbericht:kompakt` AN hat jede Aufgabe nur noch „Erledigt“. Bezug zu Ziel und Hindernis werden nicht mehr angeboten. Ein „Geplant“ gilt für den ganzen Tag und steht am Ende (`tagesbericht_tage.geplant`). Der Text von Fassung 2 beschreibt aber noch Geplant, Zielbezug und Hindernis **je Aufgabe**.

Alte Tage werden nie umgeschrieben: ihre Angaben je Aufgabe bleiben, und der Text muss sie weiter nennen. Der Text gilt bei AN und bei AUS (der Schlüssel kann zurück), deshalb spricht Fassung 3 von „je nach Einstellung“.

## 1 · Absatz „Wozu“ — erster Satz

ALT:
> Wozu: Der Tagesbericht dokumentiert deine Büroarbeit je Funktion und Aufgabe (Erledigt, Geplant, Zielbezug & Hindernisse), deinen Tagesstatus und deine Uhrzeiten.

NEU:
> Wozu: Der Tagesbericht dokumentiert deine Büroarbeit je Funktion und Aufgabe (Erledigt; je nach Einstellung auch Geplant, Zielbezug & Hindernisse je Aufgabe), was du für den Tag geplant hast („Geplant“ für den ganzen Tag), deinen Tagesstatus und deine Uhrzeiten.

Was sich ändert: das neue Feld für den ganzen Tag wird genannt, und die Angaben je Aufgabe hängen von der Einstellung ab. Der Rest des Absatzes bleibt.

## 2 · Absatz „Wiederkehrende Aufgaben“ — erster Satz

ALT:
> … sucht die App in den Texten „Erledigt“ und „Geplant“ der letzten 28 Tage nach Texten, die in einer Funktion an mindestens drei verschiedenen Tagen vorkommen, …

NEU:
> … sucht die App in den Texten „Erledigt“ und „Geplant“ einer Aufgabe der letzten 28 Tage nach Texten, die in einer Funktion an mindestens drei verschiedenen Tagen vorkommen, … Das „Geplant“ für den ganzen Tag gehört zu keiner Funktion und wird dafür nicht ausgewertet.

Was sich ändert: es wird gesagt, dass das neue Feld nicht ausgewertet wird. Laut Fiche liest der Server je Aufgabe, nie das Tagesfeld.

## 3 · Absatz „Ziele“ — der Satz zu Bezug und Hindernis

ALT:
> Zu einer Aufgabe deines Tages kannst du einen Bezug zu einem Ziel und ein Hindernis mit einer Art aus einer festen Liste angeben; beides gehört zu deinem Bericht.

NEU:
> Je nach Einstellung kannst du zu einer Aufgabe deines Tages einen Bezug zu einem Ziel und ein Hindernis mit einer Art aus einer festen Liste angeben; schon gemachte Angaben bleiben sichtbar und gehören zu deinem Bericht, auch wenn sie nicht mehr angeboten werden.

Was sich ändert: was nicht mehr angeboten wird, bleibt trotzdem gespeichert. Für alte Einträge gilt weiter die Zählung je Funktion und Quartal. Aufbewahrung und Rechtsgrundlage bleiben.

## 4 · Unverändert, geprüft

- „Vorschlag aus dem Cockpit“: „dein letzter Tag mit Geplant“ stimmt weiter. Der Client nimmt das Tagesfeld dazu.
- „Wie lange“: das Tagesfeld geht mit seinem Tag (die Purge löscht ganze Zeilen).
- „Deine Rechte“: Auskunft über `tag_json`, mit Tagesfeld ; Schwärzen des Tagesfelds (`text_schwaerzen`, feld „geplant“ ohne Aufgabe).

## 5 · Offen für die Eigentümerin (nicht Kompakt, aber in der Integration)

- **D5 · Fristen** (`tagesbericht:fristen`) speichert, **wer** eine Frist erledigt hat und wann (`tagesbericht_frist_erledigt.erledigt_von`). Die Auskunft enthält das, aufbewahrt bis zum Ende des dritten Kalenderjahres.
  - Fassung 2 nennt das nicht. Vorschlag eines Absatzes, VOR „Deine Rechte“:
    > Fristen: Sobald diese Funktion eingeschaltet ist, kann die Geschäftsführung einer Aufgabe eine wiederkehrende Frist geben. Wer die Funktion am Fälligkeitstag trägt (auch eine Vertretung), sieht die Frist und kann sie als erledigt melden; dabei werden die Person und der Tag festgehalten. Die Geschäftsführung und die Administration sehen Fristen nur je Funktion, nie wer erledigt hat. Aufbewahrung: bis zum Ende des dritten Kalenderjahres nach dem Fälligkeitstag. Rechtsgrundlage: wie oben, Art. 6 Abs. 1 lit. b DSGVO.
  - Zu prüfen: „nie wer erledigt hat“ gilt für das Cockpit (Fiche). Bitte bestätigen, dass kein anderer Bildschirm die Person zeigt.

## 6 · Umsetzung, wenn angenommen (nicht in diesem Lot)

- `HINWEIS_TEXT_FASSUNG` 2 → 3 und `HINWEIS_TEXT` ersetzen. Im selben Lot kommt eine Migration, die `tagesbericht_hinweis_textfassung()` auf 3 neu anlegt (Bank hinweis-angaben-pglite ⑧bis).
- Reihenfolge: zuerst der Client, dann die Migration.
- Ist 400000 (Fassung 2) noch nirgends gesetzt, kann die Eigentümerin Fassung 2 direkt durch diesen Text ersetzen. M8 entscheidet.
- Die Karte erscheint bei der neuen Fassung bei allen wieder. Eine Zahl am Text allein ändert nichts.

droits : Vorschlag auf m9/tb-integration, aucune pose ; aucune donnée personnelle
