# `zwilling:nachpruefung_1224` : der Server schließt Meldungen, die nicht mehr stimmen

**Clé** : `read_from["zwilling:nachpruefung_1224"] = "an"`, AUS par défaut (absente). Lue par le serveur seul (`public.zwilling_nachpruefung_an()`, migration `20261224006100_zwilling_nachpruefung_1224.sql`). Braucht `concept:v2_ueberwachung_1218`.

**Profil** : alle Büro-Profile. Niemand sieht mehr als vorher; erledigte Meldungen verschwinden früher.

**AN**, alle fünf Minuten
- `traeger_ohne_recht` : der Server rechnet die Liste selbst nach, wie der Schirm.
- `abwesenheit_offen` : Anfrage für Anfrage (`20261224006700`). Entschieden, zurückgezogen oder ohne Schicht in diesen Tagen: sie zählt nicht mehr, die Zahl sinkt. Bei null geht die Meldung zu.
- `rechnung_fehlt` : sofort zu, wenn der Kasten keinen angenommenen Leistungsnachweis hat (`20261224006700`).
- `rechnung_fehlt`, `lohn_ist_abweichung` : zu, wenn ein Träger der Meldung die Regel danach ganz gemessen hat und sie nicht mehr sieht.
- `nachweis_laeuft_ab` : jedes Profil sieht nur einen Teil. Darum muss es ein Konto mit mindestens denselben Profilen sein.
- Der Server öffnet nichts, läutet nicht und löscht nichts. Misst niemand (Feiertage), bleibt alles offen.

**AUS** : wie bisher. Eine Meldung wartet auf das Gerät, das sie gemeldet hat.

**Grenze** : der Schirm zählt Abwesenheiten der offenen Woche, der Server alle Wochen. Er behält also eher zu viel. Andere Regeln fasst er nicht an.

**Vorher zählen** : `scripts/z0-nachpruefung/zaehlen.sql` (nur lesen, keine Namen).

**Empfehlung: an**, nach der Zählung.
