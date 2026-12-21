# Schalter `kraftstoff:lexoffice_status_frisch_1206` (Client) — die Lexoffice-Plakette liest nach, wenn sich etwas ändert

06.12.2026, M10-L (Mission 21 Punkt 5; Audit der Kreisläufe vom 04.12, Team B, weitergegebener Befund B2 T2).
Branche `m10/b-transmis-lexoffice-1206`. **Standard AUS** (fehlt in `read_from`). Wirkt nur zusammen mit
`kraftstoff:lexoffice_status_1201` (ohne diesen wird keine Plakette montiert). Keine Migration, keine Edge.

## Befund
`src/modules/kraftstoff/lexofficeStatus.js` hält die Zeilen von `kraftstoff_lexoffice_belege` in einem Modul-Cache, der
nur beim Montieren der Plakette und höchstens einmal pro Minute gelesen und von **keinem** Schreiben ungültig gemacht wird:
- nach der **Prüfung** erscheint „Wartet auf Freigabe“ erst nach einem erneuten Montieren > 60 s später;
- nach der **Freigabe** bleibt „Lexoffice: wird gesendet“ stehen, auch wenn der Server längst gesendet hat;
- ein bei der Freigabe eingegebener **Betrag** zeigt kein „Betrag weicht … ab“ (`lexofficeFreigeben` übernimmt nur `status`).

## Was der Schalter tut
- **AUS:** der Cache von gestern (gelesen beim Montieren, höchstens einmal pro Minute). Die neuen Funktionen werden nicht
  aufgerufen; die Plakette abonniert nichts. Der Leitstand gibt den Beleg als Prop `beleg` mit — sie wird nicht gerendert.
- **AN:**
  - die Plakette abonniert die Neulesungen des Caches (eine Lesung, geteilt von allen Plaketten);
  - ein Beleg, der sich seit der letzten Ansicht **geändert** hat (Prüfung, Teilannahme, Wiedereröffnung, Ablehnung,
    Ersetzen — hier oder an einem anderen Platz), macht den Cache ungültig → eine Neulesung. Die Zeile entsteht am
    Server in derselben Transaktion wie das KV-Schreiben (trg_95 → trg_96): sie ist da, wenn der geänderte Beleg ankommt;
  - nach Freigabe / erneuter Freigabe / Korrektur: Neulesung (ganze Zeile: Betrag, Bezeichnung, Status);
  - solange eine Einheit **unterwegs** ist (`wartet` ohne Testlauf-Warten, oder vom Worker gehalten): höchstens eine
    Neulesung pro Minute, solange die Plakette montiert ist. Ein Testlauf, der auf den Schlüssel wartet, löst keine aus.

Gelesen von: `src/modules/kraftstoff/lexofficeStatus.js` (`lexofficeFrischAn`) — benutzt in
`components/LexofficeStatus.jsx`; `components/LeitstandBelege.jsx` gibt `beleg` mit.

## Bank
`src/modules/kraftstoff/__tests__/m10-b-transmis-1206-lexoffice-frisch.test.jsx` — rot auf 4673161e5a, grün danach
(UTC und Europe/Berlin). AUS: Verhalten von gestern belegt (eine Lesung pro Minute, nichts nach Prüfung/Freigabe), Rendering
mit/ohne `beleg` identisch.

## Einschalten / Zurück
`read_from["kraftstoff:lexoffice_status_frisch_1206"] = "an"` (M3, nach GO). Zurück: Schlüssel entfernen oder `"aus"`.

**Profil** : Sichtbar für: jedes Profil mit der Ansicht „fuel“ (Standard: Administrator, Geschäftsführung, Teamleiter, Kraftstoff, Lohnbuchhaltung, Qualitätsmanagement; die Rechte-Matrix kann sie öffnen oder schließen); Mitarbeiter sehen nichts. Beleg: `src/legacy/App.jsx:5734` (`view==="fuel"`), `src/lib/roles.js:198` (`DISPO_ALLOW`).
