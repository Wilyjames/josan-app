# Schalter `verwaltung:ad4_urlaub_anteilig` (M2.verwaltung-ad4, 11.11.2026 — AUDIT-1111 AD-4, Entscheidung des Inhabers 11.11)

## Regel seit dem 23.12.2026 : nie unter dem gesetzlichen Mindesturlaub (A3-PERSONAL)
Der Mindesturlaub (§ 3 BUrlG : vier Wochen, 20 Tage bei fünf Tagen je Woche) wird nur in den drei Fällen des § 5 Abs. 1 BUrlG gezwölftelt :
a) Eintritt nach dem 30.06. ; b) Austritt vor oder genau nach sechs Monaten Vertrag (der volle Anspruch entsteht erst NACH der Wartezeit) ; c) Austritt in der ersten Jahreshälfte.
In jedem anderen Eintritts- oder Austrittsjahr kürzt sich nur der Teil ÜBER dem Mindesturlaub.

| Person, 24 Tage im Jahr | Regel vom 11.11. | jetzt |
|---|---|---|
| Eintritt 15.03. | 18 | 23 (20 + 4 × 9/12) |
| Eintritt 30.06. | 12 | 22 |
| Eintritt 01.07. | 12 | 12 (Fall a) |
| Austritt 15.08. nach Jahren | 14 | 22,33 |
| Austritt 30.06. nach Jahren | 12 | 12 (Fall c) |
| Eintritt 01.01., Austritt 30.06. desselben Jahres | 12 | 12 (Fall b) |
| Eintritt 15.03., Austritt 14.09. | 10 | 10 (Fall b) |

Liegt das eingetragene Austrittsdatum VOR dem Eintritt (Rückkehr), zählt es nicht.

Niemand bekommt weniger als nach der Regel vom 11.11. Beispiele und Zahlen weiter unten, die davon abweichen, sind überholt.
Bank : `src/modules/verwaltung/__tests__/a3-prorata-minimum-1223.test.js`. Vor dem Einschalten : `docs/plan-1217/planspiel-direkt-1223/prets/A3-PRORATA-ZAHLEN.sql` (Branch `reprise/plan-1217`) ; `unter_minimum` muss 0 sein.
Der Wert heißt `"ein"`. In der Produktion steht heute `"an"` : das ist AUS, solange `verwaltung:ad4_zwei_woerter_1223` nicht `"an"` ist (`verwaltung-ad4-zwei-woerter-1223.md`).

## Worum es geht
Der Urlaubsanspruch wurde nie anteilig gerechnet (`docs/AUDIT-1111/verwaltung.md` §3 AD-4). Wer am 15.03 eintritt
oder am 30.06 austritt, bekam den vollen Jahresanspruch angezeigt und im Rest gerechnet. `ficheLuecken.js` nennt das
Eintrittsdatum ausdrücklich « Urlaub au prorata », gerechnet hat es niemand.

## Schalter
- `app_config.read_from["verwaltung:ad4_urlaub_anteilig"] = "ein"` → EIN.
- fehlt / jeder andere Wert / Karte nicht lesbar → AUS (Standard, Prod) : nichts ändert sich, auf den Tag genau.
- Client : `src/modules/verwaltung/urlaubAnteilig.js` (`AD4_SCHALTER`, `ad4UrlaubAnteiligAn`, `volleMonate`,
  `anteilRunden`, `anspruchAnteilig`, `urlaubsAnspruchStandardAnteilig`), gelesen mit `readFromKarte()`
  (`src/data/backendFlag.js`). Unter AUS gibt `urlaubsAnspruchStandardAnteilig(ma)` genau `urlaubsAnspruchStandard(ma)`.
  Aufruf (21.12, Prod 46d67593ac) : EIN Punkt, `urlaubAnspruchStandardFest` (`verwaltung/urlaubSaisieFest.js`) legt
  `ad4Anteil` auf den Wert, den die Prod schon rechnet (Jahr des KONTOS). So gehen alle Bildschirme hindurch, die ihn
  lesen : `VerwaltungBereich.jsx` (Mitarbeiter-Akte « Urlaub », Formular, Tabelle « Urlaubskonten »),
  `maDesign2/stunden/Stunden.jsx` (Sicht des Mitarbeiters), `abwesenheit/useUrlaubVorschau.js` (Vorschau « Rest
  vorher / nachher »), `verwaltung/urlaubAnspruch.js`, `lohn/components/AbwesenheitHinweise.jsx`, `BueroPersonal.jsx`.
  Nicht hindurch (Prod ruft dort `urlaubsAnspruchStandard` direkt, wenn `verwaltung:urlaub_saisie_fest` AUS ist) :
  `legacy/App.jsx` (eingefroren) und `abwesenheit/resturlaub.js`.

## Was EIN ändert
- 1/12 des Jahresanspruchs je VOLLEM Vertragsmonat im angezeigten Jahr (Jahr von « jetzt ») :
  - Eintrittsjahr : volle Monate ab Eintritt bis 31.12 (Eintritt 15.03 → April–Dezember = 9 → 24 × 9/12 = 18) ;
  - Austrittsjahr : volle Monate vom 01.01 bis Austritt (Austritt 30.06 → 6 → 12 ; Austritt 15.06 → 5 → 10) ;
  - beides im selben Jahr : die vollen Monate dazwischen ;
  - jedes andere Jahr, und Eintritt am 01.01 ohne Austritt : voller Anspruch, unverändert.
  - Ein Monat ist voll, wenn sein erster UND sein letzter Tag im Vertrag liegen.
- Rundung nach § 5 Abs. 2 BUrlG : ein Bruchteil von mindestens einem halben Tag wird auf den vollen Tag AUFgerundet
  (12,5 → 13 ; 18,75 → 19). Darunter bleibt der Bruchteil stehen (4,33 bleibt 4,33), es wird nicht abgerundet ;
  nur auf zwei Stellen notiert.
- Grundlage ist der abgeleitete Anspruch (Stammdaten « Urlaub/J. », sonst Vertrag). Unverändert :
  - ein im Urlaubskonto VON HAND erfasster Anspruch (er kann schon ein Hand-Prorata sein ; nicht doppelt kürzen) ;
  - die genommenen Tage : es wird kein Tag zurückgenommen, nur Anspruch und Rest ändern sich (der Rest kann negativ werden) ;
  - Übertrag und Verfall ; der Speicher : es wird nichts geschrieben (reine Lesung).
- GRENZEN :
  - das Formular « Urlaubskonto » füllt weiter den Jahreswert vor (`VerwaltungBereich.jsx:1878`) ; unverändert
    speichern ergibt weiter `""` (« aus Stammdaten/Vertrag »), also den anteiligen Wert in der Anzeige ;
  - die alte Mitarbeiter-Sicht in `src/legacy/App.jsx` (~21331) ist NICHT umgestellt (Datei gesperrt) : sie zeigt
    unter EIN weiter den vollen Anspruch. Patch siehe Lot-Bericht (eine Zeile + Import) ;
  - Lohn-Hinweis « Urlaubsanspruch anteilig gekürzt wegen unbezahlter Abwesenheit » (`AbwesenheitHinweise.jsx`) : unverändert ;
  - ein Austritt nur im Register `sd.austritte` (Fiche entfernt) wird nicht gelesen : diese Personen stehen in keiner Urlaubsliste mehr.
- Rechtlicher Hinweis (zu prüfen, nicht Teil der Entscheidung) : § 5 Abs. 1 BUrlG kürzt den GESETZLICHEN Mindesturlaub
  nur bei Eintritt nach dem 30.06 (Wartezeit im Jahr nicht erfüllt), bei Austritt vor erfüllter Wartezeit und bei
  Austritt in der ersten Jahreshälfte. Die Regel des Inhabers kürzt in jedem Eintritts- und Austrittsjahr ; ob das über
  dem gesetzlichen Mindestanspruch bleibt, ist Sache der Lohnbuchhaltung. Doppelansprüche (§ 6 BUrlG) werden nicht gerechnet.

## Wer bekommt dann weniger
Mitarbeiter im Jahr ihres Eintritts oder Austritts : Anspruch und Rest werden anteilig angezeigt, in der Verwaltung, in
ihrer eigenen Stunden-Sicht und in der Vorschau einer Genehmigung (die Genehmigung selbst sperrt nichts).

## Server
Kein Server-Teil : der Urlaubsanspruch wird nur im Client gerechnet. Keine Migration.

## Einschalten / Zurück
- Ein : Eintrag `"verwaltung:ad4_urlaub_anteilig": "ein"` in `app_config.read_from` (System-Health `setzeReadFrom`).
- Zurück : Wert entfernen. Der Cache liest alle 5 Minuten neu, kein Redeploy. Es wurde nichts gespeichert, also bleibt nichts zurück.

## Entscheidung
Inhaber 11.11 : automatisch, 1/12 je vollem Monat, hinter Schalter, Standard AUS.
Bank : `src/__tests__/m2-audit-verwaltung/ad-4-urlaub-anteilig-schalter.test.js` (Eintritt 15.03, Austritt 30.06,
Eintritt 01.01, Eintritt und Austritt im selben Jahr, Rundung halber Tag, genommene Tage bleiben, AUS byte-gleich,
Aufrufe der drei Schirme).
