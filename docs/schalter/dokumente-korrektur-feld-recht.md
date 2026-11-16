# Schalter · `dokumente:korrektur_feld_recht` — die Korrekturanfrage „feld“ wird unter dem Recht „dateien“ geprüft, mit NAMENTLICHER Ausnahme für den Empfänger

M4 VERLAUF, 14.11.2026. Entscheid M4 (14.11.2026), Variante (A): „dateien ODER Empfänger des Dokuments“.
Register TRAIN-41 Z.82 (P3 P52, zweiter Teil) = TRAIN-42 Z.21 (P2 A18) — EIN Verhalten, EIN Schlüssel, EIN Schreiber.

Code: `src/lib/dokument/korrekturFeldRecht.js` (`feldRechtAktiv`, `istEmpfaengerDesDokuments`),
gelesen von `src/lib/dokument/ablage.js#korrekturAnfordern`.

Bänke:
- `src/__tests__/m4-t41-verlauf/p52-feld-unter-dateien.test.js` (EIN und AUS, 7 Fälle)
- `src/__tests__/lauf4/gs0-la-garde-ecartee-ne-juge-rien.test.js` hält das Loch weiter offen und benannt (unverändert).

Umlegen darf nur A, erst Staging, dann Prod.

## Warum

`korrekturAnfordern` prüfte NUR `art = manager`; `feld`, `kunde` und `papier` gingen ohne Richter durch, weil
die Tür in BEIDEN `ohneWache`-Listen der Datei steht. Gemessen, bevor eine Zeile geschrieben wurde:

- Ein PROFIL der Matrix OHNE das Recht „dateien“ (z. B. `statistiker`) schrieb eine Korrekturanfrage auf
  JEDEN Leistungsnachweis des Hauses — auch auf einen, den es nie bekommen hat. Das ist das Loch von A18.
- „feld“ ist aber NICHT die Anfrage eines Managers: sie geht in die andere Richtung — das Feld, dann der
  Kunde, fragen den Manager (`src/lib/dokument/vertrauen.js:755`; `src/components/MaDokument.jsx:336`, der
  einzige Aufrufer außerhalb der Bänke; `src/modules/dateien/components/DokumentAnsicht.jsx:827`, §3.2).
- Das Recht allein hätte also den Weg des Feldes geschlossen. Deshalb die NAMENTLICHE Ausnahme — und nur sie,
  nicht die alte Pauschale einer Liste.

Der Weg des MITARBEITERS ändert sich nicht, und das ist keine Annahme: `src/lib/torwache.js:78` schweigt vor
jedem Wort, das kein Profil der Matrix ist, „mitarbeiter“ eingeschlossen.

## Was der Schalter tut

| Sitzung | AUS (Standard, kein Eintrag) | EIN |
|---|---|---|
| Profil MIT `schreiben.dateien` (verwaltung, lohn, teamleiter, chefin, einsatzleiter, master) | schreibt (unverändert) | schreibt (unverändert) |
| Profil OHNE `dateien` (statistiker), Dokument NIE erhalten | schreibt — **das Loch** | **Refus `keine_berechtigung`, und NICHTS wird geschrieben** |
| Profil OHNE `dateien`, Dokument ERHALTEN (§3.2) | schreibt | schreibt (namentliche Ausnahme) |
| `mitarbeiter` / Sitzung ohne Profil | schreibt (unverändert) | schreibt (unverändert) |
| `art = manager`, `kunde`, `papier` | unverändert | unverändert |

## Was „Empfänger“ heißt

Gelesen am DOKUMENT, nie am Wort des Aufrufers — eine Tür, die ihrem Aufrufer glaubt, prüft nichts.
Es zählen die zwei Tatsachen, die sagen „dieses Dokument ging durch ihre Hände“: `app_geoeffnet` und
`heruntergeladen` im Umlauf des Dokuments, auf ihren Namen (Namensrichter: `gleicherName`, wie an der Tür des
Rechts). `app_gesendet` zählt NICHT: dessen `von` ist der ABSENDER, und sein `an` trägt nur Adressen (maId),
die diese Tür nicht bekommt. Alle Fassungen zählen: Partei eines Dokuments zu sein ist keine Eigenschaft
einer Fassung.

## Was der Schalter NICHT tut

Er rührt `kunde` und `papier` nicht an. Ob eine Kunden- oder Papieranfrage ebenfalls das Recht „dateien“
verlangen soll, ist die offene Produktfrage, die `gs0-la-garde-ecartee-ne-juge-rien` schon benennt
(Eigentümer `lib` = D1 der §3-Teilung). Hier wird sie nicht beantwortet.
