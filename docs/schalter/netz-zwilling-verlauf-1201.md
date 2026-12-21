# `netz:zwilling_verlauf_1201` — Schalter `netz:zwilling_verlauf_1201` — der Zwilling testet eine Einstellung (Schritt 8, Konzept §8 / §10.2)

01.12.2026, M9 (Los F). Migration `20261201003000_netz_zwilling_verlauf.sql` (nach `20261201001200`), Inverse in
`supabase/rollback/`. Standard AUS. Keine Funktion des Motors (Los B) wird umdefiniert.

## Warum
Konzept §8: jede Einstellung des Netzes wird **vor** dem Übernehmen simuliert — der Zwilling spielt die letzten vier
Wochen mit der alten und mit der neuen Einstellung nach und zeigt den Unterschied. Dafür braucht er den Verlauf vom Server.

## Was der Schalter tut
- **AUS (Schlüssel fehlt)**: `netz_zwilling_verlauf()` antwortet 55000, ohne etwas anderes zu lesen. Niemand sonst ruft
  sie auf: alles wie gestern.
- **AN**: die Leitung (gleiche Garde wie `netz_motor_lesen`: Konto `leitung` UND `netz:motor_1201`, sonst 42501) liest
  `netz_zwilling_verlauf(p_tage default 28)` (1–56, sonst 22023): Einstellungen und Stufen, Abläufe (Schritte: Nr,
  Funktion, Frist — ohne Titel), Schutz-Kategorie je Ablauf/Schritt/Signal (vom Server), Feiertage RP, je Funktion die
  Tage ohne Träger und ohne Vertretung, Anzahl der GF-Empfänger, Vorschläge, verfolgte Schritte, Aktionen (Ids, Daten,
  Zahlen, Zustände; Träger und Entscheider nur ja/nein), Dossiers (Modell, Schlüssel, Schritte). **Keine Namen, keine
  Anlass-Texte, keine Lohntabelle.** Seit `20261201003300` (Nachbesserung 4): `quelle`, `signal`, `anlass` (auch die
  Schlüssel `signal:…` von `schutz`, Signal-Elemente der Stufen, `anlass` der Dossiers) **pseudonymisiert** — jede uuid wird
  ein Token `pt_<12 hex>`, gleich innerhalb EINER Antwort, neu bei jedem Lesen; Zeilen der Kategorie **paie** nur als
  **Anzahl** (`paie: { vorschlaege, vorgaenge, aktionen }`), nie mit Id. Zeilen-Ids (Schritt, Vorschlag, Aktion) bleiben.
  Nur Lesen (seit 003300 `volatile`: das Salz wird je Aufruf gezogen; nichts wird geschrieben).
  *(hier, 003000: „keine Personen-Ids“ stand im Text, aber quelle/signal/anlass trugen uuids unverändert.)*
- Der Zwilling: `src/lib/zwilling/reglerSimulation.js` → `simuliereEinstellung(verlauf, aktuell, neu, { stichtag })`.

## Einschalten (M3)
```sql
update public.app_config set value = value || '{"netz:zwilling_verlauf_1201": "an"}'::jsonb where key = 'read_from';
```
Voraussetzung: `netz:motor_1201` an (sonst 42501).

## Rücksprung
`value - 'netz:zwilling_verlauf_1201'` (nie DELETE): sofort AUS. Inverse (nie automatisch): verweigert (55000), solange
der Schlüssel an ist oder die Steuerung (20261201003100) noch steht; dann fällt nur die Lesefunktion (keine Daten).

## Bänke
`src/lib/zwilling/__tests__/netz-zwilling-verlauf-1201-pglite.test.js`, `netz-regler-simulation.test.js`,
`netz-zwilling-gleichlauf-1201-pglite.test.js` (derselbe Fall durch den echten Motor netz-motor-3 und durch den Zwilling:
gleiche Gesten, gleiche Glocken) — UTC und Berlin.

## Gleichlauf mit motor-3

Stand 01.12 (M9, Los „netz-gleichlauf“). Der Zwilling folgt jetzt dem **echten** Motor motor-3 (`20261201001500`,
`20261201001600`: `netz_motor_ticken`, `netz_motor_ausfuehren`, `netz_motor_entscheiden`, `netz_motor_schutz`,
`netz_motor_standard`); bei Abweichung zählt der Motor. Keine Migration geändert. Der Banc
`netz-zwilling-gleichlauf-1201-pglite.test.js` spielt jeden Fall zweimal — echter Motor in PGlite (ein Lauf je Takt,
Uhrzeit der Schreibvorgänge auf den Lauf gesetzt) und Zwilling auf `netz_zwilling_verlauf` — und vergleicht Geste für
Geste und Glocke für Glocke (Empfänger als Rolle des Tages, Tag in Berlin, Stufe):

| Fall | Ergebnis | Korrektur im Zwilling (`reglerSimulation.js`) |
|---|---|---|
| A « nein » auf ein Schließen, neue Tatsache, `nicht_mehr_verfolgen` | Abweichung, korrigiert | Schließen erneut nur nach einer späteren Beobachtung im Verlauf (Schlüssel `:<n>`); die Zeile `halt:…` schließt den Schritt und lässt seine offenen echten Gesten fallen (`historie`, Entscheidungsschleife, ⓒ) |
| B Ausfall 3 h | Einklang (Uhr, Einspruch, Weitergabe); Glockenzahl wich nur wegen A ab | Weitergabe auch für Schritte `herkunft = motor` vor dem Start (`aBlanc`, `ausfuehren`) |
| C je Empfänger und Tag, Glättung, Stufe 4 = eine Einheit (GF 2 und 5) | Abweichung, korrigiert | Glättung `Start + floor(Rang / N)` Werktage; Stufe 4 = 1 Einheit (statt „GF läutet allein“); Zählung je Empfänger auch bei „ja“ eines Menschen; Grenze 1…50; im Testmodus die Grenze je Empfänger auf „würde läuten“ |
| D HU/AU / AU-Bescheinigung / Arbeitsunfähig… | Einklang (schon grün: der Zwilling nimmt die Schutz-Kategorie vom Server) | — |
| F `n_neu` in der simulierten Weitergabe | Abweichung, korrigiert | ein Schließen zählt 1 (nicht 2) |
| H Stufe 1 « würde vorgeschlagen » blockiert; Zähler | Abweichung, korrigiert | simulierte Erinnerung Stufe 1 blockiert, nur Stufe ≥ 2 gilt als getan; Testmodus liest den Stufen-Schalter nicht; neuer Zähler `wuerde_laeuten` |

Zähler im Bericht: `vorgeschlagen` / `wuerde_vorgeschlagen` (Gesten der Stufe 1), `wuerde_laeuten` (Testmodus: Empfänger,
die läuten würden — wie `letzte_zaehler.wuerde_laeuten`), `gelaeutet` (echte Glocken — wie `glocken`). Die Steuerung
(Client-Schlüssel `zwilling:steuerung_1201`) zeigt die neue Zeile « Würde läuten (Testmodus, Empfänger) » und schickt
`wuerde_laeuten` im Kurzergebnis mit.

Grenzen: der Verlauf enthält keine Personen — die Grenze je Empfänger rechnet je Rolle des Tages (Träger, Vertretung,
Leitung, GF); ein wieder geöffneter Schritt (`wieder_offen`) und eine Stufe ohne Glocken-Tür (G) werden nicht nachgespielt.
Bei vier gleichen Erinnerungen an dieselbe Person am selben Tag wählt der Motor die wartende nach der Gesten-Id (Zufall):
der Banc vergleicht dort die Glocke (Empfänger, Tag, Stufe), nicht den Ablauf.

Gefundener Motor-Befund — **korrigiert in Nachbesserung 4** (`20261201003600`): `netz_motor_ticken` ⓖ zählt die
Weitergabe der Stufe 1, die `netz_motor_ausfuehren` beim Schließen anlegt, jetzt in `vorgeschlagen`; `gekappt` zählt eine
zurückgehaltene Geste einmal je Lauf (vorher zweimal, je Runde); bei Gleichstand folgt ⓖ der Reihenfolge von ⓕ (Frist, Id
des Schritts) statt der zufälligen Gesten-Id — der Banc vergleicht jetzt wieder die ganze Zeile, Ablauf eingeschlossen.

## Nachbesserung 4 (Los „netz-steuerung-4“, 01.12, M9)

Migration `20261201003300_netz_zwilling_verlauf_2.sql` (003000 bleibt unverändert), Inverse in `supabase/rollback/`.
Kein neuer Schlüssel.
- **(1) Keine Personen-uuid**: siehe oben (Token je Lesen; Lohn nur gezählt). Der Zwilling arbeitet nur mit Gleichheit von
  Zeichenketten und rechnet unverändert; der Bericht zeigt `lohn_nur_gezaehlt`. Die Steuerung bietet pseudonymisierte
  Signale nicht zur Einstellung an.
- **(2) `stand`**: md5 des Verlaufs OHNE Pseudonyme — der Fingerabdruck des Eingangszustands (Verlauf, Einstellungen,
  Stufen, Dossiers). Die Steuerung rechnet ihn beim Melden der Simulation und beim Übernehmen am Server NEU
  (`netz-steuerung-1201.md`, Nachbesserung 4). Ein Lauf des Motors, der etwas schreibt, ändert den Stand: dann neu laden und
  neu simulieren.
- Interne Funktionen (ohne Garde, nur service_role): `netz_zwilling_verlauf_roh(int, text)`, `netz_zwilling_pseudo(text, text)`.
- Inverse (nie automatisch): verweigert 55000, solange der Schlüssel an ist oder 003400 den Stand liest; gibt den Körper von
  003000 Byte für Byte zurück. Das Inverse von 003000 verweigert seinerseits, solange 003300 steht.
- Zwilling (`reglerSimulation.js`): `vorgeschlagen` = Stufe-1-Gesten, die ein Lauf anlegt (eine Weitergabe nach einem „ja“
  eines Menschen zählt nicht, wie beim Motor); `gekappt` einmal je Lauf; ⓖ bei Gleichstand nach Frist/Id des Schritts;
  neu `glocken.gf` (Tage, an denen die GF während eines Rückstands läutet, Glocken pro Tag höchstens, Tage an der
  Obergrenze je Empfänger) — im Bildschirm « GF: Glocken pro Tag während des Rückstands ».
- Bänke: `netz-steuerung-4-1201-pglite.test.js` (1), `netz-zwilling-verlauf-1201-pglite.test.js`,
  `netz-zwilling-gleichlauf-1201-pglite.test.js` (8a/8b/8c exakt auf beiden Seiten), `netz-regler-simulation.test.js` (9).

## Nachbesserung 5 (Los „netz-steuerung-5“, 01.12, M9) — conditions de M3

- **(b)** **Les nombres de la simulation sont calculés par le jumeau dans le navigateur, pas par le serveur** : le serveur vérifie seulement l'empreinte de l'état d'entrée (`verlauf_stand`) ; il ne recalcule pas les nombres annoncés. L'écran le dit sous la clé client `zwilling:steuerung_1201` : « Berechnet vom Zwilling im Browser, nicht vom Server ». Depuis 20261201003700, l'empreinte, les nombres annoncés et le réglage simulé sont journalisés ensemble
  dans la version de la Steuerung (`netz-steuerung-1201.md`, Nachbesserung 5).
- **(c) Banc obligatoire** : `src/lib/zwilling/__tests__/netz-zwilling-gleichlauf-1201-pglite.test.js` est OBLIGATOIRE
  (UTC et Europe/Berlin) pour tout lot qui touche `netz_motor_ticken` (migration) ou `src/lib/zwilling/reglerSimulation.js`
  (le jumeau) ; **un rouge bloque la pose**.
- **(d) Clés AUS** : `netz:steuerung_1201`, `netz:zwilling_verlauf_1201` et les clés client (`zwilling:steuerung_1201`)
  restent AUS ; le réglage **`testmodus=false` est interdit** jusqu'à une décision écrite de la propriétaire.

## Nachbesserung 6 (Los „netz-steuerung-6“, 01.12, M9)

`20261201003900` : `einstellungen.werte` du verlauf est pseudonymisé comme quelle / signal / anlass (même sel, chaînes et
clés d'objet ; `netz_zwilling_pseudo_werte`), et `netz_motor_einstellungen_setzen` refuse tout uuid dans les valeurs. `stand`
inchangé (md5 du verlauf sans pseudonymes). `20261201004000` : l'ordre à égalité de ⓒ ⓓ ⓕ ⓖ ne dépend plus des uuid ; le
jumeau suit (détails : `netz-motor-1201.md` et `netz-steuerung-1201.md`, « Nachbesserung 6 »). Clé inchangée, RESTE AUS.
