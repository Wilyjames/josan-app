# `netz:kunde_stufe3_1204` — Schalter `netz:kunde_stufe3_1204` — « kunde » ohne Geld nicht mehr gedeckelt (FRAGE an die Eigentümerin)

04.12.2026, M10-A3 (Los T14, Zweig `m10/a-t14-1204`). Migration `supabase/migrations/20261204200310_netz_kunde_stufe3.sql`,
Inverse `supabase/rollback/20261204200310_netz_kunde_stufe3_inverse.sql` (**nie automatisch**). Standard AUS (Schlüssel
fehlt). **Nicht einschalten** vor der Entscheidung der Eigentümerin **und** der Zeile im Zwilling (siehe unten).

## Warum
Los T0 (`netz:geld_stufe1_1204`) deckelt « geld » **und** « kunde » auf 1. Die Analyse Verteilung (Entscheidung M10
Nr. 5, von der Eigentümerin delegierte Prüfung) beschränkt den Deckel auf **Geld**: « kunde n'est plus plafonné ».
Das ist eine Frage an die Eigentümerin, deshalb ein eigener Schlüssel, AUS, getrennt.

## AUS (Schlüssel fehlt, « aus », « AN », `true`)
`netz_motor_stufe` und `netz_geld_stufe1_verlauf` von T0 **Byte für Byte** (Körper von `20261204200000` + Zeilen
« -- lot T14 » ohne Wirkung). Banc: md5 aller Stufen des Katalogs mit T0 AN = T0 allein; `prosrc` ohne « -- lot T14 » =
Körper von 200000.

## AN (nur mit `netz:geld_stufe1_1204` AN — sonst ist « kunde » ohnehin nicht gedeckelt)
Eine Geste, die T0 deckelte, bleibt gedeckelt (≤ 1, `darf_3` falsch), wenn der Richter « geld » sagt, **oder** ein Teil
(Ablauf, Schritt, Signal) in der Einstufung « geld » ist (lebender Fingerabdruck), **oder** ihr Text (id und Name des
Ablaufs, Funktion und Titel des Schritts — aller Schritte bei einer Ablauf-Geste —, Signal) ein **Geld-Wort** trägt
(Block « geld » von `netz_schutz_wortliste`, Byte für Byte kopiert: « Rechnung bezahlen », « Mahnung … Zahlung » bleiben
≤ 1). Nur « kunde » **ohne** Geld steigt wieder (unter der Entscheidung vom 02.12 auf 3). Lohn, « neu », übrige Klassen:
unverändert.

`netz_geld_stufe1_verlauf` liefert unter beiden Schlüsseln `{ an: true, kunde_frei: true, geld: [nur die Geld-Teile] }`.

### Grenze: der Zwilling
`src/lib/zwilling/reglerSimulation.js` (`geldGeste`, Datei eines anderen Loses) deckelt `schutz === "kunde"` noch.
Mit diesem Schlüssel AN wäre der Zwilling **strenger** als der Motor (« Simulieren » zeigt kunde auf 1, der Motor geht
auf 3). Vorgeschlagene Zeile für den Integrator (A13 / A1), nicht in diesem Los geschrieben:
`|| (schutz === "kunde" && !kundeFrei)` mit `kundeFrei = verlauf.geld_stufe1.kunde_frei === true`.

## Nachtrag 06.12 — Ja der Eigentümerin (~13:05Z); Rechnung und Lohn-Schritte bleiben ≤ 1 (`20261206110300`)
M3 hat in der Produktion (nur lesend) gemessen: mit dem Schlüssel AN stiegen 46 Gesten auf 3, darunter Gesten der
**Fakturierung**, die das Geld-Wort nicht sieht (Rechnung, Storno, Lexoffice, abrechnen), und Schritte von Abläufen, die
der Richter « paie » nennt. Entscheidung M3 (13:12Z), **nur unter diesem Schlüssel**:
1. eine Geste bleibt ≤ 1, wenn ihr Text (derselbe Text wie oben) eine **Fakturierungs-Wurzel** trägt: `rechnung`
   (Ausgangs-, Schluss-, Nachtragsrechnung …), `storno`, `lexoffice`, `abrechn`, `faktur`, `gutschrift` — neue Funktion
   `netz_kunde_stufe3_rechnungswort(text)`, nur von `netz_kunde_stufe3_geld` gerufen; der kopierte Geld-Block und die
   globale `netz_schutz_wortliste` bleiben **unverändert** (Lohn und Rest bewegen sich nicht);
2. ein **Schritt** eines Ablaufs, den der Richter « paie » nennt (`netz_motor_schutz(ablauf, null, null)`), bleibt ≤ 1.

Beide Regeln stehen hinter `netz_kunde_stufe3_tx()`: Schlüssel AUS = gestern Byte für Byte (auch die Motive von
`netz_stufe3_grund`). Der Zwilling: `netz_geld_stufe1_verlauf` liefert unter beiden Schlüsseln zusätzlich `kunde_geld`
(die kunde-Gesten, die der Motor ≤ 1 hält); `geldGeste` liest sie — der Zwilling ist so streng wie der Motor.
Migration `supabase/migrations/20261206110300_netz_kunde_stufe3_rechnung.sql`, Inverse
`supabase/rollback/20261206110300_netz_kunde_stufe3_rechnung_inverse.sql` (nie automatisch; 55000 unter dem Schlüssel).
Banc: `src/lib/zwilling/__tests__/netz-kunde-stufe3-rechnung-1206-pglite.test.js` (Katalog 1204, 304 Gesten: vorher 47
steigende Gesten, nachher 16 — Audit-Probe, LN-Anforderung, Baustellenende #1/#4, neue Baustelle #2/3/5/6,
Nichtkonformität #1–4, Sicherungsplan #1).

Hinweis: die Wurzel wird im **ganzen** Text gesucht (id und Name des Ablaufs, Funktion des Schritts). Deshalb bleiben auch
Schritte ohne Geld ≤ 1, deren Ablauf oder Funktion « rechnung » / « abrechnung » trägt (z. B. `nachtrag#1–4`: « … bis zur
Abrechnung »; `unterkunft#5`, `unterkunft_einzug#1–2`: Funktion `rechnung_unterkunft`). Vorsichtige Seite, Frage an M3.

## Kontrolle nach dem Einschalten (erst nach Entscheidung und Zwillings-Zeile)
```sql
update public.app_config set value = value || '{"netz:kunde_stufe3_1204":"an"}'::jsonb where key = 'read_from';
-- ein kunde-Schritt ohne Geld steigt, ein Geld- oder Rechnungs-Schritt nicht
select public.netz_motor_stufe('weitergeben', 'nichtkonformitaet', 1, null, false) ->> 'stufe',
       public.netz_motor_stufe('weitergeben', 'storno_ausgangsrechnung', 5, null, false) ->> 'stufe',
       public.netz_motor_stufe('erinnern', 'mietmaterial', 2, null, false) ->> 'stufe';
```

## Rückweg
Schlüssel AUS (sofort T0 von gestern); ganz zurück: Inverse (55000 unter dem Schlüssel; nach dem Inversen von
20261204200320; vor dem Inversen von T0). Stellt beide Körper von 200000 wieder her, entfernt vier Funktionen.

## Bancs
`src/lib/zwilling/__tests__/netz-paie-schritt-1204-pglite.test.js` ③ (T0 AN, kunde AUS = T0 md5; kunde AN: nur
Steigerungen, nur von ≤ 1, nie eine Geld-Klasse; Geld-Wörter), ⑤ Rechte, ⑥ Inverse.

## Fragen an die Eigentümerin
1. Ist « kunde » ohne Geld (Nachtrag, Angebot, LN, Kundenkontakt) frei (Stufe 3) — oder bleibt alles Kundenbezogene ≤ 1
   wie unter T0?

## Nachtrag 06.12 (2) — NEIN von RK (16:11Z), Entscheidungen M3 (DECISIONS-M40, 16:1xZ)
Migration umnummeriert : **20261206110300** (statt 110000 : Minute 00 verboten). Gleicher Schlüssel, AUS weiterhin gestern aufs Byte.
- **Signale** `schritt:<id>#<n>`, `ende:<id>`, `kette:<id>` werden unter dem Schlüssel auf ihren Ablauf (und ihren Schritt) aufgelöst und
  laufen durch ①, ② und ③. `glocke:`, `regel:`, `ereignis:` werden weiter nach ihrem eigenen Text beurteilt.
  Ein `kette:`-Signal, dessen Name kein Ablauf ist (z. B. `kette:neuer_auftrag`), bleibt ≤ 1 (im Zweifel Geld, wie ein unlesbarer Ablauf).
- **③ neu** : ein Schritt (oder ein solches Signal) eines Ablaufs, den der Richter auf Ablauf-Ebene « geld » nennt, bleibt ≤ 1.
- **Wurzeln** : « abrechn » → « abrech » (abrechenbar) ; neu « angebot » (ausschreibung_angebot, neue_baustelle « vom Angebot … »).
- Gemessen (Bank, 304 Gesten + 40 « kunde »-Signale × 4 Aktionen) : Gesten 47 → 12, Signale 33 → 16 ; Welt mit den Titeln der SAISIE
  (20261202000100) : Gesten 64 → 19, Signale 33 → 16. Listen : Banken `netz-kunde-stufe3-rechnung-1206-pglite` und `…-saisie-pglite`.
