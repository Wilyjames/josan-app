# ENTWURF · Datenschutzhinweis Tagesbericht (Art. 13 DSGVO) · Textfassung 2

Préparé par M8.ersatz-m3, 25.11.2026, **en lecture seule**. Rien n'est commité, rien n'est poussé, aucune app n'a été ouverte et aucune donnée n'a été lue en base. **Brouillon à faire valider par la propriétaire** avant tout passage au code.

**Tête lue** : `origin/claude/pensive-fermat-3zt4wa` @ **3c77592f31** (fetch du 25.11). Texte v1 : `src/modules/tagesbericht/konstanten.js:100-128` (`HINWEIS_TEXT`) ; `HINWEIS_TEXT_FASSUNG = 1` à `:91`.

**Format des sources** : `K:n` = `src/modules/tagesbericht/konstanten.js` ; `fiche X:n` = `docs/schalter/tagesbericht-X.md` ; `mig NNN:n` = `supabase/migrations/20261125NNN…sql` ; `basis:n` = `supabase/migrations/20261124210000_tagesbericht_basis.sql`. Tous les numéros de ligne sont pris @3c77592f31.

**Les marques `[ZU PRÜFEN Nr. x]`** servent seulement à la relecture. Aucune ne doit entrer dans `HINWEIS_TEXT` : le banc `datenschutz-hinweis.test.jsx:176-178` exige **exactement 4** crochets, et chacun doit nommer la Geschäftsführung (voir §5).

---

## 1. Der Text, Textfassung 2 (vollständig)

Chaque bloc ci-dessous est un élément du tableau `HINWEIS_TEXT`, dans l'ordre. Les blocs ① à ⑤ et ⑪ sont **inchangés** (octet pour octet v1). ⑥ à ⑩ sont **neufs**. ⑪ est **modifié** à un seul endroit. Les 4 trous (Platzhalter) de la v1 restent identiques et n'apparaissent chacun **qu'une fois**, parce que `hinweisTextMit` ne remplace que la première occurrence (`hinweisAngaben.js:108-115`).

> ① Verantwortlich: [Unternehmen, Anschrift, Kontakt — von der Geschäftsführung einzutragen].
>
> ② Wozu: Der Tagesbericht dokumentiert deine Büroarbeit je Funktion und Aufgabe (Erledigt, Geplant, Zielbezug & Hindernisse), deinen Tagesstatus und deine Uhrzeiten. Er dient der Abstimmung im Büro, der Planung und der Vertretung. Rechtsgrundlage: Art. 6 Abs. 1 lit. b DSGVO (Durchführung des Arbeitsverhältnisses); für den Status „Krank“ Art. 9 Abs. 2 lit. b DSGVO [Rechtsgrundlagen von der Geschäftsführung prüfen lassen]. Die Stunden gehen in keine Lohnabrechnung.
>
> ③ Wer sieht was: Du siehst deinen ganzen Bericht. Die Geschäftsführung und die Administration lesen alle Berichte. Qualitätsmanagement, Geschäftsführung und Administration sehen außerdem in der Ansicht „Tagesbericht · Stand“ (sobald sie eingeschaltet ist), an welchen Tagen dein Bericht noch fehlt — nur das Datum, nie Text, Status oder Uhrzeit — und können dich daran erinnern. Wer deine Funktion vertritt, sieht nur, an welchen Tagen sie zu vertreten ist — nie den Grund. Es gibt keine Weitergabe an Dritte außerhalb des Unternehmens, außer wie unten zur KI beschrieben.
>
> ④ Wie lange: Berichte (Texte, Status, Uhrzeiten, Änderungsvermerke) und Erinnerungen bis zum Ende des dritten Kalenderjahres nach dem Berichtstag, danach werden sie gelöscht. Entwürfe auf deinem Gerät höchstens 14 Tage; beim Abmelden werden sie sofort gelöscht. Vorschläge, die du nicht übernimmst, 90 Tage. Wenn du einen Text änderst, wird der alte Text nicht aufbewahrt — nur, dass er geändert wurde.
>
> ⑤ KI: Josan, der Assistent der App, kann dir einen Entwurf oder eine Formulierung vorschlagen. Dafür kann der betreffende Text an das Sprachmodell eines Dienstleisters übermittelt werden [Anbieter und Vertrag nach Art. 28 DSGVO — von der Geschäftsführung einzutragen]. Josan schlägt nur vor: Nichts wird ohne deine Bestätigung übernommen. Status und Uhrzeiten setzt die KI nie, Lohndaten werden nie übermittelt. Es gibt keine automatisierte Entscheidung über dich (Art. 22 DSGVO).
>
> ⑥ **Wiederkehrende Aufgaben:** Sobald diese Funktion eingeschaltet ist, sucht die App in den Texten „Erledigt“ und „Geplant“ der letzten 28 Tage nach Texten, die in einer Funktion an mindestens drei verschiedenen Tagen vorkommen, und schlägt sie der Geschäftsführung als feste Aufgabe dieser Funktion vor. Ausgewertet wird nur je Funktion, nie je Person: Ein Vorschlag nennt keine Person und keinen Verfasser; stammt ein Text von weniger als zwei Personen, zeigt er weder Tage noch Anzahl. Texte mit Beträgen oder Namen werden nie vorgeschlagen. Die Vorschläge sehen nur die Geschäftsführung und die Administration; sie übernehmen einen Vorschlag als Aufgabe oder lehnen ihn mit Grund ab. Gespeichert wird nur diese Entscheidung — mit Funktion, Grund und einem Prüfwert des Textes, nie dem Text selbst und nie einer Person; sie wird nicht gelöscht, damit ein abgelehnter Vorschlag nicht wiederkommt [ZU PRÜFEN Nr. 7]. Rechtsgrundlage: wie oben, Art. 6 Abs. 1 lit. b DSGVO.
>
> ⑦ **Ziele:** Sobald diese Funktion eingeschaltet ist, dienen Ziele der Steuerung der Arbeit und der Unterstützung, nicht der Leistungsbeurteilung einzelner Personen. Die Geschäftsführung und die Administration setzen je Funktion und Kalenderquartal ein Funktionsziel; Messpunkte tragen sie oder wer die Funktion innehat ein. Ein Entwicklungsziel wird mit dir vereinbart und von der Geschäftsführung oder der Administration festgehalten; es hat kein Ergebnis und keine Kennzahl, seinen Stand führst nur du, und lesen können es nur du, die Geschäftsführung und die Administration. Zu einer Aufgabe deines Tages kannst du einen Bezug zu einem Ziel und ein Hindernis mit einer Art aus einer festen Liste angeben; beides gehört zu deinem Bericht. Die Geschäftsführung und die Administration sehen Zählungen nur je Funktion und je ganzem Quartal, nie je Person; schreiben in einer Funktion weniger als zwei Personen, erscheint keine eigene Zahl, und Auszüge aus Hindernissen werden ohne Namen gezeigt. Es gibt keine Skala, keine Note, keine Rangfolge, keinen Vergleich zwischen Personen und keinen Bezug zur Vergütung. Aufbewahrung: Bezug und Hindernis wie dein Bericht; Ziele mit Meilensteinen und Messpunkten bis zum Ende des dritten Kalenderjahres nach dem Ende ihres Zeitraums — ein Ziel, auf das ein noch aufbewahrter Bericht, ein noch aufbewahrtes Ziel oder ein noch aufbewahrtes Zielgespräch verweist, bleibt so lange wie dieses. Rechtsgrundlage: wie oben, Art. 6 Abs. 1 lit. b DSGVO [ZU PRÜFEN Nr. 2].
>
> ⑧ **Zielgespräch:** Sobald diese Funktion eingeschaltet ist, kann die Geschäftsführung mit dir ein Zielgespräch planen — zur Unterstützung und gemeinsamen Planung, nicht zur Leistungsbeurteilung. Deine Vorbereitung (eigene Ziele, „Meine Punkte“) bleibt privat, bis du sie für das Gespräch freigibst. Das Protokoll schreibt die Geschäftsführung in fester Form (Rückblick, Hindernisse und Unterstützung, Entwicklungsziele, Vereinbarungen) — ohne Zahl, Note, Skala, Rangfolge oder Bezug zu einer Prämie. Du siehst es nach dem Abschluss und kannst es innerhalb von 14 Tagen bestätigen — erst dann entstehen die vereinbarten Entwicklungsziele — oder eine Stellungnahme schreiben, die unverändert angehängt bleibt. Ohne Antwort gilt es als „nicht bestätigt“, ohne Folgen. Die Administration kann die Gespräche lesen. Die Geschäftsführung und die Administration sehen in einer Übersicht je Person das letzte und das nächste Datum und den Stand — keine Zahl. Benachrichtigungen nennen keinen Inhalt. Aufbewahrung: bis zum Ende des dritten Kalenderjahres nach dem Tag des Gesprächs, mit Vorbereitung, Protokoll und Stellungnahme [ZU PRÜFEN Nr. 3]. Rechtsgrundlage: wie oben, Art. 6 Abs. 1 lit. b DSGVO [ZU PRÜFEN Nr. 2].
>
> ⑨ **Vorschlag aus dem Cockpit:** Sobald diese Funktion eingeschaltet ist, kann dir die App beim Schreiben deines Berichts einen Vorschlag zeigen, nur aus deinen eigenen Spuren: dein letzter Tag mit „Geplant“ (höchstens 14 Tage zurück), die Zahl deiner eigenen Vorgänge des Tages im Verlauf der App (nur Anzahl und Art des Vorgangs aus einer festen Liste — nie Inhalte, Namen oder Uhrzeiten, nie Lohn, Urlaub, Abwesenheit oder Zeiten) und die Zahl deiner an dem Tag erledigten Josan-Aufträge. Das gilt nur für heute und die sieben Tage davor; an einem Tag mit Status Urlaub, Krank oder Frei wird nichts gelesen. Der Vorschlag wird nur gezeigt: Nichts wird ohne deine Bestätigung übernommen. Er folgt festen Regeln; kein Text geht an ein Sprachmodell. Nur du siehst den Vorschlag; die Geschäftsführung und die Administration sehen weder den Vorschlag noch die Zahlen noch die Marke „aus Vorschlag“. Gespeichert werden nur diese Marke an deinem Eintrag (sie wird mit dem Bericht gelöscht) und, wenn du den Vorschlag abschaltest, diese Einstellung, bis du sie änderst. Mit „Vorschlag abschalten“ widersprichst du (Art. 21 DSGVO): Dann wird für deinen Bericht nichts mehr aus dem Cockpit gelesen. Rechtsgrundlage: [ZU PRÜFEN Nr. 1].
>
> ⑩ **Abläufe:** Sobald diese Funktion eingeschaltet ist, kann die Geschäftsführung einen Ablauf über mehrere Funktionen starten, zum Beispiel einen Monatsabschluss. Jeder Schritt wird eine Aufgabe bei der Person, die die Funktion an diesem Tag trägt — auch bei einer Vertretung. Wer seinen Schritt erledigt, meldet das und gibt an die nächste Funktion weiter; dabei wird festgehalten, wer weitergegeben hat. Wer in einem Ablauf seinen Schritt weitergibt, sieht, wer die nächste Funktion heute trägt (auch eine Vertretung); ein Grund wird nie angezeigt. Die Geschäftsführung und die Administration sehen die Träger der Funktionen ihrer Abläufe, höchstens sieben Tage zurück und voraus. Ein Ablauf liest keine Lohndaten und verweist auf keine. Aufbewahrung: [ZU PRÜFEN Nr. 4]. Rechtsgrundlage: wie oben, Art. 6 Abs. 1 lit. b DSGVO.
>
> ⑪ Deine Rechte: Auskunft (Art. 15) — unter „Meine Daten“; Berichtigung (Art. 16) — du änderst deinen Bericht selbst; Löschung (Art. 17) — „Verlauf schwärzen“ unter „Meine Daten“ oder Antrag an die Geschäftsführung; Einschränkung (Art. 18); Datenübertragbarkeit (Art. 20) — „Als Datei herunterladen“; Widerspruch (Art. 21)**, beim Vorschlag aus dem Cockpit mit „Vorschlag abschalten“**. Beschwerde bei der Aufsichtsbehörde (Art. 77): Der Landesbeauftragte für den Datenschutz und die Informationsfreiheit Rheinland-Pfalz.
>
> ⑫ [Unterschrift der Geschäftsführung und Datum — von der Geschäftsführung einzutragen]

(Le gras ci-dessus ne marque que les ajouts pour la relecture. Le texte reste du **texte nu**, sans HTML ni Markdown : `K:94-99`.)

**Le ton** : tutoiement, phrases courtes, « Kopf: Text », « Sobald … eingeschaltet ist » comme la v1 (`K:109`). Chaque Kopf neuf fait ≤ 31 caractères, sans « : » ni « [ » : c'est la règle de `Absatz` (`DatenschutzHinweis.jsx:53-55`), qui met le Kopf en gras. Les trois blocs « Rechtsgrundlage: wie oben » renvoient au trou unique « [Rechtsgrundlagen … prüfen lassen] » de ② : la vérification de la GF couvre ainsi tout le texte.

---

## 2. Diff v1 → v2 (ajouts et modifications seulement)

```diff
@@ HINWEIS_TEXT : après ⑤ « KI: … (Art. 22 DSGVO). », avant ⑪ « Deine Rechte: … » @@
+ "Wiederkehrende Aufgaben: Sobald diese Funktion eingeschaltet ist, sucht die App in den Texten „Erledigt“ und „Geplant“ der letzten 28 Tage nach Texten, die in einer Funktion an mindestens drei verschiedenen Tagen vorkommen, und schlägt sie der Geschäftsführung als feste Aufgabe dieser Funktion vor. Ausgewertet wird nur je Funktion, nie je Person: Ein Vorschlag nennt keine Person und keinen Verfasser; stammt ein Text von weniger als zwei Personen, zeigt er weder Tage noch Anzahl. Texte mit Beträgen oder Namen werden nie vorgeschlagen. Die Vorschläge sehen nur die Geschäftsführung und die Administration; sie übernehmen einen Vorschlag als Aufgabe oder lehnen ihn mit Grund ab. Gespeichert wird nur diese Entscheidung — mit Funktion, Grund und einem Prüfwert des Textes, nie dem Text selbst und nie einer Person; sie wird nicht gelöscht, damit ein abgelehnter Vorschlag nicht wiederkommt. Rechtsgrundlage: wie oben, Art. 6 Abs. 1 lit. b DSGVO.",
+ "Ziele: Sobald diese Funktion eingeschaltet ist, dienen Ziele der Steuerung der Arbeit und der Unterstützung, nicht der Leistungsbeurteilung einzelner Personen. Die Geschäftsführung und die Administration setzen je Funktion und Kalenderquartal ein Funktionsziel; Messpunkte tragen sie oder wer die Funktion innehat ein. Ein Entwicklungsziel wird mit dir vereinbart und von der Geschäftsführung oder der Administration festgehalten; es hat kein Ergebnis und keine Kennzahl, seinen Stand führst nur du, und lesen können es nur du, die Geschäftsführung und die Administration. Zu einer Aufgabe deines Tages kannst du einen Bezug zu einem Ziel und ein Hindernis mit einer Art aus einer festen Liste angeben; beides gehört zu deinem Bericht. Die Geschäftsführung und die Administration sehen Zählungen nur je Funktion und je ganzem Quartal, nie je Person; schreiben in einer Funktion weniger als zwei Personen, erscheint keine eigene Zahl, und Auszüge aus Hindernissen werden ohne Namen gezeigt. Es gibt keine Skala, keine Note, keine Rangfolge, keinen Vergleich zwischen Personen und keinen Bezug zur Vergütung. Aufbewahrung: Bezug und Hindernis wie dein Bericht; Ziele mit Meilensteinen und Messpunkten bis zum Ende des dritten Kalenderjahres nach dem Ende ihres Zeitraums — ein Ziel, auf das ein noch aufbewahrter Bericht, ein noch aufbewahrtes Ziel oder ein noch aufbewahrtes Zielgespräch verweist, bleibt so lange wie dieses. Rechtsgrundlage: wie oben, Art. 6 Abs. 1 lit. b DSGVO.",
+ "Zielgespräch: Sobald diese Funktion eingeschaltet ist, kann die Geschäftsführung mit dir ein Zielgespräch planen — zur Unterstützung und gemeinsamen Planung, nicht zur Leistungsbeurteilung. Deine Vorbereitung (eigene Ziele, „Meine Punkte“) bleibt privat, bis du sie für das Gespräch freigibst. Das Protokoll schreibt die Geschäftsführung in fester Form (Rückblick, Hindernisse und Unterstützung, Entwicklungsziele, Vereinbarungen) — ohne Zahl, Note, Skala, Rangfolge oder Bezug zu einer Prämie. Du siehst es nach dem Abschluss und kannst es innerhalb von 14 Tagen bestätigen — erst dann entstehen die vereinbarten Entwicklungsziele — oder eine Stellungnahme schreiben, die unverändert angehängt bleibt. Ohne Antwort gilt es als „nicht bestätigt“, ohne Folgen. Die Administration kann die Gespräche lesen. Die Geschäftsführung und die Administration sehen in einer Übersicht je Person das letzte und das nächste Datum und den Stand — keine Zahl. Benachrichtigungen nennen keinen Inhalt. Aufbewahrung: bis zum Ende des dritten Kalenderjahres nach dem Tag des Gesprächs, mit Vorbereitung, Protokoll und Stellungnahme. Rechtsgrundlage: wie oben, Art. 6 Abs. 1 lit. b DSGVO.",
+ "Vorschlag aus dem Cockpit: Sobald diese Funktion eingeschaltet ist, kann dir die App beim Schreiben deines Berichts einen Vorschlag zeigen, nur aus deinen eigenen Spuren: dein letzter Tag mit „Geplant“ (höchstens 14 Tage zurück), die Zahl deiner eigenen Vorgänge des Tages im Verlauf der App (nur Anzahl und Art des Vorgangs aus einer festen Liste — nie Inhalte, Namen oder Uhrzeiten, nie Lohn, Urlaub, Abwesenheit oder Zeiten) und die Zahl deiner an dem Tag erledigten Josan-Aufträge. Das gilt nur für heute und die sieben Tage davor; an einem Tag mit Status Urlaub, Krank oder Frei wird nichts gelesen. Der Vorschlag wird nur gezeigt: Nichts wird ohne deine Bestätigung übernommen. Er folgt festen Regeln; kein Text geht an ein Sprachmodell. Nur du siehst den Vorschlag; die Geschäftsführung und die Administration sehen weder den Vorschlag noch die Zahlen noch die Marke „aus Vorschlag“. Gespeichert werden nur diese Marke an deinem Eintrag (sie wird mit dem Bericht gelöscht) und, wenn du den Vorschlag abschaltest, diese Einstellung, bis du sie änderst. Mit „Vorschlag abschalten“ widersprichst du (Art. 21 DSGVO): Dann wird für deinen Bericht nichts mehr aus dem Cockpit gelesen. Rechtsgrundlage: ‹ZU PRÜFEN Nr. 1 — von der Inhaberin zu entscheiden›.",
+ "Abläufe: Sobald diese Funktion eingeschaltet ist, kann die Geschäftsführung einen Ablauf über mehrere Funktionen starten, zum Beispiel einen Monatsabschluss. Jeder Schritt wird eine Aufgabe bei der Person, die die Funktion an diesem Tag trägt — auch bei einer Vertretung. Wer seinen Schritt erledigt, meldet das und gibt an die nächste Funktion weiter; dabei wird festgehalten, wer weitergegeben hat. Wer in einem Ablauf seinen Schritt weitergibt, sieht, wer die nächste Funktion heute trägt (auch eine Vertretung); ein Grund wird nie angezeigt. Die Geschäftsführung und die Administration sehen die Träger der Funktionen ihrer Abläufe, höchstens sieben Tage zurück und voraus. Ein Ablauf liest keine Lohndaten und verweist auf keine. Aufbewahrung: ‹ZU PRÜFEN Nr. 4 — von der Inhaberin zu entscheiden›. Rechtsgrundlage: wie oben, Art. 6 Abs. 1 lit. b DSGVO.",

@@ ⑪ « Deine Rechte » (K:122-126) @@
- … Datenübertragbarkeit (Art. 20) — „Als Datei herunterladen“; Widerspruch (Art. 21). Beschwerde bei der Aufsichtsbehörde (Art. 77): …
+ … Datenübertragbarkeit (Art. 20) — „Als Datei herunterladen“; Widerspruch (Art. 21), beim Vorschlag aus dem Cockpit mit „Vorschlag abschalten“. Beschwerde bei der Aufsichtsbehörde (Art. 77): …

@@ K:91 @@
- export const HINWEIS_TEXT_FASSUNG = 1;
+ export const HINWEIS_TEXT_FASSUNG = 2;
```

Les deux `‹ZU PRÜFEN …›` du diff sont des **trous de relecture**. Ils doivent être remplacés par une phrase tranchée avant le code. Aucun autre bloc ne change : ① à ⑤ et ⑫ restent identiques octet pour octet.

---

## 3. Table des sources (chaque phrase neuve)

| # | Phrase (abrégée) | Source |
|---|---|---|
| **⑥ Wiederkehrende Aufgaben** | | |
| 6.1 | « Sobald diese Funktion eingeschaltet ist » | fiche lernen:3, :13-14 (clé propre, AUS à la pose) ; modèle de ton `K:109` |
| 6.2 | Textes « Erledigt » / « Geplant », 28 jours, ≥ 3 jours distincts, par fonction, proposés comme tâche fixe | fiche lernen:15, :20, :30 ; `src/modules/tagesbericht/lernen.js:24`, `:230-234` |
| 6.3 | Nur je Funktion, nie je Person ; kein Verfasser ; < 2 Personen → weder Tage noch Anzahl | fiche lernen:15, :31 |
| 6.4 | Beträge, Namen nie vorgeschlagen | fiche lernen:30 |
| 6.5 | Nur GF + Administration sehen ; übernehmen oder mit Grund ablehnen | fiche lernen:29 (leitung = `sonder.vollzugriff` ; droit « entscheiden » semé à GF et Administrator ; Teamleiter 42501), :32-33 |
| 6.6 | Gespeichert nur die Entscheidung : Funktion, Grund, Prüfwert, nie Text, nie Person ; nicht gelöscht ; kommt nicht wieder | fiche lernen:33-34 ; fiche aufbewahrung-loeschen:94 (`tagesbericht_lernentscheide` hors de la purge) |
| 6.7 | Rechtsgrundlage lit. b « wie oben » | `K:104` (base v1 pour la planification / l'organisation du travail, ② « der Planung ») |
| **⑦ Ziele** | | |
| 7.1 | Zweck « Steuerung der Arbeit und Unterstützung, nicht Leistungsbeurteilung einzelner Personen » | fiche ziele:54 (mot pour mot) |
| 7.2 | Funktionsziel je Funktion und Quartal, durch GF + Administration ; Messpunkte : sie oder Inhaber der Funktion | fiche ziele:29, :37 (« Administration eingeschlossen ») |
| 7.3 | Entwicklungsziel vereinbart, kein Ergebnis, keine Kennzahl, Stand nur die Person, lesbar Person + Leitung | fiche ziele:30 |
| 7.4 | Bezug zu Ziel + Hindernis (Art, liste fermée) sur la tâche du jour, dans le rapport | fiche ziele:31 ; liste `src/modules/tagesbericht/ziele.js:26-33`, mig 240000:148 |
| 7.5 | Zählungen nur je Funktion, ganzes Quartal, nie je Person ; < 2 Personen keine eigene Zahl ; Auszüge ohne Namen | fiche ziele:32-35 |
| 7.6 | Keine Skala, Note, Rangfolge, kein Vergleich, kein Bezug zur Vergütung | fiche ziele:38 |
| 7.7 | Aufbewahrung Bezug/Hindernis = Bericht | fiche aufbewahrung-loeschen:75 (`tagesbericht_eintraege`), `K:113-114` |
| 7.8 | Ziele, Meilensteine, Messpunkte : fin de la 3e année après la fin de la période ; un objectif cité reste aussi longtemps | fiche aufbewahrung-loeschen:29 (grenze), :82-83, :87, :92 ; décision R3 de la propriétaire :98 |
| 7.9 | Rechtsgrundlage lit. b | `K:104` → **[ZU PRÜFEN Nr. 2]** |
| **⑧ Zielgespräch** | | |
| 8.1 | GF plant ; Zweck « Unterstützung und gemeinsame Planung, keine Leistungsbeurteilung » | fiche zielgespraech:29, :45 (mot pour mot) |
| 8.2 | Vorbereitung privat bis zur Freigabe | fiche zielgespraech:30 |
| 8.3 | Protokoll in fester Form, ohne Zahl/Note/Skala/Rang/Prämie | fiche zielgespraech:15, :31 |
| 8.4 | Person sieht es nach Abschluss ; 14 Tage bestätigen (dann Entwicklungsziele) oder Stellungnahme unverändert ; ohne Antwort ohne Folgen | fiche zielgespraech:31-32 |
| 8.5 | Administration liest | fiche zielgespraech:29 |
| 8.6 | Übersicht je Person : letztes / nächstes Datum, Status, keine Zahl | fiche zielgespraech:33 |
| 8.7 | Glocken ohne Inhalt | fiche zielgespraech:34 |
| 8.8 | Aufbewahrung : fin de la 3e année après le jour de l'entretien, avec préparation, protocole, Stellungnahme | fiche aufbewahrung-loeschen:84-85, :92 ; mig 360000:19-21 → **[ZU PRÜFEN Nr. 3]** (fiche zielgespraech:45) |
| 8.9 | Rechtsgrundlage lit. b | `K:104` → **[ZU PRÜFEN Nr. 2]** |
| **⑨ Vorschlag aus dem Cockpit** | | |
| 9.1 | Vorschlag aus den eigenen Spuren ; nur gezeigt | fiche vorschlag:19 |
| 9.2 | Dernier jour avec « Geplant » ≤ 14 jours | fiche vorschlag:30 |
| 9.3 | Ses propres actions dans le Verlauf : nombre + type, liste fermée ; jamais contenu, nom, heure ; jamais paie, congé, absence, temps | fiche vorschlag:31 (liste `v_aktionen`, 26 codes ; « Nie ref, details, … Name, Uhrzeit ») ; `src/modules/tagesbericht/vorschlag.js` (`VORSCHLAG_AKTIONEN`) |
| 9.4 | Nombre de ses Josan-Aufträge faits ce jour-là | fiche vorschlag:32 |
| 9.5 | Heute bis heute − 7 ; Urlaub/Krank/Frei → rien lu | fiche vorschlag:29, :33 |
| 9.6 | Nichts ohne Bestätigung übernommen | fiche vorschlag:19 ; banc `vorschlag-panel.test.jsx` (fiche vorschlag:50 : « Übernehmen » n'écrit que dans le brouillon) |
| 9.7 | Regelbasiert, kein Sprachmodell | fiche vorschlag:38 |
| 9.8 | Nur du ; GF/Administration sehen weder Vorschlag, Zahl noch Marke | fiche vorschlag:28, :36 |
| 9.9 | Gespeichert nur Marke (mit Bericht gelöscht) + Einstellung bis Änderung | fiche vorschlag:35-37, :72 ; mig 350000:13-16 ; marque sur `tagesbericht_eintraege` → fiche aufbewahrung-loeschen:75 ; « Wieder einschalten » `VorschlagPanel.jsx:22` |
| 9.10 | « Vorschlag abschalten » = Widerspruch Art. 21 ; dann nichts mehr aus dem Cockpit gelesen | fiche vorschlag:37 ; `VorschlagPanel.jsx:72` (texte de la confirmation, mot pour mot), `:180` |
| 9.11 | Rechtsgrundlage | **[ZU PRÜFEN Nr. 1]** |
| **⑩ Abläufe** | | |
| 10.1 | GF startet einen Ablauf über mehrere Funktionen, z. B. Monatsabschluss | fiche ablauf:19, :31 |
| 10.2 | Jeder Schritt = Aufgabe bei der Person, die die Funktion an dem Tag trägt, auch Vertretung | fiche ablauf:32, :48 |
| 10.3 | Erledigt melden und weitergeben ; festgehalten, wer weitergegeben hat | fiche ablauf:33-34 (« das Ja des Trägers ») ; `src/lib/ketten/kette.js:303` (`von: person`) |
| 10.4 | Wer weitergibt, sieht den Träger der nächsten Funktion heute, auch Vertretung ; nie ein Grund | fiche ablauf:42 (phrase de la **décision 6** de la propriétaire, mot pour mot), :44 ; mig 270000:327-329 |
| 10.5 | GF **und Administration** sehen die Träger, heute − 7 bis heute + 7 | fiche ablauf:44, :48 ; mig 270000:116, :355 ; basis:29-30 (leitung = `sonder.vollzugriff` = Administrator + GF). Écart avec la phrase de la décision 6 : voir §4 |
| 10.6 | Kein Lohn-Bezug | fiche ablauf:37 (P5) |
| 10.7 | Aufbewahrung | **[ZU PRÜFEN Nr. 4]** : fiche aufbewahrung-loeschen:94 (`app_state` jamais purgé ; dossiers dans `state:ketten`, tâches dans `state:koordination`, fiche ablauf:31-33) |
| 10.8 | Rechtsgrundlage lit. b | `K:104` (« der Vertretung », même nature) |
| **⑪ Deine Rechte (modifié)** | | |
| 11.1 | Widerspruch beim Vorschlag mit « Vorschlag abschalten » | fiche vorschlag:37 ; `VorschlagPanel.jsx:180` |

Aucune phrase neuve n'est restée sans source.

---

## 4. Résumé pour la propriétaire (français)

**Ce que le texte v2 annonce aux salariés, fonction par fonction :**

1. **Lernen (tâches récurrentes)** : l'app repère les textes qui reviennent au moins 3 jours sur 28 dans une même fonction et les propose à la GF et à l'Administration comme tâche fixe. Jamais par personne, jamais les textes avec montant ou nom. Seule la décision est gardée (sans le texte, sans personne).
2. **Ziele** : objectifs par fonction et par trimestre, et objectifs de développement personnels convenus avec la personne, sans résultat ni note. Seules la personne, la GF et l'Administration lisent ces derniers. Les comptages sont par fonction seulement, avec un seuil de 2 personnes. Pas d'échelle, pas de classement, pas de lien avec le salaire. Conservation : 3 ans après la fin de la période.
3. **Zielgespräch** : entretien planifié par la GF, pour soutenir et planifier, pas pour évaluer. La préparation reste privée jusqu'à sa libération. Le protocole a une forme fermée, sans chiffre. La personne a 14 jours pour confirmer ou joindre une prise de position. L'Administration lit. Conservation : 3 ans après l'entretien.
4. **Vorschlag (panneau « Aus dem Cockpit »)** : une suggestion pour son propre rapport, tirée de ses propres traces (le Geplant de son dernier jour, le nombre de ses actions, le nombre de ses ordres Josan). Elle n'utilise aucun modèle de langue, et ni la GF ni l'Administration ne la voient. La personne peut l'éteindre (« Vorschlag abschalten », Art. 21).
5. **Abläufe** : la GF lance une chaîne entre fonctions ; chaque étape devient une tâche chez la personne qui porte la fonction ce jour-là. La personne qui transmet voit qui porte l'étape suivante aujourd'hui, remplaçant compris, sans jamais voir de motif (votre décision 6). La GF et l'Administration voient les porteurs sur ±7 jours.

**Remarques sans décision à prendre :**
- **F2 n'est pas Josan-IA.** La consigne parlait des « suggestions de Josan », mais F2 est une suggestion à règles fixes, sans modèle de langue (fiche vorschlag:38). Josan n'y apparaît que comme un nombre d'ordres. Le texte le dit clairement, pour que personne ne confonde ⑨ avec le paragraphe ⑤ « KI ».
- **Décision 6 (Abläufe)** : votre phrase disait « Die Geschäftsführung sieht … ». Le code donne la même vue à l'Administration (la « leitung »). Le texte v2 nomme donc les deux. Si seule la GF doit voir, il faut changer le code, pas le texte.

**Points [ZU PRÜFEN] : à trancher par vous ou à faire vérifier par votre conseil**

1. **Base légale du Vorschlag (⑨)**. La v1 utilise l'Art. 6 Abs. 1 lit. b. Mais le code offre un droit d'opposition « Art. 21 », qui ne s'applique qu'aux traitements fondés sur lit. e ou lit. f. F2 réutilise en plus le journal d'autres modules (changement de finalité, Art. 6 Abs. 4). À trancher : lit. b ou lit. f (intérêt légitime). De plus, la fiche exige **une DSFA (Art. 35) faite par la GF** avant d'allumer F2 (fiche vorschlag:14, :54), et je n'en ai trouvé aucune trace.
2. **Base légale des objectifs de développement et du Zielgespräch (⑦, ⑧)**. Le brouillon reprend lit. b. À faire confirmer par le conseil : ces données touchent au développement personnel et sont proches d'un contrôle de performance (§94 BetrVG est sans objet faute de Betriebsrat, Q1).
3. **Durée de conservation des Zielgespräche (⑧)**. Le code (purge 360000) efface un entretien à la fin de la 3e année après sa date. La fiche zielgespraech:45 mentionne une autre proposition (« 2 ans après l'entretien suivant ») et dit « décision à part ». Confirmez-vous les 3 ans du code ?
4. **Durée de conservation des Abläufe (⑩)**. Les dossiers (avec la personne qui a transmis) et les tâches vivent dans l'état partagé de l'app, que la purge du Tagesbericht ne touche jamais (fiche aufbewahrung-loeschen:94). Aucune règle d'effacement n'est écrite. À décider : une durée, puis un lot de code, ou une phrase honnête (« … nach den Regeln der Aufgabenverwaltung »).
5. **Mention « Prüfung der Rechtsgrundlagen » de la GF**. Elle a été saisie (ou le sera) pour la v1. Avec la v2, elle doit couvrir les 5 nouvelles finalités : la GF doit la revoir et la dater à nouveau dans l'app.
6. **Phrase v1 « Vorschläge, die du nicht übernimmst, 90 Tage »** (④, non modifiée). La constante `AUFBEWAHRUNG.vorschlagTage = 90` (`K:131`) n'est utilisée nulle part dans le code. Avec F2, qui ne stocke rien, la phrase prête à confusion. À préciser ou à retirer (cela modifie la v1).
7. **Décisions Lernen gardées sans limite (⑥)**. Elles ne portent pas de personne, mais le « Grund » d'un refus est un texte libre de la leitung (3 à 300 caractères), qui pourrait citer quelqu'un. Faut-il une consigne à la GF, ou une durée ?

---

## 5. Note technique pour la suite (après validation du texte)

1. **Le texte** : remplacer `HINWEIS_TEXT` (`K:100-128`) par les 12 blocs du §1, sans les marques [ZU PRÜFEN] ni le gras.
   - **Garder 4 crochets exactement**, tous avec « Geschäftsführung ». Le banc l'exige : `datenschutz-hinweis.test.jsx:176-178`.
   - Garder la signature en dernier bloc (`:181`), et garder « Qualitätsmanagement », « Tagesbericht · Stand » et « Die Stunden gehen in keine Lohnabrechnung. » (`:183-185`).
   - Ne répéter aucun trou : `hinweisTextMit` ne remplace que la première occurrence (`hinweisAngaben.js:108-115`).
   - Aucun nom de personne : banc `:191-198`.
2. **`HINWEIS_TEXT_FASSUNG` = 2** (`K:91`). Mettre à jour le commentaire `K:84-90`.
3. **Migration de texte** : numéro **à réserver auprès de M8**. Rien n'est réservé dans `travail/NUMEROS.md`, et la dernière migration du module est `20261125390000`.
   - Corps : `create or replace function public.tagesbericht_hinweis_textfassung()` avec **la même forme que 330000:301-311** (language sql, immutable, security definer, `search_path ''`, revoke/grant service_role seul), mais `as $$ select 2 $$`, plus le commentaire.
   - L'inverse remet `select 1` à l'octet.
   - Garde : 330000 posée (`to_regprocedure('public.tagesbericht_hinweis_textfassung()')`), sinon P0001.
   - Bancs : `hinweis-angaben-pglite` ⑧bis (`:335-339` compare la fonction à `KONST.HINWEIS_TEXT_FASSUNG` et lit le texte de 330000) doit lire la **dernière** migration qui définit la fonction. Le rendre robuste ou ajouter un banc sur la migration neuve.
4. **Ordre de déploiement** (fiche datenschutz:55, A3 de k97p) : **le client d'abord, puis la migration juste après.** Entre les deux, « Verstanden » rend 22023 (mig 330000:363-366).
5. **Les « Verstanden » déjà donnés en v1 sont redemandés.**
   - La carte est due dès que `text` stocké < `text_aktuell` (`DatenschutzHinweis.jsx:44`, `:48-50`).
   - Le serveur refuse un couple dépassé (330000:363-366).
   - « Verstanden » stocke le nouveau couple (`:95`, 330000:367-373).
   - **En pratique, il n'y a aucun « Verstanden » v1 à ce jour.** `tagesbericht:datenschutz` est AUS (CARTE-ALLUMAGE n° 4, BLOQUÉ), et sous AUS `tagesbericht_hinweis_bestaetigen` refuse en 42501 (fiche datenschutz:28). Si la v2 part **avant** l'allumage de `datenschutz`, personne n'aura à confirmer deux fois : c'est l'ordre recommandé.
   - La carte affichera « Fassung <fassung>.2 » (`:106`).
6. **La mention GF « Rechtsgrundlagen »** (point ZU PRÜFEN 5) : quand la GF la modifie sur un texte complet, `fassung` + 1 (fiche datenschutz:57). Sans effet sur ce qui précède, et cohérent.
7. **Allumages débloqués** par la v2 posée, puis `datenschutz` « an » : lernen, ziele (→ zielgespraech), ablauf. Pour vorschlag, il faut **en plus** la DSFA de la GF (ZU PRÜFEN 1). Les autres préalables de la CARTE-ALLUMAGE (n° 8 à 14) restent valables.
