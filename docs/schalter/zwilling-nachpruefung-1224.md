# `zwilling:nachpruefung_1224` : der Server schließt Meldungen, die nicht mehr stimmen

**Clé** : `read_from["zwilling:nachpruefung_1224"] = "an"`, AUS par défaut (absente). Lue par le serveur seul (`public.zwilling_nachpruefung_an()`, migration `20261224006100_zwilling_nachpruefung_1224.sql`). Braucht `concept:v2_ueberwachung_1218`.

**Profil** : alle Büro-Profile. Niemand sieht mehr als vorher; erledigte Meldungen verschwinden früher.

**AN**, alle fünf Minuten
- `traeger_ohne_recht` : der Server rechnet die Liste selbst nach, wie der Schirm.
- `abwesenheit_offen` : zu, wenn keine Anfrage für Urlaub oder Krankheit mehr auf eine Entscheidung wartet.
- `rechnung_fehlt`, `lohn_ist_abweichung` : zu, wenn ein Träger der Meldung die Regel danach ganz gemessen hat und sie nicht mehr sieht.
- `nachweis_laeuft_ab` : jedes Profil sieht nur einen Teil. Darum muss es ein Konto mit mindestens denselben Profilen sein.
- Der Server öffnet nichts, läutet nicht und löscht nichts. Misst niemand (Feiertage), bleibt alles offen.

**AUS** : wie bisher. Eine Meldung wartet auf das Gerät, das sie gemeldet hat.

**Grenze** : `abwesenheit_offen` schließt der Server erst, wenn gar keine Anfrage mehr offen ist. Die Woche, die am Schirm offen war, kennt er nicht. Andere Regeln fasst er nicht an.

**Vorher zählen** : `scripts/z0-nachpruefung/zaehlen.sql` (nur lesen, keine Namen).

**Empfehlung: an**, nach der Zählung.
