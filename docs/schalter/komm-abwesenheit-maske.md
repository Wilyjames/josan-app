# Runbook · Schalter `komm:abwesenheit_maske` — Urlaub heißt « Abwesenheit », wenn der Leser ihn nicht entscheidet (B17 / D-3)

14.11.2026, Couloir RAPPELS. Entscheidung des Inhabers : D-3, 06:59Z
(`travail/M4/plan/DECISIONS-PROPRIETAIRE.md` — « oui, afficher « abwesend » aussi pour les congés »).
Form von M4 entschieden (12:13Z, Fall (a)) : die Maske fällt NUR auf einen Leser, der diesen Antrags-Typ
nicht ENTSCHEIDET.
Client : `src/modules/dispoteam/komm/kommRubriken.js#antragZeile` (`ABWESENHEIT_MASKE_SCHALTER`),
gerufen von `src/modules/dispoteam/komm/KommRubriken.jsx#AntraegePanel`.
Bank : `src/__tests__/rappels-1114/b17-abwesenheit-maske.test.js` (13 Klauseln).
KEINE Migration : eine Client-Lesung von `read_from`, kein Server-Wächter. Steht deshalb NICHT in
`docs/schalter/ETAT-CIBLE.json` — die Datei führt die Server-Wächter, die eine Migration liest.

## Warum überhaupt

Der Server verdeckt eine Krankmeldung für einen Leser ohne Gesundheitsrecht schon heute : er rendet
`typ: "abwesend"` (Spec `state:antraege`, Regel `personal.gesundheit_lesen | lohn.betraege_lesen`), und der
Schirm schreibt « Abwesenheit » (Parcours 085). Ein Urlaub aber schreibt « Urlaub / Abwesenheit ». Die zwei
Wörter sind NICHT dieselben — « Abwesenheit » allein kann also nur eines heißen : eine Krankheit. Die Maske
des Servers maskierte nichts, weil der Nachbar sich anders nannte.

## Was der Schalter tut

AUS (Standard, und so fährt der Zug los; der Schlüssel fehlt heute in `read_from`) : der Schirm von heute,
Zeichen für Zeichen. Auch wenn der Aufrufer keinen Leser übergibt, bleibt alles wie heute.

EIN : ein Antrag mit `typ: "urlaub"` heißt « Abwesenheit » — mit derselben Ikone und derselben Farbe wie eine
verdeckte Abwesenheit — für einen Leser, der Urlaub NICHT entscheidet. Dieselbe Pforte wie der Schirm Anträge
und wie `antragFuerMich` : die injizierten Rechte (`rechte[typ]` enthält das Profil), sonst
`antragEntscheidetWirklich(drole, typ)`.

## Was die Maske NICHT berührt

* Der **Teamleiter**, der den Urlaub entscheidet, liest weiter « Urlaub / Abwesenheit ». Dasselbe für die
  Geschäftsführung. Es ist keine Regel der Hierarchie, es ist das RECHT.
* **`krank` bleibt unverändert.** Wem der Server `typ: "krank"` rendet, der HAT das Gesundheitsrecht — sonst
  hätte er `abwesend` bekommen. Es gibt nichts zu verbergen, und das Detail (`pv`) sagt es ihm ohnehin :
  nur das Wort zu maskieren wäre Theater, kein Schutz.
* **`tausch`, `vorschuss`, `gespraech`, `sonst`** sind keine Abwesenheiten.
* Weder `pv` noch `status` noch die Daten ändern sich : ein Zeitraum sagt nicht, warum.

## Anzünden

```sql
update public.app_config set value = value || '{"komm:abwesenheit_maske": "an"}'::jsonb where key = 'read_from';
```

## Löschen

```sql
update public.app_config set value = value - 'komm:abwesenheit_maske' where key = 'read_from';
```

Sofort : die Zeile wird bei jedem Rendern neu gebaut, es ist nichts gespeichert und nichts nachzuziehen.
